require('dotenv').config();
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const multer = require('multer');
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
app.use(express.urlencoded({ extended: false }));
app.use(express.json({ limit: '10kb' }));
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 2 }
}));
app.use((req, res, next) => { res.locals.admin = req.session.admin || null; next(); });

// 이미지 업로드: public/images 에 저장 (png, jpg, webp, gif / 3MB 이하)
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, 'public', 'images'),
    filename: (req, file, cb) =>
      cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname).toLowerCase())
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    cb(null, /\.(png|jpe?g|webp|gif)$/i.test(file.originalname) && file.mimetype.startsWith('image/'))
});

const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function requireAdmin(req, res, next) {
  if (req.session.admin) return next();
  res.redirect('/admin/login');
}

// ----- 손님이 보는 화면 -----
app.get('/', (req, res) => res.render('landing', { title: '우주의 규모' }));
app.get('/explore', (req, res) => res.render('index', { title: '우주의 규모' }));
app.get('/game', (req, res) => res.render('game', { title: '우주 합치기' }));

// ----- 게임 점수 -----
const STAGE_NAMES = ['수성', '금성', '지구', '화성', '목성', '토성', '천왕성', '해왕성', '명왕성', '태양', '베텔게우스'];

app.get('/api/scores', wrap(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT nickname, score, max_stage FROM game_scores ORDER BY score DESC, created_at ASC LIMIT 10');
  res.json(rows);
}));

app.post('/api/scores', wrap(async (req, res) => {
  const nickname = String(req.body.nickname || '').trim();
  const score = Number(req.body.score);
  const maxStage = Number(req.body.max_stage);
  if (!nickname || nickname.length > 20)
    return res.status(400).json({ error: '닉네임은 1~20자로 입력해 주세요.' });
  if (!Number.isInteger(score) || score < 0 || score > 1000000)
    return res.status(400).json({ error: '점수가 올바르지 않아요.' });
  const stage = Number.isInteger(maxStage) && maxStage >= 0 && maxStage < STAGE_NAMES.length ? maxStage : 0;
  await pool.query('INSERT INTO game_scores (nickname, score, max_stage) VALUES (?, ?, ?)', [nickname, score, stage]);
  res.status(201).json({ ok: true });
}));

app.get('/api/objects', wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT o.id, o.name_ko, o.size_m, o.size_exp, o.emoji, o.description,
            o.image_path, o.image_credit, c.name AS category
       FROM scale_objects o
       JOIN categories c ON c.id = o.category_id
      ORDER BY o.size_m`
  );
  res.json(rows);
}));

// ----- 관리자: 로그인 / 로그아웃 -----
app.get('/admin/login', (req, res) =>
  res.render('admin/login', { title: '관리자 로그인', error: null }));

app.post('/admin/login', wrap(async (req, res) => {
  const { username = '', password = '' } = req.body;
  const [rows] = await pool.query(
    'SELECT id, username, password_hash FROM admins WHERE username = ?', [username]);
  const user = rows[0];
  if (user && await bcrypt.compare(password, user.password_hash)) {
    return req.session.regenerate(err => {
      if (err) return res.status(500).send('세션 오류가 났어요.');
      req.session.admin = { id: user.id, username: user.username };
      res.redirect('/admin');
    });
  }
  res.status(401).render('admin/login', { title: '관리자 로그인', error: '아이디나 비밀번호가 맞지 않아요.' });
}));

app.post('/admin/logout', (req, res) => req.session.destroy(() => res.redirect('/')));

// ----- 관리자: 목록 / 추가 / 수정 / 삭제 -----
const getCategories = async () => (await pool.query('SELECT id, name FROM categories ORDER BY id'))[0];
const findItem = async id => (await pool.query('SELECT * FROM scale_objects WHERE id = ?', [id]))[0][0];
const renderForm = async (res, title, item, errors, action) =>
  res.render('admin/form', { title, item, errors, action, cats: await getCategories() });

function parseForm(body) {
  const size = Number(body.size_m);
  const errors = [];
  if (!body.name_ko || !body.name_ko.trim()) errors.push('이름을 입력해 주세요.');
  if (!Number.isFinite(size) || size < 1e-18 || size > 1e27)
    errors.push('크기(미터)는 1e-18 ~ 1e27 사이의 숫자로 입력해 주세요. 예: 0.5, 1e-9');
  if (!body.description || !body.description.trim()) errors.push('설명을 입력해 주세요.');
  return {
    errors,
    data: [
      (body.name_ko || '').trim(), size, Number(body.category_id),
      (body.emoji || '').trim() || null, (body.description || '').trim(),
      (body.image_credit || '').trim() || null
    ]
  };
}

app.get('/admin', requireAdmin, wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT o.id, o.name_ko, o.size_m, o.emoji, o.image_path, c.name AS category
       FROM scale_objects o JOIN categories c ON c.id = o.category_id
      ORDER BY o.size_m`);
  res.render('admin/list', { title: '관리자 페이지', rows, msg: req.query.msg || null });
}));

