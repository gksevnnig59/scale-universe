// 이모지 대신 쓰는 직접 그린 그림(SVG). 항목 이름으로 찾아요.
// DB에 image_path 사진이 있으면 사진이 우선이고, 여기에 없는 항목은 이모지로 보여요.
window.ScaleArt = (function () {
  let uid = 0;
  const id = p => `${p}${++uid}`;
  const rng = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const svg = body => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

  // 바깥으로 퍼지는 빛
  function glow(color, r = 98, from = 0.3, op = 0.55) {
    const g = id('gl');
    return `<defs><radialGradient id="${g}"><stop offset="${from}" stop-color="${color}" stop-opacity="${op}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="${r}" fill="url(#${g})"/>`;
  }
  // 입체감 있는 공
  function ball(cx, cy, r, light, dark) {
    const g = id('bl');
    return `<defs><radialGradient id="${g}" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${g})"/>`;
  }
  // 행성·별용 큰 구: 표면 무늬(extra)를 구 안에만 그리고 그림자를 덮어요
  function sphere({ light, mid, dark, r = 70, glowColor, extra = '' }) {
    const g = id('sp'), c = id('cl'), s = id('sh');
    return (glowColor ? glow(glowColor) : '') +
      `<defs>
        <radialGradient id="${g}" cx="36%" cy="32%" r="72%"><stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
        <radialGradient id="${s}" cx="72%" cy="74%" r="70%"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".65" stop-color="#000" stop-opacity="0"/></radialGradient>
        <clipPath id="${c}"><circle cx="100" cy="100" r="${r}"/></clipPath>
      </defs>
      <circle cx="100" cy="100" r="${r}" fill="url(#${g})"/>
      <g clip-path="url(#${c})">${extra}<circle cx="100" cy="100" r="${r}" fill="url(#${s})"/></g>`;
  }
  // 나선 은하: 점을 두 팔 모양으로 흩뿌려요
  function spiral(seed, arm, core, transform = '') {
    const r = rng(seed);
    let dots = '';
    for (let i = 0; i < 460; i++) {
      const a = i % 2, t = Math.pow(r(), 0.8);
      const ang = a * Math.PI + t * 3.4 * Math.PI + (r() - 0.5) * 0.7;
      const rad = 8 + t * 86;
      const x = 100 + Math.cos(ang) * rad + (r() - 0.5) * 12 * t;
      const y = 100 + Math.sin(ang) * rad + (r() - 0.5) * 12 * t;
      dots += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.5 + r() * 1.5).toFixed(2)}" fill="${arm}" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`;
    }
    const g = id('co');
    return `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${core}" stop-opacity=".9"/><stop offset="1" stop-color="${core}" stop-opacity="0"/></radialGradient></defs>
      <g transform="${transform}">${glow(arm, 96, 0.05, 0.25)}${dots}<circle cx="100" cy="100" r="30" fill="url(#${g})"/></g>`;
  }
  // 거미줄 같은 우주 거대 구조
  function web(seed, color, n = 70) {
    const r = rng(seed), pts = [];
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 82;
      pts.push([100 + Math.cos(a) * d, 100 + Math.sin(a) * d]);
    }
    let lines = '', dots = '';
    pts.forEach((p, i) => {
      const near = pts.map((q, j) => [j, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2]).sort((x, y) => x[1] - y[1]).slice(1, 3);
      near.forEach(([j]) => { if (j > i) lines += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${pts[j][0].toFixed(1)}" y2="${pts[j][1].toFixed(1)}"/>`; });
      dots += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(1 + r() * 2.2).toFixed(1)}"/>`;
    });
    return `<g stroke="${color}" stroke-opacity=".35" stroke-width="1">${lines}</g><g fill="${color}">${dots}</g>`;
  }

  const A = {
    '쿼크': () => svg(glow('#ff5c8a', 98, 0.1, 0.5) + glow('#5ce1ff', 70, 0.1, 0.5) +
      ball(100, 100, 26, '#ffffff', '#b9a8ff') +
      `<g fill="none" stroke-width="3" stroke-linecap="round" opacity=".8">
        <path d="M100 52a48 48 0 0 1 42 25" stroke="#ff5c8a"/><path d="M146 118a48 48 0 0 1-37 30" stroke="#4be37a"/><path d="M68 140a48 48 0 0 1-15-46" stroke="#5c9dff"/></g>`),

    '양성자': () => svg(glow('#ffb35c', 96, 0.2, 0.35) +
      `<circle cx="100" cy="100" r="74" fill="#ffd9a8" fill-opacity=".18" stroke="#ffc685" stroke-opacity=".6" stroke-width="2"/>
       <g fill="none" stroke="#fff3c4" stroke-width="2" opacity=".7">
        <path d="M100 66 q8 10 0 20 q-8 10 0 20 q8 10 0 20" transform="rotate(-30 100 100)"/>
        <path d="M100 66 q8 10 0 20 q-8 10 0 20 q8 10 0 20" transform="rotate(90 100 100)"/>
        <path d="M100 66 q8 10 0 20 q-8 10 0 20 q8 10 0 20" transform="rotate(210 100 100)"/></g>` +
      ball(100, 62, 20, '#ffb3c6', '#e0284f') + ball(67, 120, 20, '#b8ffcc', '#1fa34a') + ball(133, 120, 20, '#b8d4ff', '#2457d6')),

    '수소 원자': () => svg(glow('#6fb6ff', 96, 0, 0.55) +
      `<ellipse cx="100" cy="100" rx="78" ry="30" fill="none" stroke="#bfe0ff" stroke-opacity=".5" stroke-width="1.5" transform="rotate(-25 100 100)"/>` +
      ball(100, 100, 12, '#ffd0d0', '#d93030') + ball(166, 70, 7, '#ffffff', '#4f9cff')),

    '물 분자': () => svg(
      `<g stroke="#e9eef7" stroke-width="12" stroke-linecap="round"><line x1="100" y1="88" x2="58" y2="138"/><line x1="100" y1="88" x2="142" y2="138"/></g>` +
      ball(58, 138, 28, '#ffffff', '#b8c4d6') + ball(142, 138, 28, '#ffffff', '#b8c4d6') + ball(100, 88, 44, '#ff9a9a', '#c4161c')),

    '리보솜': () => svg(ball(100, 82, 56, '#e9d9ff', '#8a5fd6') + ball(104, 142, 38, '#fff1c9', '#d9a031') +
      `<path d="M30 118 C70 100 130 140 176 112" fill="none" stroke="#ff6f91" stroke-width="5" stroke-linecap="round"/>`),

    '미토콘드리아': () => svg(`<g transform="rotate(-20 100 100)">
      <ellipse cx="100" cy="100" rx="86" ry="48" fill="#ff8a5c"/><ellipse cx="100" cy="100" rx="76" ry="38" fill="#ffc49e"/>
      <path d="M32 100 l10 -26 l10 52 l10 -52 l10 52 l10 -52 l10 52 l10 -52 l10 52 l10 -52 l10 52 l10 -52 l10 52 l10 -26" fill="none" stroke="#e0552f" stroke-width="5" stroke-linejoin="round"/>
      <ellipse cx="100" cy="100" rx="86" ry="48" fill="none" stroke="#c8431f" stroke-width="3"/></g>`),

    '대장균': () => {
      const g = id('ec');
      return svg(`<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8f29b"/><stop offset="1" stop-color="#5aa832"/></linearGradient></defs>
        <g fill="none" stroke="#7fb85a" stroke-width="2.5" stroke-linecap="round">
         <path d="M150 112 q10 14 22 6 q12 -8 22 6"/><path d="M146 92 q14 -6 20 -20 q6 -14 22 -16"/><path d="M52 112 q-10 14 -22 6 q-12 -8 -22 6"/><path d="M56 90 q-12 -8 -14 -24"/></g>
        <rect x="40" y="70" width="120" height="60" rx="30" fill="url(#${g})" stroke="#4d8f2a" stroke-width="2.5"/>
        <path d="M70 92 q12 -6 24 0 t24 0" fill="none" stroke="#3f7a22" stroke-width="3" stroke-linecap="round" opacity=".6"/>`);
    },

    '적혈구': () => {
      const g = id('rb');
      return svg(`<defs><radialGradient id="${g}"><stop offset="0" stop-color="#8c0f1f"/><stop offset=".45" stop-color="#b8182d"/><stop offset=".82" stop-color="#ec4458"/><stop offset="1" stop-color="#a3132a"/></radialGradient></defs>
        <circle cx="100" cy="100" r="78" fill="url(#${g})"/><ellipse cx="78" cy="66" rx="26" ry="12" fill="#fff" opacity=".18" transform="rotate(-30 78 66)"/>`);
    },

    '사람 세포': () => svg(`<circle cx="100" cy="100" r="84" fill="#ffe1ec" stroke="#f08fb2" stroke-width="5"/>` +
      ball(96, 98, 32, '#c9b5ff', '#6b46c9') + ball(88, 92, 9, '#5a35b0', '#2e1a6b') +
      `<g fill="#ff9a6b" opacity=".85"><ellipse cx="150" cy="96" rx="14" ry="7" transform="rotate(30 150 96)"/><ellipse cx="62" cy="150" rx="13" ry="6" transform="rotate(-20 62 150)"/><ellipse cx="130" cy="150" rx="12" ry="6"/></g>
       <g fill="#7cc6ff"><circle cx="58" cy="62" r="5"/><circle cx="140" cy="56" r="4"/><circle cx="46" cy="104" r="4"/></g>`),

    '코로나바이러스': () => {
      let spikes = '';
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2, x1 = 100 + Math.cos(a) * 58, y1 = 100 + Math.sin(a) * 58, x2 = 100 + Math.cos(a) * 82, y2 = 100 + Math.sin(a) * 82;
        spikes += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/><circle cx="${x2.toFixed(1)}" cy="${y2.toFixed(1)}" r="8"/>`;
      }
      return svg(`<g stroke="#e84a5f" stroke-width="5" fill="#ff6b7d">${spikes}</g>` + ball(100, 100, 62, '#e6edf5', '#8b9bb0') +
        `<g fill="#e84a5f" opacity=".55"><circle cx="82" cy="84" r="5"/><circle cx="118" cy="112" r="6"/><circle cx="96" cy="128" r="4"/><circle cx="126" cy="80" r="4"/></g>`);
    },

    '달': () => svg(sphere({ light: '#f4f4f2', mid: '#bdbdb8', dark: '#6f6f6b', glowColor: '#ffffff', extra:
      `<g fill="#8f8f8a" opacity=".55"><circle cx="76" cy="74" r="14"/><circle cx="122" cy="92" r="9"/><circle cx="92" cy="128" r="18"/><circle cx="140" cy="132" r="7"/><circle cx="62" cy="112" r="6"/></g>
       <g fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="2"><circle cx="76" cy="74" r="14"/><circle cx="92" cy="128" r="18"/></g>` })),

    '지구': () => svg(sphere({ light: '#8fd3ff', mid: '#2f7fd8', dark: '#0d2f73', glowColor: '#6ec3ff', extra:
      `<g fill="#4fb36a"><path d="M52 60 q22 -18 46 -6 q12 14 -6 26 q-10 14 -2 30 q-6 16 -22 6 q-18 -12 -14 -30 q-12 -12 -2 -26z"/>
        <path d="M118 84 q20 -10 36 6 q10 18 -4 32 q-8 22 -26 18 q-12 -14 -4 -28 q-14 -12 -2 -28z"/><path d="M84 150 q16 -6 28 4 q-4 12 -18 12 q-12 -4 -10 -16z"/></g>
       <g fill="#ffffff" opacity=".65"><ellipse cx="96" cy="46" rx="34" ry="6"/><ellipse cx="140" cy="140" rx="26" ry="5"/><ellipse cx="60" cy="128" rx="18" ry="4"/></g>` })),

    '태양': () => {
      const r = rng(3); let g = '';
      for (let i = 0; i < 70; i++) g += `<circle cx="${(30 + r() * 140).toFixed(1)}" cy="${(30 + r() * 140).toFixed(1)}" r="${(2 + r() * 5).toFixed(1)}" fill="#fff6b0" opacity="${(0.15 + r() * 0.3).toFixed(2)}"/>`;
      return svg(glow('#ffb12e', 100, 0.45, 0.7) + sphere({ light: '#fff7c2', mid: '#ffc233', dark: '#f06a10', r: 66, extra: g }));
    },

    '베텔게우스': () => {
      const r = rng(9); let g = '';
      for (let i = 0; i < 26; i++) g += `<circle cx="${(30 + r() * 140).toFixed(1)}" cy="${(30 + r() * 140).toFixed(1)}" r="${(6 + r() * 16).toFixed(1)}" fill="#ffcf8a" opacity="${(0.1 + r() * 0.25).toFixed(2)}"/>`;
      return svg(glow('#ff5a2e', 100, 0.5, 0.6) + sphere({ light: '#ffc88a', mid: '#ff6a2e', dark: '#9e1d10', r: 70, extra: g }));
    },

    '태양계': () => {
      const orbits = [22, 34, 46, 58, 72, 82, 90, 97];
      const colors = ['#b5a69a', '#e8c37a', '#5aa9ff', '#e0623a', '#e3b98a', '#e9d39a', '#9fe3ef', '#5b7cff'];
      let o = '', p = '';
      orbits.forEach((rr, i) => {
        o += `<ellipse cx="100" cy="100" rx="${rr}" ry="${rr * 0.42}"/>`;
        const a = i * 1.9 + 0.6;
        p += `<circle cx="${(100 + Math.cos(a) * rr).toFixed(1)}" cy="${(100 + Math.sin(a) * rr * 0.42).toFixed(1)}" r="${i === 4 ? 4.5 : i === 5 ? 4 : 2.6}" fill="${colors[i]}"/>`;
      });
      return svg(`<g fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="1">${o}</g>` + glow('#ffc233', 22, 0.2, 0.9) + ball(100, 100, 9, '#fff7c2', '#ff9a1a') + p);
    },

    '오리온 대성운': () => {
      const r = rng(21); let blobs = '', stars = '';
      const cols = ['#ff6fa8', '#ff9a5c', '#5ce1d8', '#b07cff', '#ff6fa8'];
      for (let i = 0; i < 9; i++) {
        const g = id('nb'), c = cols[i % cols.length];
        blobs += `<defs><radialGradient id="${g}"><stop offset="0" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
          <ellipse cx="${(60 + r() * 80).toFixed(1)}" cy="${(60 + r() * 80).toFixed(1)}" rx="${(30 + r() * 40).toFixed(1)}" ry="${(20 + r() * 30).toFixed(1)}" fill="url(#${g})" transform="rotate(${(r() * 180).toFixed(0)} 100 100)"/>`;
      }
      for (let i = 0; i < 40; i++) stars += `<circle cx="${(10 + r() * 180).toFixed(1)}" cy="${(10 + r() * 180).toFixed(1)}" r="${(0.5 + r() * 1.6).toFixed(1)}" fill="#fff"/>`;
      return svg(blobs + glow('#ffffff', 16, 0, 0.9) + stars);
    },

    '수성': () => svg(sphere({ light: '#e6dccf', mid: '#a39384', dark: '#4a4039', glowColor: '#d8c8b8', extra:
      `<g fill="#6f6257" opacity=".45"><circle cx="72" cy="76" r="11"/><circle cx="118" cy="70" r="7"/><circle cx="96" cy="118" r="15"/><circle cx="140" cy="122" r="9"/><circle cx="60" cy="128" r="6"/><circle cx="128" cy="96" r="4"/></g>` })),

    '금성': () => svg(sphere({ light: '#fff6d8', mid: '#eac77c', dark: '#9a6a24', glowColor: '#ffdc8f', extra:
      `<g fill="none" stroke="#fff3cf" stroke-width="7" stroke-linecap="round" opacity=".45"><path d="M30 80 q40 -18 80 0 t80 0"/><path d="M26 112 q40 18 80 0 t80 0"/><path d="M40 146 q34 -12 68 0 t68 0"/></g>` })),

    '화성': () => svg(sphere({ light: '#ffb48f', mid: '#d9572d', dark: '#7a2210', glowColor: '#ff7a4a', extra:
      `<g fill="#9c3214" opacity=".5"><path d="M48 96 q20 -14 40 -2 q8 16 -10 22 q-20 2 -30 -20z"/><path d="M110 120 q24 -10 40 6 q-6 18 -26 14 q-14 -6 -14 -20z"/></g>
       <ellipse cx="100" cy="36" rx="28" ry="8" fill="#fff" opacity=".85"/>` })),

    '목성': () => svg(sphere({ light: '#fbe9cc', mid: '#d9a66e', dark: '#7d5230', glowColor: '#f0c48f', extra:
      `<g transform="rotate(-8 100 100)">
        <rect x="20" y="58" width="160" height="12" fill="#b77a45" opacity=".7"/><rect x="20" y="80" width="160" height="8" fill="#f6dcb4" opacity=".8"/>
        <rect x="20" y="98" width="160" height="16" fill="#a86a3a" opacity=".65"/><rect x="20" y="124" width="160" height="9" fill="#f3d3a6" opacity=".8"/>
        <rect x="20" y="142" width="160" height="12" fill="#b9814d" opacity=".6"/>
        <ellipse cx="128" cy="120" rx="16" ry="9" fill="#c4452c" opacity=".9"/></g>` })),

    '토성': () => {
      const ring = front => `<g transform="rotate(-18 100 100)" fill="none" stroke-linecap="round">
        ${front
          ? `<path d="M8 100 A92 24 0 0 0 192 100" stroke="#ecd7a0" stroke-width="10"/><path d="M22 100 A78 19 0 0 0 178 100" stroke="#c4a35a" stroke-width="5"/>`
          : `<ellipse cx="100" cy="100" rx="92" ry="24" stroke="#ecd7a0" stroke-width="10" opacity=".85"/><ellipse cx="100" cy="100" rx="78" ry="19" stroke="#c4a35a" stroke-width="5" opacity=".85"/>`}</g>`;
      return svg(ring(false) + sphere({ light: '#fff2c8', mid: '#e3c27a', dark: '#8f6c2e', r: 52, glowColor: '#f3d88f', extra:
        `<g opacity=".5"><rect x="40" y="78" width="120" height="8" fill="#c9a35a"/><rect x="40" y="104" width="120" height="10" fill="#b8914a"/><rect x="40" y="126" width="120" height="6" fill="#d9b672"/></g>` }) + ring(true));
    },

    '천왕성': () => svg(sphere({ light: '#e8fcff', mid: '#8fdbe6', dark: '#2f7f99', glowColor: '#9feaf5' }) +
      `<ellipse cx="100" cy="100" rx="16" ry="92" fill="none" stroke="#d6f6fb" stroke-opacity=".5" stroke-width="3" transform="rotate(12 100 100)"/>`),

    '해왕성': () => svg(sphere({ light: '#a5c6ff', mid: '#3a62e0', dark: '#132a80', glowColor: '#5b84ff', extra:
      `<ellipse cx="112" cy="104" rx="18" ry="10" fill="#0f2370" opacity=".7"/><path d="M60 76 q30 -8 60 0" stroke="#e6efff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>
       <path d="M86 138 q24 -6 48 0" stroke="#e6efff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>` })),

    '명왕성': () => svg(sphere({ light: '#f7e8d6', mid: '#c9a585', dark: '#5e4330', glowColor: '#e8d2b8', extra:
      `<g fill="#7a5a40" opacity=".45"><circle cx="64" cy="82" r="16"/><circle cx="84" cy="142" r="12"/></g>
       <path d="M114 104 c-8 -16 12 -26 22 -12 c10 -14 30 -4 22 12 c-6 12 -22 22 -22 30 c0 -8 -16 -18 -22 -30z" fill="#fff6ea" opacity=".9"/>` })),

    '은하수': () => svg(spiral(7, '#cfdcff', '#fff0c8')),
    '안드로메다 은하': () => svg(spiral(13, '#ffd9b0', '#fff6e0', 'rotate(-35 100 100) translate(0 55) scale(1 0.45)')),
    '라니아케아 초은하단': () => svg(glow('#ffcf6e', 96, 0, 0.25) + web(5, '#ffd88a')),
    '관측 가능한 우주': () => {
      const g = id('cmb');
      return svg(`<defs><radialGradient id="${g}"><stop offset="0" stop-color="#2a1d6e"/><stop offset=".85" stop-color="#140f3d"/><stop offset="1" stop-color="#ff9a5c" stop-opacity=".9"/></radialGradient></defs>
        <circle cx="100" cy="100" r="92" fill="url(#${g})"/>` + web(11, '#9fd0ff', 110));
    }
  };

  return { get: name => (A[name] ? A[name]() : null) };
})();
