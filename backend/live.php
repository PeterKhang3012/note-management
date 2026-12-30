<?php
// Push invalidation signals only. All content is fetched through the authenticated API.
require __DIR__.'/models/store.php';
$server=stream_socket_server('tcp://0.0.0.0:8090');
$clients=[];
$version=0;
$last=time();
while(true){
    $conn=@stream_socket_accept($server,0.25);
    if($conn){
        stream_set_timeout($conn,2);
        $header=stream_get_line($conn,8192,"\r\n\r\n");
        if(preg_match('/Sec-WebSocket-Key: *([a-zA-Z0-9+\/=]+)/i',$header,$m)){
            $key=base64_encode(sha1($m[1].'258EAFA5-E914-47DA-95CA-C5AB0DC85B11',true));
            fwrite($conn,"HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: $key\r\n\r\n");
            stream_set_blocking($conn,false);
            $clients[]=$conn;
        }else fclose($conn);
    }
    $next=query('PRAGMA data_version')->fetchColumn();
    $ping=time()-$last>20;
    foreach($clients as $i=>$c){
        $data=@fread($c,512);
        if(feof($c) || ($data && ord($data[0])===136) ||
          (($version!==$next || $ping) && !@fwrite($c,$version!==$next?"\x81\x01!":"\x89\x00"))){
            fclose($c);
            unset($clients[$i]);
        }
    }
    if($ping) $last=time();
    $version=$next;
}
