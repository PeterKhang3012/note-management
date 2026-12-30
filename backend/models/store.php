<?php
declare(strict_types=1);

$db = new PDO('sqlite:'.getenv('DB_PATH'), null, null, [
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
]);
$db->exec('PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL');
$db->exec(<<<SQL
CREATE TABLE IF NOT EXISTS users(
 id INTEGER PRIMARY KEY, email TEXT UNIQUE COLLATE NOCASE, name TEXT, hash TEXT,
 verified INTEGER DEFAULT 0, epoch INTEGER DEFAULT 1, avatar TEXT,
 theme TEXT DEFAULT 'light', size INTEGER DEFAULT 17, color TEXT DEFAULT 'white'
);
CREATE TABLE IF NOT EXISTS tokens(
 digest TEXT PRIMARY KEY, user INTEGER REFERENCES users, purpose TEXT, expires INTEGER
);
CREATE TABLE IF NOT EXISTS notes(
 id INTEGER PRIMARY KEY AUTOINCREMENT, owner INTEGER REFERENCES users,
 title TEXT, body TEXT, color TEXT, updated INTEGER, pin INTEGER DEFAULT 0,
 version INTEGER DEFAULT 1, secret TEXT
);
CREATE TABLE IF NOT EXISTS labels(
 id INTEGER PRIMARY KEY AUTOINCREMENT, owner INTEGER REFERENCES users, name TEXT, UNIQUE(owner,name)
);
CREATE TABLE IF NOT EXISTS tags(
 note INTEGER REFERENCES notes ON DELETE CASCADE, label INTEGER REFERENCES labels ON DELETE CASCADE,
 PRIMARY KEY(note,label)
);
CREATE TABLE IF NOT EXISTS shares(
 note INTEGER REFERENCES notes ON DELETE CASCADE, user INTEGER REFERENCES users,
 role TEXT, since INTEGER, PRIMARY KEY(note,user)
);
CREATE TABLE IF NOT EXISTS files(
 id INTEGER PRIMARY KEY AUTOINCREMENT, note INTEGER REFERENCES notes ON DELETE CASCADE,
 name TEXT, mime TEXT, data BLOB
);
SQL);

function query(string $sql, ...$params): PDOStatement {
    global $db;
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    return $stmt;
}
function row(string $sql, ...$params) {
    return query($sql,...$params)->fetch();
}
function check($ok, string $message='Không có quyền thực hiện.', int $status=403): void {
    if (!$ok) throw new DomainException($message,$status);
}
function field(string $key, int $limit=100): string {
    $v=trim((string)($_POST[$key]??''));
    check($v!=='' && mb_strlen($v)<=$limit, "Vui lòng nhập từ 1 đến $limit ký tự.",422);
    return $v;
}
function passwordValue(): string {
    $v=$_POST['password']??'';
    check(strlen($v)>=8 && strlen($v)<=72 && $v===($_POST['confirm']??null),
        'Mật khẩu cần 8–72 byte và hai lần nhập trùng nhau.',422);
    return password_hash($v,PASSWORD_BCRYPT);
}
function uploaded(int $max): array {
    $f=$_FILES['file']??null;
    check($f && !$f['error'] && $f['size']>0 && $f['size']<=$max,'Tệp không hợp lệ hoặc quá lớn.',422);
    return [basename($f['name']),mime_content_type($f['tmp_name']),file_get_contents($f['tmp_name'])];
}
function allowedColor(): string {
    $v=$_POST['color']??'white';
    check(in_array($v,['white','mint','cream','rose','lilac','sky'],true));
    return $v;
}
