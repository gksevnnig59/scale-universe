require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// 메인 화면
app.get('/', (req, res) => {
  res.render('index', { title: '우주의 규모' });
});

// DB의 항목 목록을 크기 순으로 내려주는 API
app.get('/api/objects', async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT o.id, o.name_ko, o.size_m, o.size_exp, o.emoji, o.description,
              o.image_path, o.image_credit, c.name AS category
         FROM scale_objects o
         JOIN categories c ON c.id = o.category_id
        ORDER BY o.size_m`
    );
    res.json(rows);
  } catch (err) {
    console.error('DB 조회 실패:', err.message);
    res.status(500).json({ error: 'DB 조회 실패' });
  }
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`서버 실행 중: http://localhost:${PORT}`));
