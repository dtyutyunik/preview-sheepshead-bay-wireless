// The "What's broken?" 3D phone. A generic phone built in code with three.js:
// cover glass, display, frame, logic board, battery, charging port and back glass,
// each its own part so the phone can open up toward whatever the visitor picks.
// No model file to download. Not a copy of any real phone.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const W = 0.72, H = 1.48, R = 0.11;
const BLUE = new THREE.Color('#1E63C6');

/* ---------- geometry helpers ---------- */
function rrShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
function slab(w, h, r, depth, mat, bevel = 0.003) {
  const g = new THREE.ExtrudeGeometry(rrShape(w, h, r), {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 20,
  });
  g.translate(0, 0, -depth / 2);
  return new THREE.Mesh(g, mat);
}
function flatRR(w, h, r, mat) {
  const g = new THREE.ShapeGeometry(rrShape(w, h, r), 20);
  const uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  return new THREE.Mesh(g, mat);
}
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

/* ---------- canvas textures ---------- */
function screenTexture() {
  const c = document.createElement('canvas'); c.width = 600; c.height = 1234;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#3C82E6'); g.addColorStop(0.55, '#1E63C6'); g.addColorStop(1, '#0F2A55');
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  // soft light sweep
  const s = x.createRadialGradient(150, 260, 10, 150, 260, 700);
  s.addColorStop(0, 'rgba(255,255,255,.22)'); s.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = s; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#fff'; x.textAlign = 'center';
  x.font = '800 210px "Barlow Condensed", "Arial Narrow", sans-serif';
  x.fillText('REPAIR', 300, 470);
  x.font = '600 34px Manrope, system-ui, sans-serif';
  x.globalAlpha = 0.85; x.fillText('Sheepshead Bay Wireless', 300, 540);
  x.globalAlpha = 1;
  // a small pill, like a widget
  x.fillStyle = 'rgba(255,255,255,.16)';
  x.beginPath(); x.roundRect(120, 1010, 360, 70, 35); x.fill();
  x.fillStyle = '#fff'; x.font = '700 30px Manrope, system-ui, sans-serif'; x.fillText('Swipe up to call', 300, 1056);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function crackTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1052;
  const x = c.getContext('2d');
  const r = rng(7);
  const cx = 400, cy = 170;
  x.lineCap = 'round'; x.lineJoin = 'round';
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + r() * 0.25;
    const len = 120 + r() * 520;
    let px = cx, py = cy;
    x.strokeStyle = `rgba(255,255,255,${0.55 + r() * 0.4})`;
    x.lineWidth = 1 + r() * 1.8;
    x.beginPath(); x.moveTo(px, py);
    const steps = 6 + Math.floor(r() * 6);
    for (let k = 1; k <= steps; k++) {
      const d = (len / steps) * k;
      const j = (r() - 0.5) * 0.35;
      px = cx + Math.cos(a + j) * d; py = cy + Math.sin(a + j) * d;
      x.lineTo(px, py);
    }
    x.stroke();
  }
  for (let ring = 1; ring <= 3; ring++) {
    const rad = 28 * ring + r() * 30;
    x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.2;
    x.beginPath();
    for (let a = 0; a < Math.PI * 2; a += 0.3) {
      const rr = rad + (r() - 0.5) * 14;
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (r() < 0.25) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.stroke();
  }
  const spot = x.createRadialGradient(cx, cy, 0, cx, cy, 40);
  spot.addColorStop(0, 'rgba(255,255,255,.75)'); spot.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = spot; x.fillRect(cx - 40, cy - 40, 80, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function batteryLabel() {
  const c = document.createElement('canvas'); c.width = 400; c.height = 520;
  const x = c.getContext('2d');
  x.fillStyle = '#23272E'; x.fillRect(0, 0, 400, 520);
  x.fillStyle = 'rgba(255,255,255,.82)';
  x.font = '700 34px Manrope, system-ui, sans-serif'; x.fillText('Li-ion', 36, 80);
  x.font = '500 20px Manrope, system-ui, sans-serif';
  x.fillStyle = 'rgba(255,255,255,.5)';
  ['Rechargeable battery', 'Illustration only', ''].forEach((l, i) => x.fillText(l, 36, 120 + i * 30));
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2;
  for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(36, 300 + i * 26); x.lineTo(36 + 140 + (i % 3) * 60, 300 + i * 26); x.stroke(); }
  x.strokeRect(270, 380, 90, 90);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(15,42,85,.55)'); g.addColorStop(0.5, 'rgba(15,42,85,.18)'); g.addColorStop(1, 'rgba(15,42,85,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/* ---------- the states the phone can be in ---------- */
// rx, ry: rotation. lift: move the phone up. Offsets are along the phone's own axes.
const BASE = { lift: 0, glass: 0, glassX: 0, glassY: 0, display: 0, displayY: 0, board: 0, battery: 0, batteryX: 0, back: 0, backX: 0, port: 0, crack: 0 };
const STATES = {
  overview: { ...BASE, rx: 0.14, ry: -1.12, glass: 0.5, display: 0.27, board: -0.06, battery: -0.22, back: -0.5 },
  screen:   { ...BASE, rx: 0.08, ry: -0.36, glass: 0.36, glassX: -0.2, glassY: 0.3, display: 0.16, displayY: 0.14, crack: 1 },
  battery:  { ...BASE, rx: 0.12, ry: Math.PI + 0.42, battery: -0.16, back: -0.3, backX: 0.78 },
  port:     { ...BASE, rx: -0.78, ry: -0.38, lift: 0.22, port: -0.2 },
};

export async function mount(stage, { reduce = false, mobile = false } = {}) {
  const host = stage.querySelector('[data-canvas]');
  const hotWrap = stage.querySelector('[data-hotspots]');
  try { await document.fonts?.load('800 40px "Barlow Condensed"'); } catch (e) { /* fonts are optional */ }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2.5, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xbcd3ff, 1.2); rim.position.set(-3, 1, -2); scene.add(rim);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camera.position.set(0, 0.05, 4.4);

  /* materials */
  const M = {
    frame: new THREE.MeshPhysicalMaterial({ color: '#C7CCD4', metalness: 1, roughness: 0.26 }),
    back: new THREE.MeshPhysicalMaterial({ color: '#E7EAEE', metalness: 0.1, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.2 }),
    lens: new THREE.MeshPhysicalMaterial({ color: '#0B0D12', metalness: 0.2, roughness: 0.08, clearcoat: 1 }),
    ring: new THREE.MeshPhysicalMaterial({ color: '#B9BFC8', metalness: 1, roughness: 0.2 }),
    pcb: new THREE.MeshStandardMaterial({ color: '#1C3550', roughness: 0.55, metalness: 0.2 }),
    chip: new THREE.MeshStandardMaterial({ color: '#16181D', roughness: 0.4, metalness: 0.3 }),
    shield: new THREE.MeshStandardMaterial({ color: '#BFC5CE', roughness: 0.3, metalness: 1 }),
    battery: new THREE.MeshStandardMaterial({ color: '#2A2E35', roughness: 0.5, metalness: 0.35, emissive: BLUE, emissiveIntensity: 0 }),
    label: new THREE.MeshStandardMaterial({ map: batteryLabel(), roughness: 0.6, emissive: BLUE, emissiveIntensity: 0 }),
    port: new THREE.MeshStandardMaterial({ color: '#C2C8D0', roughness: 0.25, metalness: 1, emissive: BLUE, emissiveIntensity: 0 }),
    hole: new THREE.MeshBasicMaterial({ color: '#07080A' }),
    flex: new THREE.MeshStandardMaterial({ color: '#C98A3C', roughness: 0.45, metalness: 0.3 }),
    panel: new THREE.MeshStandardMaterial({ color: '#06070A', roughness: 0.35, metalness: 0.2 }),
    screen: new THREE.MeshBasicMaterial({ map: screenTexture(), toneMapped: false }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#DCE8FA', metalness: 0, roughness: 0.03, transparent: true, opacity: 0.22, clearcoat: 1, envMapIntensity: 2, depthWrite: false }),
    crack: new THREE.MeshBasicMaterial({ map: crackTexture(), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
  };

  const rig = new THREE.Group(); scene.add(rig);
  const phone = new THREE.Group(); rig.add(phone);

  // frame ring with side buttons
  const ring = rrShape(W, H, R); ring.holes.push(rrShape(W - 0.036, H - 0.036, R - 0.018));
  const frameGeo = new THREE.ExtrudeGeometry(ring, { depth: 0.064, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 4, curveSegments: 24 });
  frameGeo.translate(0, 0, -0.032);
  const frame = new THREE.Mesh(frameGeo, M.frame); phone.add(frame);
  [[W / 2 + 0.006, 0.36, 0.16], [-W / 2 - 0.006, 0.42, 0.1], [-W / 2 - 0.006, 0.26, 0.1]].forEach(([bx, by, bh]) => {
    const b = new THREE.Mesh(new RoundedBoxGeometry(0.014, bh, 0.03, 2, 0.006), M.frame); b.position.set(bx, by, 0); phone.add(b);
  });

  // logic board
  const board = new THREE.Group(); phone.add(board);
  const pcb = slab(0.6, 0.34, 0.03, 0.008, M.pcb, 0.001); pcb.position.set(0, 0.5, 0); board.add(pcb);
  [[-0.14, 0.52, 0.16, 0.12, M.shield], [0.1, 0.46, 0.18, 0.1, M.shield], [0.16, 0.6, 0.08, 0.06, M.chip], [-0.02, 0.6, 0.06, 0.05, M.chip], [-0.2, 0.4, 0.06, 0.05, M.chip]].forEach(([cx, cy, cw, ch, m]) => {
    const chip = new THREE.Mesh(new RoundedBoxGeometry(cw, ch, 0.012, 1, 0.003), m); chip.position.set(cx, cy, -0.008); board.add(chip);
  });
  board.position.z = -0.004;

  // battery
  const battery = new THREE.Group(); phone.add(battery);
  const cell = new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.7, 0.028, 3, 0.012), M.battery); battery.add(cell);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.57), M.label); label.position.z = -0.0145; label.rotation.y = Math.PI; battery.add(label);
  battery.position.set(0, -0.14, -0.006);

  // charging port and its flex cable
  const port = new THREE.Group(); phone.add(port);
  const portBody = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.05, 0.03, 2, 0.008), M.port); port.add(portBody);
  const hole = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.02, 0.014, 2, 0.006), M.hole); hole.position.set(0, -0.019, 0); port.add(hole);
  const flex = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.16, 0.002), M.flex); flex.position.set(0, 0.1, -0.01); port.add(flex);
  [-0.17, 0.17].forEach((sx) => { const g = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.03, 0.022, 2, 0.008), M.shield); g.position.set(sx, 0, 0); port.add(g); });
  port.position.set(0, -H / 2 + 0.03, 0);

  // display panel and screen image
  const display = new THREE.Group(); phone.add(display);
  display.add(slab(W - 0.03, H - 0.03, R - 0.015, 0.006, M.panel, 0.001));
  const screen = flatRR(W - 0.05, H - 0.05, R - 0.025, M.screen); screen.position.z = 0.0045; display.add(screen);
  display.position.z = 0.026;

  // cover glass with the crack overlay
  const glass = new THREE.Group(); phone.add(glass);
  glass.add(slab(W - 0.006, H - 0.006, R - 0.003, 0.005, M.glass, 0.0025));
  const crack = flatRR(W - 0.05, H - 0.05, R - 0.025, M.crack); crack.position.z = 0.0058; glass.add(crack);
  glass.position.z = 0.034;

  // back glass with camera plateau
  const back = new THREE.Group(); phone.add(back);
  back.add(slab(W - 0.006, H - 0.006, R - 0.003, 0.006, M.back, 0.0025));
  const plate = slab(0.27, 0.27, 0.075, 0.01, M.back, 0.003); plate.position.set(0.17, 0.53, -0.01); back.add(plate);
  [[0.115, 0.59], [0.115, 0.47], [0.225, 0.53]].forEach(([lx, ly], i) => {
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(i < 2 ? 0.043 : 0.018, i < 2 ? 0.043 : 0.018, 0.012, 32), i < 2 ? M.lens : M.ring);
    lens.rotation.x = Math.PI / 2; lens.position.set(lx, ly, -0.019); back.add(lens);
    if (i < 2) { const tr = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.006, 10, 40), M.ring); tr.position.set(lx, ly, -0.024); back.add(tr); }
  });
  back.position.z = -0.036;

  // floor shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.8), new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.02; scene.add(shadow);

  // hotspot anchors ride on their parts
  const anchors = { screen: new THREE.Object3D(), battery: new THREE.Object3D(), port: new THREE.Object3D() };
  anchors.screen.position.set(-0.08, 0.28, 0.004); glass.add(anchors.screen);
  anchors.battery.position.set(0, 0, -0.016); battery.add(anchors.battery);
  anchors.port.position.set(0.1, -0.02, 0); port.add(anchors.port);
  const hots = Object.fromEntries([...hotWrap.querySelectorAll('[data-hot]')].map((b) => [b.dataset.hot, b]));

  /* state, drag and size */
  let target = { ...STATES.overview };
  const cur = { ...STATES.overview };
  let active = 'overview';
  const user = { rx: 0, ry: 0 };
  const userTarget = { rx: 0, ry: 0 };
  const glow = { battery: 0, port: 0 };

  function show(name, instant = false) {
    active = STATES[name] ? name : 'overview';
    target = { ...STATES[active] };
    userTarget.rx = 0; userTarget.ry = 0;
    if (instant || reduce) { Object.assign(cur, target); user.rx = user.ry = 0; }
  }

  let dragging = false, lx = 0, ly = 0;
  host.addEventListener('pointerdown', (e) => { dragging = true; lx = e.clientX; ly = e.clientY; host.setPointerCapture(e.pointerId); stage.querySelector('[data-hint]')?.remove(); });
  host.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    userTarget.ry += (e.clientX - lx) * 0.012;
    userTarget.rx = THREE.MathUtils.clamp(userTarget.rx + (e.clientY - ly) * 0.006, -0.7, 0.7);
    lx = e.clientX; ly = e.clientY;
  });
  const end = () => { dragging = false; };
  host.addEventListener('pointerup', end); host.addEventListener('pointercancel', end);
  host.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { userTarget.ry -= 0.35; e.preventDefault(); }
    if (e.key === 'ArrowRight') { userTarget.ry += 0.35; e.preventDefault(); }
  });

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the whole phone, opened up, inside the frame
    const fitH = 2.35, fitW = 2.1;
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.z = Math.max(fitH / 2 / t, fitW / 2 / t / camera.aspect);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(host);
  size();

  /* render loop, only while the stage is on screen */
  let visible = true, last = performance.now(), raf = 0;
  const tmp = new THREE.Vector3();
  const KEYS = Object.keys(STATES.overview);
  function frameLoop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const k = reduce ? 1 : 1 - Math.exp(-dt * 5.2);
    KEYS.forEach((key) => { cur[key] += (target[key] - cur[key]) * k; });
    user.rx += (userTarget.rx - user.rx) * (reduce ? 1 : 1 - Math.exp(-dt * 8));
    user.ry += (userTarget.ry - user.ry) * (reduce ? 1 : 1 - Math.exp(-dt * 8));
    glow.battery += ((active === 'battery' ? 0.35 : 0) - glow.battery) * k;
    glow.port += ((active === 'port' ? 0.6 : 0) - glow.port) * k;

    const sway = reduce || mobile || dragging ? 0 : Math.sin(now / 1800) * 0.06;
    rig.rotation.set(cur.rx + user.rx, cur.ry + user.ry + sway, 0, 'YXZ');
    rig.position.y = cur.lift;
    glass.position.set(cur.glassX, cur.glassY, 0.034 + cur.glass);
    display.position.set(0, cur.displayY, 0.026 + cur.display);
    board.position.z = -0.004 + cur.board;
    battery.position.z = -0.006 + cur.battery;
    back.position.set(cur.backX, 0, -0.036 + cur.back);
    port.position.y = -H / 2 + 0.03 + cur.port;
    M.crack.opacity = cur.crack;
    M.battery.emissiveIntensity = M.label.emissiveIntensity = glow.battery;
    M.port.emissiveIntensity = glow.port;
    shadow.material.opacity = 1 - Math.min(0.6, cur.lift * 2);

    renderer.render(scene, camera);

    // place the hotspot buttons over their parts
    const w = host.clientWidth, h = host.clientHeight;
    for (const [name, a] of Object.entries(anchors)) {
      a.getWorldPosition(tmp); tmp.project(camera);
      const b = hots[name]; if (!b) continue;
      b.style.transform = `translate(${((tmp.x + 1) / 2) * w - 11}px, ${((1 - tmp.y) / 2) * h - 11}px)`;
      b.classList.toggle('is-away', active !== 'overview' && active !== name);
    }
    hotWrap.hidden = false;
    if (visible) raf = requestAnimationFrame(frameLoop);
  }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frameLoop); }
  }).observe(stage);

  raf = requestAnimationFrame(frameLoop);
  stage.classList.add('is-3d');
  return { show };
}
