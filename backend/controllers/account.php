<?php
function sendLink(int $uid,string $email,string $purpose): void {
    $token=bin2hex(random_bytes(32));
    query('DELETE FROM tokens WHERE (user=? AND purpose=?) OR expires<?',$uid,$purpose,time());
    query('INSERT INTO tokens VALUES(?,?,?,?)',hash('sha256',$token),$uid,$purpose,time()+($purpose==='reset'?1800:86400));
    $link=rtrim(getenv('APP_URL'),'/')."/#$purpose=$token";
    $mail=curl_init(rtrim(getenv('MAIL_API_URL'),'/').'/api/v1/send');
    curl_setopt_array($mail,[
        CURLOPT_HTTPHEADER=>['Content-Type: application/json'],
        CURLOPT_POSTFIELDS=>json_encode(['From'=>['Email'=>getenv('MAIL_FROM_ADDRESS')],
            'To'=>[['Email'=>$email]],'Subject'=>$purpose==='reset'?'Đặt lại mật khẩu':'Kích hoạt tài khoản',
            'Text'=>"Mở liên kết sau để tiếp tục:\n$link"]),
        CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>5
    ]);
    curl_exec($mail);
    check(intdiv(curl_getinfo($mail,CURLINFO_HTTP_CODE),100)===2,'Chưa gửi được thư. Vui lòng thử lại.',503);
}
function signIn($user): void {
    session_regenerate_id(true);
    $_SESSION=['id'=>$user['id'],'epoch'=>$user['epoch']];
}
function account(string $action, $user): bool {
    global $db;
    if(in_array($action,['register','login','forgot'])){
        $email=mb_strtolower(field('email',254));
        check(filter_var($email,FILTER_VALIDATE_EMAIL),'Email không hợp lệ.',422);
        $found=row('SELECT * FROM users WHERE email=?',$email);
        if($action==='register'){
            check(!$found,'Email đã được đăng ký.',409);
            query('INSERT INTO users(email,name,hash) VALUES(?,?,?)',$email,field('name'),passwordValue());
            $id=(int)$db->lastInsertId();
            sendLink($id,$email,'activate');
            signIn(['id'=>$id,'epoch'=>1]);
        }elseif($action==='login'){
            check($found && password_verify($_POST['password']??'',$found['hash']),'Sai email hoặc mật khẩu.',401);
            signIn($found);
        }elseif($found) sendLink($found['id'],$email,'reset');
        return true;
    }
    if(in_array($action,['activate','reset'])){
        $token=row('SELECT user FROM tokens WHERE digest=? AND purpose=? AND expires>?',
            hash('sha256',field('token')),$action,time());
        check($token,'Liên kết đã hết hạn hoặc đã sử dụng.',410);
        $id=$token['user'];
        if($action==='activate') query('UPDATE users SET verified=1 WHERE id=?',$id);
        else {
            query('UPDATE users SET hash=?,epoch=epoch+1 WHERE id=?',passwordValue(),$id);
            $_SESSION=[];
        }
        query('DELETE FROM tokens WHERE user=? AND purpose=?',$id,$action);
        return true;
    }
    if($action==='logout'){ $_SESSION=[]; session_destroy(); return true; }
    check($user,'Vui lòng đăng nhập.',401);
    $id=$user['id'];
    switch($action){
        case 'profile':
            if(isset($_FILES['file']) && $_FILES['file']['error']!==UPLOAD_ERR_NO_FILE){
                [, $mime,$data]=uploaded(2*1024*1024);
                $info=@getimagesizefromstring($data);
                check($info && $info[0]*$info[1]<=16000000 && in_array($mime,['image/jpeg','image/png','image/webp']),'Avatar phải là ảnh JPG, PNG hoặc WebP.',422);
                query('UPDATE users SET avatar=? WHERE id=?',"data:$mime;base64,".base64_encode($data),$id);
            }
            check(in_array($_POST['theme'],['light','dark']) && in_array((int)$_POST['size'],[15,17,20]));
            query('UPDATE users SET name=?,theme=?,size=?,color=? WHERE id=?',
                field('name'),$_POST['theme'],(int)$_POST['size'],allowedColor(),$id);
            return true;
        case 'password':
            check(password_verify($_POST['current']??'',$user['hash']),'Mật khẩu hiện tại không đúng.',422);
            query('UPDATE users SET hash=?,epoch=epoch+1 WHERE id=?',passwordValue(),$id);
            query("DELETE FROM tokens WHERE user=? AND purpose='reset'",$id);
            signIn(['id'=>$id,'epoch'=>$user['epoch']+1]);
            return true;
        case 'resend': sendLink($id,$user['email'],'activate'); return true;
    }
    return false;
}
