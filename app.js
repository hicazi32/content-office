/* فريق حسن — isometric voxel office, no dependencies */
'use strict';

const COS = 0.8660254, SIN = 0.5;
const P = (x, y, z) => [(x - y) * COS, (x + y) * SIN - z];

function shade(c, f) {
  let r, g, b;
  if (c[0] === '#') {
    const n = parseInt(c.slice(1), 16);
    r = (n >> 16) & 255; g = (n >> 8) & 255; b = n & 255;
  } else {
    const m = c.match(/\d+/g).map(Number);
    [r, g, b] = m;
  }
  r = Math.min(255, Math.round(r * f));
  g = Math.min(255, Math.round(g * f));
  b = Math.min(255, Math.round(b * f));
  return `rgb(${r},${g},${b})`;
}

/* ---------- agents ---------- */
const AGENTS = {
  trends:     { name: 'وكيل الترندات',  en: 'Trends agent',     color: '#f59e0b', skin: '#e8b98a', hair: '#3b2d20', x: 95,  y: 110, rot: 0 },
  analysis:   { name: 'وكيل التحليل',   en: 'Analysis agent',   color: '#22d3ee', skin: '#c98d5f', hair: '#141210', x: 300, y: 110, rot: 0, plateUp: 1 },
  creative:   { name: 'وكيل الإبداع',   en: 'Creative agent',   color: '#a78bfa', skin: '#8a5a3b', hair: '#0f0c09', x: 505, y: 110, rot: 0 },
  account:    { name: 'مسؤول الحساب',   en: 'Account manager',  color: '#a3e635', skin: '#e8b98a', hair: '#2a1f16', x: 505, y: 190, rot: 0 },
  montage:    { name: 'وكيل المونتاج',   en: 'Editing agent',    color: '#34d399', skin: '#d9a06b', hair: '#4a3220', x: 95,  y: 310, rot: 180 },
  quality:    { name: 'وكيل الجودة',    en: 'Quality agent',    color: '#f472b6', skin: '#e8b98a', hair: '#101010', x: 300, y: 310, rot: 180, plateUp: 1 },
  publishing: { name: 'وكيل النشر',     en: 'Publishing agent', color: '#fb7185', skin: '#b47a4e', hair: '#33241a', x: 505, y: 310, rot: 180 },
  direction:  { name: 'وكيل الإخراج الفني', en: 'Art direction agent', color: '#818cf8', skin: '#c98d5f', hair: '#241a12', x: 230, y: 455, rot: 0, plateUp: 1 },
  manager:    { name: 'المدير العام',    en: 'General manager',  color: '#ffd75e', skin: '#e0a878', hair: '#1c1c22', x: 440, y: 430, rot: 0, big: true },
};

const FALLBACK_STATUS = {
  updated_at: '2026-12-07T13:30:00+03:00',
  agents: {
    trends:     { state: 'active', task: 'مسح الترندات اليومي', last_output: 'تقرير ترندات جاهز لدى المدير', updated_at: '2026-12-07T13:30:00+03:00' },
    analysis:   { state: 'idle', task: 'بانتظار نتائج أول منشور', last_output: 'لم تبدأ مهمة بعد', updated_at: '2026-12-07T13:30:00+03:00' },
    creative:   { state: 'idle', task: 'بانتظار أول بريف', last_output: 'لم تبدأ مهمة بعد', updated_at: '2026-12-07T13:30:00+03:00' },
    montage:    { state: 'idle', task: 'بانتظار أول سكربت', last_output: 'لم تبدأ مهمة بعد', updated_at: '2026-12-07T13:30:00+03:00' },
    direction:  { state: 'idle', task: 'بانتظار أول بريف إخراج', last_output: 'لم تبدأ مهمة بعد', updated_at: '2026-12-07T13:30:00+03:00' },
    quality:    { state: 'idle', task: 'بانتظار أول مسودة', last_output: 'لم تبدأ مهمة بعد', updated_at: '2026-12-07T13:30:00+03:00' },
    publishing: { state: 'idle', task: 'بانتظار اعتماد المنشور الأول', last_output: 'لم تبدأ مهمة بعد', updated_at: '2026-12-07T13:30:00+03:00' },
    account:    { state: 'idle', task: 'بانتظار أول طلب تعديل', last_output: 'لم تبدأ مهمة بعد', updated_at: '2026-12-07T13:30:00+03:00' },
    manager:    { state: 'active', task: 'متابعة سير العمل', last_output: 'تم تشكيل الفريق: ٨ وكلاء + مدير', updated_at: '2026-12-07T13:30:00+03:00' },
  },
};

