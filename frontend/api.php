<?php
ini_set('display_errors','0');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Content-Type: application/json; charset=utf-8');
session_start(['cookie_httponly'=>true,'cookie_samesite'=>'Strict','use_strict_mode'=>true,
    'cookie_secure'=>!empty($_SERVER['HTTPS'])]);
try {
    require '../backend/models/store.php';
    require '../backend/models/notes.php';
    require '../backend/controllers/account.php';
    $action=$_GET['action']??'state';
    $id=(int)($_GET['id']??$_POST['id']??0);
    $write=!in_array($action,['state','file','ai']);
    if(!in_array($action,['state','file'])){
        check($_SERVER['REQUEST_METHOD']==='POST' && ($_SERVER['HTTP_X_MEMO']??'')==='1');
    }
    $db->exec($write?'BEGIN IMMEDIATE':'BEGIN');
    $user=row('SELECT * FROM users WHERE id=? AND epoch=?',$_SESSION['id']??0,$_SESSION['epoch']??0);
    foreach($_SESSION['until']??[] as $k=>$expires){
        if($expires<=time())unset($_SESSION['open'][$k],$_SESSION['until'][$k]);
    }
    $result=[];
    if($action==='state') $result=$user?dashboard($user):['user'=>null];
    elseif($action==='ai'){
        check($user);
        require '../backend/controllers/ai.php';
        $notes=accessible($user['id']);
        $db->exec('COMMIT');
        session_write_close();
        $result=ask($notes,$id);
        $db->exec('BEGIN');
        check(row('SELECT 1 FROM users WHERE id=? AND epoch=?',$user['id'],$user['epoch']));
        $current=array_column(accessible($user['id']),null,'id');
        foreach($result['sources'] as $source) check(isset($current[$source]) && !$current[$source]['locked']);
    }
    elseif(!account($action,$user)) $result=noteAction($action,$user['id'],$id);
    $db->exec('COMMIT');
    echo json_encode($result,JSON_THROW_ON_ERROR);
} catch(Throwable $e){
    if(isset($db)) try { $db->exec('ROLLBACK'); } catch(Throwable){}
    $known=$e instanceof DomainException;
    if(!$known) error_log($e);
    http_response_code($known?$e->getCode():500);
    echo json_encode(['error'=>$known?$e->getMessage():'Lỗi máy chủ. Hãy thử lại.']);
}
