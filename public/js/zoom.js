(async function () {
  const $ = id => document.getElementById(id);
  const stage = $('stage'), tip = $('tip'), slider = $('slider'), expEl = $('exp');
  const hint = $('hint'), msg = $('msg'), stars = $('stars');
  const form = $('search'), input = $('q'), names = $('names'), tourBtn = $('tour');

  const MIN_Z = -18;          // 쿼크 근처
  const MAX_Z = 27;           // 관측 가능한 우주 근처
  const TOUR_SPEED = 0.8;     // 자동 투어: 1초에 10^0.8배 (쿼크→우주 약 56초)
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let z = MIN_Z;              // 지금 화면의 크기 (log10 미터)
  let target = MIN_Z;         // 휠/투어가 가려는 값 (z가 부드럽게 따라감)
  let mode = 'idle';          // 'idle' | 'tour' | 'fly'
  let fly = null;             // 검색 이동 정보
  let lastT = performance.now();

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ----- 배경색: 크기 구간마다 색을 정해 두고 사이를 섞어요 -----
  const BG = [
    [-18, [26, 11, 61]],    // 미시 세계: 짙은 보라
    [-9,  [59, 31, 110]],
    [-5,  [120, 105, 170]],
    [-2,  [196, 224, 245]], // 생물: 밝은 하늘색
    [3,   [184, 222, 250]],
    [6.5, [150, 196, 236]], // 지구 근처
    [9,   [22, 30, 72]],    // 우주로 나가며 어두워짐
    [12,  [6, 8, 20]],
    [27,  [3, 4, 12]]
  ];
  function bgAt(v) {
    if (v <= BG[0][0]) return BG[0][1];
    for (let i = 1; i < BG.length; i++) {
      const [z1, c1] = BG[i], [z0, c0] = BG[i - 1];
      if (v <= z1) {
        const t = (v - z0) / (z1 - z0);
        return c0.map((c, k) => Math.round(c + (c1[k] - c) * t));
      }
    }
    return BG[BG.length - 1][1];
  }
  function paintBackground() {
    const c = bgAt(z);
    document.body.style.background = `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
    const lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
    document.body.classList.toggle('dark', lum < 0.5);   // 어두우면 글자를 밝게
    stars.style.opacity = clamp((z - 8) / 3, 0, 1);       // 우주 구간에서 별이 나타남
  }

  // ----- 별 만들기 -----
  for (let i = 0; i < 160; i++) {
    const s = document.createElement('i');
    const d = Math.random() < 0.15 ? 2 : 1;
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.width = s.style.height = d + 'px';
    s.style.opacity = (0.3 + Math.random() * 0.7).toFixed(2);
    stars.appendChild(s);
  }

  // ----- 데이터 불러오기 -----
  let objects = [];
  try {
    const res = await fetch('/api/objects');
    if (!res.ok) throw new Error('응답 오류');
    objects = await res.json();
  } catch (err) {
    hint.textContent = '데이터를 불러오지 못했어요. DB 연결을 확인해 주세요.';
    paintBackground();
    return;
  }

  // ----- 주변 배치: 크기에 비례한 거리에서 골든 앵글로 흩어 놓기 -----
  objects.forEach((o, i) => {
    const a = i * 2.39996;
    const k = 0.55 + 0.45 * ((i * 0.618) % 1);
    o.ux = k * 1.3 * Math.cos(a);
    o.uy = k * 0.5 * Math.sin(a);
  });

  // ----- 항목마다 요소 만들기 + 검색 자동완성 목록 -----
  for (const o of objects) {
    const el = document.createElement('div');
    el.className = 'obj';
    el.style.zIndex = Math.round(1000 - o.size_exp * 10);

    // 그림 우선순위: DB 사진 > 직접 그린 그림(art.js) > 이모지
    const art = window.ScaleArt ? window.ScaleArt.get(o.name_ko) : null;
    const emoji = document.createElement('span');
    if (art) { emoji.className = 'art'; emoji.innerHTML = art; }
    else { emoji.className = 'emoji'; emoji.textContent = o.emoji || '●'; }
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = o.name_ko;
    el.append(emoji, name);
    o.nameEl = name;

    if (o.image_path) {
      const img = new Image();
      img.alt = o.name_ko;
      img.onload = () => emoji.replaceWith(img);
      img.src = o.image_path;
    }

    el.addEventListener('mouseenter', e => showTip(o, e.clientX, e.clientY));
    el.addEventListener('mousemove', e => moveTip(e.clientX, e.clientY));
    el.addEventListener('mouseleave', () => { tip.hidden = true; });

    stage.appendChild(el);
    o.el = el;

    const opt = document.createElement('option');
    opt.value = o.name_ko;
    names.appendChild(opt);
  }

  // ----- 설명 말풍선 -----
  function showTip(o, x, y) {
    tip.replaceChildren();
    const add = (tag, cls, text) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      n.textContent = text;
      tip.appendChild(n);
    };
    add('h3', '', o.name_ko);
    add('p', 'meta', `${o.category} · 약 ${o.size_m.toExponential(1).replace('e', ' × 10^')} m`);
    add('p', 'desc', o.description);
    if (o.image_credit) add('p', 'credit', `사진: ${o.image_credit}`);
    tip.hidden = false;
    moveTip(x, y);
  }
  function moveTip(x, y) {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = clamp(x + 16, 8, innerWidth - w - 8) + 'px';
    tip.style.top = clamp(y + 16, 8, innerHeight - h - 8) + 'px';
  }

  // ----- 화면 그리기 -----
  function render() {
    const H = innerHeight;
    for (const o of objects) {
      const px = Math.pow(10, o.size_exp - z) * H * 0.5;
      const fadeIn = clamp((px - 20) / 20, 0, 1);
      const fadeOut = clamp((H * 1.6 - px) / (H * 0.8), 0, 1);
      const op = Math.min(fadeIn, fadeOut);
      const el = o.el;
      if (op <= 0) { el.style.display = 'none'; continue; }
      el.style.display = 'flex';
      el.style.width = el.style.height = px + 'px';
      el.style.fontSize = px * 0.8 + 'px';
      el.style.transform = `translate(-50%, -50%) translate(${o.ux * px}px, ${o.uy * px}px)`;
      el.style.opacity = op;
      el.style.pointerEvents = op > 0.5 ? 'auto' : 'none';
      o.nameEl.style.display = px < 50 ? 'none' : 'block';
      o.nameEl.style.fontSize = clamp(px * 0.1, 13, 24) + 'px';
    }
    expEl.textContent = z.toFixed(1);
    slider.value = z;
    paintBackground();
  }

  // ----- 자동 투어 -----
  function startTour() {
    if (z >= MAX_Z - 0.05) { z = target = MIN_Z; render(); }   // 끝까지 갔으면 처음부터
    mode = 'tour';
    target = z;
    tourBtn.textContent = '투어 멈춤';
    tourBtn.setAttribute('aria-pressed', 'true');
    tip.hidden = true;
    hideHint();
  }
  function stopTour() {
    if (mode === 'tour') mode = 'idle';
    tourBtn.textContent = '자동 투어';
    tourBtn.setAttribute('aria-pressed', 'false');
  }
  tourBtn.addEventListener('click', () => (mode === 'tour' ? stopTour() : startTour()));

  // ----- 검색해서 날아가기 -----
  function findObj(q) {
    q = q.trim().toLowerCase();
    if (!q) return null;
    return objects.find(o => o.name_ko.toLowerCase() === q)
        || objects.find(o => o.name_ko.toLowerCase().includes(q));
  }
  function flyTo(o) {
    stopTour();
    tip.hidden = true;
    hideHint();
    const z1 = clamp(o.size_exp, MIN_Z, MAX_Z);
    if (reduceMotion) { z = target = z1; render(); arrive(o); return; }
    fly = { z0: z, z1, o, start: performance.now(), dur: clamp(Math.abs(z1 - z) * 120, 700, 3500) };
    mode = 'fly';
  }
  function arrive(o) {
    o.el.classList.remove('found');
    void o.el.offsetWidth;                 // 애니메이션 다시 시작
    o.el.classList.add('found');
    const r = o.el.getBoundingClientRect();
    showTip(o, r.right - 20, r.top + r.height * 0.3);
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const o = findObj(input.value);
    if (!o) {
      msg.textContent = input.value.trim()
        ? `'${input.value.trim()}'에 맞는 항목이 없어요. 목록에서 골라 보세요.`
        : '찾을 이름을 입력해 주세요.';
      return;
    }
    msg.textContent = '';
    input.value = o.name_ko;
    input.blur();
    flyTo(o);
  });

  // ----- 직접 조작: 휠, 슬라이더, Esc -----
  function hideHint() { hint.classList.add('gone'); }
  function takeControl() {
    stopTour();
    if (mode === 'fly') { mode = 'idle'; target = z; }
    msg.textContent = '';
    hideHint();
  }
  window.addEventListener('wheel', e => {
    e.preventDefault();
    takeControl();
    tip.hidden = true;
    target = clamp(target + e.deltaY * 0.004, MIN_Z, MAX_Z);
  }, { passive: false });
  slider.addEventListener('input', () => {
    takeControl();
    target = parseFloat(slider.value);
  });
  window.addEventListener('keydown', e => { if (e.key === 'Escape') stopTour(); });
  window.addEventListener('resize', render);

  // ----- 매 프레임 -----
  function tick(now) {
    const dt = Math.min((now - lastT) / 1000, 0.1);
    lastT = now;

    if (mode === 'fly') {
      const t = clamp((now - fly.start) / fly.dur, 0, 1);
      const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      z = target = fly.z0 + (fly.z1 - fly.z0) * ease;
      render();
      if (t >= 1) { mode = 'idle'; arrive(fly.o); }
    } else {
      if (mode === 'tour') {
        target = Math.min(target + TOUR_SPEED * dt, MAX_Z);
        if (target >= MAX_Z) stopTour();
      }
      const diff = target - z;
      if (Math.abs(diff) > 0.0005) {
        z += diff * 0.15;
        render();
      }
    }
    requestAnimationFrame(tick);
  }
  render();
  requestAnimationFrame(tick);
})();
