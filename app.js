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
  trends:     { name: 'وكيل الترندات',  en: 'Trends agent',     color: '#f59e0b', skin: '#e8b98a', hair: '#3b2d20', x: 95,  y: 110, rot: 0, hairStyle: 'buzz' },
  analysis:   { name: 'وكيل التحليل',   en: 'Analysis agent',   color: '#22d3ee', skin: '#c98d5f', hair: '#141210', x: 300, y: 110, rot: 0, plateUp: 1, hairStyle: 'cap', glasses: 1 },
  creative:   { name: 'وكيل الإبداع',   en: 'Creative agent',   color: '#a78bfa', skin: '#8a5a3b', hair: '#0f0c09', x: 505, y: 110, rot: 0, hairStyle: 'full', headphones: 1 },
  account:    { name: 'مسؤول الحساب',   en: 'Account manager',  color: '#a3e635', skin: '#e8b98a', hair: '#2a1f16', x: 505, y: 190, rot: 0, hairStyle: 'cap' },
  montage:    { name: 'وكيل المونتاج',   en: 'Editing agent',    color: '#34d399', skin: '#d9a06b', hair: '#4a3220', x: 95,  y: 310, rot: 180, hairStyle: 'cap', headphones: 1 },
  quality:    { name: 'وكيل الجودة',    en: 'Quality agent',    color: '#f472b6', skin: '#e8b98a', hair: '#101010', x: 300, y: 310, rot: 180, plateUp: 1, hairStyle: 'bun', glasses: 1 },
  publishing: { name: 'وكيل النشر',     en: 'Publishing agent', color: '#fb7185', skin: '#b47a4e', hair: '#33241a', x: 505, y: 310, rot: 180, hairStyle: 'full' },
  direction:  { name: 'وكيل الإخراج الفني', en: 'Art direction agent', color: '#818cf8', skin: '#c98d5f', hair: '#241a12', x: 230, y: 455, rot: 0, plateUp: 1, hairStyle: 'buzz' },
  manager:    { name: 'المدير العام',    en: 'General manager',  color: '#ffd75e', skin: '#e0a878', hair: '#1c1c22', x: 440, y: 430, rot: 0, big: true, hairStyle: 'full' },
};

/* ---------- second company (ghost): same layout, empty desks ---------- */
const GHOST_TX = 1150; // screen-space shift: sits to the right of Hasan's office
const GHOST = {};
for (const [k, a] of Object.entries(AGENTS)) {
  GHOST['g_' + k] = Object.assign({}, a, {
    name: a.big ? 'مكتب المدير — شاغر' : 'مكتب شاغر',
    en: a.big ? 'Manager desk — vacant' : 'Vacant desk',
    empty: true, dx: GHOST_TX,
  });
}
const ALLA = Object.assign({}, AGENTS, GHOST);