/* ---------- iso primitives ---------- */
function facePts(list) { return list.map(p => P(p[0], p[1], p[2]).join(',')).join(' '); }

function boxSVG(b) {
  const { x, y, z, w, d, h, c } = b;
  const cls = b.cls ? ` class="${b.cls}"` : '';
  const faces = [
    ['xp', [[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]], shade(c, .80)],
    ['yp', [[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]], shade(c, 1.0)],
    ['top',[[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]], shade(c, 1.18)],
  ];
  return faces.map(([nm, pts, col]) => {
    const fc = b.faceCls && b.faceCls[nm] ? ` class="${b.faceCls[nm]}"` : cls;
    const fill = (b.faceCls && b.faceCls[nm]) ? '' : ` fill="${col}"`;
    return `<polygon points="${facePts(pts)}"${fill}${fc || ''}/>`;
  }).join('');
}

function rotPt(lx, ly, rot) { return rot === 180 ? [-lx, -ly] : [lx, ly]; }

function lbox(ux, uy, rot, lx, ly, lz, w, d, h, c, cls, faceCls) {
  const pts = [rotPt(lx, ly, rot), rotPt(lx + w, ly + d, rot)];
  const wx = ux + Math.min(pts[0][0], pts[1][0]);
  const wy = uy + Math.min(pts[0][1], pts[1][1]);
  return boxSVG({ x: wx, y: wy, z: lz, w, d, h, c, cls, faceCls });
}

