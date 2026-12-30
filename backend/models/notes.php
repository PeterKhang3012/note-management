<?php
function accessible(int $uid,int $id=0): array {
    $sql="SELECT n.*, u.name AS author, s.since,
        CASE WHEN n.owner=? THEN 'owner' ELSE s.role END AS role
        FROM notes n JOIN users u ON n.owner=u.id
        LEFT JOIN shares s ON s.note=n.id AND s.user=?
        WHERE (n.owner=? OR s.role IS NOT NULL)";
    $rows=query($sql.($id?' AND n.id=?':' ORDER BY pin DESC,updated DESC,id DESC'),$uid,$uid,$uid,...($id?[$id]:[]))->fetchAll();
    foreach($rows as &$n){
        $key=$n['id'];
        $n['protected']=!!$n['secret'];
        $n['locked']=$n['protected'] && ($_SESSION['open'][$key]??'')!==hash('sha256',$n['secret']);
        unset($n['secret']);
        $n['shared']=!!row('SELECT 1 FROM shares WHERE note=?',$key);
        if($n['locked']){
            $n['title']='Ghi chú đã khóa';
            $n['body']='';
            $n['tags']=$n['files']=$n['shares']=[];
            continue;
        }
        $owner=$n['role']==='owner';
        $n['tags']=$owner?query('SELECT label FROM tags WHERE note=?',$key)->fetchAll(PDO::FETCH_COLUMN):[];
        $n['files']=query('SELECT id,name,mime FROM files WHERE note=?',$key)->fetchAll();
        $n['shares']=$owner?query('SELECT email,role FROM shares JOIN users ON user=users.id WHERE note=?',$key)->fetchAll():[];
    }
    return $rows;
}
function dashboard($user): array {
    unset($user['hash'],$user['epoch']);
    return ['user'=>$user,'notes'=>accessible($user['id']),
        'labels'=>query('SELECT id,name FROM labels WHERE owner=? ORDER BY name',$user['id'])->fetchAll()];
}
function noteAction($a,$uid,$id): array {
    global $db;
    $now=(int)round(microtime(true)*1000);
    if($a==='label'){
        $name=field('name',50);
        check(!row('SELECT id FROM labels WHERE owner=? AND name=? AND id<>?',$uid,$name,$id),'Tên nhãn bị trùng.',409);
        if($id) query('UPDATE labels SET name=? WHERE id=? AND owner=?',$name,$id,$uid);
        else query('INSERT INTO labels(owner,name) VALUES(?,?)',$uid,$name);
        return [];
    }
    if($a==='dropLabel'){
        query('DELETE FROM labels WHERE id=? AND owner=?',$id,$uid);
        return [];
    }
    if($a==='save' && !$id){
        query('INSERT INTO notes(owner,title,body,color,updated) VALUES(?,?,?,?,?)',$uid,field('title',200),field('body',50000),allowedColor(),$now);
        return ['id'=>(int)$db->lastInsertId(),'version'=>1];
    }
    check($id>0);
    $n=accessible($uid,$id)[0]??null;
    check($n,'Ghi chú đã bị xóa hoặc bạn không còn quyền truy cập.');
    $key=row('SELECT secret FROM notes WHERE id=?',$id)['secret'];
    if($a==='unlock'){
        check($key && password_verify($_POST['current']??'',$key),'Mật khẩu ghi chú không đúng.',422);
        $_SESSION['open'][$id]=hash('sha256',$key);
        $_SESSION['until'][$id]=time()+900;
        return [];
    }
    if($a==='close'){ unset($_SESSION['open'][$id]); return []; }
    check(!$n['locked'],'Hãy mở khóa ghi chú trước.');
    if($a==='file'){
        $f=row('SELECT * FROM files WHERE id=? AND note=?',(int)$_GET['file'],$id);
        check($f);
        $safe=in_array($f['mime'],['image/png','image/jpeg','image/webp','image/gif','video/mp4','video/webm']);
        header('Content-Type: '.($safe?$f['mime']:'application/octet-stream'));
        header('Content-Disposition: '.($safe?'inline':'attachment')."; filename*=UTF-8''".rawurlencode($f['name']));
        echo $f['data'];
        exit;
    }
    check($n['role']!=='read');
    if($a==='save'){
        check((int)($_POST['version']??0)===$n['version'],'Có thay đổi mới. Hãy so sánh hai phiên bản.',409);
        field('body',50000);
        query('UPDATE notes SET title=?,body=?,color=?,updated=?,version=version+1 WHERE id=?',
            field('title',200),$_POST['body'],allowedColor(),$now,$id);
        return ['id'=>$id,'version'=>$n['version']+1];
    }
    if($a==='upload'){
        [$name,$mime,$data]=uploaded(10*1024*1024);
        $stmt=$db->prepare('INSERT INTO files(note,name,mime,data) VALUES(?,?,?,?)');
        $stmt->bindValue(1,$id);
        $stmt->bindValue(2,mb_substr($name,0,240));
        $stmt->bindValue(3,$mime);
        $stmt->bindValue(4,$data,PDO::PARAM_LOB);
        $stmt->execute();
        return [];
    }
    if($a==='removeFile'){
        query('DELETE FROM files WHERE note=? AND id=?',$id,(int)$_POST['file']);
        return [];
    }
    check($n['role']==='owner');
    switch($a){
        case 'delete':
            check(($_POST['confirmed']??'')==='yes');
            query('DELETE FROM notes WHERE id=?',$id);
            break;
        case 'pin': query('UPDATE notes SET pin=? WHERE id=?',$n['pin']?0:$now,$id); break;
        case 'tag':
            $label=(int)$_POST['label'];
            check(row('SELECT id FROM labels WHERE owner=? AND id=?',$uid,$label));
            if(in_array($label,$n['tags'])) query('DELETE FROM tags WHERE note=? AND label=?',$id,$label);
            else query('INSERT INTO tags VALUES(?,?)',$id,$label);
            break;
        case 'lock':
        case 'disable':
            if($key) check(password_verify($_POST['current']??'',$key),'Sai mật khẩu hiện tại.',422);
            $secret=$a==='lock'?passwordValue():null;
            query('UPDATE notes SET secret=? WHERE id=?',$secret,$id);
            unset($_SESSION['open'][$id]);
            break;
        case 'share':
            $role=field('role');
            check(in_array($role,['read','edit','remove']));
            foreach(preg_split('/[,;\s]+/',field('email',2000)) as $email){
                $target=row('SELECT id FROM users WHERE email=?',$email);
                check($target && $target['id']!==$uid,'Cần email đã đăng ký của người khác.',422);
                if($role==='remove') query('DELETE FROM shares WHERE note=? AND user=?',$id,$target['id']);
                else query('INSERT INTO shares VALUES(?,?,?,?) ON CONFLICT(note,user) DO UPDATE SET role=excluded.role',
                    $id,$target['id'],$role,$now);
            }
            break;
        default: check(false,'Yêu cầu không hợp lệ.',400);
    }
    return [];
}
