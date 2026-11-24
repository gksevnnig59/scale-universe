(async function () {
  const stage = document.getElementById('stage');
  const tip = document.getElementById('tip');
  const slider = document.getElementById('slider');
  const expEl = document.getElementById('exp');
  const hint = document.getElementById('hint');

  const MIN_Z = -18;   // 쿼크 근처
  const MAX_Z = 27;    // 관측 가능한 우주 근처
  let z = MIN_Z;       // 지금 화면의 크기 (log10 미터)
  let target = MIN_Z;  // 휠을 돌린 목표 값 (부드럽게 따라감)

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  let objects = [];
  try {
    const res = await fetch('/api/objects');
    if (!res.ok) throw new Error('응답 오류');
    objects = await res.json();
  } catch (err) {
    hint.textContent = '데이터를 불러오지 못했어요. DB 연결을 확인해 주세요.';
    return;
  }

  // ----- 항목마다 요소 만들기 -----
  for (const o of objects) {
    const el = document.createElement('div');
    el.className = 'obj';
    el.style.zIndex = Math.round(1000 - o.size_exp * 10); // 작은 것이 위로

    const emoji = document.createElement('span');
    emoji.textContent = o.emoji || '●';
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = o.name_ko;
    el.append(emoji, name);

    if (o.image_path) {            // 이미지가 실제로 있으면 이모지를 바꿔 끼움
      const img = new Image();
      img.alt = o.name_ko;
      img.onload = () => emoji.replaceWith(img);
      img.src = o.image_path;
    }

    el.addEventListener('mouseenter', e => showTip(o, e));
    el.addEventListener('mousemove', moveTip);
    el.addEventListener('mouseleave', () => { tip.hidden = true; });

    stage.appendChild(el);
    o.el = el;
  }

  // ----- 마우스를 올리면 설명 -----
  function showTip(o, e) {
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
    moveTip(e);
  }
  function moveTip(e) {
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = clamp(e.clientX + 16, 8, innerWidth - w - 8) + 'px';
    tip.style.top = clamp(e.clientY + 16, 8, innerHeight - h - 8) + 'px';
  }

  // ----- 화면 그리기: z 값 하나로 모든 크기를 계산 -----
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
      el.style.opacity = op;
      el.style.pointerEvents = op > 0.5 ? 'auto' : 'none';
    }
    expEl.textContent = z.toFixed(1);
    slider.value = z;
  }

  // ----- 입력: 휠, 슬라이더 -----
  function stopHint() { hint.classList.add('gone'); }
  window.addEventListener('wheel', e => {
    e.preventDefault();
    target = clamp(target + e.deltaY * 0.004, MIN_Z, MAX_Z);
    stopHint();
  }, { passive: false });
  slider.addEventListener('input', () => {
    target = parseFloat(slider.value);
    stopHint();
  });

  // ----- 목표 값을 향해 부드럽게 이동 -----
  function tick() {
    const diff = target - z;
    if (Math.abs(diff) > 0.0005) {
      z += diff * 0.15;
      render();
    }
    requestAnimationFrame(tick);
  }
  render();
  tick();
})();