/* ---------- workstation ---------- */
function deskUnit(a) {
  const big = !!a.big;
  const W = big ? 150 : 96, D = big ? 62 : 52;
  const deskTop = big ? '#46406b' : '#3a4763';
  const deskSide = big ? '#2c2745' : '#232c42';
  const parts = [];

  // glow spill on floor under the desk
  parts.push({ ord: 0, svg: (() => {
    const [cx, cy] = P(a.x, a.y, 1);
    return `<ellipse class="glowspill" cx="${cx}" cy="${cy}" rx="${W * .8}" ry="${W * .38}" fill="${a.color}" opacity="0"/>`;
  })() });

  // chair
  parts.push({ ord: 1, svg:
    lbox(a.x, a.y, a.rot, -11, 20, 12, 22, 22, 4, '#1b2338') +
    lbox(a.x, a.y, a.rot, -11, 38, 16, 22, 4, 20, '#1b2338') +
    lbox(a.x, a.y, a.rot, -2, 29, 0, 4, 4, 12, '#141a2b')
  });

  // desk: side panels + top
  parts.push({ ord: 2, svg:
    lbox(a.x, a.y, a.rot, -W/2, -D/2, 0, 5, D, 30, deskSide) +
    lbox(a.x, a.y, a.rot, W/2 - 5, -D/2, 0, 5, D, 30, deskSide) +
    lbox(a.x, a.y, a.rot, -W/2, -D/2, 30, W, D, 4, deskTop)
  });

  // keyboard
  parts.push({ ord: 3, svg: lbox(a.x, a.y, a.rot, -13, 6, 34, 26, 10, 2, '#151c2e') });

  // monitor(s)
  const mw = 34;
  const mons = big ? [[-mw - 4], [4]] : [[-mw / 2]];
  let monSVG = '';
  for (const [mx] of mons) {
    monSVG += lbox(a.x, a.y, a.rot, mx + mw/2 - 3, -D/2 + 9, 34, 6, 6, 3, '#0f1420');
    monSVG += lbox(a.x, a.y, a.rot, mx, -D/2 + 4, 37, mw, 4, 22, '#10151f');
    monSVG += lbox(a.x, a.y, a.rot, mx + 1.5, -D/2 + 8.2, 38.5, mw - 3, 1, 19, '#141d2c', null, { yp: 'screen' });
    // blinking cursor on the screen face
    const [curX, curY] = P(a.x + (a.rot === 180 ? -(mx + 6) : mx + 6), a.y + (a.rot === 180 ? -(-D/2 + 9.5) : (-D/2 + 9.5)), 47);
    monSVG += `<rect class="cursor" x="${curX - 1.6}" y="${curY - 3.4}" width="3.2" height="6.8" fill="${a.color}" opacity="0"/>`;
  }
  parts.push({ ord: 4, svg: monSVG });

  // mug
  parts.push({ ord: 5, svg: lbox(a.x, a.y, a.rot, W/2 - 16, 2, 34, 7, 7, 8, a.color) });

  // character
  const torso = shade(a.color, .72);
  const hair = a.hair || '#241a12';
  let charSVG =
    lbox(a.x, a.y, a.rot, -10, 20, 16, 20, 13, 26, torso, 'torso') +
    lbox(a.x, a.y, a.rot, -11, 19, 41.5, 22, 15, 1.8, shade(a.color, .9), 'collar') +
    `<g class="armL">` +
      lbox(a.x, a.y, a.rot, -9, 8, 34, 4.5, 15, 4, torso) +
      lbox(a.x, a.y, a.rot, -9, 5, 34, 4.5, 3.5, 3.5, a.skin) +
    `</g>` +
    `<g class="armR">` +
      lbox(a.x, a.y, a.rot, 4.5, 8, 34, 4.5, 15, 4, torso) +
      lbox(a.x, a.y, a.rot, 4.5, 5, 34, 4.5, 3.5, 3.5, a.skin) +
    `</g>` +
    lbox(a.x, a.y, a.rot, -7.5, 19, 44, 15, 15, 14, a.skin, 'head') +
    lbox(a.x, a.y, a.rot, -8, 18.5, 56.5, 16, 16, 3, hair, 'hair');
  if (a.rot === 0) {
    // seen from behind: hair down the back of the head
    charSVG += lbox(a.x, a.y, a.rot, -7.5, 33, 46, 15, 1.5, 11, hair, 'hairback');
  } else {
    // facing the viewer: eyes
    charSVG += lbox(a.x, a.y, a.rot, -5, 17.9, 50, 2.6, 1.2, 2.6, '#17110c', 'eyeL') +
               lbox(a.x, a.y, a.rot, 2.4, 17.9, 50, 2.6, 1.2, 2.6, '#17110c', 'eyeR');
  }
  parts.push({ ord: 6, svg: `<g class="char">${charSVG}</g>` });

  // typing dots above head
  const [tx, ty] = P(a.x, a.y + (a.rot === 180 ? -26 : 26), 76);
  parts.push({ ord: 7, svg: `<g class="typing" transform="translate(${tx},${ty})">
    <circle class="t1" cx="-8" cy="0" r="2.4"/><circle class="t2" cx="0" cy="0" r="2.4"/><circle class="t3" cx="8" cy="0" r="2.4"/>
  </g>` });

  // hit area over the desk footprint
  parts.push({ ord: 9, svg: (() => {
    const c1 = P(a.x - W/2 - 12, a.y - D/2 - 12, 0), c2 = P(a.x + W/2 + 12, a.y - D/2 - 12, 0),
          c3 = P(a.x + W/2 + 12, a.y + D/2 + 52, 0), c4 = P(a.x - W/2 - 12, a.y + D/2 + 52, 0);
    return `<g class="hit" data-key=""><polygon points="${c1} ${c2} ${c3} ${c4}" fill="#000" fill-opacity="0"/></g>`;
  })() });

  return parts;
}

/* ---------- scenery ---------- */
function plant(x, y) {
  return lbox(x, y, 0, -7, -7, 0, 14, 14, 11, '#8a4b32') +
         lbox(x, y, 0, -9, -9, 11, 18, 18, 9, '#2f7a4d') +
         lbox(x, y, 0, -6.5, -6.5, 20, 13, 13, 8, '#35915c') +
         lbox(x, y, 0, -4.5, -4.5, 28, 9, 9, 7, '#3fa368');
}
function serverRack(x, y) {
  let leds = '';
  for (let i = 0; i < 4; i++) {
    leds += lbox(x, y, 0, -16 + (i % 2) * 8, 14.5, 12 + i * 13, 4, 1.5, 3, '#4ade80', `rack-led ${i % 2 ? 'd2' : 'd3'}`);
  }
  return lbox(x, y, 0, -20, -15, 0, 40, 30, 66, '#161d30') +
         lbox(x, y, 0, -18, 13.5, 4, 36, 1.5, 58, '#0d1322') +
         leds;
}

/* ---------- scene build ---------- */
const svg = document.getElementById('scene');
const platesLayer = document.getElementById('plates');
const FLOOR = { x: -30, y: -30, w: 660, h: 520 };
const WALL_H = 150;
let baseVB = null, vb = null;

