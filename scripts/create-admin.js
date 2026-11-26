// 사용법: node scripts/create-admin.js 아이디 '비밀번호(8자 이상)'
require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

(async () => {
  const [username, password] = process.argv.slice(2);
  if (!username || !password || password.length < 8) {
    console.error("사용법: node scripts/create-admin.js 아이디 '비밀번호(8자 이상)'");
    process.exit(1);
  }
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
  });
  const hash = await bcrypt.hash(password, 10);
  await db.execute(
    'INSERT INTO admins (username, password_hash) VALUES (?, ?) ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)',
    [username, hash]
  );
  console.log(`관리자 계정 '${username}' 준비 완료`);
  await db.end();
})().catch(err => { console.error('실패:', err.message); process.exit(1); });
