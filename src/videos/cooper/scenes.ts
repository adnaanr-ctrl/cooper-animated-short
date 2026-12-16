// Five hand-built scenes (office, plane cabin, night airfield, night sky, lake + riverbank) from boxes and cylinders.
import * as THREE from "three";
import { lam } from "../bridge/build";
import { NOINK } from "../bridge/ink";

export const mat = (c: string) => lam("k" + c, () => ({ color: c }));
export const glowMat = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const rnd = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export const mesh = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, cast = true) => {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o;
};
export const box = (g: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, c: string | THREE.Material, cast = true) =>
  mesh(g, new THREE.BoxGeometry(w, h, d), typeof c === "string" ? mat(c) : c, x, y, z, cast);
export const cyl = (g: THREE.Object3D, rt: number, rb: number, h: number, x: number, y: number, z: number, c: string | THREE.Material, seg = 14, cast = true) =>
  mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), typeof c === "string" ? mat(c) : c, x, y, z, cast);

const textTex = (text: string, w: number, h: number, bg: string, fg: string) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const g = cv.getContext("2d")!;
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const lines = text.split("\n"), fs = Math.min(h / lines.length * 0.62, w / Math.max(...lines.map((l) => l.length)) * 1.25);
  g.fillStyle = fg; g.font = `bold ${fs}px "Arial Black", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  lines.forEach((l, i) => g.fillText(l, w / 2, (h * (i + 0.5)) / lines.length));
  g.strokeStyle = "#241726"; g.lineWidth = Math.max(4, h * 0.03); g.strokeRect(0, 0, w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
/** unlit text card (props: signs, notes, ticket, screens) */
export const sign = (g: THREE.Object3D, text: string, w: number, h: number, x: number, y: number, z: number, bg = "#f4ecd6", fg = "#241726", ry = 0, rz = 0, bright = 1) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textTex(text, 512, Math.round(512 * h / w), bg, fg), color: new THREE.Color(bright, bright, bright) }));
  m.position.set(x, y, z); m.rotation.set(0, ry, rz); g.add(m); return m;
};
const paint = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const glowPlane = (g: THREE.Object3D, w: number, h: number, x: number, y: number, z: number, col: THREE.Color, ry = 0, map?: THREE.Texture) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: col, map: map ?? null }));
  m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
};

// ================= OFFICE =================
export type Office = { g: THREE.Group; screen: THREE.Mesh; fileBox: THREE.Group; horns: THREE.Mesh };
export function buildOffice(): Office {
  const g = new THREE.Group();
  box(g, 14, 0.2, 16, 0, -0.1, -1, "#7a5238");
  for (let i = 0; i < 9; i++) box(g, 14, 0.005, 0.06, 0, 0.003, -8 + i * 1.8, "#5d3d2a", false);
  box(g, 14, 5.2, 0.3, 0, 2.6, -8.15, "#2f6a72");
  box(g, 0.3, 5.2, 16, -7, 2.6, -1, "#2a5961"); box(g, 0.3, 5.2, 16, 7, 2.6, -1, "#2a5961");
  box(g, 14, 0.3, 16, 0, 5.2, -1, "#e9dfc7", false);
  box(g, 14, 1.1, 0.12, 0, 0.55, -7.95, "#4a362d");
  box(g, 14, 0.12, 0.2, 0, 1.12, -7.9, "#e9dfc7", false);
  // corkboard with pinned notes, a mystery photo and red string
  box(g, 5.7, 2.9, 0.08, -2.4, 2.75, -7.96, "#4a2f1e");
  box(g, 5.4, 2.6, 0.1, -2.4, 2.75, -7.9, "#b98a52");
  const cols = ["#f4ecd6", "#f6df6a", "#f3b8c4", "#cfe8f2"];
  for (let i = 0; i < 26; i++) {
    const nx = -4.9 + rnd(i) * 5.0, ny = 1.65 + rnd(i, 3) * 2.2;
    const n = box(g, 0.5, 0.36, 0.02, nx, ny, -7.83, cols[i % 4], false); n.rotation.z = (rnd(i, 5) - 0.5) * 0.5;
  }
  const strings: [number, number, number, number][] = [[-4.4, 2.2, -2.4, 3.1], [-2.4, 3.1, -0.6, 2.0], [-4.1, 3.5, -2.4, 3.1], [-0.8, 3.4, -2.4, 3.1]];
  for (const [x0, y0, x1, y1] of strings) {
    const len = Math.hypot(x1 - x0, y1 - y0), b = box(g, len, 0.025, 0.02, (x0 + x1) / 2, (y0 + y1) / 2, -7.78, "#b5262b", false);
    b.rotation.z = Math.atan2(y1 - y0, x1 - x0);
  }
  sign(g, "?", 1.0, 1.25, -2.4, 3.05, -7.76, "#1b1b22", "#f2d060");
  sign(g, "NORJAK\nCASE 1971", 1.7, 0.6, -4.2, 3.95, -7.76, "#f1e8d0", "#7a1f1f");
  // a pinned sketch of a green horned helmet (our own generic trickster drawing)
  const hornsTex = paint(256, 320, (c) => {
    c.fillStyle = "#f4ecd6"; c.fillRect(0, 0, 256, 320);
    c.fillStyle = "#e0b33a"; c.strokeStyle = "#241726"; c.lineWidth = 8;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(128 + s * 40, 110); c.quadraticCurveTo(128 + s * 120, 100, 128 + s * 100, 10); c.quadraticCurveTo(128 + s * 70, 70, 128 + s * 28, 80); c.closePath(); c.fill(); c.stroke(); }
    c.fillStyle = "#2e7d4f"; c.beginPath(); c.ellipse(128, 190, 70, 80, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = "#121014"; c.beginPath(); c.ellipse(128, 150, 70, 38, 0, Math.PI, 0); c.fill(); c.stroke();
    c.strokeStyle = "#241726"; c.beginPath(); c.moveTo(100, 200); c.lineTo(118, 205); c.moveTo(156, 200); c.lineTo(138, 205); c.stroke();
    c.beginPath(); c.arc(128, 235, 22, 0.2, Math.PI - 0.2); c.stroke();
  });
  const horns = glowPlane(g, 0.95, 1.2, -0.7, 2.4, -7.75, new THREE.Color(1, 1, 1), 0, hornsTex);
  // TV on the back wall
  box(g, 3.1, 1.9, 0.25, 3.6, 2.6, -7.85, "#17181c");
  const footage = paint(512, 300, (c) => {
    c.fillStyle = "#13204a"; c.fillRect(0, 0, 512, 300);
    for (let i = 0; i < 40; i++) { c.fillStyle = "#cfd8ff"; c.fillRect(rnd(i) * 512, rnd(i, 2) * 150, 3, 3); }
    c.fillStyle = "#e6e2d6"; c.beginPath(); c.ellipse(240, 160, 130, 26, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#c8352f"; c.beginPath(); c.moveTo(130, 160); c.lineTo(110, 105); c.lineTo(160, 140); c.closePath(); c.fill();
    c.fillStyle = "#e6e2d6"; c.beginPath(); c.moveTo(220, 160); c.lineTo(300, 215); c.lineTo(250, 165); c.closePath(); c.fill();
    c.fillStyle = "#ffd36b"; for (let i = 0; i < 9; i++) c.fillRect(150 + i * 22, 152, 10, 7);
    c.fillStyle = "#e0b33a"; c.beginPath(); c.arc(430, 60, 24, 0, 7); c.fill();
    c.fillStyle = "#2e7d4f"; c.beginPath(); c.arc(330, 250, 14, 0, 7); c.fill();
    c.strokeStyle = "#0b0f22"; c.lineWidth = 6; c.strokeRect(0, 0, 512, 300);
  });
  const screen = glowPlane(g, 2.8, 1.6, 3.6, 2.6, -7.7, new THREE.Color(1.25, 1.25, 1.35), 0, footage);
  // window with blinds, lamp, cabinets
  const blinds = paint(256, 256, (c) => { c.fillStyle = "#1a2c52"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#3d4f84"; for (let i = 0; i < 16; i++) c.fillRect(0, i * 16 + 2, 256, 9); });
  glowPlane(g, 2.4, 2.6, -6.82, 2.6, -3, new THREE.Color(0.9, 1.1, 1.8), Math.PI / 2, blinds);
  box(g, 0.2, 2.9, 2.8, -6.85, 2.6, -3, "#e9dfc7", false).scale.set(1, 1, 1);
  for (const x of [5.2, 6.2]) box(g, 0.9, 2.0, 0.7, x, 1.0, -7.3, "#7f8a8c");
  cyl(g, 0.02, 0.02, 1.2, 0, 4.6, -4, "#222"); cyl(g, 0.6, 0.15, 0.5, 0, 3.8, -4, "#d9c36a", 16, false);
  glowPlane(g, 1.1, 0.04, 0, 3.55, -4, new THREE.Color(3, 2.6, 1.4));
  // the file box the agent closes (shot 19)
  const fileBox = new THREE.Group();
  box(fileBox, 1.0, 0.7, 0.7, 0, 0.35, 0, "#c6a36a"); box(fileBox, 1.06, 0.1, 0.76, 0, 0.75, 0, "#b68f55");
  sign(fileBox, "NORJAK", 0.8, 0.26, 0, 0.4, 0.36, "#f4ecd6", "#7a1f1f");
  fileBox.position.set(-1.0, 0, -5.0); g.add(fileBox);
  sign(g, "JUST A JOKE", 2.2, 0.55, -0.1, 3.4, -7.7, "#f6df6a", "#241726");
  return { g, screen, fileBox, horns };
}

// ================= CABIN =================
export function buildCabin() {
  const g = new THREE.Group();
  box(g, 4.6, 0.1, 40, 0, -0.05, -16, "#3f4a52");
  box(g, 1.2, 0.03, 40, 0, 0.01, -16, "#9a3a3a", false);
  for (const s of [-1, 1]) {
    box(g, 0.2, 3.1, 40, s * 2.3, 1.55, -16, "#f0e2c0");
    box(g, 1.2, 0.5, 40, s * 1.7, 2.6, -16, "#e0cfa6");
  }
  box(g, 4.8, 0.2, 40, 0, 3.1, -16, "#f6e9c8", false);
  const win = new THREE.Color(0.05, 0.09, 0.3);
  for (let r = 0; r < 28; r++) {
    const z = -2 - r * 1.05, gap = r >= 8 && r <= 10; // gap = clear view of the hero seat from the front
    for (const s of [-1, 1]) {
      glowPlane(g, 0.5, 0.7, s * 2.19, 1.45, z - 0.3, win, -s * Math.PI / 2);
      box(g, 0.06, 0.8, 0.6, s * 2.18, 1.45, z - 0.3, "#ece4d0", false);
      if (gap) continue;
      box(g, 1.1, 0.45, 0.75, s * 1.55, 0.3, z, "#c4553f");
      box(g, 1.1, 0.8, 0.16, s * 1.55, 0.7, z + 0.3, "#c4553f");
      box(g, 0.5, 0.22, 0.1, s * 1.55, 1.2, z + 0.33, "#efe7d3");
    }
  }
  glowPlane(g, 0.35, 40, 0, 2.99, -16, new THREE.Color(2.2, 1.9, 1.2)).rotation.x = Math.PI / 2;
  // cockpit end
  box(g, 4.4, 0.1, 6, 0, -0.05, -29, "#2d3338");
  box(g, 4.4, 3.1, 0.2, 0, 1.55, -32, "#262b31");
  glowPlane(g, 3.4, 1.2, 0, 1.9, -31.88, new THREE.Color(0.04, 0.08, 0.28));
  box(g, 3.6, 0.5, 0.7, 0, 1.0, -31.5, "#2b3036");
  for (let i = 0; i < 12; i++) glowPlane(g, 0.1, 0.1, -1.5 + i * 0.27, 1.3, -31.14, i % 3 ? new THREE.Color(2, 1.7, 0.6) : new THREE.Color(0.6, 2, 0.8));
  for (const x of [-1.0, 1.0]) { box(g, 0.8, 0.45, 0.7, x, 0.25, -28.9, "#3b3f46"); box(g, 0.8, 0.8, 0.16, x, 0.7, -28.3, "#3b3f46"); }
  box(g, 0.14, 3.1, 6, -2.2, 1.55, -29, "#ece4d0"); box(g, 0.14, 3.1, 6, 2.2, 1.55, -29, "#ece4d0");
  // props that appear in some shots
  const parachutes = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group();
    box(p, 0.6, 0.8, 0.28, 0, 0.4, 0, "#e0702a"); box(p, 0.5, 0.08, 0.3, 0, 0.62, 0, "#f4ecd6", false); box(p, 0.12, 0.12, 0.3, 0.2, 0.3, 0, "#241726", false);
    p.position.set(-0.45 + (i % 2) * 0.9, 0, -9.7 - Math.floor(i / 2) * 0.6); parachutes.add(p);
  }
  g.add(parachutes);
  const briefcase = new THREE.Group();
  box(briefcase, 0.8, 0.22, 0.55, 0, 0, 0, "#8a8f98"); box(briefcase, 0.15, 0.06, 0.05, 0, 0.12, 0.28, "#e0b33a", false);
  briefcase.position.set(1.25, 0.6, -9.2); g.add(briefcase);
  const money = sign(g, "$200,000", 1.3, 0.42, 0.6, 1.95, -9.2, "#2f7a45", "#f6f0d0");
  const note = sign(g, "I HAVE\nA BOMB", 0.5, 0.42, 0.62, 1.1, -8.6, "#f4ecd6", "#a3181f");
  const glass = new THREE.Group();
  cyl(glass, 0.07, 0.06, 0.2, 0, 0, 0, glowMat(1.6, 0.9, 0.25), 12, false); glass.position.set(0.95, 0.95, -9.3); g.add(glass);
  return { g, parachutes, briefcase, money, note, glass };
}

// ================= plane model =================
export function buildPlane() {
  const g = new THREE.Group();
  const body = "#e6e2d6";
  const fus = cyl(g, 1.5, 1.5, 30, 0, 0, 0, body, 20); fus.rotation.z = Math.PI / 2;
  const nose = mesh(g, new THREE.SphereGeometry(1.5, 20, 12), mat(body), 15, 0, 0); nose.scale.set(1.6, 1, 1);
  const tail = cyl(g, 0.5, 1.5, 7, -18.5, 0.45, 0, body, 20); tail.rotation.z = Math.PI / 2 + 0.07;
  box(g, 7, 0.25, 26, -1, -0.5, 0, "#c9c5b8").rotation.y = 0;
  box(g, 5, 0.18, 8, -19, 1.3, 0, "#c9c5b8");
  box(g, 5.5, 5.5, 0.25, -18.5, 3.7, 0, "#c8352f").rotation.z = -0.4;
  box(g, 30, 0.35, 3.05, 0, 0.05, 0, "#2d3b6b", false).scale.set(1, 1, 1);
  for (const [x, y, z] of [[-17.5, 0.6, 2.4], [-17.5, 0.6, -2.4], [-19.5, 2.2, 0]] as const) { const e = cyl(g, 0.7, 0.7, 3.2, x, y, z, "#9aa0a8", 14); e.rotation.z = Math.PI / 2; }
  const wg = glowMat(2.2, 1.8, 0.9);
  for (let i = 0; i < 20; i++) for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.4, 0.5, 0.05), wg, 12 - i * 1.15, 0.55, s * 1.49, false);
  // rear airstair: hinged panel at the tail's underside
  const ramp = new THREE.Group(); ramp.position.set(-15.4, -0.9, 0);
  box(ramp, 3.4, 0.14, 1.2, -1.7, 0, 0, "#b7b3a6"); for (let i = 0; i < 6; i++) box(ramp, 0.08, 0.1, 1.1, -0.4 - i * 0.55, 0.1, 0, "#7a7c82", false);
  g.add(ramp);
  const lights = glowMat(4, 4, 3.4);
  for (const z of [-13, 13]) mesh(g, new THREE.SphereGeometry(0.2, 8, 6), z < 0 ? glowMat(3, 0.4, 0.3) : glowMat(0.4, 3, 0.6), -1, -0.5, z, false);
  mesh(g, new THREE.SphereGeometry(0.28, 8, 6), lights, 16.2, -0.4, 0, false);
  return { g, ramp };
}

// ================= RUNWAY (night) =================
export function buildRunway() {
  const g = new THREE.Group();
  box(g, 400, 0.2, 300, 0, -0.1, 0, "#26372f");
  box(g, 400, 0.05, 15, 0, 0.03, 0, "#3a3d48", false);
  for (let i = 0; i < 40; i++) box(g, 3, 0.02, 0.3, -120 + i * 6, 0.07, 0, "#d9d6c8", false);
  for (let i = 0; i < 70; i++) for (const z of [-7.6, 7.6]) mesh(g, new THREE.SphereGeometry(0.16, 6, 5), glowMat(0.7, 1.3, 2.6), -200 + i * 6, 0.2, z, false);
  box(g, 60, 7, 12, -10, 3.5, -42, "#5a5f6e");
  for (let i = 0; i < 14; i++) glowPlane(g, 2, 1.2, -36 + i * 4.2, 4, -35.9, new THREE.Color(2.4, 1.8, 0.9));
  box(g, 5, 18, 5, 32, 9, -40, "#6a6f7c"); box(g, 8, 3, 8, 32, 19, -40, "#3b4150"); glowPlane(g, 7, 2, 32, 19, -35.9, new THREE.Color(2.2, 2, 1.2));
  const { g: plane } = buildPlane(); plane.position.set(0, 2.1, -3); g.add(plane);
  const car = new THREE.Group();
  box(car, 4, 1.2, 1.8, 0, 0.9, 0, "#2a3a5a"); box(car, 2.2, 0.9, 1.7, -0.2, 1.8, 0, "#2a3a5a"); box(car, 0.8, 0.6, 0.9, 0.5, 1.7, 1.0, "#2f7a45", false);
  for (const x of [-1.2, 1.2]) for (const z of [-0.9, 0.9]) { const w = cyl(car, 0.4, 0.4, 0.3, x, 0.4, z, "#14161c", 10); w.rotation.x = Math.PI / 2; }
  g.add(car);
  const beam = glowPlane(g, 18, 3, 0, 0.1, 0, new THREE.Color(0.55, 0.5, 0.3)); beam.visible = false;
  return { g, plane, car };
}

// ================= SKY (night, over the forest) =================
export function buildSky() {
  const g = new THREE.Group();
  const { g: plane, ramp } = buildPlane(); g.add(plane);
  const trees = new THREE.InstancedMesh(new THREE.ConeGeometry(5, 22, 6), mat("#ffffff"), 900);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 900; i++) {
    const sc = 0.7 + rnd(i, 4) * 0.9;
    m.compose(new THREE.Vector3((rnd(i) - 0.5) * 900, -150, (rnd(i, 2) - 0.5) * 900), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc));
    trees.setMatrixAt(i, m); trees.setColorAt(i, new THREE.Color().setHSL(0.45, 0.4, 0.14 + rnd(i, 7) * 0.12));
  }
  trees.frustumCulled = false; g.add(trees);
  box(g, 1200, 1, 1200, 0, -161, 0, "#0f2a22", false);
  return { g, plane, ramp };
}

// ================= LAKE (night, storm) and RIVERBANK (day) =================
export function buildLake() {
  const g = new THREE.Group();
  const water = new THREE.Mesh(new THREE.CircleGeometry(60, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.13, 0.22) }));
  water.rotation.x = -Math.PI / 2; g.add(water);
  for (let i = 0; i < 10; i++) glowPlane(g, 5 - i * 0.35, 0.08, 6 + rnd(i) * 8 - 8, 0.02, -18 + i * 1.8, new THREE.Color(1.6, 1.7, 2.2)).rotation.x = -Math.PI / 2;
  const shore = new THREE.InstancedMesh(new THREE.ConeGeometry(2.4, 11, 6), mat("#ffffff"), 260);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 260; i++) {
    const a = (i / 260) * Math.PI * 2, r = 62 + rnd(i, 3) * 40, sc = 0.7 + rnd(i, 4) * 1.1;
    m.compose(new THREE.Vector3(Math.cos(a) * r, 4 * sc, Math.sin(a) * r - 6), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc));
    shore.setMatrixAt(i, m); shore.setColorAt(i, new THREE.Color().setHSL(0.47, 0.35, 0.1 + rnd(i, 8) * 0.1));
  }
  shore.frustumCulled = false; g.add(shore);
  box(g, 400, 1, 400, 0, -0.55, 0, "#0e2620", false);
  const coin = cyl(g, 0.16, 0.16, 0.03, 0, 4, 0, glowMat(3, 2.3, 0.5), 18, false); coin.rotation.x = Math.PI / 2;
  const ripples: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.4, 3), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    r.rotation.x = -Math.PI / 2; r.position.y = 0.03; r.layers.set(NOINK); g.add(r); ripples.push(r);
  }
  const beams: THREE.Mesh[] = [];
  for (let i = 0; i < 2; i++) {
    const b = new THREE.Mesh(new THREE.ConeGeometry(4, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.05, 0.6), transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    b.layers.set(NOINK); g.add(b); beams.push(b);
  }
  const q = sign(g, "?", 4, 4.6, 0, 9, -26, "#101428", "#f2d060", 0, 0, 1.2); q.layers.set(NOINK);
  return { g, coin, ripples, beams, q };
}

export function buildBank() {
  const g = new THREE.Group();
  box(g, 120, 0.4, 120, 0, -0.2, 0, "#7aa65e");
  const dirt = cyl(g, 0.9, 1.1, 0.12, 0, 0.02, 0, "#7a5a3a", 20, false); dirt.scale.set(1, 1, 1);
  box(g, 90, 0.2, 40, 0, -0.35, -38, "#2f86b8", false);
  box(g, 90, 1.4, 6, 0, 0.0, -17, "#8a6a4a");
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) box(g, 0.34, 0.015, 0.34, -3.6 + i * 0.34, 0.02, -2.6 + j * 0.34 + 0.3, (i + j) % 2 ? "#d2433c" : "#f4ecd6", false).position.x += -4.2;
  box(g, 0.5, 0.4, 0.35, -5.8, 0.2, -1.5, "#a8724a");
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.35, 0.5, 4, 8), mat("#8a5a3c"), 70);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 1), mat("#ffffff"), 70);
  const m = new THREE.Matrix4();
  for (let i = 0; i < 70; i++) {
    const x = (rnd(i) - 0.5) * 80, z = -8 - rnd(i, 2) * 30, sc = 0.8 + rnd(i, 3) * 1.2;
    if (Math.abs(x) < 6 && z > -16) { m.makeScale(0, 0, 0); trunks.setMatrixAt(i, m); crowns.setMatrixAt(i, m); continue; }
    m.compose(new THREE.Vector3(x, 2 * sc, z), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc)); trunks.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, 5.2 * sc, z), new THREE.Quaternion(), new THREE.Vector3(sc * 1.1, sc, sc * 1.1)); crowns.setMatrixAt(i, m);
    crowns.setColorAt(i, new THREE.Color().setHSL(0.27 + rnd(i, 6) * 0.06, 0.5, 0.36 + rnd(i, 7) * 0.1));
  }
  trunks.frustumCulled = crowns.frustumCulled = false; g.add(trunks, crowns);
  const bundle = new THREE.Group();
  box(bundle, 0.5, 0.12, 0.3, 0, 0.07, 0, "#5f9a5a"); box(bundle, 0.1, 0.13, 0.31, 0, 0.07, 0, "#e8d9a0", false);
  bundle.position.set(-0.9, 0.0, -0.6); g.add(bundle);
  const label = sign(g, "$5,800", 0.9, 0.34, -0.9, 0.7, -0.3, "#2f7a45", "#f6f0d0");
  return { g, bundle, label };
}