function buildScene() {
  let out = `<defs>
    <linearGradient id="floorGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#141d33"/><stop offset="1" stop-color="#0b1120"/>
    </linearGradient>
  </defs>`;

  const fx = FLOOR.x, fy = FLOOR.y, fw = FLOOR.x + FLOOR.w, fh = FLOOR.y + FLOOR.h;

  // back walls (far edges) with neon strips
  out += `<polygon points="${facePts([[fx,fy,0],[fx,fh,0],[fx,fh,WALL_H],[fx,fy,WALL_H]])}" fill="#0e1628"/>`;
  out += `<polygon points="${facePts([[fx,fy,0],[fw,fy,0],[fw,fy,WALL_H],[fx,fy,WALL_H]])}" fill="#131c31"/>`;
  // neon baseboard strips
  out += boxSVG({ x: fx, y: fy, z: 2, w: FLOOR.w, d: 2.5, h: 2.5, c: '#22d3ee', cls: 'neonstrip' });
  out += boxSVG({ x: fx, y: fy, z: 2, w: 2.5, d: FLOOR.h, h: 2.5, c: '#22d3ee', cls: 'neonstrip' });

  // neon sign on back wall, near the corner so it sits over the room
  const [sx, sy] = P(60, fy, 118);
  out += `<g class="neon-sign" transform="translate(${sx},${sy})">
    <text x="0" y="0" font-size="26" font-weight="800" text-anchor="middle" fill="#7deafc">فريق حسن</text>
    <text x="0" y="21" font-size="10" text-anchor="middle" fill="#3d7f8f">HASAN TEAM HQ</text>
  </g>`;

  // wall clock on the left wall
  const [ckx, cky] = P(fx, 170, 100);
  out += `<g transform="translate(${ckx},${cky})">
    <circle r="16" fill="#0b1220" stroke="#2a3a5e" stroke-width="2"/>
    <line x1="0" y1="0" x2="0" y2="-10" stroke="#7deafc" stroke-width="2" stroke-linecap="round">
      <animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="60s" repeatCount="indefinite"/>
    </line>
    <line x1="0" y1="0" x2="7" y2="-5" stroke="#e8eefb" stroke-width="2.4" stroke-linecap="round"/>
  </g>`;

  // floor
  const fc = [P(fx, fy, 0), P(fw, fy, 0), P(fw, fh, 0), P(fx, fh, 0)];
  out += `<polygon points="${fc.join(' ')}" fill="url(#floorGrad)" stroke="#2a3a5e" stroke-opacity=".6" stroke-width="1.5"/>`;

  // floor grid
  let gridLines = '';
  for (let gx = fx + 40; gx < fw; gx += 40) {
    const [x1, y1] = P(gx, fy, 0), [x2, y2] = P(gx, fh, 0);
    gridLines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5f7bd9" stroke-opacity=".07"/>`;
  }
  for (let gy = fy + 40; gy < fh; gy += 40) {
    const [x1, y1] = P(fx, gy, 0), [x2, y2] = P(fw, gy, 0);
    gridLines += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5f7bd9" stroke-opacity=".07"/>`;
  }
  out += gridLines;

  // rug under manager
  const m = AGENTS.manager;
  const rc = [P(m.x - 110, m.y - 75, 0.5), P(m.x + 110, m.y - 75, 0.5), P(m.x + 110, m.y + 90, 0.5), P(m.x - 110, m.y + 90, 0.5)];
  out += `<polygon points="${rc.join(' ')}" fill="#1a1430" fill-opacity=".85" stroke="#ffd75e" stroke-opacity=".18"/>`;

  // painter-ordered renderables
  const items = [];
  items.push({ k: 20, svg: plant(10, 10) });
  items.push({ k: 660, svg: plant(612, 48) });
  items.push({ k: 1030, svg: plant(560, 470) });
  items.push({ k: 60, svg: serverRack(30, 30) });
  items.push({ k: 665, svg: serverRack(575, 90) });

  for (const [key, a] of Object.entries(AGENTS)) {
    for (const part of deskUnit(a)) {
      items.push({ k: (a.x + a.y) + part.ord * 0.01, key, svg: part.svg });
    }
  }
  items.sort((p, q) => p.k - q.k);

  let html = '', openKey = null;
  for (const it of items) {
    if (it.key !== openKey) {
      if (openKey) html += '</g>';
      openKey = it.key;
      if (it.key) {
        const a = AGENTS[it.key];
        html += `<g class="unit" data-key="${it.key}" style="--ac:${a.color}">`;
      }
    }
    html += it.svg;
  }
  if (openKey) html += '</g>';
  out += html;

  svg.innerHTML = out;

  // base viewBox: floor corners + wall top + plate headroom
  const corners = fc.concat([P(fx, fy, WALL_H), P(fx, fh, WALL_H), P(fw, fy, WALL_H)]);
  const xs = corners.map(p => p[0]), ys = corners.map(p => p[1]);
  const minX = Math.min(...xs) - 46, maxX = Math.max(...xs) + 46;
  const minY = Math.min(...ys) - 40, maxY = Math.max(...ys) + 52;
  baseVB = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  // default view: zoomed ~1.35x into the office, biased up to keep the walls/sign visible
  const zf = 1.3;
  const [ccx, ccy] = P(300, 240, 0);
  const zw = baseVB.w / zf, zh = baseVB.h / zf;
  vb = { x: ccx - zw / 2, y: ccy - zh / 2 - zh * 0.16, w: zw, h: zh };
  setVB();

  // wire hit areas
  svg.querySelectorAll('.unit').forEach(g => {
    const key = g.dataset.key;
    const hit = g.querySelector('.hit');
    if (hit) {
      hit.dataset.key = key;
      hit.addEventListener('click', ev => { if (!moved) openSheet(key); });
    }
  });

  // HTML plates
  platesLayer.innerHTML = Object.entries(AGENTS).map(([key, a]) =>
    `<div class="hplate" data-key="${key}" style="--ac:${a.color}">
      <span class="hplate-led"></span>
      <span class="hplate-name">${a.name}</span>
    </div>`).join('');
  platesLayer.querySelectorAll('.hplate').forEach(el =>
    el.addEventListener('click', () => { if (!moved) openSheet(el.dataset.key); }));
  layoutPlates();
}