const FALLBACK_STATUS = {
  updated_at: '2026-12-08T22:30:00+03:00',
  agents: {
    trends:     { state: 'active', task: 'مسح الترندات اليومي', last_output: 'تقرير ترندات جاهز لدى المدير', updated_at: '2026-12-07T13:30:00+03:00' },
    analysis:   { state: 'idle', task: 'بانتظار نتائج أول منشور', last_output: 'ترتيب المواضيع الخمسة جاهز', updated_at: '2026-12-07T13:30:00+03:00' },
    creative:   { state: 'idle', task: 'بانتظار أول بريف', last_output: '5 سكريبتات معتمدة من المستخدم', updated_at: '2026-12-07T13:30:00+03:00',
                  scheduled: { count: 4, titles: ['ريل ٢ — سكريبت معتمد', 'ريل ٣ — سكريبت معتمد', 'ريل ٤ — سكريبت معتمد', 'ريل ٥ — سكريبت معتمد'] } },
    montage:    { state: 'active', task: 'بناء الريلات 2-5 بنفس أسلوب ريل 1 المعتمد', last_output: 'ريل 1 المعتمد جاهز', updated_at: '2026-12-07T16:29:00+03:00',
                  last_edit: 'ريل ١ v6 — النسخة المعتمدة',
                  scheduled: { count: 4, titles: ['ريل ٢ — قيد الإنتاج', 'ريل ٣ — قيد الإنتاج', 'ريل ٤ — قيد الإنتاج', 'ريل ٥ — قيد الإنتاج'] } },
    direction:  { state: 'idle', task: 'بانتظار أول بريف إخراج', last_output: 'سلّم شخصية كاملة الجسم ب4 وضعيات + 4 حالات فم بمنظرين', updated_at: '2026-12-07T16:27:00+03:00' },
    quality:    { state: 'active', task: 'مراجعة الريلات 2-5 عند وصولها', last_output: 'مراجعة ريل 1 v6 الشاملة', updated_at: '2026-12-07T16:29:00+03:00' },
    publishing: { state: 'active', task: 'نشر الريلات المجدولة على المنصات', last_output: 'نشر ريل 1 على فيسبوك', updated_at: '2026-12-07T16:30:00+03:00',
                  last_published: 'ريل ١ — فيسبوك (٧ كانون الأول ٢٠٢٦)' },
    account:    { state: 'idle', task: 'بانتظار أول طلب تعديل', last_output: 'انضم للفريق: مسؤول تعديلات وحذف المنشورات وإعدادات الصفحة', updated_at: '2026-12-07T19:33:00+03:00' },
    manager:    { state: 'active', task: 'متابعة الإنتاج الكامل بعد اعتماد النموذج', last_output: 'ريل 1 النموذج اعتُمد من حسن', updated_at: '2026-12-07T16:29:00+03:00',
                  scheduled: { count: 4, titles: ['ريل ٢ — قيد الإنتاج', 'ريل ٣ — قيد الإنتاج', 'ريل ٤ — قيد الإنتاج', 'ريل ٥ — قيد الإنتاج'] } },
  },
  platforms: {
    facebook:  { name: 'فيسبوك',   posts: 6, views: null, audience: 2, note: '٣ ريلات + منشورات تعريفية' },
    tiktok:    { name: 'تيك توك',   posts: 0, views: null, audience: 0, note: 'بانتظار أول نشر' },
    instagram: { name: 'إنستغرام', posts: 0, views: null, audience: 0, note: 'حساب جديد' },
    x:         { name: 'إكس',      posts: 0, views: null, audience: 0, note: 'حساب جديد' },
    threads:   { name: 'ثريدز',    posts: 0, views: null, audience: 0, note: 'حساب جديد' },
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
  const deskTop = big ? '#dfe4ee' : '#e8ecf3';
  const deskSide = '#14151b';
  const parts = [];

  // glow spill on floor under the desk
  parts.push({ ord: 0, svg: (() => {
    const [cx, cy] = P(a.x, a.y, 1);
    return `<ellipse class="glowspill" cx="${cx}" cy="${cy}" rx="${W * .8}" ry="${W * .38}" fill="${a.color}" opacity="0"/>`;
  })() });

  // chair (with armrests)
  parts.push({ ord: 1, svg:
    lbox(a.x, a.y, a.rot, -11, 20, 12, 22, 22, 4, '#20222e') +
    lbox(a.x, a.y, a.rot, -11, 38, 16, 22, 4, 20, '#20222e') +
    lbox(a.x, a.y, a.rot, -13, 22, 16, 2.6, 14, 7, '#181a24') +
    lbox(a.x, a.y, a.rot, 10.4, 22, 16, 2.6, 14, 7, '#181a24') +
    lbox(a.x, a.y, a.rot, -2, 29, 0, 4, 4, 12, '#14151d')
  });

  // desk: side panels + top
  parts.push({ ord: 2, svg:
    lbox(a.x, a.y, a.rot, -W/2, -D/2, 0, 5, D, 30, deskSide) +
    lbox(a.x, a.y, a.rot, W/2 - 20, -D/2, 0, 20, D, 30, deskSide) +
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
    monSVG += lbox(a.x, a.y, a.rot, mx, -D/2 + 4, 37, mw, 4, 22, '#08090d');
    monSVG += lbox(a.x, a.y, a.rot, mx + 1.5, -D/2 + 8.2, 38.5, mw - 3, 1, 19, '#1a2a55', null, { yp: 'screen' });
    // blinking cursor on the screen face
    const [curX, curY] = P(a.x + (a.rot === 180 ? -(mx + 6) : mx + 6), a.y + (a.rot === 180 ? -(-D/2 + 9.5) : (-D/2 + 9.5)), 47);
    monSVG += `<rect class="cursor" x="${curX - 1.6}" y="${curY - 3.4}" width="3.2" height="6.8" fill="${a.color}" opacity="0"/>`;
  }
  parts.push({ ord: 4, svg: monSVG });

  // mug
  parts.push({ ord: 5, svg: lbox(a.x, a.y, a.rot, W/2 - 16, 2, 34, 7, 7, 8, a.color) });

  // papers + notebook
  parts.push({ ord: 5.4, svg:
    lbox(a.x, a.y, a.rot, -W/2 + 9, 8, 34, 13, 10, .8, '#c9d4e8', 'paper') +
    lbox(a.x, a.y, a.rot, -W/2 + 11, 9.5, 34.8, 9, 7, .8, '#e6edf9', 'paper') +
    lbox(a.x, a.y, a.rot, W/2 - 15, 12, 34, 9, 12, 1.4, shade(a.color, .5), 'notebook')
  });

  // desk lamp, back-left corner
  parts.push({ ord: 5.6, svg: (() => {
    const g = lbox(a.x, a.y, a.rot, -W/2 + 5, -D/2 + 3, 34, 8, 8, 2, '#1a2236') +
      lbox(a.x, a.y, a.rot, -W/2 + 7.5, -D/2 + 5.5, 36, 3, 3, 12, '#232f4a') +
      lbox(a.x, a.y, a.rot, -W/2 + 4.5, -D/2 + 2.5, 46, 9, 9, 4.5, shade(a.color, .8), 'lampshade');
    const [gx, gy] = P(a.x + (a.rot === 180 ? (W/2 - 9) : (-W/2 + 9)), a.y + (a.rot === 180 ? (D/2 - 7) : (-D/2 + 7)), 35);
    return g + `<ellipse class="lampglow" cx="${gx}" cy="${gy}" rx="17" ry="8"/>`;
  })() });

  // character
  const torso = shade(a.color, .72);
  const hair = a.hair || '#241a12';
  const style = a.hairStyle || 'cap';
  const pants = shade(a.color, .38);
  // lower body (shoes + legs) paints BEFORE the desk so the desk occludes it
  const lowSVG =
    lbox(a.x, a.y, a.rot, -8, 17, 0, 5, 8, 3, '#10141f', 'shoe') +
    lbox(a.x, a.y, a.rot, 3, 17, 0, 5, 8, 3, '#10141f', 'shoe') +
    lbox(a.x, a.y, a.rot, -8, 21, 3, 5.5, 12, 9, pants, 'leg') +
    lbox(a.x, a.y, a.rot, 2.5, 21, 3, 5.5, 12, 9, pants, 'leg');
  parts.push({ ord: 1.5, svg: `<g class="char">${lowSVG}</g>` });
  let charSVG =
    // torso + collar + neck (seated on the chair, behind the desk)
    lbox(a.x, a.y, a.rot, -10, 25, 16, 20, 13, 26, torso, 'torso') +
    lbox(a.x, a.y, a.rot, -11, 24, 41.5, 22, 15, 1.8, shade(a.color, .9), 'collar') +
    lbox(a.x, a.y, a.rot, -2.5, 29.5, 43, 5, 4.5, 2.5, shade(a.skin, .92), 'neck') +
    `<g class="armL">` +
      lbox(a.x, a.y, a.rot, -9, 10, 34, 4.5, 15, 4, torso) +
      lbox(a.x, a.y, a.rot, -9, 5, 34, 4.5, 3.5, 3.5, a.skin) +
    `</g>` +
    `<g class="armR">` +
      lbox(a.x, a.y, a.rot, 4.5, 10, 34, 4.5, 15, 4, torso) +
      lbox(a.x, a.y, a.rot, 4.5, 5, 34, 4.5, 3.5, 3.5, a.skin) +
    `</g>` +
    // head
    lbox(a.x, a.y, a.rot, -7.5, 24, 44, 15, 15, 14, a.skin, 'head');
  // hair styles
  if (style === 'buzz') {
    charSVG += lbox(a.x, a.y, a.rot, -7.8, 23.8, 56.5, 15.6, 15.6, 1.6, hair, 'hair');
  } else {
    charSVG += lbox(a.x, a.y, a.rot, -8, 23.5, 56.5, 16, 16, 3, hair, 'hair');
    if (style === 'full') {
      charSVG += lbox(a.x, a.y, a.rot, -8.6, 24, 50, 1.8, 15, 7, hair, 'hairside') +
                 lbox(a.x, a.y, a.rot, 6.8, 24, 50, 1.8, 15, 7, hair, 'hairside');
    }
    if (style === 'bun') {
      charSVG += lbox(a.x, a.y, a.rot, -3, 38.5, 56, 6, 4.5, 5, hair, 'bun');
    }
  }
  if (a.rot === 0) {
    // seen from behind: hair down the back of the head
    charSVG += lbox(a.x, a.y, a.rot, -7.5, 38, 46, 15, 1.5, 11, hair, 'hairback');
  } else {
    // facing the viewer: fringe, brows, eyes, nose
    charSVG += lbox(a.x, a.y, a.rot, -7.5, 23.2, 54, 15, 1.6, 3, hair, 'fringe') +
               lbox(a.x, a.y, a.rot, -5.2, 22.8, 52.6, 3, 1, 1, hair, 'brow') +
               lbox(a.x, a.y, a.rot, 2.2, 22.8, 52.6, 3, 1, 1, hair, 'brow') +
               lbox(a.x, a.y, a.rot, -5, 22.9, 50, 2.6, 1.2, 2.6, '#17110c', 'eyeL') +
               lbox(a.x, a.y, a.rot, 2.4, 22.9, 50, 2.6, 1.2, 2.6, '#17110c', 'eyeR') +
               lbox(a.x, a.y, a.rot, -1.1, 22.7, 47.2, 2.2, 1.1, 2.2, shade(a.skin, .82), 'nose');
    if (a.glasses) {
      charSVG += lbox(a.x, a.y, a.rot, -6.6, 22.55, 49.4, 4.6, .9, 3.8, '#0c1018', 'lens') +
                 lbox(a.x, a.y, a.rot, 2, 22.55, 49.4, 4.6, .9, 3.8, '#0c1018', 'lens') +
                 lbox(a.x, a.y, a.rot, -2, 22.6, 50.6, 4, .8, .9, '#0c1018', 'bridge');
    }
  }
  if (a.headphones) {
    charSVG += lbox(a.x, a.y, a.rot, -7.5, 29, 59, 15, 5.5, 2.2, '#171d2e', 'hp-band') +
               lbox(a.x, a.y, a.rot, -10.5, 28, 48.5, 3.2, 7.5, 8, '#171d2e', 'hp-cup') +
               lbox(a.x, a.y, a.rot, 7.3, 28, 48.5, 3.2, 7.5, 8, '#171d2e', 'hp-cup') +
               lbox(a.x, a.y, a.rot, -10.9, 29.5, 50.5, 1, 4.5, 4, a.color, 'hp-dot') +
               lbox(a.x, a.y, a.rot, 9.9, 29.5, 50.5, 1, 4.5, 4, a.color, 'hp-dot');
  }
  parts.push({ ord: 6, svg: `<g class="char">${charSVG}</g>` });

  // typing dots above head
  const [tx, ty] = P(a.x, a.y + (a.rot === 180 ? -31 : 31), 76);
  parts.push({ ord: 7, svg: `<g class="typing" transform="translate(${tx},${ty})">
    <circle class="t1" cx="-8" cy="0" r="2.4"/><circle class="t2" cx="0" cy="0" r="2.4"/><circle class="t3" cx="8" cy="0" r="2.4"/>
  </g>` });

  // hit area over the desk footprint
  parts.push({ ord: 9, svg: (() => {
    const c1 = P(a.x - W/2 - 12, a.y - D/2 - 12, 0), c2 = P(a.x + W/2 + 12, a.y - D/2 - 12, 0),
          c3 = P(a.x + W/2 + 12, a.y + D/2 + 52, 0), c4 = P(a.x - W/2 - 12, a.y + D/2 + 52, 0);
    return `<g class="hit" data-key=""><polygon points="${c1} ${c2} ${c3} ${c4}" fill="#000" fill-opacity="0"/></g>`;
  })() });

  if (a.empty) return parts.filter(p => p.ord !== 1.5 && p.ord !== 6 && p.ord !== 7);
  return parts;
}

/* ---------- scenery ---------- */
function blob(cx, cy, r, col) {
  const pts = [], n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + .3, rr = r * (0.88 + 0.12 * ((i * 5) % 3) / 2);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .92]);
  }
  const all = pts.map(p => p.join(',')).join(' ');
  const half = pts.filter((p, i) => i >= 2 && i <= 6).map(p => p.join(',')).join(' ');
  return `<polygon points="${all}" fill="${col}"/><polygon points="${cx},${cy + r * .1} ${half}" fill="#000" opacity=".16"/>` +
         `<polygon points="${cx - r * .5},${cy - r * .55} ${cx + r * .1},${cy - r * .8} ${cx + r * .35},${cy - r * .4} ${cx - r * .2},${cy - r * .2}" fill="#fff" opacity=".13"/>`;
}
function plant(x, y) {
  const [cx, cy] = P(x, y, 0);
  const shadow = `<ellipse cx="${cx + 3}" cy="${cy + 2}" rx="17" ry="8" fill="#000" opacity=".3"/>`;
  const pot = lbox(x, y, 0, -8, -8, 0, 16, 16, 14, '#eef1f7') + lbox(x, y, 0, -9, -9, 14, 18, 18, 3, '#ffffff');
  const [fx2, fy2] = P(x, y, 17);
  const leaves = blob(fx2, fy2 - 14, 17, '#1f9d55') + blob(fx2 - 6, fy2 - 24, 13, '#2bbd6a') + blob(fx2 + 5, fy2 - 32, 11, '#37d37b');
  return shadow + pot + leaves;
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
function bookshelf(x, y) {
  const books = ['#e0556a', '#4a9eda', '#e0a43c', '#58b478', '#8a6ede', '#d4763c', '#f3f4f8', '#2fb5c4'];
  let out = lbox(x, y, 0, -26, -8, 0, 52, 16, 66, '#1a1a26') +
            lbox(x, y, 0, -24, -6, 2, 48, 12, 62, '#0f0f17');
  for (let s = 0; s < 4; s++) {
    out += lbox(x, y, 0, -24, -6, 15 + s * 15, 48, 12, 1.6, '#2a2a3c');
    let bx = -22;
    for (let b = 0; b < 11; b++) {
      const bh = 9 + ((s * 7 + b * 3) % 4) * 1.2, bw = 3.2 + ((b + s) % 3) * .6;
      out += lbox(x, y, 0, bx, -4, 3 + s * 15 + (s ? 0 : 0), bw, 8, bh, books[(s * 3 + b) % 8]);
      bx += bw + .35;
    }
  }
  return out;
}
function coffeeBar(x, y) {
  // dark media console with a blue light strip
  return lbox(x, y, 0, -30, -14, 0, 60, 28, 24, '#17171f') +
         lbox(x, y, 0, -31, -15, 24, 62, 30, 3, '#24242f') +
         lbox(x, y, 0, -26, 14, 8, 52, 1.2, 4, '#4a7bff', 'ledstrip') +
         lbox(x, y, 0, -6, -4, 27, 10, 8, 3, '#0b0b10') +
         lbox(x, y, 0, 10, -3, 27, 6, 6, 6, '#e8eefb');
}
function sofa(x, y) {
  const c = '#2b40d6';
  return `<ellipse cx="${P(x, y, 0)[0] + 4}" cy="${P(x, y, 0)[1] + 3}" rx="36" ry="14" fill="#000" opacity=".28"/>` +
    lbox(x, y, 0, -26, -14, 0, 52, 30, 10, shade(c, .8)) +
    lbox(x, y, 0, -26, -14, 10, 52, 8, 16, c) +
    lbox(x, y, 0, -26, -14, 10, 7, 30, 10, shade(c, .9)) +
    lbox(x, y, 0, 19, -14, 10, 7, 30, 10, shade(c, .9)) +
    lbox(x, y, 0, -19, -6, 10, 38, 22, 3, shade(c, 1.15));
}
function waterCooler(x, y) {
  return lbox(x, y, 0, -9, -9, 0, 18, 18, 30, '#d5deee') +
         lbox(x, y, 0, -7, -7, 30, 14, 14, 17, '#7cc4e8') +
         lbox(x, y, 0, -4, -9.5, 20, 3, 2, 3, '#33507a');
}
function pendantLamp(x, y, hue) {
  const [cx, cy] = P(x, y, 0.5);
  return `<ellipse class="pendantglow" cx="${cx}" cy="${cy}" rx="64" ry="30" fill="#fff1cf"/>` +
    boxSVG({ x: x - .8, y: y - .8, z: 112, w: 1.6, d: 1.6, h: 36, c: '#15151d' }) +
    boxSVG({ x: x - 16, y: y - 16, z: 104, w: 32, d: 32, h: 7, c: '#f4f6fb' }) +
    boxSVG({ x: x - 10, y: y - 10, z: 111, w: 20, d: 20, h: 3, c: '#e3e7f0' });
}

/* ---------- scene build ---------- */
const svg = document.getElementById('scene');
const platesLayer = document.getElementById('plates');
const FLOOR = { x: -30, y: -30, w: 660, h: 520 };
const WALL_H = 150;
let baseVB = null, vb = null, vbA = null, vbB = null, curCo = 0;

/* ---------- whiteboard screens: live chart + per-platform rotation ---------- */
function wbChartScreen() {
  const wbBars = [[14, '#22d3ee', '20;36;24;32;20', '4.6s'], [34, '#34d399', '30;16;34;22;30', '5.4s'], [54, '#f59e0b', '16;28;14;30;16', '3.9s'], [74, '#fb7185', '26;38;22;34;26', '5.9s']];
  let s = `<circle class="wb-live" cx="7" cy="15" r="2.8" fill="#e0556a"/>`;
  s += `<text direction="ltr" x="13" y="18" font-size="8" font-weight="700" fill="#b3384e">مباشر</text>`;
  s += `<text direction="ltr" id="wb-count" x="102" y="21" text-anchor="end" font-size="11" font-weight="800" fill="#1e293b">${wbCount.toLocaleString('en-US')}</text>`;
  for (const [bu, bc, vals, dur] of wbBars) {
    const hs = vals.split(';').map(Number);
    const ys = hs.map(h => 54 - h).join(';');
    s += `<rect x="${bu}" y="${54 - hs[0]}" width="13" height="${hs[0]}" rx="1.5" fill="${bc}" opacity=".92">` +
      `<animate attributeName="height" values="${vals}" dur="${dur}" repeatCount="indefinite"/>` +
      `<animate attributeName="y" values="${ys}" dur="${dur}" repeatCount="indefinite"/>` +
      `</rect>`;
  }
  s += `<polyline points="6,30 26,22 46,27 66,17 86,22 104,13" fill="none" stroke="#e0556a" stroke-width="2" stroke-dasharray="5 4">` +
    `<animate attributeName="stroke-dashoffset" from="36" to="0" dur="1.8s" repeatCount="indefinite"/></polyline>`;
  return s;
}

const PLATFORMS = [
  { key: 'facebook',  name: 'فيسبوك',   neon: '#4a9eda' },
  { key: 'tiktok',    name: 'تيك توك',   neon: '#25f4ee' },
  { key: 'instagram', name: 'إنستغرام', neon: '#e0559a' },
  { key: 'x',         name: 'إكس',      neon: '#e8eefb' },
  { key: 'threads',   name: 'ثريدز',    neon: '#c9d4ea' },
];

function glyphSVG(key, dark) {
  const ink = dark ? '#f2f6ff' : '#0f172a';
  if (key === 'facebook') return `<rect x="1" y="1" width="22" height="22" rx="5" fill="#1877f2"/><text x="12.5" y="17.5" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="Arial, sans-serif">f</text>`;
  if (key === 'tiktok') return `<g fill="none" stroke-linecap="round" stroke-width="3"><path d="M15 4.5v9a4.5 4.5 0 1 1-3-4.3" stroke="#fe2c55" transform="translate(.9,.9)"/><path d="M15 4.5v9a4.5 4.5 0 1 1-3-4.3" stroke="#25f4ee" transform="translate(-.9,-.9)"/><path d="M15 4.5v9a4.5 4.5 0 1 1-3-4.3" stroke="${ink}"/><path d="M15 4.5c.6 2.6 2.2 4.2 4.8 4.7" stroke="${ink}"/></g>`;
  if (key === 'instagram') return `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="#d62976" stroke-width="2.4"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="#d62976" stroke-width="2.4"/><circle cx="17.4" cy="6.6" r="1.6" fill="#d62976"/>`;
  if (key === 'x') return `<path d="M4.5 4.5l15 15M19.5 4.5l-15 15" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>`;
  if (key === 'threads') return `<text x="12" y="18.5" text-anchor="middle" font-size="20" font-weight="800" fill="${ink}" font-family="Arial, sans-serif">@</text>`;
  return '';
}

function wbPlatformScreen(p, d) {
  return `<g transform="translate(13,15) scale(1.3)">${glyphSVG(p.key, false)}</g>` +
    `<text direction="ltr" x="46" y="25" font-size="11" font-weight="800" fill="#1e293b">${d.name || p.name}</text>` +
    `<text direction="ltr" x="46" y="40" font-size="8.5" font-weight="600" fill="#475569">منشورات: ${fmtN(d.posts)}</text>` +
    `<text direction="ltr" x="46" y="53" font-size="8.5" font-weight="600" fill="#475569">مشاهدات: ${fmtN(d.views)}</text>`;
}

let wbScreens = [], wbIdx = 0;
function rebuildWBScreens() {
  wbScreens = [wbChartScreen()];
  const pl = STATUS && STATUS.platforms;
  if (pl) for (const p of PLATFORMS) if (pl[p.key]) wbScreens.push(wbPlatformScreen(p, pl[p.key]));
}
setInterval(() => {
  const scr = document.getElementById('wb-screen');
  if (!scr || wbScreens.length < 2) return;
  wbIdx = (wbIdx + 1) % wbScreens.length;
  scr.classList.add('wb-out');
  setTimeout(() => {
    const s2 = document.getElementById('wb-screen');
    if (s2) { s2.innerHTML = wbScreens[wbIdx]; s2.classList.remove('wb-out'); }
  }, 300);
}, 6500);

function officeSVG(agents, o) {
  let out = '';
  const fx = FLOOR.x, fy = FLOOR.y, fw = FLOOR.x + FLOOR.w, fh = FLOOR.y + FLOOR.h;

  // back walls: charcoal-purple like the reference
  out += `<polygon points="${facePts([[fx,fy,0],[fx,fh,0],[fx,fh,WALL_H],[fx,fy,WALL_H]])}" fill="#24242f"/>`;
  out += `<polygon points="${facePts([[fx,fy,0],[fw,fy,0],[fw,fy,WALL_H],[fx,fy,WALL_H]])}" fill="#2e2e3d"/>`;
  out += `<polygon points="${facePts([[fx,fy,WALL_H-5],[fw,fy,WALL_H-5],[fw,fy,WALL_H],[fx,fy,WALL_H]])}" fill="#1b1b25"/>`;
  out += `<polygon points="${facePts([[fx,fy,WALL_H-5],[fx,fh,WALL_H-5],[fx,fh,WALL_H],[fx,fy,WALL_H]])}" fill="#15151d"/>`;
  // dark baseboards
  out += boxSVG({ x: fx, y: fy, z: 0, w: FLOOR.w, d: 3, h: 7, c: '#14141b' });
  out += boxSVG({ x: fx, y: fy, z: 0, w: 3, d: FLOOR.h, h: 7, c: '#14141b' });

  // company plaque on the back wall
  const [sx, sy] = P(100, fy, 128);
  out += `<g class="neon-sign" transform="translate(${sx},${sy})">
    <text x="0" y="0" font-size="22" font-weight="800" text-anchor="middle" fill="#d9dcf0">${o.sign}</text>
    <text x="0" y="17" font-size="9" text-anchor="middle" fill="#7b7ea0" letter-spacing="2">${o.sub}</text>
  </g>`;

  // wall clock on the left wall - real time, driven by tickClock()
  const [ckx, cky] = P(fx, 170, 100);
  let ticks = '';
  for (let i = 0; i < 12; i++) {
    const a = i * 30 * Math.PI / 180;
    const big = i % 3 === 0;
    const r1 = big ? 11.4 : 13, r2 = 14.4;
    ticks += `<line x1="${(Math.sin(a)*r1).toFixed(2)}" y1="${(-Math.cos(a)*r1).toFixed(2)}" x2="${(Math.sin(a)*r2).toFixed(2)}" y2="${(-Math.cos(a)*r2).toFixed(2)}" stroke="${big ? '#7deafc' : '#41557f'}" stroke-width="${big ? 1.6 : 1}"/>`;
  }
  out += `<g transform="translate(${ckx},${cky})">
    <circle r="16" fill="#0b1220" stroke="#2a3a5e" stroke-width="2"/>
    <circle r="13.2" fill="none" stroke="#16223c" stroke-width=".8"/>
    ${ticks}
    <line id="hrHand${o.sfx}" x1="0" y1="2" x2="0" y2="-7" stroke="#e8eefb" stroke-width="2.4" stroke-linecap="round"/>
    <line id="minHand${o.sfx}" x1="0" y1="2" x2="0" y2="-10.5" stroke="#7deafc" stroke-width="1.8" stroke-linecap="round"/>
    <line id="secHand${o.sfx}" x1="0" y1="3" x2="0" y2="-11.5" stroke="#fb7185" stroke-width=".9" stroke-linecap="round"/>
    <circle r="1.4" fill="#e8eefb"/>
  </g>`;

  // floor: slate tiles with grout lines and a soft light fall-off
  const fc = [P(fx, fy, 0), P(fw, fy, 0), P(fw, fh, 0), P(fx, fh, 0)];
  out += `<polygon points="${fc.join(' ')}" fill="url(#floorGrad)"/>`;
  const nx = 11, ny = 8, tw = FLOOR.w / nx, th = FLOOR.h / ny;
  let tiles = '';
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const v = ((i * 7 + j * 13) % 5) / 5;
    const q = [[fx + i * tw, fy + j * th, 0], [fx + (i + 1) * tw, fy + j * th, 0], [fx + (i + 1) * tw, fy + (j + 1) * th, 0], [fx + i * tw, fy + (j + 1) * th, 0]];
    tiles += `<polygon points="${facePts(q)}" fill="#fff" fill-opacity="${(0.015 + v * 0.05).toFixed(3)}" stroke="#171925" stroke-opacity=".55" stroke-width="1"/>`;
  }
  out += tiles;
  out += `<polygon points="${fc.join(' ')}" fill="none" stroke="#14141b" stroke-width="1.5"/>`;
  // navy rug under the desk rows
  const rg = [P(40, 40, 0.3), P(585, 40, 0.3), P(585, 372, 0.3), P(40, 372, 0.3)];
  out += `<polygon points="${rg.join(' ')}" fill="#262b57" stroke="#1d2145" stroke-width="1.5"/>`;

  // windows with a night skyline on the back wall
  const skyline = (x0, x1, z0, z1, seed) => {
    let g = `<polygon points="${facePts([[x0-5,fy,z0-5],[x1+5,fy,z0-5],[x1+5,fy,z1+5],[x0-5,fy,z1+5]])}" fill="#0f0f16"/>`;
    g += `<polygon points="${facePts([[x0,fy,z0],[x1,fy,z0],[x1,fy,z1],[x0,fy,z1]])}" fill="url(#skyGrad)"/>`;
    let bx = x0 + 2, k = seed;
    while (bx < x1 - 4) {
      k = (k * 37 + 11) % 97;
      const bw = 7 + (k % 3) * 3, bh = 16 + (k % 5) * 7;
      const w2 = Math.min(bw, x1 - bx);
      g += `<polygon points="${facePts([[bx,fy,z0],[bx+w2,fy,z0],[bx+w2,fy,z0+bh],[bx,fy,z0+bh]])}" fill="#0a0c1c"/>`;
      for (let wx = bx + 2; wx < bx + w2 - 2; wx += 4) for (let wz = z0 + 4; wz < z0 + bh - 2; wz += 6) {
        k = (k * 31 + 7) % 89;
        if (k % 3 === 0) { const [px, py] = P(wx, fy, wz); g += `<rect x="${px}" y="${py}" width="1.6" height="1.8" fill="#9fb4ff" opacity=".55"/>`; }
      }
      bx += w2 + 1;
    }
    const cx = (x0 + x1) / 2;
    g += `<line x1="${P(cx,fy,z0)[0]}" y1="${P(cx,fy,z0)[1]}" x2="${P(cx,fy,z1)[0]}" y2="${P(cx,fy,z1)[1]}" stroke="#0f0f16" stroke-width="2.4"/>`;
    return g;
  };
  out += skyline(236, 330, 52, 124, 3) + skyline(418, 512, 52, 124, 17) + skyline(534, 622, 52, 124, 29);

  // flag-style picture on the back wall
  out += `<polygon points="${facePts([[352,fy,70],[398,fy,70],[398,fy,100],[352,fy,100]])}" fill="#14141b"/>`;
  out += `<polygon points="${facePts([[355,fy,73],[395,fy,73],[395,fy,97],[355,fy,97]])}" fill="#f1f2f7"/>`;
  { const [px, py] = P(375, fy, 85); out += `<circle cx="${px}" cy="${py}" r="6.5" fill="#2b40d6"/>`; }

  // whiteboard with a chart on the left wall
  out += `<polygon points="${facePts([[fx,250,55],[fx,372,55],[fx,372,125],[fx,250,125]])}" fill="#233047"/>`;
  out += `<polygon points="${facePts([[fx,256,60],[fx,366,60],[fx,366,120],[fx,256,120]])}" fill="#dfe7f2"/>`;
  // live chart in the board's wall plane: animated bars, marching trend line, ticking counter
  const [wbx, wby] = P(fx, 366, 120);
  if (!o.empty) {
    out += `<g transform="matrix(0.8660254,-0.5,0,1,${wbx},${wby})"><g id="wb-screen">${wbChartScreen()}</g></g>`;
    out += `<polygon class="wb-hit" points="${facePts([[fx,250,55],[fx,372,55],[fx,372,125],[fx,250,125]])}" fill="rgba(0,0,0,0)" pointer-events="all"/>`;
  }

  // rug under manager
  const m = agents.manager || agents.g_manager;
  const rc = [P(m.x - 110, m.y - 75, 0.5), P(m.x + 110, m.y - 75, 0.5), P(m.x + 110, m.y + 90, 0.5), P(m.x - 110, m.y + 90, 0.5)];
  out += `<polygon points="${rc.join(' ')}" fill="#2a2627" fill-opacity=".92" stroke="#1b1819" stroke-width="1.2"/>`;

  // painter-ordered renderables
  const items = [];
  items.push({ k: 20, svg: plant(10, 10) });
  items.push({ k: 60, svg: bookshelf(70, -15) });
  items.push({ k: 140, svg: bookshelf(190, -15) });
  items.push({ k: 660, svg: plant(612, 48) });
  items.push({ k: 665, svg: serverRack(575, 90) });
  items.push({ k: 770, svg: coffeeBar(600, 170) });
  items.push({ k: 815, svg: pendantLamp(440, 375, '#fff1cf') });
  items.push({ k: 880, svg: sofa(584, 300) });
  items.push({ k: 1030, svg: plant(560, 470) });

  for (const [key, a] of Object.entries(agents)) {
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
        const a = agents[it.key];
        html += `<g class="unit" data-key="${it.key}" style="--ac:${a.color}">`;
      }
    }
    html += it.svg;
  }
  if (openKey) html += '</g>';
  out += html;
  return out;

}

