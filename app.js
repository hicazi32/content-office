/* فريق حسن — real 3D office (three.js), orbit camera, live status. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ---------- agents (positions in room units: x right, z toward the viewer) ---------- */
const AGENTS = {
  trends:     { name: 'وكيل الترندات',  en: 'Trends agent',     color: '#f59e0b', skin: '#e8b98a', hair: '#3b2d20', x: 12.5, z: 14, rot: 0,   hairStyle: 'buzz' },
  analysis:   { name: 'وكيل التحليل',   en: 'Analysis agent',   color: '#22d3ee', skin: '#c98d5f', hair: '#141210', x: 33,   z: 14, rot: 0,   hairStyle: 'cap', glasses: 1 },
  creative:   { name: 'وكيل الإبداع',   en: 'Creative agent',   color: '#a78bfa', skin: '#8a5a3b', hair: '#0f0c09', x: 53.5, z: 14, rot: 0,   hairStyle: 'full', headphones: 1 },
  account:    { name: 'مسؤول الحساب',   en: 'Account manager',  color: '#a3e635', skin: '#e8b98a', hair: '#2a1f16', x: 53.5, z: 26, rot: 0,   hairStyle: 'cap' },
  montage:    { name: 'وكيل المونتاج',   en: 'Editing agent',    color: '#34d399', skin: '#d9a06b', hair: '#4a3220', x: 12.5, z: 34, rot: 180, hairStyle: 'cap', headphones: 1 },
  quality:    { name: 'وكيل الجودة',    en: 'Quality agent',    color: '#f472b6', skin: '#e8b98a', hair: '#101010', x: 33,   z: 34, rot: 180, hairStyle: 'bun', glasses: 1 },
  publishing: { name: 'وكيل النشر',     en: 'Publishing agent', color: '#fb7185', skin: '#b47a4e', hair: '#33241a', x: 53.5, z: 38, rot: 180, hairStyle: 'full' },
  direction:  { name: 'وكيل الإخراج الفني', en: 'Art direction agent', color: '#818cf8', skin: '#c98d5f', hair: '#241a12', x: 22,   z: 47, rot: 0,   hairStyle: 'buzz' },
  manager:    { name: 'المدير العام',    en: 'General manager',  color: '#ffd75e', skin: '#e0a878', hair: '#1c1c22', x: 44,   z: 46, rot: 0,   big: true, hairStyle: 'full' },
};
const ROOM = { w: 66, d: 52, h: 15 };
const OFFICE_DX = 80; // ghost's office sits beside Hasan's
const GHOST = {};
for (const [k, a] of Object.entries(AGENTS)) {
  GHOST['g_' + k] = Object.assign({}, a, {
    name: a.big ? 'مكتب المدير — شاغر' : 'مكتب شاغر',
    en: a.big ? 'Manager desk — vacant' : 'Vacant desk',
    empty: true, dx: OFFICE_DX,
  });
}
const ALLA = Object.assign({}, AGENTS, GHOST);

const FALLBACK_STATUS = {
  updated_at: '2026-12-08T22:30:00+03:00',
  agents: {
    trends:     { state: 'active', last_output: 'تقرير ترندات جاهز لدى المدير', updated_at: '2026-12-07T13:30:00+03:00' },
    analysis:   { state: 'idle', last_output: 'ترتيب المواضيع الخمسة جاهز', updated_at: '2026-12-07T13:30:00+03:00' },
    creative:   { state: 'idle', last_output: '5 سكريبتات معتمدة من المستخدم', updated_at: '2026-12-07T13:30:00+03:00',
                  scheduled: { count: 4, titles: ['ريل ٢ — سكريبت معتمد', 'ريل ٣ — سكريبت معتمد', 'ريل ٤ — سكريبت معتمد', 'ريل ٥ — سكريبت معتمد'] } },
    montage:    { state: 'active', last_output: 'ريل 1 المعتمد جاهز', updated_at: '2026-12-07T16:29:00+03:00',
                  last_edit: 'ريل ١ v6 — النسخة المعتمدة',
                  scheduled: { count: 4, titles: ['ريل ٢ — قيد الإنتاج', 'ريل ٣ — قيد الإنتاج', 'ريل ٤ — قيد الإنتاج', 'ريل ٥ — قيد الإنتاج'] } },
    direction:  { state: 'idle', last_output: 'سلّم شخصية كاملة الجسم ب4 وضعيات + 4 حالات فم بمنظرين', updated_at: '2026-12-07T16:27:00+03:00' },
    quality:    { state: 'active', last_output: 'مراجعة ريل 1 v6 الشاملة', updated_at: '2026-12-07T16:29:00+03:00' },
    publishing: { },
    account:    { state: 'idle', last_output: 'انضم للفريق: مسؤول تعديلات وحذف المنشورات وإعدادات الصفحة', updated_at: '2026-12-07T19:33:00+03:00' },
    manager:    { state: 'active', last_output: 'ريل 1 النموذج اعتُمد من حسن', updated_at: '2026-12-07T16:29:00+03:00',
                  scheduled: { count: 4, titles: ['ريل ٢ — قيد الإنتاج', 'ريل ٣ — قيد الإنتاج', 'ريل ٤ — قيد الإنتاج', 'ريل ٥ — قيد الإنتاج'] } },
  },
};

/* ---------- helpers ---------- */
const PLATFORMS = [
  { key: 'facebook',  name: 'فيسبوك',   neon: '#4a9eda' },
  { key: 'tiktok',    name: 'تيك توك',   neon: '#25f4ee' },
  { key: 'instagram', name: 'إنستغرام', neon: '#e0559a' },
  { key: 'x',         name: 'إكس',      neon: '#e8eefb' },
  { key: 'threads',   name: 'ثريدز',    neon: '#c9d4ea' },
  { key: 'youtube',   name: 'يوتيوب',   neon: '#ff5a5a' },
];
function glyphSVG(key, dark) {
  const ink = dark ? '#f2f6ff' : '#0f172a';
  if (key === 'facebook') return `<rect x="1" y="1" width="22" height="22" rx="5" fill="#1877f2"/><text x="12.5" y="17.5" text-anchor="middle" font-size="16" font-weight="900" fill="#fff" font-family="Arial, sans-serif">f</text>`;
  if (key === 'tiktok') return `<g fill="none" stroke-linecap="round" stroke-width="3"><path d="M15 4.5v9a4.5 4.5 0 1 1-3-4.3" stroke="#fe2c55" transform="translate(.9,.9)"/><path d="M15 4.5v9a4.5 4.5 0 1 1-3-4.3" stroke="#25f4ee" transform="translate(-.9,-.9)"/><path d="M15 4.5v9a4.5 4.5 0 1 1-3-4.3" stroke="${ink}"/><path d="M15 4.5c.6 2.6 2.2 4.2 4.8 4.7" stroke="${ink}"/></g>`;
  if (key === 'instagram') return `<rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" stroke="#d62976" stroke-width="2.4"/><circle cx="12" cy="12" r="4.4" fill="none" stroke="#d62976" stroke-width="2.4"/><circle cx="17.4" cy="6.6" r="1.6" fill="#d62976"/>`;
  if (key === 'x') return `<path d="M4.5 4.5l15 15M19.5 4.5l-15 15" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>`;
  if (key === 'youtube') return `<rect x="1" y="4.5" width="22" height="15" rx="4.5" fill="#ff0033"/><path d="M10 8.8l5.6 3.2-5.6 3.2z" fill="#fff"/>`;
  if (key === 'threads') return `<text x="12" y="18.5" text-anchor="middle" font-size="20" font-weight="800" fill="${ink}" font-family="Arial, sans-serif">@</text>`;
  return '';
}


/* ---------- live account data (data/live.json, written by the publishing agent from its real account reads) ---------- */
let LIVE = { state: 'missing' };            // { state:'missing' } | { state:'ok', read_at, by:{key:platform} }
const LIVE_STALE_MS = 12 * 3600e3;          // a platform read older than this is shown as stale

/* ---------- renderer / scene ---------- */
const wrap = document.querySelector('.scene-wrap');
const holder = document.getElementById('scene');
const platesLayer = document.getElementById('plates');
/* quality tier: 0 = phones/touch (no real shadows, no point lights, cheap shading, low pixel ratio), 1 = desktop. ?q=0|1 forces one. */
const QP = new URLSearchParams(location.search).get('q');
const COARSE = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 700;
const Q = QP !== null ? +QP : (COARSE ? 0 : 1);
const PR_CAP = Q === 0 ? 2 : 2;
let prNow = Math.min(window.devicePixelRatio || 1, PR_CAP);
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  holder.innerHTML = '<div style="padding:40px 20px;text-align:center;color:#8fa1bd">تعذّر تشغيل العرض ثلاثي الأبعاد على هذا المتصفح</div>';
  throw e;
}
renderer.setPixelRatio(prNow);
renderer.shadowMap.enabled = Q > 0;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;   // static furniture: shadow map is rendered once, and again only when an office is shown
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
holder.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0a0a0f');
scene.fog = new THREE.Fog('#0a0a0f', 150, 330);
const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 600);