/* ---------- plates overlay ---------- */
const wrap = document.querySelector('.scene-wrap');
let viewK = 1, viewTx = 0, viewTy = 0;
function worldToScreen(wx, wy, wz) {
  const [px, py] = P(wx, wy, wz);
  const rect = wrap.getBoundingClientRect();
  const scale = Math.min(rect.width / vb.w, rect.height / vb.h);
  const ox = (rect.width - vb.w * scale) / 2, oy = (rect.height - vb.h * scale) / 2;
  const bx = ox + (px - vb.x) * scale, by = oy + (py - vb.y) * scale;
  return [viewK * bx + viewTx, viewK * by + viewTy];
}
function layoutPlates() {
  if (!vb) return;
  platesLayer.querySelectorAll('.hplate').forEach(el => {
    const a = AGENTS[el.dataset.key];
    let z = a.big ? 152 : 108;
    if (a.plateUp) z += 30;
    const ax = a.big ? a.x - 85 : a.x;
    const ay = a.big ? a.y + 10 : a.y;
    const [sx, sy] = worldToScreen(ax, ay, z);
    el.style.transform = `translate(-50%,-100%) translate(${sx}px,${sy}px)`;
  });
}

/* ---------- pan & pinch zoom (GPU-composited CSS transform) ---------- */
let moved = false;
function applyView() {
  svg.style.transform = `translate(${viewTx}px, ${viewTy}px) scale(${viewK})`;
  layoutPlates();
}
(function gestures() {
  const pts = new Map();
  let start = null, downAt = null;
  const mid = () => { const v = [...pts.values()]; return [(v[0][0] + v[1][0]) / 2, (v[0][1] + v[1][1]) / 2]; };
  const dist = () => { const v = [...pts.values()]; return Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]); };

  wrap.addEventListener('pointerdown', e => {
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    moved = false;
    downAt = [e.clientX, e.clientY];
    start = { k: viewK, tx: viewTx, ty: viewTy, d: pts.size === 2 ? dist() : 0, m: pts.size === 2 ? mid() : null };
  });
  wrap.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId) || !start) return;
    const prev = pts.get(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 9) moved = true;
    if (pts.size === 1) {
      viewTx += e.clientX - prev[0];
      viewTy += e.clientY - prev[1];
      applyView();
    } else if (pts.size === 2 && start.d) {
      const r = wrap.getBoundingClientRect();
      const k2 = Math.min(3.5, Math.max(1, start.k * dist() / start.d));
      const m = mid();
      const sm = [m[0] - r.left, m[1] - r.top];
      const sm0 = [start.m[0] - r.left, start.m[1] - r.top];
      viewK = k2;
      viewTx = sm[0] - (sm0[0] - start.tx) * (k2 / start.k);
      viewTy = sm[1] - (sm0[1] - start.ty) * (k2 / start.k);
      applyView();
    }
  });
  const up = e => { pts.delete(e.pointerId); start = null; setTimeout(() => { moved = false; }, 50); };
  wrap.addEventListener('pointerup', up);
  wrap.addEventListener('pointercancel', up);
  wrap.addEventListener('dblclick', () => { viewK = 1; viewTx = 0; viewTy = 0; applyView(); });
})();

