// 별이 화면 가운데에서 앞으로 다가오는 우주 배경
(function () {
  const canvas = document.getElementById('space');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COUNT = 700;
  let W, H, stars = [];
  let speed = 0.6;            // 평소 속도
  let targetSpeed = 0.6;
  let mx = 0, my = 0;         // 마우스에 따른 시점 이동
  let cx = 0, cy = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function newStar(far) {
    return {
      x: (Math.random() - 0.5) * 2000,
      y: (Math.random() - 0.5) * 2000,
      z: far ? 1000 : Math.random() * 1000,
      hue: Math.random() < 0.15 ? (Math.random() < 0.5 ? 40 : 260) : 0
    };
  }
  resize();
  for (let i = 0; i < COUNT; i++) stars.push(newStar(false));
  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / W - 0.5) * 60;
    my = (e.clientY / H - 0.5) * 60;
  });

  function frame() {
    speed += (targetSpeed - speed) * 0.05;
    cx += (mx - cx) * 0.05;
    cy += (my - cy) * 0.05;

    ctx.fillStyle = speed > 3 ? 'rgba(4, 5, 13, 0.35)' : '#04050d';  // 빠를 때는 꼬리가 남음
    ctx.fillRect(0, 0, W, H);

    const ox = W / 2 - cx, oy = H / 2 - cy;
    for (const s of stars) {
      const pz = s.z;
      s.z -= speed * (reduce ? 0 : 1);
      if (s.z < 1) { Object.assign(s, newStar(true)); continue; }
      const k = 400 / s.z;
      const x = s.x * k + ox, y = s.y * k + oy;
      if (x < -50 || x > W + 50 || y < -50 || y > H + 50) { Object.assign(s, newStar(true)); continue; }
      const near = 1 - s.z / 1000;
      const r = Math.max(0.3, near * 2.2);
      const a = Math.min(1, near * 1.4);
      const color = s.hue ? `hsla(${s.hue}, 90%, 80%, ${a})` : `rgba(255, 255, 255, ${a})`;

      if (speed > 3) {                               // 워프: 선으로 그리기
        const pk = 400 / pz;
        ctx.strokeStyle = color;
        ctx.lineWidth = r;
        ctx.beginPath();
        ctx.moveTo(s.x * pk + ox, s.y * pk + oy);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(frame);
  }
  frame();

  // 탐험 시작하기: 워프한 뒤 이동
  const go = document.getElementById('go');
  go.addEventListener('click', e => {
    if (reduce) return;                 // 움직임 줄이기 설정이면 바로 이동
    e.preventDefault();
    targetSpeed = 40;
    document.body.classList.add('warp');
    setTimeout(() => { location.href = go.href; }, 900);
  });
  // 뒤로 가기로 돌아왔을 때 원래대로
  window.addEventListener('pageshow', () => {
    targetSpeed = 0.6;
    document.body.classList.remove('warp');
  });
})();

// 게임 배너의 행성 줄 (작은 것부터 큰 것까지)
(function () {
  const box = document.getElementById('game-planets');
  if (!box || !window.ScaleArt) return;
  [['수성', 30], ['지구', 40], ['목성', 54], ['토성', 66], ['태양', 78]].forEach(([name, size]) => {
    const s = document.createElement('span');
    s.style.width = s.style.height = size + 'px';
    s.innerHTML = window.ScaleArt.get(name);
    box.appendChild(s);
  });
})();
