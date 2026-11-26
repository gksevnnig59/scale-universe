// 우주 합치기: 같은 천체 두 개가 닿으면 다음 천체로 합쳐져요. (물리 엔진: Matter.js)
(function () {
  const W = 400, H = 600;          // 게임 판의 논리 크기
  const DANGER_Y = 96;             // 이 선을 2초 넘게 넘으면 게임 끝
  const DROP_Y = 46;               // 떨어뜨리는 높이
  const STEP = 1000 / 60;

  const STAGES = [
    { name: '수성',       r: 15,  color: '#b9a89a', fact: '태양에 가장 가까운 행성이에요.' },
    { name: '금성',       r: 20,  color: '#eac77c', fact: '표면이 약 460℃로 가장 뜨거운 행성이에요.' },
    { name: '지구',       r: 26,  color: '#3f8fe0', fact: '생명이 사는 것으로 알려진 유일한 행성이에요.' },
    { name: '화성',       r: 32,  color: '#d9572d', fact: '산화철 때문에 붉게 보이는 행성이에요.' },
    { name: '목성',       r: 39,  color: '#d9a66e', fact: '태양계에서 가장 큰 행성이에요.' },
    { name: '토성',       r: 47,  color: '#e3c27a', fact: '밀도가 물보다 낮은 행성이에요.' },
    { name: '천왕성',     r: 55,  color: '#8fdbe6', fact: '옆으로 누운 채 자전해요.' },
    { name: '해왕성',     r: 64,  color: '#3a62e0', fact: '태양계에서 바람이 가장 센 행성이에요.' },
    { name: '명왕성',     r: 74,  color: '#c9a585', fact: '2006년에 왜소행성으로 분류됐어요.' },
    { name: '태양',       r: 86,  color: '#ffc233', fact: '태양계 질량의 약 99.8%를 차지해요.' },
    { name: '베텔게우스', r: 100, color: '#ff6a2e', fact: '언젠가 초신성으로 폭발할 붉은 초거성이에요.' }
  ];
  const ART_R = { '토성': 52, '태양': 66 };   // 그림 안에서 천체 몸통의 반지름 (기본 70)
  const LAST = STAGES.length - 1;
  const DROPPABLE = 5;                        // 처음 5단계(수성~목성)만 떨어져요

  const $ = id => document.getElementById(id);
  const canvas = $('board'), ctx = canvas.getContext('2d');
  const scoreEl = $('score'), nextEl = $('next'), chainEl = $('chain'), rankEl = $('rank');
  const overEl = $('over'), finalScore = $('final-score'), finalBest = $('final-best');
  const saveForm = $('save-form'), nickEl = $('nick'), saveMsg = $('save-msg'), againBtn = $('again');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!window.Matter) {
    $('rank').innerHTML = '';
    document.querySelector('.help').textContent = '물리 엔진을 불러오지 못했어요. 인터넷 연결을 확인하고 새로고침해 주세요.';
    return;
  }
  const { Engine, Bodies, Composite, Events, Body } = Matter;

  // ----- 그림 준비: art.js의 SVG를 이미지로 바꿔 캔버스에 그려요 -----
  STAGES.forEach((s, i) => {
    s.stage = i;
    const markup = window.ScaleArt && window.ScaleArt.get(s.name);
    s.img = new Image();
    if (markup) {
      s.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(markup.replace('<svg ', '<svg width="200" height="200" '));
      s.img.src = s.src;
    }
    s.scale = 200 / (ART_R[s.name] || 70);
  });

  // 합치는 순서 목록
  STAGES.forEach(s => {
    const li = document.createElement('li');
    const img = document.createElement('img');
    img.alt = '';
    if (s.src) img.src = s.src;
    const span = document.createElement('span');
    span.textContent = s.name;
    li.append(img, span);
    chainEl.appendChild(li);
    s.chainLi = li;
  });

  // ----- 물리 세계 -----
  const engine = Engine.create();
  engine.gravity.y = 1.1;
  const world = engine.world;
  function addWalls() {
    const o = { isStatic: true, label: 'wall', friction: 0.3 };
    Composite.add(world, [
      Bodies.rectangle(-30, H / 2, 60, H * 3, o),
      Bodies.rectangle(W + 30, H / 2, 60, H * 3, o),
      Bodies.rectangle(W / 2, H + 30, W * 2, 60, o)
    ]);
  }

  let score, current, next, aimX = W / 2, canDrop, over, dangerTime, maxStage, effects, pending;
  const randStage = () => Math.floor(Math.random() * DROPPABLE);

  function makePlanet(stage, x, y) {
    const s = STAGES[stage];
    const b = Bodies.circle(clamp(x, s.r, W - s.r), Math.min(y, H - s.r), s.r, {
      restitution: 0.15, friction: 0.4, frictionStatic: 0.6, density: 0.0012, label: 'planet'
    });
    b.stage = stage;
    b.born = performance.now();
    return b;
  }

  function reset() {
    Composite.clear(world, false);
    addWalls();
    score = 0; maxStage = 0; dangerTime = 0;
    current = randStage(); next = randStage();
    canDrop = true; over = false; effects = []; pending = [];
    overEl.hidden = true;
    saveForm.hidden = false;
    saveMsg.textContent = '';
    updateHud();
  }

  function updateHud() {
    scoreEl.textContent = score.toLocaleString();
    if (STAGES[next].src) nextEl.src = STAGES[next].src;
    nextEl.alt = '다음: ' + STAGES[next].name;
    STAGES.forEach(s => s.chainLi.classList.toggle('got', s.stage <= maxStage));
  }

  function drop() {
    if (over || !canDrop) return;
    const s = STAGES[current];
    Composite.add(world, makePlanet(current, aimX, DROP_Y));
    maxStage = Math.max(maxStage, current);
    current = next;
    next = randStage();
    canDrop = false;
    setTimeout(() => { canDrop = true; }, 550);
    updateHud();
  }

  // ----- 합치기 -----
  function onCollide(e) {
    for (const p of e.pairs) {
      const a = p.bodyA, b = p.bodyB;
      if (a.label === 'planet' && b.label === 'planet' && a.stage === b.stage && !a.merging && !b.merging) {
        a.merging = b.merging = true;
        pending.push([a, b]);
      }
    }
  }
  Events.on(engine, 'collisionStart', onCollide);
  Events.on(engine, 'collisionActive', onCollide);

  Events.on(engine, 'afterUpdate', () => {
    while (pending.length) {
      const [a, b] = pending.shift();
      Composite.remove(world, [a, b]);
      const x = (a.position.x + b.position.x) / 2, y = (a.position.y + b.position.y) / 2;
      const st = a.stage;
      if (st === LAST) {                                   // 베텔게우스 두 개 → 초신성!
        score += 200;
        burst(x, y, STAGES[st].color, 40);
        popup(x, y, '초신성 폭발! +200', '베텔게우스 두 개가 만나 폭발했어요.');
        continue;
      }
      const ns = st + 1;
      const nb = makePlanet(ns, x, y);
      Body.setVelocity(nb, { x: (a.velocity.x + b.velocity.x) / 2, y: (a.velocity.y + b.velocity.y) / 2 });
      Composite.add(world, nb);
      score += (ns + 1) * (ns + 2) / 2;
      maxStage = Math.max(maxStage, ns);
      burst(x, y, STAGES[ns].color, 14 + ns * 2);
      popup(x, y, `${STAGES[ns].name} 탄생!`, STAGES[ns].fact);
    }
    updateHud();
  });

  // ----- 효과: 파편과 글자 -----
  function burst(x, y, color, n) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 3;
      effects.push({ kind: 'dot', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
    }
  }
  function popup(x, y, title, fact) {
    effects.push({ kind: 'text', x: clamp(x, 110, W - 110), y: clamp(y, 140, H - 40), title, fact, life: 1 });
  }

  // ----- 게임 끝 -----
  function gameOver() {
    over = true;
    finalScore.textContent = score.toLocaleString();
    finalBest.textContent = STAGES[maxStage].name;
    try { nickEl.value = localStorage.getItem('cosmos-nick') || ''; } catch (e) { /* 저장소를 못 쓰면 비워 둬요 */ }
    overEl.hidden = false;
    nickEl.focus();
  }

  saveForm.addEventListener('submit', async e => {
    e.preventDefault();
    const nickname = nickEl.value.trim();
    if (!nickname) { saveMsg.textContent = '닉네임을 입력해 주세요.'; return; }
    const btn = saveForm.querySelector('button');
    btn.disabled = true;
    saveMsg.textContent = '저장하는 중…';
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nickname, score, max_stage: maxStage })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || '저장하지 못했어요.');
      try { localStorage.setItem('cosmos-nick', nickname); } catch (e2) { /* 무시 */ }
      saveForm.hidden = true;
      saveMsg.textContent = '기록을 저장했어요. 오른쪽 랭킹을 확인해 보세요.';
      loadRank();
    } catch (err) {
      saveMsg.textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });
  againBtn.addEventListener('click', reset);

  // ----- 랭킹 -----
  async function loadRank() {
    try {
      const res = await fetch('/api/scores');
      if (!res.ok) throw new Error();
      const rows = await res.json();
      rankEl.replaceChildren();
      if (!rows.length) {
        const li = document.createElement('li');
        li.className = 'empty';
        li.textContent = '아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!';
        rankEl.appendChild(li);
        return;
      }
      for (const r of rows) {
        const li = document.createElement('li');
        const nick = document.createElement('span');
        nick.className = 'nick';
        nick.textContent = r.nickname;
        nick.title = `최고: ${STAGES[r.max_stage] ? STAGES[r.max_stage].name : '-'}`;
        const pts = document.createElement('span');
        pts.className = 'pts';
        pts.textContent = Number(r.score).toLocaleString();
        li.append(nick, pts);
        rankEl.appendChild(li);
      }
    } catch (e) {
      rankEl.replaceChildren();
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = '랭킹을 불러오지 못했어요.';
      rankEl.appendChild(li);
    }
  }

  // ----- 입력 -----
  function toBoardX(clientX) {
    const r = canvas.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * W;
  }
  canvas.addEventListener('pointermove', e => { aimX = toBoardX(e.clientX); });
  canvas.addEventListener('pointerdown', e => { aimX = toBoardX(e.clientX); drop(); });
  window.addEventListener('keydown', e => {
    if (over || e.target === nickEl) return;
    if (e.key === 'ArrowLeft') { aimX = clamp(aimX - 14, 0, W); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { aimX = clamp(aimX + 14, 0, W); e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'Enter') { drop(); e.preventDefault(); }
  });

  // ----- 그리기 -----
  let k = 1;
  function fit() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    k = (r.width / W) * dpr;
  }
  window.addEventListener('resize', fit);

  function drawPlanet(stage, x, y, angle, alpha) {
    const s = STAGES[stage];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (s.img.complete && s.img.naturalWidth) {
      const d = s.r * s.scale;
      ctx.drawImage(s.img, -d / 2, -d / 2, d, d);
    } else {
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(0, 0, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(now) {
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // 위험선
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = dangerTime > 0
      ? `rgba(255, 90, 90, ${0.55 + 0.45 * Math.sin(now / 90)})`
      : 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath(); ctx.moveTo(0, DANGER_Y); ctx.lineTo(W, DANGER_Y); ctx.stroke();
    ctx.restore();

    // 조준선과 다음에 떨어질 천체
    if (!over) {
      const s = STAGES[current];
      const x = clamp(aimX, s.r, W - s.r);
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath(); ctx.moveTo(x, DROP_Y + s.r); ctx.lineTo(x, H); ctx.stroke();
      ctx.restore();
      drawPlanet(current, x, DROP_Y, 0, canDrop ? 1 : 0.35);
    }

    // 천체들
    for (const b of Composite.allBodies(world)) {
      if (b.label === 'planet') drawPlanet(b.stage, b.position.x, b.position.y, b.angle, 1);
    }

    // 효과
    for (const fx of effects) {
      if (fx.kind === 'dot') {
        ctx.globalAlpha = fx.life;
        ctx.fillStyle = fx.color;
        ctx.beginPath(); ctx.arc(fx.x, fx.y, 2.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.globalAlpha = Math.min(1, fx.life * 2);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
        ctx.shadowBlur = 8;
        ctx.font = '700 22px "Noto Sans KR", sans-serif';
        ctx.fillText(fx.title, fx.x, fx.y);
        ctx.font = '500 13px "Noto Sans KR", sans-serif';
        ctx.fillStyle = '#ffe7a8';
        ctx.fillText(fx.fact, fx.x, fx.y + 20);
        ctx.shadowBlur = 0;
      }
    }
    ctx.globalAlpha = 1;
  }

  // ----- 매 프레임 -----
  let last = performance.now(), acc = 0;
  function loop(now) {
    const dt = Math.min(now - last, 50);
    last = now;
    if (!over) {
      acc += dt;
      while (acc >= STEP) { Engine.update(engine, STEP); acc -= STEP; }

      // 오래 떠 있던 천체가 위험선을 넘어 있으면 시간을 재요
      let danger = false;
      for (const b of Composite.allBodies(world)) {
        if (b.label === 'planet' && now - b.born > 1200 && b.position.y - b.circleRadius < DANGER_Y) { danger = true; break; }
      }
      dangerTime = danger ? dangerTime + dt : 0;
      if (dangerTime > 2000) gameOver();
    }

    for (const fx of effects) {
      if (fx.kind === 'dot') { fx.x += fx.vx; fx.y += fx.vy; fx.vy += 0.05; fx.life -= 0.025; }
      else { fx.y -= 0.4; fx.life -= 0.009; }
    }
    effects = effects.filter(fx => fx.life > 0);

    draw(now);
    requestAnimationFrame(loop);
  }

  fit();
  reset();
  loadRank();
  requestAnimationFrame(loop);
})();