function setVB() {
  svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  layoutPlates();
}
window.addEventListener('resize', layoutPlates);

/* ---------- status ---------- */
let STATUS = FALLBACK_STATUS;
const AR_DIGITS = s => String(s).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

function fmtTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });
  } catch { return '—'; }
}
function trunc(s, n) { s = s || ''; return s.length > n ? s.slice(0, n - 1) + '…' : s; }

function applyStatus(data) {
  STATUS = data;
  let active = 0;
  for (const [key] of Object.entries(AGENTS)) {
    const st = (data.agents && data.agents[key]) || { state: 'idle', task: '—' };
    const on = st.state === 'active';
    if (on) active++;
    const g = svg.querySelector(`.unit[data-key="${key}"]`);
    if (g) g.classList.toggle('active', on);
    const plate = platesLayer.querySelector(`.hplate[data-key="${key}"]`);
    if (plate) plate.classList.toggle('active', on);
  }
  document.getElementById('active-count').textContent = AR_DIGITS(active);
  const upd = data.updated_at ? fmtTime(data.updated_at) : '—';
  const stale = data.updated_at && (Date.now() - new Date(data.updated_at).getTime()) > 3 * 3600e3;
  document.getElementById('hud-sub').textContent = stale ? `آخر تحديث: ${upd} (قديمة)` : `آخر تحديث: ${upd}`;

  // live feed of latest outputs
  const lines = Object.entries(AGENTS).map(([key, a]) => {
    const st = (data.agents && data.agents[key]) || {};
    return `<div class="feed-line" style="--fc:${a.color}">
      <span class="f-led"></span><span class="f-name">${a.name}</span>
      <span class="f-out">${st.last_output || '—'}</span></div>`;
  });
  document.getElementById('feed-track').innerHTML = lines.join('') + lines.join('');
}

async function poll() {
  try {
    const r = await fetch('status.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    applyStatus(await r.json());
  } catch (e) {
    const t = document.getElementById('toast');
    t.textContent = 'تعذّر تحديث الحالة — تُعرض آخر بيانات معروفة';
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 3500);
  }
}

/* ---------- bottom sheet ---------- */
const sheet = document.getElementById('sheet'), overlay = document.getElementById('sheet-overlay');
function openSheet(key) {
  const a = AGENTS[key];
  const st = (STATUS.agents && STATUS.agents[key]) || { state: 'idle', task: '—', last_output: '—' };
  const on = st.state === 'active';
  document.getElementById('sheet-role').textContent = a.name;
  document.getElementById('sheet-role').style.color = a.color;
  document.getElementById('sheet-key').textContent = a.en;
  const pill = document.getElementById('sheet-state');
  pill.textContent = on ? '● يعمل الآن' : '○ خامل';
  pill.className = 'state-pill ' + (on ? 'on' : 'off');
  document.getElementById('sheet-task').textContent = st.task || '—';
  document.getElementById('sheet-output').textContent = st.last_output || '—';
  document.getElementById('sheet-updated').textContent = st.updated_at ? fmtTime(st.updated_at) : '—';
  sheet.classList.remove('hidden');
  overlay.classList.remove('hidden');
}
function closeSheet() { sheet.classList.add('hidden'); overlay.classList.add('hidden'); }
overlay.addEventListener('click', closeSheet);
document.getElementById('sheet-close').addEventListener('click', closeSheet);

/* ---------- clock ---------- */
function tickClock() {
  document.getElementById('clock').textContent =
    new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
}

buildScene();
applyStatus(FALLBACK_STATUS);
poll();
setInterval(poll, 15000);
tickClock();
setInterval(tickClock, 20000);