const matCache = new Map();
function lit(p) {   // phones get Lambert (no specular maths), desktop gets Standard
  if (Q === 0) { const { roughness, metalness, ...r } = p; return new THREE.MeshLambertMaterial(r); }
  return new THREE.MeshStandardMaterial(p);
}
function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!matCache.has(key)) matCache.set(key, lit(Object.assign({ color, roughness: .62, metalness: .04 }, o)));
  return matCache.get(key);
}
function vcMat(o) {  // one shared vertex-colour material per finish, so boxes of any colour can be merged
  const key = 'vc' + JSON.stringify(o);
  if (!matCache.has(key)) matCache.set(key, lit(Object.assign({ vertexColors: true, roughness: .62, metalness: .04 }, o)));
  return matCache.get(key);
}
function box(parent, w, h, d, color, x, y, z, o = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  let material;
  if (o.material) material = o.material;
  else if (o.mat && o.mat.emissive) material = mat(color, o.mat);
  else {
    material = vcMat(o.mat || {});
    const col = new THREE.Color(color), n = geo.attributes.position.count, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = col.r; arr[i * 3 + 1] = col.g; arr[i * 3 + 2] = col.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  }
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = Q > 0 && o.cast !== false; m.receiveShadow = Q > 0;
  m.userData.mg = 1;
  parent.add(m);
  return m;
}
/* merge every box of a group that shares a material into one mesh (hundreds of draw calls -> a few dozen); animated groups keep their own pivots */
function mergeGroup(g) {
  for (const c of [...g.children]) if (c.isGroup) mergeGroup(c);
  const buckets = new Map();
  for (const c of [...g.children]) if (c.isMesh && c.userData.mg) {
    c.updateMatrix();
    const k = c.material.uuid + '|' + c.castShadow;
    let bk = buckets.get(k); if (!bk) { bk = { mat: c.material, cs: c.castShadow, geos: [] }; buckets.set(k, bk); }
    const geo = c.geometry.clone(); geo.applyMatrix4(c.matrix); bk.geos.push(geo);
    g.remove(c); c.geometry.dispose();
  }
  for (const bk of buckets.values()) {
    const m = new THREE.Mesh(mergeGeometries(bk.geos, false), bk.mat);
    m.castShadow = bk.cs; m.receiveShadow = Q > 0; g.add(m);
  }
}
function shade(hex, f) {
  const c = new THREE.Color(hex); c.multiplyScalar(f); return '#' + c.getHexString();
}
function canvasTex(w, h, draw, s = 2) {   // canvas is s x the logical size; all drawing code keeps logical units
  const c = document.createElement('canvas'); c.width = w * s; c.height = h * s;
  const ctx = c.getContext('2d'); ctx.scale(s, s); draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return { c, ctx, t };
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
const redrawOnFonts = [];

/* ---------- textures ---------- */
function floorTexture() {
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5a6080'; ctx.fillRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.12)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .035})`; ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    ctx.strokeStyle = '#1b1d2a'; ctx.lineWidth = 5; ctx.strokeRect(0, 0, w, h);
  });
}
function skylineTexture(seed) {
  return canvasTex(512, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#16247a'); g.addColorStop(1, '#4562d0');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    let k = seed;
    const rnd = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${.2 + rnd() * .5})`; ctx.fillRect(rnd() * w, rnd() * h * .45, 2, 2); }
    let x = -10;
    while (x < w) {
      const bw = 34 + rnd() * 44, bh = 70 + rnd() * 150;
      ctx.fillStyle = '#080a1a'; ctx.fillRect(x, h - bh, bw, bh);
      for (let wx = x + 6; wx < x + bw - 6; wx += 11) for (let wy = h - bh + 10; wy < h - 6; wy += 15)
        if (rnd() < .38) { ctx.fillStyle = rnd() < .7 ? 'rgba(170,190,255,.8)' : 'rgba(255,225,150,.85)'; ctx.fillRect(wx, wy, 5, 7); }
      x += bw + 3;
    }
  });
}
function plaqueTexture(text, sub) {
  const r = canvasTex(1024, 256, () => {});
  const draw = () => {
    const ctx = r.ctx; ctx.clearRect(0, 0, 1024, 256);
    ctx.textAlign = 'center'; ctx.direction = 'rtl';
    ctx.fillStyle = '#dcdff3'; ctx.font = '800 120px Tajawal, sans-serif'; ctx.fillText(text, 512, 135);
    ctx.fillStyle = '#7b7ea0'; ctx.font = '600 38px Tajawal, sans-serif'; ctx.direction = 'ltr';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '8px';
    ctx.fillText(sub, 512, 205);
    r.t.needsUpdate = true;
  };
  draw(); redrawOnFonts.push(draw);
  return r.t;
}

/* ---------- monitor screens (live) ---------- */
const screens = [];
function makeScreen(a) {
  const r = canvasTex(256, 160, () => {});
  const sc = { key: a.key, color: a.color, ctx: r.ctx, tex: r.t, active: false, phase: Math.random() * 100, seed: Math.floor(Math.random() * 90) + 7, empty: !!a.empty };
  screens.push(sc); drawScreen(sc, 0);
  return sc;
}
function drawScreen(sc, t) {
  const ctx = sc.ctx, w = 256, h = 160;
  ctx.fillStyle = sc.empty ? '#0b0d14' : (sc.active ? '#0d1424' : '#141f3d'); ctx.fillRect(0, 0, w, h);
  if (sc.empty) { sc.tex.needsUpdate = true; return; }
  ctx.fillStyle = sc.active ? sc.color : '#2b3a66'; ctx.fillRect(0, 0, w, 16);
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(8, 5, 5, 5); ctx.fillRect(17, 5, 5, 5);
  let k = sc.seed;
  const off = sc.active ? (t * 22) % 14 : 0;
  for (let i = 0; i < 12; i++) {
    k = (k * 37 + 11) % 97;
    const len = 40 + (k % 7) * 20, y = 26 + i * 11.5 - off;
    if (y < 18 || y > h - 6) continue;
    ctx.fillStyle = sc.active ? (i % 3 === 0 ? sc.color : 'rgba(180,200,255,.55)') : 'rgba(120,140,200,.25)';
    ctx.fillRect(10 + (k % 3) * 8, y, len, 4);
  }
  if (sc.active && Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = sc.color; ctx.fillRect(10, h - 14, 6, 9); }
  sc.tex.needsUpdate = true;
}

/* ---------- characters / desks ---------- */
const BLOB_GEO = new THREE.PlaneGeometry(1, 1);
const BLOB_MAT = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: canvasTex(64, 64, (ctx, w, h) => { const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }).t });

const rigs = {};   // key -> { active, arms:[], head, body, glow, plateAnchor }
const hitMeshes = [];

function deskUnit(parent, a) {
  const g = new THREE.Group();
  g.position.set(a.x, 0, a.z);
  g.rotation.y = a.rot === 180 ? Math.PI : 0;
  parent.add(g);
  const W = a.big ? 15 : 9.6, D = a.big ? 6.2 : 5.2;
  const rig = rigs[a.key] = { active: false, arms: [], parts: [], g, a };

  // floor glow when active
  const glow = new THREE.Mesh(new THREE.CircleGeometry(W * .78, 24), new THREE.MeshBasicMaterial({ color: a.color, transparent: true, opacity: 0, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = 0.06; g.add(glow); rig.glow = glow;

  // fake contact shadow for phones (no shadow map there)
  if (Q === 0) { const bs = new THREE.Mesh(BLOB_GEO, BLOB_MAT); bs.scale.set(W * 1.25, D * 2.5, 1); bs.rotation.x = -Math.PI / 2; bs.position.set(0, .07, 1.3); g.add(bs); }
  // chair
  box(g, 2.3, .4, 2.3, '#20222e', 0, 1.7, 3.1);
  box(g, 2.3, 2.6, .4, '#20222e', 0, 3.1, 4.3);
  box(g, .45, 1.4, .45, '#14151d', 0, .9, 3.1);
  box(g, 2.4, .2, 2.4, '#14151d', 0, .12, 3.1);
  box(g, .4, .9, 2.0, '#181a24', -1.35, 2.4, 3.1); box(g, .4, .9, 2.0, '#181a24', 1.35, 2.4, 3.1);

  // desk
  box(g, W, .4, D, a.big ? '#dfe4ee' : '#e8ecf3', 0, 2.8, 0, { mat: { roughness: .35 } });
  box(g, .5, 2.6, D - .4, '#14151b', -W / 2 + .35, 1.3, 0);
  box(g, 2.2, 2.6, D - .4, '#14151b', W / 2 - 1.3, 1.3, 0);
  box(g, W - 3.2, 1.6, .3, '#1c1d26', -.6, 1.9, -D / 2 + .5);
  // keyboard + mouse
  box(g, 2.8, .12, 1.0, '#151820', 0, 3.05, 0.6); box(g, .45, .12, .7, '#151820', 2.1, 3.05, 0.7);
  // lamp + mug + papers
  box(g, .9, .15, .9, '#1a2236', -W / 2 + 1.1, 3.05, -D / 2 + .8);
  box(g, .15, 1.6, .15, '#232f4a', -W / 2 + 1.1, 3.8, -D / 2 + .8);
  const shd = box(g, 1.1, .5, 1.1, a.color, -W / 2 + 1.1, 4.7, -D / 2 + .8, { mat: { emissive: a.color, emissiveIntensity: .25 } });
  box(g, .6, .65, .6, a.color, W / 2 - 2.8, 3.3, .5);
  box(g, 1.3, .06, 1.0, '#c9d4e8', -W / 2 + 2.4, 3.03, 1.0); box(g, .9, .06, .7, '#e6edf9', -W / 2 + 2.5, 3.08, 1.05, { cast: false });

  // monitors
  const mons = a.big ? [-2.3, 2.3] : [0];
  let sc0;
  for (const mx of mons) {
    box(g, 3.9, 2.4, .3, '#08090d', mx, 4.75, -D / 2 + 1.0);
    box(g, .5, .9, .4, '#0f1118', mx, 3.5, -D / 2 + 1.0); box(g, 1.5, .1, .9, '#0f1118', mx, 3.05, -D / 2 + 1.0);
    const sc = makeScreen(a); sc0 = sc0 || sc;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 2.05), new THREE.MeshBasicMaterial({ map: sc.tex, toneMapped: false }));
    m.position.set(mx, 4.75, -D / 2 + 1.0 + .17); g.add(m);
    (rig.screens = rig.screens || []).push(sc);
  }

  // person
  if (!a.empty) {
    const shirt = shade(a.color, .72), pants = shade(a.color, .38);
    const body = new THREE.Group(); g.add(body); rig.body = body;
    box(body, .95, .9, 2.1, pants, -.6, 2.15, 2.0); box(body, .95, .9, 2.1, pants, .6, 2.15, 2.0);
    box(body, .9, 1.7, .95, pants, -.6, 1.1, 1.05); box(body, .9, 1.7, .95, pants, .6, 1.1, 1.05);
    box(body, .9, .4, 1.4, '#10141f', -.6, .22, .8); box(body, .9, .4, 1.4, '#10141f', .6, .22, .8);
    box(body, 2.1, 2.6, 1.3, shirt, 0, 3.4, 3.15);
    box(body, 2.3, .22, 1.5, shade(a.color, .9), 0, 4.62, 3.15);
    box(body, .55, .5, .55, shade(a.skin, .92), 0, 4.95, 3.1);
    const head = new THREE.Group(); head.position.set(0, 5.95, 3.1); body.add(head); rig.head = head;
    box(head, 1.6, 1.5, 1.5, a.skin, 0, 0, 0);
    const hs = a.hairStyle;
    if (hs === 'buzz') box(head, 1.62, .22, 1.52, a.hair, 0, .8, 0);
    else {
      box(head, 1.72, .5, 1.62, a.hair, 0, .88, 0);
      if (hs === 'full') { box(head, .2, 1.0, 1.5, a.hair, -.86, .2, 0); box(head, .2, 1.0, 1.5, a.hair, .86, .2, 0); }
      if (hs === 'bun') box(head, .7, .6, .6, a.hair, 0, 1.4, .5);
    }
    box(head, 1.58, 1.0, .18, a.hair, 0, .25, .78);          // back of head hair (toward chair)
    box(head, 1.58, .3, .2, a.hair, 0, .6, -.78);             // fringe
    box(head, .32, .16, .1, '#17110c', -.4, .3, -.8, { cast: false }); box(head, .32, .16, .1, '#17110c', .4, .3, -.8, { cast: false });
    box(head, .28, .3, .1, '#17110c', -.4, .05, -.8, { cast: false }); box(head, .28, .3, .1, '#17110c', .4, .05, -.8, { cast: false });
    box(head, .24, .24, .14, shade(a.skin, .82), 0, -.15, -.82, { cast: false });
    if (a.glasses) { box(head, .56, .42, .06, '#0c1018', -.4, .05, -.86, { cast: false }); box(head, .56, .42, .06, '#0c1018', .4, .05, -.86, { cast: false }); }
    if (a.headphones) {
      box(head, 1.7, .2, .5, '#171d2e', 0, .95, 0); box(head, .3, .85, .8, '#171d2e', -.95, .05, 0); box(head, .3, .85, .8, '#171d2e', .95, .05, 0);
      box(head, .1, .5, .5, a.color, -1.12, .05, 0, { mat: { emissive: a.color, emissiveIntensity: .8 } }); box(head, .1, .5, .5, a.color, 1.12, .05, 0, { mat: { emissive: a.color, emissiveIntensity: .8 } });
    }
    for (const sx of [-1, 1]) {
      const piv = new THREE.Group(); piv.position.set(sx * 1.3, 4.35, 3.05); piv.rotation.x = -.36; body.add(piv);
      box(piv, .6, .6, 2.6, shirt, 0, 0, -1.3); box(piv, .55, .55, .6, a.skin, 0, 0, -2.75);
      rig.arms.push(piv);
    }
  }

  // hit area + plate anchor
  const hit = new THREE.Mesh(new THREE.BoxGeometry(W + 1, 7.5, D + 5), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hit.position.set(0, 3.7, 1.2); hit.userData.key = a.key; hit.visible = false; g.add(hit); hitMeshes.push(hit);
  rig.anchor = new THREE.Object3D(); rig.anchor.position.set(0, a.empty ? 6.4 : 9.2, 3.0); g.add(rig.anchor);
  return rig;
}

/* ---------- scenery ---------- */
function plant(parent, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g);
  box(g, 1.6, 1.5, 1.6, '#eef1f7', 0, .75, 0); box(g, 1.9, .3, 1.9, '#ffffff', 0, 1.6, 0);
  const cols = ['#1f9d55', '#2bbd6a', '#37d37b'];
  [[0, 3.0, 0, 1.45], [-.3, 4.2, .1, 1.1], [.3, 5.1, -.1, .85]].forEach(([px, py, pz, r], i) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), lit({ color: cols[i], flatShading: true, roughness: .8 }));
    m.position.set(px, py, pz); m.castShadow = true; g.add(m);
  });
  return g;
}
function bookshelf(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const books = ['#e0556a', '#4a9eda', '#e0a43c', '#58b478', '#8a6ede', '#d4763c', '#f3f4f8', '#2fb5c4'];
  box(g, 5.2, 6.8, 1.6, '#1a1a26', 0, 3.4, 0); box(g, 4.8, 6.4, .5, '#0f0f17', 0, 3.4, .55, { cast: false });
  for (let s = 0; s < 4; s++) {
    box(g, 4.8, .16, 1.2, '#2a2a3c', 0, 1.5 + s * 1.5, .1, { cast: false });
    let bx = -2.2;
    for (let b = 0; b < 11; b++) {
      const bh = .9 + ((s * 7 + b * 3) % 4) * .12, bw = .32 + ((b + s) % 3) * .06;
      box(g, bw, bh, .8, books[(s * 3 + b) % 8], bx + bw / 2, 1.58 + s * 1.5 + bh / 2, .35, { cast: false });
      bx += bw + .035;
    }
  }
  return g;
}
function sofa(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  const c = '#2b40d6';
  box(g, 5.4, 1.1, 3.0, shade(c, .8), 0, .55, 0); box(g, 5.4, 1.9, .9, c, 0, 1.9, -1.05);
  box(g, .8, 1.3, 3.0, shade(c, .9), -2.3, 1.5, 0); box(g, .8, 1.3, 3.0, shade(c, .9), 2.3, 1.5, 0);
  box(g, 3.8, .35, 2.2, shade(c, 1.15), 0, 1.25, .2);
  return g;
}
function consoleTable(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 6, 2.4, 2.8, '#17171f', 0, 1.2, 0); box(g, 6.2, .3, 3, '#24242f', 0, 2.55, 0);
  const led = box(g, 5.2, .35, .08, '#4a7bff', 0, .95, 1.43, { mat: { emissive: '#4a7bff', emissiveIntensity: 1.6 }, cast: false });
  box(g, 1.0, .5, .8, '#0b0b10', -.6, 2.85, 0); box(g, .6, .6, .6, '#e8eefb', 1.0, 3.0, 0);
  return g;
}
function rack(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, 4, 6.6, 3, '#161d30', 0, 3.3, 0);
  for (let i = 0; i < 4; i++) box(g, .4, .3, .1, '#4ade80', -1.2 + (i % 2) * .8, 1.2 + i * 1.3, 1.52, { mat: { emissive: '#4ade80', emissiveIntensity: 1.5 }, cast: false });
  return g;
}
function pendant(parent, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  box(g, .12, 2.6, .12, '#15151d', 0, 13.7, 0, { cast: false });
  const shadeM = new THREE.Mesh(new THREE.CylinderGeometry(.7, 2.1, .9, 28, 1, true), lit({ color: '#f4f6fb', emissive: '#fff1cf', emissiveIntensity: .7, side: THREE.DoubleSide }));
  shadeM.position.y = 11.9; g.add(shadeM);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff4d6' })); bulb.position.y = 11.7; g.add(bulb);
  if (Q > 0) { const l = new THREE.PointLight('#ffe2b0', 40, 32, 1.6); l.position.y = 11.2; l.castShadow = false; g.add(l); }
}
function windowFrame(parent, x0, x1, seed) {
  const w = x1 - x0, cx = (x0 + x1) / 2, cy = 8.4, h = 7.4;
  box(parent, w + .6, h + .6, .3, '#0f0f16', cx, cy, .1, { cast: false });
  const tex = skylineTexture(seed);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex.t, toneMapped: false }));
  m.position.set(cx, cy, .28); parent.add(m);
  box(parent, .22, h, .12, '#0f0f16', cx, cy, .32, { cast: false });
  box(parent, w, .2, .12, '#0f0f16', cx, cy, .32, { cast: false }); // transom
}

/* ---------- whiteboard (live chart + platforms) ---------- */
let STATUS = FALLBACK_STATUS;
const wb = { ctx: null, tex: null, idx: 0, last: 0 };
function glyphCanvas(ctx, key, x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s / 24, s / 24);
  const rrc = (a, b, c, d, r) => { rr(ctx, a, b, c, d, r); };
  if (key === 'facebook') { ctx.fillStyle = '#1877f2'; rrc(1, 1, 22, 22, 5); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 17px Arial'; ctx.textAlign = 'center'; ctx.fillText('f', 13, 18); }
  else if (key === 'tiktok') { ctx.fillStyle = '#0f172a'; rrc(1, 1, 22, 22, 5); ctx.fill(); ctx.fillStyle = '#25f4ee'; ctx.font = '900 16px Arial'; ctx.textAlign = 'center'; ctx.fillText('♪', 11, 17); ctx.fillStyle = '#fe2c55'; ctx.fillText('♪', 13, 18); }
  else if (key === 'instagram') { ctx.strokeStyle = '#d62976'; ctx.lineWidth = 2.4; rrc(2.5, 2.5, 19, 19, 5.5); ctx.stroke(); ctx.beginPath(); ctx.arc(12, 12, 4.4, 0, 7); ctx.stroke(); ctx.fillStyle = '#d62976'; ctx.beginPath(); ctx.arc(17.4, 6.6, 1.6, 0, 7); ctx.fill(); }
  else if (key === 'x') { ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(4.5, 4.5); ctx.lineTo(19.5, 19.5); ctx.moveTo(19.5, 4.5); ctx.lineTo(4.5, 19.5); ctx.stroke(); }
  else { ctx.fillStyle = '#0f172a'; ctx.font = '800 20px Arial'; ctx.textAlign = 'center'; ctx.fillText('@', 12, 19); }
  ctx.restore();
}
function drawWhiteboard(t) {
  const ctx = wb.ctx, W = 512, H = 288;
  ctx.fillStyle = '#dfe7f2'; ctx.fillRect(0, 0, W, H);
  const have = LIVE.state === 'ok' ? PLATFORMS.filter(p => LIVE.by[p.key]) : [];
  const screensList = ['chart', ...have];
  const slot = Math.floor(t / 6.5) % screensList.length;
  const cur = screensList[slot];
  ctx.textAlign = 'left'; ctx.direction = 'ltr';
  if (cur === 'chart') {
    // bars = posts per platform from the last real account read; no read or null = grey stub marked غير متوفر
    const rows = PLATFORMS.map(p => ({ p, v: LIVE.state === 'ok' ? liveVal(LIVE.by[p.key], 'posts').v : null }));
    const known = rows.filter(r => r.v !== null);
    ctx.textAlign = 'right'; ctx.direction = 'rtl';
    ctx.fillStyle = '#1e293b'; ctx.font = '800 30px Tajawal, sans-serif'; ctx.fillText('المنشورات حسب المنصة', W - 28, 44);
    ctx.fillStyle = LIVE.state === 'ok' && !liveStale() ? '#64748b' : '#b45309'; ctx.font = '700 22px Tajawal, sans-serif';
    ctx.fillText(LIVE.state === 'ok' ? ('آخر قراءة من الحسابات ' + ageText(ageIso(LIVE.read_at)) + (liveStale() ? ' (قديمة)' : '')) : 'لا توجد قراءة من الحسابات بعد', W - 28, 74);
    ctx.textAlign = 'left'; ctx.direction = 'rtl'; ctx.fillStyle = '#1e293b'; ctx.font = '800 ' + (known.length ? 44 : 26) + 'px Tajawal, sans-serif';
    ctx.fillText(known.length ? String(known.reduce((n, r) => n + r.v, 0)) : 'غير متوفر', 30, known.length ? 62 : 56);
    const base = H - 52, mx = Math.max(1, ...known.map(r => r.v)), bw = 62, gap = (W - 60 - bw * rows.length) / Math.max(1, rows.length - 1);
    rows.forEach(({ p, v }, i) => {
      const hh = v === null ? 5 : (v ? 14 + (v / mx) * 110 : 5), x = 30 + i * (bw + gap);
      ctx.fillStyle = v ? p.neon : '#b8c2d3'; rr(ctx, x, base - hh, bw, hh, 6); ctx.fill();
      ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.font = (v === null ? '700 17px' : '800 24px') + ' Tajawal, sans-serif';
      ctx.fillText(v === null ? 'غير متوفر' : String(v), x + bw / 2, base - hh - 8);
      ctx.fillStyle = '#475569'; ctx.font = '700 22px Tajawal, sans-serif'; ctx.fillText(p.name, x + bw / 2, base + 30);
    });
  } else {
    const d = LIVE.by[cur.key];
    glyphCanvas(ctx, cur.key, 36, 40, 120);
    ctx.fillStyle = '#1e293b'; ctx.font = '800 56px Tajawal, sans-serif'; ctx.textAlign = 'left'; ctx.direction = 'rtl';
    ctx.fillText(cur.name, 190, 112);
    ctx.fillStyle = '#475569'; ctx.font = '700 40px Tajawal, sans-serif';
    ctx.fillText('منشورات: ' + liveFmt(liveVal(d, 'posts')), 190, 176); ctx.fillText('مشاهدات: ' + liveFmt(liveVal(d, 'views')), 190, 226);
    const stale = platStale(d);
    ctx.fillStyle = stale ? '#b45309' : '#64748b'; ctx.font = '700 22px Tajawal, sans-serif';
    ctx.fillText('قراءة ' + ageText(ageIso(platRead(d))) + (stale ? ' (قديمة)' : ''), 190, 266);
  }
  wb.tex.needsUpdate = true;
}

/* ---------- GHOST CO: manual snapshot, painted on its own whiteboard ---------- */
function drawGhostBoard(cv, data) {
  const c = cv.ctx;
  const unavailable = 'غير متوفر';
  const n = value => Number.isSafeInteger(value) && value >= 0 ? value.toLocaleString('en-US') : unavailable;
  const label = (s, x, y, px, color = '#1e293b', align = 'right') => {
    c.fillStyle = color; c.textAlign = align; c.direction = 'rtl';
    c.font = `800 ${px}px Tajawal, sans-serif`; c.fillText(s, x, y);
  };
  c.fillStyle = '#dfe7f2'; c.fillRect(0, 0, 768, 512);
  c.fillStyle = '#cdd9e8'; c.fillRect(0, 0, 768, 100);
  label('حالة شركة غوست', 727, 64, 54);
  c.direction = 'ltr'; c.textAlign = 'left'; c.fillStyle = '#334155'; c.font = '700 32px Tajawal, sans-serif'; c.fillText('GHOST CO', 38, 61);
  label('عدد المقاطع', 727, 157, 46);
  const cols = [['منجز', data?.clips?.done], ['قيد الإنتاج', data?.clips?.in_production], ['لم يبدأ', data?.clips?.not_started]];
  cols.forEach(([title,value], i) => {
    const x = 515 - i * 240;
    c.fillStyle = '#edf2f8'; rr(c, x, 177, 222, 128, 11); c.fill();
    label(title, x + 111, 225, 42, '#334155', 'center');
    label(n(value), x + 111, 278, 42, '#1e293b', 'center');
  });
  const line = (y) => { c.fillStyle = '#a5b6cb'; c.fillRect(32, y, 704, 2); };
  let date = 'لم تُحدَّث بعد';
  if (typeof data?.updated_at === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(data.updated_at) && Number.isFinite(Date.parse(data.updated_at))) date = fmtTime(data.updated_at);
  line(325); label('الأصول الجاهزة', 727, 377, 46); label(n(data?.ready_assets), 40, 377, 46, '#1e293b', 'left');
  line(396); label('آخر تحديث', 727, 448, 46); label(date, 40, 448, 46, '#1e293b', 'left');
  label('تحديث يدوي', 727, 490, 29, '#334155');
  cv.t.needsUpdate = true;
}

/* ---------- build one office ---------- */
const wallClock = {};
function buildOffice(dx, agents, o) {
  const root = new THREE.Group(); root.position.x = dx; scene.add(root);
  const { w, d, h } = ROOM;
  // floor
  const ft = floorTexture().t; ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(11, 8.67);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lit({ map: ft, roughness: .32, metalness: .12 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(w / 2, 0, d / 2); floor.receiveShadow = true; root.add(floor);
  // slab edge under the floor
  box(root, w + .6, .6, d + .6, '#101018', w / 2, -.35, d / 2, { cast: false });
  // walls (left x=0, back z=0)
  box(root, .5, h, d + .5, '#24242f', -.25, h / 2, d / 2);
  box(root, w + .5, h, .5, '#2e2e3d', w / 2, h / 2, -.25);
  box(root, .7, .45, d + .7, '#15151d', -.1, h + .1, d / 2, { cast: false }); box(root, w + .7, .45, .7, '#1b1b25', w / 2, h + .1, -.1, { cast: false });
  box(root, .3, .75, d, '#14141b', .15, .38, d / 2, { cast: false }); box(root, w, .75, .3, '#14141b', w / 2, .38, .15, { cast: false });
  // rug + manager mat
  box(root, 57, .08, 33, '#262b57', 32.5, .05, 23.5, { cast: false, mat: { roughness: .95 } });
  box(root, 22, .06, 16.5, '#2a2627', 44, .09, 46, { cast: false, mat: { roughness: .95 } });
  // windows, flag, plaque
  windowFrame(root, 26.6, 36, 3); windowFrame(root, 41.8, 51.2, 17); windowFrame(root, 53.4, 62.2, 29);
  box(root, 4.8, 3.2, .2, '#14141b', 40.5, 8.5, .15, { cast: false });
  box(root, 4.2, 2.6, .1, '#f1f2f7', 40.5, 8.5, .27, { cast: false });
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.65, 24), new THREE.MeshBasicMaterial({ color: '#2b40d6' })); disc.position.set(40.5, 8.5, .34); root.add(disc);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), new THREE.MeshBasicMaterial({ map: plaqueTexture(o.sign, o.sub), transparent: true, toneMapped: false }));
  pl.position.set(17, 12.2, .3); root.add(pl);
  // clock
  const ck = canvasTex(256, 256, (ctx) => {
    ctx.fillStyle = '#0b1220'; ctx.beginPath(); ctx.arc(128, 128, 124, 0, 7); ctx.fill();
    ctx.strokeStyle = '#2a3a5e'; ctx.lineWidth = 10; ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, big = i % 3 === 0; ctx.strokeStyle = big ? '#7deafc' : '#41557f'; ctx.lineWidth = big ? 8 : 4; ctx.beginPath(); ctx.moveTo(128 + Math.sin(a) * (big ? 88 : 100), 128 - Math.cos(a) * (big ? 88 : 100)); ctx.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); ctx.stroke(); }
  });
  const clockG = new THREE.Group(); clockG.position.set(.2, 10.4, 20); clockG.rotation.y = Math.PI / 2; root.add(clockG);
  clockG.add(new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshBasicMaterial({ map: ck.t, toneMapped: false })));
  const mkHand = (len, wd, col, z) => { const p = new THREE.Group(); p.position.z = z; clockG.add(p); const m = new THREE.Mesh(new THREE.BoxGeometry(wd, len, .02), new THREE.MeshBasicMaterial({ color: col })); m.position.y = len / 2 - .15; p.add(m); return p; };
  const hands = { h: mkHand(.9, .14, '#e8eefb', .02), m: mkHand(1.25, .1, '#7deafc', .03), s: mkHand(1.4, .04, '#fb7185', .04) };
  wallClock[o.sfx] = hands;
  // whiteboard
  if (!o.empty) {
    box(root, .3, 7.6, 12.6, '#233047', .2, 8.8, 34, { cast: false });
    const cv = canvasTex(512, 288, () => {}); wb.ctx = cv.ctx; wb.tex = cv.t; drawWhiteboard(0);
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(12, 6.75), new THREE.MeshBasicMaterial({ map: cv.t, toneMapped: false }));
    bm.position.set(.37, 8.8, 34); bm.rotation.y = Math.PI / 2; bm.userData.key = '__wb'; root.add(bm); hitMeshes.push(bm);
  } else {
    const cv = canvasTex(768, 512, () => {});
    box(root, .3, 9.48, 13.98, '#233047', .21, 8.7, 34, { cast: false });
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 9), new THREE.MeshBasicMaterial({ map: cv.t, toneMapped: false }));
    bm.position.set(.39, 8.7, 34); bm.rotation.y = Math.PI / 2; root.add(bm);
    let data = null;
    const draw = () => drawGhostBoard(cv, data);
    draw(); redrawOnFonts.push(draw);
    fetch('ghost-status.json', { cache: 'no-cache' }).then(r => {
      if (!r.ok) throw new Error('GHOST CO status unavailable');
      return r.json();
    }).then(d => { data = d; draw(); }).catch(() => {});
  }
  // furniture
  bookshelf(root, 10, 1.1); bookshelf(root, 22, 1.1);
  plant(root, 3.2, 3.2, 1.1); plant(root, 64.2, 7.8, 1.1); plant(root, 59, 50, 1.2);
  rack(root, 62, 13.2); consoleTable(root, 62.6, 20); sofa(root, 61.4, 33);
  pendant(root, 44, 46);
  if (Q > 0) { const wl = new THREE.PointLight('#6a7cff', 60, 38, 1.8); wl.position.set(44, 9, 4); root.add(wl); }
  // lights
  root.add(new THREE.HemisphereLight('#9aa3e6', '#2a2a3a', Q > 0 ? 1.35 : 1.7));
  const sun = new THREE.DirectionalLight('#e6ebff', Q > 0 ? 1.35 : 1.6); sun.position.set(48, 46, 52); sun.target.position.set(33, 0, 26);
  sun.castShadow = Q > 0; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
  const sc = sun.shadow.camera; sc.left = -42; sc.right = 42; sc.top = 38; sc.bottom = -38; sc.near = 10; sc.far = 130;
  root.add(sun); root.add(sun.target);
  // desks
  const rigsOut = [];
  for (const [key, a0] of Object.entries(agents)) { const a = Object.assign({ key }, a0); rigsOut.push(deskUnit(root, a)); }
  mergeGroup(root);
  return root;
}

/* ---------- build both companies ---------- */
const officeA = buildOffice(0, AGENTS, { sign: 'فريق حسن', sub: 'HASAN TEAM HQ', sfx: '', empty: false });
const officeB = buildOffice(OFFICE_DX, Object.fromEntries(Object.entries(GHOST).map(([k, a]) => [k, a])), { sign: 'شركة غوست', sub: 'GHOST CO', sfx: '_g', empty: true });
// the ghost desks use plain keys inside buildOffice; map rigs so keys stay unique
// (rigs already keyed by agent key passed in: g_* for ghost)

/* ---------- plates (HTML labels projected from 3D) ---------- */
platesLayer.innerHTML = Object.entries(ALLA).map(([key, a]) =>
  `<div class="hplate${a.empty ? ' vacant' : ''}" data-key="${key}" style="--ac:${a.color}">
    <span class="hplate-led"></span><span class="hplate-name">${a.name}</span></div>`).join('');
const plateEls = {};
platesLayer.querySelectorAll('.hplate').forEach(el => {
  plateEls[el.dataset.key] = el;
  el.addEventListener('click', () => { if (!dragged) openSheet(el.dataset.key); });
});
const _v = new THREE.Vector3();
function layoutPlates() {
  const rect = wrapRect || (wrapRect = wrap.getBoundingClientRect());
  for (const [key, rig] of Object.entries(rigs)) {
    const el = plateEls[key]; if (!el) continue;
    if (!rig.g.parent.visible) { if (el.style.display !== 'none') el.style.display = 'none'; continue; }
    rig.anchor.getWorldPosition(_v);
    const dist = camera.position.distanceTo(_v);
    _v.project(camera);
    const visible = _v.z < 1 && _v.x > -1.15 && _v.x < 1.15 && _v.y > -1.15 && _v.y < 1.15 && dist < 95;
    const dsp = visible ? '' : 'none'; if (el.style.display !== dsp) el.style.display = dsp;
    if (!visible) continue;
    const sx = (_v.x * .5 + .5) * rect.width, sy = (-_v.y * .5 + .5) * rect.height;
    const tf = `translate(-50%,-100%) translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px)`; if (el._tf !== tf) { el._tf = tf; el.style.transform = tf; }
    const zi = String(1000 - Math.round(dist)); if (el._zi !== zi) { el._zi = zi; el.style.zIndex = zi; }
    const op = dist > 70 ? '.55' : '1'; if (el._op !== op) { el._op = op; el.style.opacity = op; }
  }
}

/* ---------- camera ---------- */
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = .09;
controls.minDistance = 14; controls.maxDistance = 170;
controls.maxPolarAngle = Math.PI * .47; controls.minPolarAngle = .15;
controls.rotateSpeed = .7; controls.zoomSpeed = .9; controls.panSpeed = .8;
controls.screenSpacePanning = false;
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
let curCo = 0;
function fitDistance() {
  const asp = Math.max(.3, wrap.clientWidth / Math.max(1, wrap.clientHeight));
  return asp < 1 ? Math.min(150, 62 / asp) : 74;
}
function placeCamera(co, az, pol, dist) {
  const tx = co ? OFFICE_DX : 0;
  controls.target.set(tx + 33, 2, 26);
  const d = dist || fitDistance();
  const a = az ?? .78, p = pol ?? 1.0;   // azimuth from +z toward +x
  camera.position.set(controls.target.x + d * Math.sin(p) * Math.sin(a), controls.target.y + d * Math.cos(p), controls.target.z + d * Math.sin(p) * Math.cos(a));
  controls.update();
}
const HASAN_HINT = 'اسحب للدوران · قرّب بإصبعين · اضغط على أي مكتب لعرض بطاقة الوكيل · وعلى اللوحة لإحصائيات المنصات';
const GHOST_HINT = 'اسحب للدوران · قرّب بإصبعين · اضغط على أي مكتب لعرض بطاقته · الشاشة تعرض حالة إنتاج شركة غوست';
let tween = null, hasanView = null;
function focusCompany(i, instant) {
  if (!curCo && i) hasanView = [controls.target.clone(), camera.position.clone()];
  curCo = i;
  const fromT = controls.target.clone(), fromP = camera.position.clone();
  const toT = i ? new THREE.Vector3(OFFICE_DX, 8.5, 34) : (hasanView?.[0] || fromT);
  const aspect = wrap.clientWidth / Math.max(1, wrap.clientHeight);
  const gs = Math.max(31, 23 / Math.max(.2, aspect));
  const toP = i ? toT.clone().add(new THREE.Vector3(gs, gs * .10, gs * .19)) : (hasanView?.[1] || fromP);
  if (instant) { controls.target.copy(toT); camera.position.copy(toP); controls.update(); }
  else tween = { t0: performance.now(), dur: 900, fromT, fromP, toT, toP };
  document.querySelectorAll('#tabs .tab').forEach((b, n) => b.classList.toggle('on', n === i));
  document.getElementById('hud-title').textContent = i ? 'شركة غوست' : 'فريق حسن';
  document.getElementById('feed').style.visibility = i ? 'hidden' : '';
  document.getElementById('hint').textContent = i ? GHOST_HINT : HASAN_HINT;
  document.querySelector('.live-pill').style.visibility = i ? 'hidden' : '';
  document.getElementById('active-count').textContent = i ? '0' : String(window.__hasanActive || 0);
  document.getElementById('hud-sub').textContent = i ? 'مكاتب شاغرة · بانتظار وكلاء غوست' : (window.__hasanSub || '');
}
document.querySelectorAll('#tabs .tab').forEach((b, n) => b.addEventListener('click', () => focusCompany(n)));
let wrapRect = null, platesDirty = true;
function resize() {
  const w = wrap.clientWidth, h = wrap.clientHeight;
  wrapRect = null; platesDirty = true;
  renderer.setPixelRatio(prNow); renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();
placeCamera(0);
document.getElementById('hint').textContent = HASAN_HINT;

/* ---------- picking ---------- */
let dragged = false, downAt = null;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', e => { dragged = false; downAt = [e.clientX, e.clientY, performance.now()]; });
renderer.domElement.addEventListener('pointermove', e => { if (downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 7) dragged = true; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!downAt) return;
  const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 7;
  downAt = null;
  setTimeout(() => { dragged = false; }, 50);
  if (moved) return;
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects(hitMeshes, false)[0];
  if (!hit) return;
  const k = hit.object.userData.key;
  if (k === '__wb') openPlatforms(); else if (k) openSheet(k);
});

/* ---------- status ---------- */
function fmtTime(iso) {
  try { return new Date(iso).toLocaleString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' }); } catch { return '—'; }
}
function trunc(s, n) { s = s || ''; return s.length > n ? s.slice(0, n - 1) + '…' : s; }
const FRESH_MS = 3 * 3600e3;
function ageOf(st) { return st && st.updated_at ? Date.now() - new Date(st.updated_at).getTime() : Infinity; }
function isLive(st) { return !!st && st.state === 'active' && ageOf(st) <= FRESH_MS; }   // 'active' only counts while the timestamp is fresh
function isStaleActive(st) { return !!st && st.state === 'active' && !isLive(st); }
function ageText(ms) {
  if (!isFinite(ms)) return 'بلا توقيت';
  const m = Math.floor(ms / 60000); if (m < 60) return 'قبل ' + Math.max(1, m) + ' دقيقة';
  const h = Math.floor(m / 60); if (h < 48) return 'قبل ' + h + ' ساعة';
  return 'قبل ' + Math.floor(h / 24) + ' يوم';
}
const NA = 'غير متوفر';
function ageIso(iso) { return iso ? Date.now() - new Date(iso).getTime() : Infinity; }
function liveVal(obj, f) {   // a number is only a number if it is finite; { value, read_at } carries its own read time
  if (!obj) return { v: null, at: null };
  let x = obj[f], at = null;
  if (x && typeof x === 'object' && !Array.isArray(x)) { at = x.read_at || x.read_time || null; x = x.value; }
  if (!at && obj.field_read_at && obj.field_read_at[f]) at = obj.field_read_at[f];
  if (!at && obj[f] && typeof obj[f] === 'object' && obj[f].read_time) at = obj[f].read_time;
  return { v: (typeof x === 'number' && isFinite(x)) ? x : null, at };
}
function liveFmt(o) { return o.v === null ? NA : o.v.toLocaleString('en-US'); }
function platRead(obj) { return (obj && obj.read_at) || LIVE.read_at || null; }
function platStale(obj) { return ageIso(platRead(obj)) > LIVE_STALE_MS; }
function liveStale() { return LIVE.state !== 'ok' || ageIso(LIVE.read_at) > LIVE_STALE_MS; }
const pkeyOf = o => { const k = String(o.platform || o.key || '').toLowerCase(); return k === 'twitter' ? 'x' : k; };
function normalizeLive(d) {
  const by = {}; const src = d && d.platforms;
  if (Array.isArray(src)) src.forEach(o => { if (o && pkeyOf(o)) by[pkeyOf(o)] = o; });
  else if (src && typeof src === 'object') Object.entries(src).forEach(([k, o]) => { if (o) by[pkeyOf(Object.assign({ key: k }, o))] = o; });
  const reads = Object.values(by).map(o => o.read_at).filter(Boolean).sort();
  return { state: 'ok', read_at: (d && d.read_at) || reads[reads.length - 1] || null, by, agent: d && d.agent };
}
async function pollLive() {
  try {
    const r = await fetch('data/live.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    LIVE = normalizeLive(await r.json());
  } catch (e) { LIVE = { state: 'missing' }; }
  applyStatus(STATUS);
  if (!psheet.classList.contains('hidden')) openPlatforms();
  if (curSheetKey && !sheet.classList.contains('hidden')) openSheet(curSheetKey);
}
/* the publishing agent's status comes only from data/live.json, never from typed values */
function effAgent(key, data) {
  const base = (data.agents && data.agents[key]) || { state: 'idle' };
  if (key !== 'publishing') return base;
  const st = {};
  if (LIVE.state !== 'ok') return Object.assign(st, { state: 'unknown', last_output: null, updated_at: null, last_published: null, nolive: true });
  const ags = [LIVE.agent, ...Object.values(LIVE.by).map(o => o.agent)].filter(a => a && a.last_activity_at).sort((x, y) => new Date(y.last_activity_at) - new Date(x.last_activity_at));
  const ag = ags[0];
  const posts = Object.entries(LIVE.by).map(([k, o]) => ({ k, lp: o.last_post })).filter(x => x.lp && x.lp.at).sort((x, y) => new Date(y.lp.at) - new Date(x.lp.at));
  const lp = posts[0];
  const pname = lp ? (PLATFORMS.find(p => p.key === lp.k) || {}).name : '';
  return Object.assign(st, {
    state: ag ? String(ag.status || 'unknown') : 'unknown',
    updated_at: ag ? ag.last_activity_at : null,
    last_output: lp ? lp.lp.title || null : null,
    last_published: lp ? `${lp.lp.title || ''} · ${pname} · ${fmtTime(lp.lp.at)}` : null,
    nolive: !ag,
  });
}
function fmtNA(n) { return (n === null || n === undefined || isNaN(Number(n))) ? NA : Number(n).toLocaleString('en-US'); }
function applyStatus(data) {
  STATUS = data;
  let active = 0;
  for (const key of Object.keys(AGENTS)) {
    const st = effAgent(key, data);
    const on = isLive(st);
    if (on) active++;
    const rig = rigs[key]; if (rig) { rig.active = on; (rig.screens || []).forEach(s => { s.active = on; }); }
    const plate = plateEls[key]; if (plate) { plate.classList.toggle('active', on); plate.classList.toggle('stale', isStaleActive(st)); }
  }
  window.__hasanActive = active;
  if (!curCo) document.getElementById('active-count').textContent = String(active);
  const now = Date.now();
  const seen = (iso) => {
    const ms = typeof iso === 'string' ? Date.parse(iso) : NaN;
    return Number.isFinite(ms) && ms <= now ? ms : -Infinity;
  };
  const deskTimes = Object.keys(AGENTS).filter(key => key !== 'publishing')
    .map(key => seen(data.agents?.[key]?.updated_at));
  const desksAt = Math.max(...deskTimes);
  const publishedAt = LIVE.state === 'ok' ? Math.max(
    ...Object.values(LIVE.by).map(p => seen(p.read_at)),
    seen(effAgent('publishing', data).updated_at)
  ) : -Infinity;
  const newest = Math.max(desksAt, publishedAt);
  const scope = desksAt > publishedAt ? 'المكاتب' : 'النشر والمنصات';
  const formatHeaderTime = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
    timeZone: 'Europe/Istanbul', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
  });
  const latest = Number.isFinite(newest)
    ? `آخر سجل ${scope}: ${formatHeaderTime.format(newest)}`
    : 'لا يوجد سجل مؤكّد';
  const deskState = deskTimes.some(at => now - at > FRESH_MS) ? 'المكاتب: غير مؤكدة' : '';
  const platformState = !Number.isFinite(publishedAt) ? 'بيانات المنصات غير متوفرة' : '';
  window.__hasanSub = [latest, deskState, platformState].filter(Boolean).join(' · ');
  if (!curCo) document.getElementById('hud-sub').textContent = window.__hasanSub;
  const lines = Object.entries(AGENTS).map(([key, a]) => {
    const st = effAgent(key, data);
    return `<div class="feed-line" style="--fc:${a.color}"><span class="f-led"></span><span class="f-name">${a.name}</span><span class="f-out">${st.last_output || (key === 'publishing' ? NA : '—')}</span></div>`;
  });
  const odd = lines.length % 2 ? '<div class="feed-line"></div>' : '';
  document.getElementById('feed-track').innerHTML = lines.join('') + odd;
  feedShow();
}
/* results feed: whole rows only, two at a time, paged (the old continuous scroll cut rows in half) */
let feedPage = 0;
function feedShow() {
  const tr = document.getElementById('feed-track'); if (!tr) return;
  const pages = Math.max(1, Math.ceil(tr.children.length / 2));
  feedPage = feedPage % pages;
  tr.style.transform = `translateY(${-feedPage * 44}px)`;
}
/* swap pages while the track is faded out, so no row is ever seen cut by the panel edge */
setInterval(() => {
  const tr = document.getElementById('feed-track'); if (!tr) return;
  tr.style.opacity = '0';
  setTimeout(() => { feedPage++; feedShow(); setTimeout(() => { tr.style.opacity = '1'; }, 240); }, 200);
}, 4200);
async function poll() {
  pollLive();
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
let curSheetKey = null;
function openSheet(key) {
  curSheetKey = key;
  const a = ALLA[key];
  const st = Object.assign({}, a.empty ? { state: 'idle' } : effAgent(key.replace(/^g_/, ''), STATUS));
  const on = isLive(st), stale = isStaleActive(st);
  if (a.empty) { st.task = 'بانتظار تثبيت وكيل غوست'; st.last_output = '—'; st.updated_at = null; }
  document.getElementById('sheet-role').textContent = a.name;
  document.getElementById('sheet-role').style.color = a.color;
  document.getElementById('sheet-key').textContent = a.en;
  const pill = document.getElementById('sheet-state');
  pill.textContent = a.empty ? '○ شاغر' : (on ? '● يعمل الآن' : (st.nolive ? '◌ ' + NA : (stale ? '◌ بيانات قديمة' : '○ خامل')));
  pill.className = 'state-pill ' + (on ? 'on' : (stale ? 'stale' : 'off'));
  // privacy: the public page shows only the state of the work, never the task text
  document.getElementById('sheet-task').textContent = a.empty ? st.task : (st.nolive ? NA : (on ? 'شغّال' : (st.state === 'done' ? 'خلص' : 'واقف')));
  document.getElementById('sheet-output').textContent = st.last_output || (key === 'publishing' ? NA : '—');
  document.getElementById('sheet-updated').textContent = st.updated_at ? fmtTime(st.updated_at) + ' · ' + ageText(ageOf(st)) + (stale ? ' (الحالة المسجلة: نشط، لم تُحدَّث)' : '') : (key === 'publishing' ? NA : '—');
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
  if (key === 'publishing' || st.last_published) { document.getElementById('sheet-pub').textContent = st.last_published || NA; rowP.classList.remove('hidden'); } else rowP.classList.add('hidden');
  sheet.classList.remove('hidden');
  overlay.classList.remove('hidden');
}
function closeSheet() { curSheetKey = null; sheet.classList.add('hidden'); overlay.classList.add('hidden'); }
overlay.addEventListener('click', () => { closeSheet(); closePlatforms(); });
document.getElementById('sheet-close').addEventListener('click', closeSheet);

/* ---------- platforms sheet ---------- */
const psheet = document.getElementById('psheet');
function fmtN(n) { return (n === null || n === undefined || isNaN(Number(n))) ? '—' : Number(n).toLocaleString('en-US'); }
function weeklyRow(o) {
  const w = o && o.weekly; if (!w || typeof w !== 'object') return `<div class="prow"><span>مقارنة أسبوعية</span><b>${NA}</b></div>`;
  const L = { posts: 'منشورات', views: 'مشاهدات', interactions: 'تفاعلات', followers: 'متابعون' };
  const rows = Object.keys(L).filter(k => w[k] && typeof w[k].this_week === 'number' && typeof w[k].last_week === 'number').map(k => {
    const t = w[k].this_week, l = w[k].last_week, d = l ? Math.round((t - l) / l * 100) : null;
    const arrow = t > l ? '▲' : (t < l ? '▼' : '=');
    return `<div class="prow"><span>${L[k]}</span><b>${t.toLocaleString('en-US')} / ${l.toLocaleString('en-US')} <small class="${t > l ? 'up' : (t < l ? 'down' : '')}">${arrow}${d === null ? '' : ' ' + Math.abs(d) + '%'}</small></b></div>`;
  });
  return `<div class="pwk"><div class="pwk-h">هذا الأسبوع / الماضي</div>${rows.length ? rows.join('') : `<div class="prow"><span>—</span><b>${NA}</b></div>`}</div>`;
}
function openPlatforms() {
  const pill = document.getElementById('plat-pill');
  let banner;
  if (LIVE.state !== 'ok') { banner = `<div class="pbanner bad">لا توجد قراءة من الحسابات بعد (الملف data/live.json غير موجود). لا تُعرض أي أرقام.</div>`; pill.textContent = NA; }
  else { const st = liveStale(); banner = `<div class="pbanner ${st ? 'bad' : ''}">آخر قراءة من الحسابات: ${LIVE.read_at ? fmtTime(LIVE.read_at) + ' · ' + ageText(ageIso(LIVE.read_at)) : NA}${st ? ' — الأرقام قديمة وقد لا تكون حالية' : ''}</div>`; pill.textContent = st ? 'قديمة' : 'قراءة حقيقية'; }
  document.getElementById('plat-grid').innerHTML = banner + PLATFORMS.map(p => {
    const d = LIVE.state === 'ok' ? LIVE.by[p.key] : null;
    const stale = d ? platStale(d) : false;
    const note = f => { const x = d && d[f]; return x && typeof x === 'object' && x.note ? `<div class="pnote">${f === 'views' || f === 'interactions' ? x.note : ''}</div>` : ''; };
    const hasPT = liveVal(d, 'photos').v !== null || liveVal(d, 'text_posts').v !== null;
    const cell = f => { const o = liveVal(d, f); const own = o.at && o.at !== platRead(d) ? ` <small>(${ageText(ageIso(o.at))})</small>` : ''; return `<b>${liveFmt(o)}${o.v === null ? '' : own}</b>`; };
    const lp = d && d.last_post, sc = d && d.scheduled;
    const lastPost = lp && (lp.title || lp.at) ? `${lp.title ? trunc(lp.title, 40) : ''}${lp.at ? ' · ' + fmtTime(lp.at) : ''}` : NA;
    const sched = sc && typeof sc.count === 'number' ? `${sc.count}${sc.next_at ? ' · التالي ' + fmtTime(sc.next_at) : ''}` : NA;
    const rd = d ? platRead(d) : null;
    return `<div class="pcard${stale ? ' stale' : ''}" style="--pc:${p.neon}">
      <div class="picon"><svg width="30" height="30" viewBox="0 0 24 24">${glyphSVG(p.key, true)}</svg></div>
      <div class="pname">${p.name}</div>
      <div class="pread ${stale ? 'bad' : ''}">${rd ? 'قراءة ' + ageText(ageIso(rd)) + (stale ? ' (قديمة)' : '') : 'لا توجد قراءة'}${d && d.read_label ? (/snapshot/i.test(d.read_label) ? ' · لقطة بعد النشر، وليست قراءة 24 ساعة أو 7 أيام' : ' · ' + d.read_label) : ''}</div>
      <div class="prow"><span>منشورات</span>${cell('posts')}</div>
      <div class="prow"><span>ريلز</span>${cell('reels')}</div>
      ${hasPT || !d || liveVal(d, 'static_and_text_posts').v === null ? `<div class="prow"><span>صور</span>${cell('photos')}</div><div class="prow"><span>منشورات نصية</span>${cell('text_posts')}</div>` : `<div class="prow"><span>صور ونصوص</span>${cell('static_and_text_posts')}</div>`}
      <div class="prow wide"><span>آخر منشور</span><b>${lastPost}</b></div>${lp && lp.last_reel_at ? `<div class="prow wide"><span>آخر ريل</span><b>${fmtTime(lp.last_reel_at)}</b></div>` : ''}
      <div class="prow wide"><span>مجدول</span><b>${sched}</b></div>
      <div class="prow"><span>مشاهدات</span>${cell('views')}</div>${note('views')}
      <div class="prow"><span>تفاعلات</span>${cell('interactions')}</div>${note('interactions')}
      <div class="prow"><span>متابعون</span>${cell('followers')}</div>
      ${weeklyRow(d)}${d && d.note ? `<div class="pnote">${d.note}</div>` : ''}
    </div>`;
  }).join('') + '<div class="pfoot">كل رقم هنا يأتي من آخر قراءة حقيقية للحساب كما سجّلها وكيل النشر. «غير متوفر» تعني أنه لم يُقَس، ولا يُعرض أي رقم مكتوب يدوياً.</div>';
  psheet.classList.remove('hidden');
  overlay.classList.remove('hidden');
}
function closePlatforms() { psheet.classList.add('hidden'); overlay.classList.add('hidden'); }
document.getElementById('psheet-close').addEventListener('click', closePlatforms);


/* ---------- main loop ---------- */
function tickHands(sfx, now) {
  const h = wallClock[sfx]; if (!h) return;
  const s = now.getSeconds() + now.getMilliseconds() / 1000, m = now.getMinutes() + s / 60, hr = (now.getHours() % 12) + m / 60;
  h.s.rotation.z = -s * Math.PI / 30; h.m.rotation.z = -m * Math.PI / 30; h.h.rotation.z = -hr * Math.PI / 6;
}
function tickClock() {
  const now = new Date();
  document.getElementById('clock').textContent = now.toLocaleTimeString('ar-EG-u-nu-latn', { hour: '2-digit', minute: '2-digit' });
}
const clock = new THREE.Clock();
let lastScreen = 0;
function frame() {
  requestAnimationFrame(frame);
  const t = clock.getElapsedTime(), dt = Math.min(.05, clock.getDelta());
  if (tween) {
    const k = Math.min(1, (performance.now() - tween.t0) / tween.dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    controls.target.lerpVectors(tween.fromT, tween.toT, e); camera.position.lerpVectors(tween.fromP, tween.toP, e);
    if (k >= 1) tween = null;
  }
  const moved = controls.update() || !!tween || platesDirty;
  // only the office being looked at is drawn (both while the camera flies between them)
  const showA = !!tween || curCo === 0, showB = !!tween || curCo === 1;
  if (officeA.visible !== showA || officeB.visible !== showB) { officeA.visible = showA; officeB.visible = showB; renderer.shadowMap.needsUpdate = true; platesDirty = true; }
  for (const rig of Object.values(rigs)) {
    const on = rig.active;
    if (rig.glow) rig.glow.material.opacity += ((on ? .16 : 0) - rig.glow.material.opacity) * .08;
    if (rig.body) {
      rig.body.position.y = on ? Math.sin(t * 3.6 + rig.a.x) * .035 : Math.sin(t * 1.6 + rig.a.x) * .018;
      rig.head.rotation.y = on ? Math.sin(t * .9 + rig.a.z) * .12 : Math.sin(t * .5 + rig.a.z) * .25;
      rig.arms.forEach((p, i) => { p.rotation.x = -.36 + (on ? Math.sin(t * 18 + i * 2.4 + rig.a.x) * .06 : 0); });
    }
  }
  if (t - lastScreen > (Q === 0 ? .22 : .12)) {
    lastScreen = t;
    for (const sc of screens) if (sc.active || !sc.drawn) { drawScreen(sc, t + sc.phase); sc.drawn = true; }
    if (wb.ctx) drawWhiteboard(t);
  }
  tickHands('', new Date()); tickHands('_g', new Date());
  if (firstFrames-- > 0) renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  if (moved) { layoutPlates(); platesDirty = false; }
  // adaptive resolution: if frames are slow, step the pixel ratio down (never back up, so it cannot oscillate)
  const nowMs = performance.now();
  if (lastMs) { const d = nowMs - lastMs; if (d < 250) { accMs += d; accN++; } }
  lastMs = nowMs;
  if (accN >= 45) { const avg = accMs / accN; accMs = 0; accN = 0; if (avg > 30 && prNow > 1.25) { prNow = Math.max(1.25, prNow - .15); resize(); } }
}
let lastMs = 0, accMs = 0, accN = 0, firstFrames = 3;
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => redrawOnFonts.forEach(f => f()));
applyStatus(FALLBACK_STATUS);
poll();
setInterval(poll, 15000);
tickClock(); setInterval(tickClock, 1000);
frame();

// hooks for previews / tests
(function hooks() {
  const h = location.hash;
  const m = /#cam=([-\d.]+),([-\d.]+),([-\d.]+)(?:,(\d))?/.exec(h);
  if (h.includes('co=ghost')) focusCompany(1, true);
  if (m) { if (m[4] === '1') { curCo = 1; } placeCamera(m[4] === '1' ? 1 : 0, +m[1], +m[2], +m[3]); }
  if (h.startsWith('#open=')) { const k = decodeURIComponent(h.slice(6)); if (k === 'platforms') openPlatforms(); else if (ALLA[k]) openSheet(k); }
  window.__office = { renderer, Q, camera, controls, focusCompany, placeCamera, rigs };
})();
