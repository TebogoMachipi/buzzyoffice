// The BuzzyOffice bee: plays the opening, then lives in the #bee-spot on the home page.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial,
  SphereGeometry, CapsuleGeometry, ConeGeometry, TubeGeometry, ShapeGeometry, TorusGeometry, Shape,
  CatmullRomCurve3, Vector3, HemisphereLight, DirectionalLight, DoubleSide, CanvasTexture,
  SRGBColorSpace, MathUtils,
} from './vendor/three-bee.min.js';

const YELLOW = '#ffc21a', INK = '#0a1b4a', BLUE = '#1c4fe0';
const OPENING_SECONDS = 2.6;
const BEE_HEIGHT = 4.5; // In 3D units, antennae to stinger.

const page = document.documentElement;
const spot = document.getElementById('bee-spot');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const opening = page.classList.contains('intro');

function endOpening() {
  page.classList.remove('intro');
  try { sessionStorage.setItem('bee', '1'); } catch (e) { /* fine */ }
}

function buildBee() {
  const bee = new Group();
  const yellow = new MeshPhysicalMaterial({ color: YELLOW, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const ink = new MeshPhysicalMaterial({ color: INK, roughness: 0.35, clearcoat: 0.6 });
  const white = new MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 });
  const add = (parent, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const tube = (points, radius) =>
    new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), 24, radius, 10);

  // Striped body
  const paint = document.createElement('canvas');
  paint.width = 8; paint.height = 256;
  const brush = paint.getContext('2d');
  brush.fillStyle = YELLOW; brush.fillRect(0, 0, 8, 256);
  brush.fillStyle = INK;
  brush.fillRect(0, 122, 8, 32); brush.fillRect(0, 178, 8, 30); brush.fillRect(0, 232, 8, 24);
  const stripes = new CanvasTexture(paint);
  stripes.colorSpace = SRGBColorSpace;
  const body = add(bee, new SphereGeometry(1, 48, 48),
    new MeshPhysicalMaterial({ map: stripes, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 }), 0, -0.55, 0);
  body.scale.set(0.86, 1.08, 0.8);
  const sting = add(bee, new ConeGeometry(0.13, 0.42, 20), ink, 0, -1.75, -0.1);
  sting.rotation.x = Math.PI;

  // Office tie and collar
  const tie = new Shape();
  tie.moveTo(-0.09, 0); tie.lineTo(0.09, 0); tie.lineTo(0.17, -0.62); tie.lineTo(0, -0.82); tie.lineTo(-0.17, -0.62);
  const blue = new MeshStandardMaterial({ color: BLUE, roughness: 0.5, side: DoubleSide });
  const tieMesh = add(bee, new ShapeGeometry(tie), blue, 0, 0.12, 0.8);
  tieMesh.rotation.x = -0.1;
  add(bee, new SphereGeometry(0.13, 20, 20), blue, 0, 0.16, 0.76).scale.set(1, 0.8, 0.6);
  const collar = add(bee, new TorusGeometry(0.56, 0.1, 14, 48), white, 0, 0.24, 0.06);
  collar.rotation.x = Math.PI / 2 + 0.12;

  // Head
  const head = new Group();
  head.position.set(0, 1.0, 0.1);
  bee.add(head);
  add(head, new SphereGeometry(0.94, 48, 48), yellow).scale.set(1.06, 0.94, 0.94);
  const eyes = [];
  for (const side of [-1, 1]) {
    const eye = new Group();
    eye.position.set(side * 0.4, 0.04, 0.8);
    eye.rotation.y = side * 0.36;
    head.add(eye);
    eyes.push(eye);
    add(eye, new SphereGeometry(0.2, 28, 28), ink).scale.set(0.85, 1.15, 0.5);
    add(eye, new SphereGeometry(0.065, 16, 16), white, 0.05 - side * 0.02, 0.09, 0.09);
    add(eye, new SphereGeometry(0.03, 12, 12), white, -0.05, -0.08, 0.1);
    const cheek = add(head, new SphereGeometry(0.15, 20, 20),
      new MeshStandardMaterial({ color: '#ff9a3d', roughness: 0.8 }), side * 0.66, -0.24, 0.62);
    cheek.scale.set(1, 0.65, 0.3);
    cheek.rotation.y = side * 0.75;
    add(head, tube([[side * 0.28, 0.78, 0.1], [side * 0.36, 1.15, 0.14], [side * 0.62, 1.36, 0.2]], 0.045), ink);
    add(head, new SphereGeometry(0.12, 20, 20), ink, side * 0.64, 1.37, 0.2);
  }
  add(head, tube([[-0.19, -0.23, 0.86], [-0.1, -0.32, 0.87], [0, -0.35, 0.875], [0.1, -0.32, 0.87], [0.19, -0.23, 0.86]], 0.032), ink);

  // Wings: the group is the hinge, so flapping is one rotation
  const glass = new MeshPhysicalMaterial({
    color: '#eaf3ff', transparent: true, opacity: 0.72, roughness: 0.12, clearcoat: 1, side: DoubleSide, depthWrite: false });
  const wings = [];
  for (const side of [-1, 1]) {
    const hinge = new Group();
    hinge.position.set(side * 0.3, 0.02, -0.62);
    bee.add(hinge);
    const upper = add(hinge, new SphereGeometry(1, 36, 24), glass, side * 1.02, 0.5, 0);
    upper.scale.set(1.08, 0.56, 0.05); upper.rotation.z = side * 0.5;
    const lower = add(hinge, new SphereGeometry(1, 36, 24), glass, side * 0.78, -0.3, 0);
    lower.scale.set(0.74, 0.38, 0.05); lower.rotation.z = side * -0.3;
    wings.push({ hinge, side });
  }

  // Arms and feet
  const limb = new CapsuleGeometry(0.085, 0.42, 8, 16);
  const arms = [-1, 1].map((side) => {
    const shoulder = new Group();
    shoulder.position.set(side * 0.68, -0.12, 0.3);
    bee.add(shoulder);
    add(shoulder, limb, ink, 0, -0.26, 0);
    add(shoulder, new SphereGeometry(0.13, 18, 18), ink, 0, -0.54, 0);
    shoulder.rotation.z = side * 0.75;
    const foot = add(bee, limb, ink, side * 0.3, -1.62, 0.22);
    foot.scale.setScalar(0.8); foot.rotation.z = side * 0.16;
    return shoulder;
  });
  return { bee, head, eyes, wings, arms };
}