app.get('/admin/new', requireAdmin, wrap((req, res) =>
  renderForm(res, '항목 추가', {}, [], '/admin/new')));

app.post('/admin/new', requireAdmin, upload.single('image'), wrap(async (req, res) => {
  const { errors, data } = parseForm(req.body);
  if (errors.length) return renderForm(res.status(400), '항목 추가', req.body, errors, '/admin/new');
  const [name, size, cat, emoji, desc, credit] = data;
  const imagePath = req.file ? '/images/' + req.file.filename : null;
  await pool.query(
    `INSERT INTO scale_objects (name_ko, size_m, category_id, emoji, description, image_path, image_credit)
     VALUES (?, ?, ?, ?, ?, ?, ?)`, [name, size, cat, emoji, desc, imagePath, credit]);
  res.redirect('/admin?msg=' + encodeURIComponent('항목을 추가했어요.'));
}));

app.get('/admin/:id(\\d+)/edit', requireAdmin, wrap(async (req, res) => {
  const item = await findItem(req.params.id);
  if (!item) return res.status(404).send('항목을 찾을 수 없어요.');
  await renderForm(res, '항목 수정', item, [], `/admin/${item.id}/edit`);
}));

app.post('/admin/:id(\\d+)/edit', requireAdmin, upload.single('image'), wrap(async (req, res) => {
  const old = await findItem(req.params.id);
  if (!old) return res.status(404).send('항목을 찾을 수 없어요.');
  const { errors, data } = parseForm(req.body);
  if (errors.length)
    return renderForm(res.status(400), '항목 수정', { ...req.body, id: old.id, image_path: old.image_path }, errors, `/admin/${old.id}/edit`);
  const [name, size, cat, emoji, desc, credit] = data;
  const imagePath = req.file ? '/images/' + req.file.filename : old.image_path;
  await pool.query(
    `UPDATE scale_objects SET name_ko=?, size_m=?, category_id=?, emoji=?, description=?, image_path=?, image_credit=?
      WHERE id=?`, [name, size, cat, emoji, desc, imagePath, credit, old.id]);
  res.redirect('/admin?msg=' + encodeURIComponent('항목을 수정했어요.'));
}));

app.post('/admin/:id(\\d+)/delete', requireAdmin, wrap(async (req, res) => {
  await pool.query('DELETE FROM scale_objects WHERE id = ?', [req.params.id]);
  res.redirect('/admin?msg=' + encodeURIComponent('항목을 삭제했어요.'));
}));

app.get('/admin/scores', requireAdmin, wrap(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, nickname, score, max_stage, created_at FROM game_scores ORDER BY score DESC, created_at ASC LIMIT 200');
  res.render('admin/scores', { title: '게임 기록', rows, stageNames: STAGE_NAMES, msg: req.query.msg || null });
}));

app.post('/admin/scores/:id(\\d+)/delete', requireAdmin, wrap(async (req, res) => {
  await pool.query('DELETE FROM game_scores WHERE id = ?', [req.params.id]);
  res.redirect('/admin/scores?msg=' + encodeURIComponent('기록을 삭제했어요.'));
}));

app.use((err, req, res, next) => {
  console.error('오류:', err.message);
  if (req.path.startsWith('/api/')) return res.status(500).json({ error: '서버 오류가 났어요.' });
  if (err instanceof multer.MulterError) return res.status(400).send('이미지는 3MB 이하만 올릴 수 있어요.');
  res.status(500).send('서버 오류가 났어요. 터미널의 오류 메시지를 확인해 주세요.');
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`서버 실행 중: http://localhost:${PORT}`));