function buildScene() {
  let out = `<defs>
    <linearGradient id="floorGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#555b78"/><stop offset="1" stop-color="#2c3046"/>
    </linearGradient>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1a2a78"/><stop offset="1" stop-color="#3c58c4"/>
    </linearGradient>
  </defs>`;
  const fx = FLOOR.x, fy = FLOOR.y, fw = FLOOR.x + FLOOR.w, fh = FLOOR.y + FLOOR.h;
  const fc = [P(fx, fy, 0), P(fw, fy, 0), P(fw, fh, 0), P(fx, fh, 0)];
  out += officeSVG(AGENTS, { sign: 'فريق حسن', sub: 'HASAN TEAM HQ', sfx: '', empty: false });
  out += `<g class="company-b" transform="translate(${GHOST_TX},0)">` +
    officeSVG(GHOST, { sign: 'شركة غوست', sub: 'GHOST CO', sfx: '_g', empty: true }) + `</g>`;

  svg.innerHTML = out;

  // base viewBox: Hasan's office; the second company is reached with the tabs
  const corners = fc.concat([P(fx, fy, WALL_H), P(fx, fh, WALL_H), P(fw, fy, WALL_H)]);
  const xs = corners.map(p => p[0]), ys = corners.map(p => p[1]);
  const minX = Math.min(...xs) - 46, maxX = Math.max(...xs) + 46;
  const minY = Math.min(...ys) - 40, maxY = Math.max(...ys) + 52;
  baseVB = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  const zf = 1.3;
  const [ccx, ccy] = P(300, 240, 0);
  const zw = baseVB.w / zf, zh = baseVB.h / zf;
  vbA = { x: ccx - zw / 2, y: ccy - zh / 2 - zh * 0.16, w: zw, h: zh };
  vbB = { x: vbA.x + GHOST_TX, y: vbA.y, w: vbA.w, h: vbA.h };
  vb = Object.assign({}, vbA);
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

  // whiteboard hit area
  const wbHit = svg.querySelector('.wb-hit');
  if (wbHit) wbHit.addEventListener('click', () => { if (!moved) openPlatforms(); });

  // HTML plates
  platesLayer.innerHTML = Object.entries(ALLA).map(([key, a]) =>
    `<div class="hplate${a.empty ? ' vacant' : ''}" data-key="${key}" style="--ac:${a.color}">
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
function worldToScreen(wx, wy, wz, dx) {
  const [px0, py] = P(wx, wy, wz);
  const px = px0 + (dx || 0);
  const rect = wrap.getBoundingClientRect();
  const scale = Math.min(rect.width / vb.w, rect.height / vb.h);
  const ox = (rect.width - vb.w * scale) / 2, oy = (rect.height - vb.h * scale) / 2;
  const bx = ox + (px - vb.x) * scale, by = oy + (py - vb.y) * scale;
  return [viewK * bx + viewTx, viewK * by + viewTy];
}
function layoutPlates() {
  if (!vb) return;
  platesLayer.querySelectorAll('.hplate').forEach(el => {
    const a = ALLA[el.dataset.key];
    let z = a.big ? 152 : 108;
    if (a.plateUp) z += 30;
    const ax = a.big ? a.x - 85 : a.x;
    const ay = a.big ? a.y + 10 : a.y;
    const [sx, sy] = worldToScreen(ax, ay, z, a.dx || 0);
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

function focusCompany(i) {
  curCo = i;
  vb = Object.assign({}, i ? vbB : vbA);
  viewK = 1; viewTx = 0; viewTy = 0;
  svg.style.transform = '';
  setVB();
  document.querySelectorAll('#tabs .tab').forEach((b, n) => b.classList.toggle('on', n === i));
  document.getElementById('hud-title').textContent = i ? 'شركة غوست' : 'فريق حسن';
  document.getElementById('feed').style.visibility = i ? 'hidden' : '';
  document.getElementById('active-count').textContent = i ? '0' : String(window.__hasanActive || 0);
  document.getElementById('hud-sub').textContent = i ? 'مكاتب شاغرة · بانتظار وكلاء غوست' : window.__hasanSub || '';
}
document.querySelectorAll('#tabs .tab').forEach((b, n) => b.addEventListener('click', () => focusCompany(n)));

function setVB() {
  svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  layoutPlates();
}
window.addEventListener('resize', layoutPlates);

/* ---------- status ---------- */
let STATUS = FALLBACK_STATUS;

function fmtTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });
  } catch { return '—'; }
}
function trunc(s, n) { s = s || ''; return s.length > n ? s.slice(0, n - 1) + '…' : s; }

function applyStatus(data) {
  STATUS = data;
  rebuildWBScreens();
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
  window.__hasanActive = active;
  if (!curCo) document.getElementById('active-count').textContent = String(active);
  const upd = data.updated_at ? fmtTime(data.updated_at) : '—';
  const stale = data.updated_at && (Date.now() - new Date(data.updated_at).getTime()) > 3 * 3600e3;
  window.__hasanSub = stale ? `آخر تحديث: ${upd} (قديمة)` : `آخر تحديث: ${upd}`;
  if (!curCo) document.getElementById('hud-sub').textContent = stale ? `آخر تحديث: ${upd} (قديمة)` : `آخر تحديث: ${upd}`;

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
  const a = ALLA[key];
  const st = (STATUS.agents && STATUS.agents[key]) || { state: 'idle', task: '—', last_output: '—' };
  const on = st.state === 'active';
  if (a.empty) { st.task = 'بانتظار تثبيت وكيل غوست'; st.last_output = '—'; st.updated_at = null; }
  document.getElementById('sheet-role').textContent = a.name;
  document.getElementById('sheet-role').style.color = a.color;
  document.getElementById('sheet-key').textContent = a.en;
  const pill = document.getElementById('sheet-state');
  pill.textContent = a.empty ? '○ شاغر' : (on ? '● يعمل الآن' : '○ خامل');
  pill.className = 'state-pill ' + (on ? 'on' : 'off');
  document.getElementById('sheet-task').textContent = st.task || '—';
  document.getElementById('sheet-output').textContent = st.last_output || '—';
  document.getElementById('sheet-updated').textContent = st.updated_at ? fmtTime(st.updated_at) : '—';
  const sch = st.scheduled;
  const rowS = document.getElementById('row-sched');
  if (sch && (sch.count != null || (sch.titles && sch.titles.length))) {
    document.getElementById('sheet-sched-count').textContent = sch.count != null ? sch.count : '';
    document.getElementById('sheet-sched-list').innerHTML = (sch.titles || []).map(t => `<li>${t}</li>`).join('');
    rowS.classList.remove('hidden');
  } else rowS.classList.add('hidden');
  const rowE = document.getElementById('row-edit');
  if (st.last_edit) { document.getElementById('sheet-edit').textContent = st.last_edit; rowE.classList.remove('hidden'); } else rowE.classList.add('hidden');
  const rowP = document.getElementById('row-pub');
  if (st.last_published) { document.getElementById('sheet-pub').textContent = st.last_published; rowP.classList.remove('hidden'); } else rowP.classList.add('hidden');
  sheet.classList.remove('hidden');
  overlay.classList.remove('hidden');
}
function closeSheet() { sheet.classList.add('hidden'); overlay.classList.add('hidden'); }
overlay.addEventListener('click', () => { closeSheet(); closePlatforms(); });
document.getElementById('sheet-close').addEventListener('click', closeSheet);

/* ---------- platforms sheet ---------- */
const psheet = document.getElementById('psheet');
function fmtN(n) { return (n === null || n === undefined || isNaN(Number(n))) ? '—' : Number(n).toLocaleString('en-US'); }
function openPlatforms() {
  const pl = (STATUS && STATUS.platforms) || {};
  document.getElementById('plat-grid').innerHTML = PLATFORMS.map(p => {
    const d = pl[p.key] || {};
    return `<div class="pcard" style="--pc:${p.neon}">
      <div class="picon"><svg width="30" height="30" viewBox="0 0 24 24">${glyphSVG(p.key, true)}</svg></div>
      <div class="pname">${d.name || p.name}</div>
      <div class="prow"><span>منشورات</span><b>${fmtN(d.posts)}</b></div>
      <div class="prow"><span>مشاهدات</span><b>${fmtN(d.views)}</b></div>
      <div class="prow"><span>متابعون</span><b>${fmtN(d.audience)}</b></div>
      ${d.note ? `<div class="pnote">${d.note}</div>` : ''}
    </div>`;
  }).join('');
  psheet.classList.remove('hidden');
  overlay.classList.remove('hidden');
}
function closePlatforms() { psheet.classList.add('hidden'); overlay.classList.add('hidden'); }
document.getElementById('psheet-close').addEventListener('click', closePlatforms);

/* ---------- clocks (HUD digital + wall analog) ---------- */
function tickHands(sfx, now) {
  const minH = document.getElementById('minHand' + sfx), hrH = document.getElementById('hrHand' + sfx), secH = document.getElementById('secHand' + sfx);
  if (minH) {
    const s = now.getSeconds(), m = now.getMinutes(), h = now.getHours() % 12;
    secH.setAttribute('transform', `rotate(${s * 6})`);
    minH.setAttribute('transform', `rotate(${m * 6 + s * 0.1})`);
    hrH.setAttribute('transform', `rotate(${h * 30 + m * 0.5})`);
  }
}
function tickClock() {
  const now = new Date();
  tickHands('_g', now);
  document.getElementById('clock').textContent =
    now.toLocaleTimeString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' });
  const minH = document.getElementById('minHand'), hrH = document.getElementById('hrHand'), secH = document.getElementById('secHand');
  if (minH && minH) {
    const s = now.getSeconds(), m = now.getMinutes(), h = now.getHours() % 12;
    secH.setAttribute('transform', `rotate(${s * 6})`);
    minH.setAttribute('transform', `rotate(${m * 6 + s * 0.1})`);
    hrH.setAttribute('transform', `rotate(${h * 30 + m * 0.5})`);
  }
}

let wbCount = 12480;
setInterval(() => {
  wbCount += 1 + Math.floor(Math.random() * 6);
  const el = document.getElementById('wb-count');
  if (el) el.textContent = wbCount.toLocaleString('en-US');
}, 2400);

buildScene();
applyStatus(FALLBACK_STATUS);
poll();
setInterval(poll, 15000);
tickClock();
setInterval(tickClock, 1000);

// deep-link hook for previews/tests
if (location.hash.startsWith('#open=')) {
  const k = decodeURIComponent(location.hash.slice(6));
  if (k === 'platforms') openPlatforms(); else if (ALLA[k]) openSheet(k);
}

if (location.hash === '#co=ghost') focusCompany(1);