function start() {
  const canvas = document.createElement('canvas');
  canvas.id = 'bee-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  document.body.append(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.1, 100);
  camera.position.z = 22;
  scene.add(new HemisphereLight('#ffffff', '#7fa4ff', 2.1));
  const sun = new DirectionalLight('#ffffff', 2.6); sun.position.set(4, 6, 8); scene.add(sun);
  const rim = new DirectionalLight('#9cc0ff', 2.2); rim.position.set(-6, 2, -5); scene.add(rim);
  const parts = buildBee();
  const { bee, head, eyes, wings, arms } = parts;
  scene.add(bee);

  let width, height, unit; // unit = 3D units per screen pixel
  function measure() {
    width = page.clientWidth;
    const bottom = spot ? spot.getBoundingClientRect().bottom + scrollY + 40 : 0;
    height = Math.max(innerHeight, bottom);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    unit = (2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z) / height;
  }
  const place = (x, y, size) => ({
    x: (x - width / 2) * unit, y: (height / 2 - y) * unit, s: (size * unit) / BEE_HEIGHT });
  const centre = () => place(width / 2, innerHeight * 0.4, Math.min(innerHeight * 0.4, width * 0.62));
  function home() {
    if (!spot) return place(width * 1.3, -innerHeight * 0.4, 200); // No spot here: fly away.
    const box = spot.getBoundingClientRect();
    return place(box.left + scrollX + box.width / 2, box.top + scrollY + box.height / 2,
      Math.min(box.height, box.width * 1.05) * 0.94);
  }

  measure();
  const look = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    look.x = (e.clientX / innerWidth) * 2 - 1; look.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });
  let spin = 0;
  if (spot) spot.addEventListener('click', () => { if (!calm) spin = Math.PI * 2; });

  let at = home(), leaving = !opening, leftAt = 0, clock = 0, last = 0, visible = true, gone = false;
  if (opening) {
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    at = centre();
  }

  function pose(t, dt) {
    if (opening && !leaving && t > OPENING_SECONDS && document.readyState === 'complete') {
      leaving = true; leftAt = t; endOpening();
    }
    let goal, roll = 0, turn = 0, wave;
    if (!leaving) {
      // One loop in from the corner, landing in the middle.
      const c = centre(), p = MathUtils.smootherstep(Math.min(t / 1.7, 1), 0, 1), far = 1 - p;
      const angle = far * Math.PI * 2.2;
      at = { x: c.x - Math.sin(angle) * far * width * unit * 0.55 - far * width * unit * 0.3,
        y: c.y + (1 - Math.cos(angle)) * far * innerHeight * unit * 0.3 + far * 2,
        s: c.s * (0.25 + 0.75 * p) };
      turn = far * 5; roll = -far * 0.7;
      wave = p > 0.85 ? 1 : 0;
    } else {
      goal = home();
      const ease = calm || !opening ? 1 : 1 - Math.exp(-dt * 3.4);
      const dx = goal.x - at.x;
      at.x += dx * ease; at.y += (goal.y - at.y) * ease; at.s += (goal.s - at.s) * ease;
      roll = MathUtils.clamp(-dx * 0.06, -0.5, 0.5);
      wave = t - leftAt < 4.5 || t % 11 < 2 ? 1 : 0;
      if (!spot && t - leftAt > 2) gone = true;
    }
    spin = Math.max(0, spin - dt * 8);
    const bob = calm ? 0 : Math.sin(t * 2.1) * 0.09 * at.s;
    bee.position.set(at.x, at.y + bob + 0.12 * at.s, 0);
    bee.scale.setScalar(at.s);
    bee.rotation.set(0.06, -0.28 + turn + spin + look.x * 0.28, roll + (calm ? 0 : Math.sin(t * 1.3) * 0.04));
    const soft = 1 - Math.exp(-dt * 6);
    head.rotation.y += (look.x * 0.4 - head.rotation.y) * soft;
    head.rotation.x += (look.y * 0.22 - head.rotation.x) * soft;
    const blink = t % 4.2 < 0.13 && !calm ? 0.1 : 1;
    eyes.forEach((eye) => { eye.scale.y = blink; });
    const flap = calm ? 0.25 : Math.sin(t * 46) * 0.5;
    wings.forEach(({ hinge, side }) => { hinge.rotation.y = side * (0.15 + flap); });
    const lift = wave ? 2.65 + Math.sin(t * 9) * 0.28 : 0.75;
    arms[1].rotation.z += (lift - arms[1].rotation.z) * (calm ? 1 : soft);
  }

  function frame(now) {
    if (gone) { renderer.dispose(); canvas.remove(); return; }
    const dt = Math.min((now - last) / 1000 || 0, 0.05);
    last = now; clock += dt;
    if (visible) { pose(clock, dt); renderer.render(scene, camera); }
    if (!calm) requestAnimationFrame(frame);
  }
  page.classList.add('bee-ready');
  requestAnimationFrame(frame);

  addEventListener('resize', () => { measure(); if (calm) requestAnimationFrame(frame); });
  if (document.fonts) document.fonts.ready.then(measure);
  if (spot) new IntersectionObserver(([e]) => { visible = !leaving || e.isIntersecting; }).observe(spot);
}

if (spot || opening) {
  try {
    start();
  } catch (problem) {
    // No 3D on this device: the flat bee stays in place instead.
    if (opening) setTimeout(endOpening, 1200);
  }
}
