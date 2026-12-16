// The D.B. Cooper world: five scenes in one three.js scene, one visible per shot; cast = camera-facing cartoon cards.
import * as THREE from "three";
import { LIGHTS, LightPreset } from "../bridge/lights";
import { TONE, CHAR, untone } from "../bridge/shade";
import { NOINK } from "../bridge/ink";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Pen, bodyFront, fxContact, townsfolk, KID, PARENT, SKINS, INK, Outfit, Expr } from "../bridge/toon";
import { FPS, SHOTS, shotAt, smooth, CastDef, SceneId, V3 } from "./story";
import { buildOffice, buildCabin, buildRunway, buildSky, buildLake, buildBank } from "./scenes";

type Mood = { p: LightPreset; sun: V3; sky: [string, string]; fog: [string, number, number]; stars: boolean; moon: boolean };
const base = LIGHTS.day;
const WARM: LightPreset = { ...base, lit: [1.45, 1.25, 0.95], shade: [0.34, 0.31, 0.4], lift: [0.07, 0.06, 0.09], charTint: [1, 0.92, 0.84], sunCol: "#ffe2b0", sunI: 2.4, hemiI: 0.7 };
const NIGHT: LightPreset = {
  ...base, lit: [0.5, 0.62, 1.1], shade: [0.1, 0.12, 0.26], lift: [0.03, 0.04, 0.1], charTint: [0.72, 0.8, 1.0], charShade: 0.8, charGrad: 0.1, bodyGrad: 0.25,
  sideTint: [0.8, 0.84, 1.0], sunCol: "#a9c0ff", sunI: 2.0, sky: "#2a3a6a", ground: "#101830", hemiI: 0.5,
};
export const MOODS: Record<SceneId, Mood> = {
  office: { p: WARM, sun: [0.3, 0.8, 0.55], sky: ["#2f6a72", "#2f6a72"], fog: ["#2f6a72", 60, 200], stars: false, moon: false },
  cabin: { p: { ...WARM, lit: [1.35, 1.25, 1.05] }, sun: [0.1, 1, 0.3], sky: ["#cfd8e8", "#cfd8e8"], fog: ["#cfd8e8", 80, 300], stars: false, moon: false },
  runway: { p: NIGHT, sun: [-0.4, 0.7, 0.55], sky: ["#070b1d", "#1b2a55"], fog: ["#14214a", 90, 420], stars: true, moon: true },
  sky: { p: NIGHT, sun: [-0.5, 0.8, 0.4], sky: ["#040716", "#142049"], fog: ["#0b1230", 60, 330], stars: true, moon: true },
  lake: { p: NIGHT, sun: [-0.4, 0.75, 0.5], sky: ["#070b1d", "#1d2d5c"], fog: ["#141f46", 40, 240], stars: true, moon: true },
  bank: { p: base, sun: [0.55, 0.75, 0.4], sky: ["#3e7fd2", "#b8d0ec"], fog: ["#b8d0ec", 60, 320], stars: false, moon: false },
};

const O = (jacket: string, pants: string, extra: Partial<Outfit> = {}): Outfit => ({ jacket, pants, boots: INK, skin: SKINS[0], ...extra });
const CAST: Record<string, Outfit> = {
  agent: O("#46505e", "#2f3640", { hat: "tophat", skin: SKINS[1] }),
  agent2: O("#6a4a3e", "#2f3640", { hat: "tophat", skin: SKINS[0], moustache: "#4a3020" }),
  cooper: O("#23262f", "#23262f", { hat: "hair", hair: "#1b1512", skin: SKINS[2], build: "adult" }),
  attendant: O("#2f5f8f", "#2f5f8f", { hat: "bonnet", dress: "#2f5f8f", skin: SKINS[0] }),
  pilot: O("#e9e6df", "#2a3042", { hat: "cap", cap: "#2a3042", skin: SKINS[1] }),
  pilot2: O("#e9e6df", "#2a3042", { hat: "cap", cap: "#2a3042", skin: SKINS[3], moustache: "#2a201a" }),
  timecop: O("#d98a3a", "#6b4a2a", { hat: "hair", hair: "#5a3b2a", moustache: "#5a3b2a", skin: SKINS[1] }),
  trickster: O("#2e7d4f", "#1d2a22", { hat: "hair", hair: "#121014", sash: "#e0b33a", skin: SKINS[0] }),
  brother: O("#b8322f", "#3a2f2a", { hat: "hair", hair: "#e8c36a", skin: SKINS[1], build: "stout" }),
  boy: KID, parent: PARENT,
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ["pax" + i, townsfolk(i)])),
};
// seated passengers (always in the cabin)
const PAX: CastDef[] = [[-1.55, -3.1], [1.55, -3.1], [-1.2, -4.15], [-1.9, -6.25], [1.1, -6.25], [-1.55, -7.25], [-1.2, -13.6], [1.9, -13.6], [-1.55, -14.65], [1.2, -15.7], [-1.9, -16.75], [1.55, -17.8]]
  .map(([x, z], i) => ({ who: "pax" + (i % 8), x, y: 0.45, z: z - 0.1, sc: 0.8, mode: "sit" as const, expr: (["smile_closed", "neutral", "relief", "smile"] as Expr[])[i % 4], seed: i + 3 }));

const tier = (d: number): [number, number, number] => (d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4]);
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const q = (v: number, n = 40) => Math.round(v * n) / n;
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

export class CooperWorld {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6);
  private skyMat: THREE.ShaderMaterial; private sky: THREE.Mesh;
  private stars: THREE.Points; private moon: THREE.Mesh; private rain: THREE.InstancedMesh;
  private fog = new THREE.Fog("#000000", 40, 300);
  private S: Record<SceneId, THREE.Group>;
  private office = buildOffice(); private cabin = buildCabin(); private runway = buildRunway(); private skyS = buildSky(); private lake = buildLake(); private bank = buildBank();
  private tmp = new THREE.Matrix4();

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 top, hor; varying vec3 vP; void main(){ float e = clamp(vP.y, 0.0, 1.0); gl_FragColor = vec4(mix(hor, top, smoothstep(0.0, 0.6, e)), 1.0); }",
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    const sp = new Float32Array(420 * 3);
    for (let i = 0; i < 420; i++) {
      const a = hh(i) * Math.PI * 2, e = 0.08 + hh(i, 1) * 1.2;
      sp.set([Math.cos(a) * Math.cos(e) * 1000, Math.sin(e) * 1000, Math.sin(a) * Math.cos(e) * 1000], i * 3);
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color(2.4, 2.4, 2.6), size: 2.6, sizeAttenuation: false, fog: false, depthWrite: false }));
    this.stars.layers.set(NOINK); this.stars.frustumCulled = false; R.add(this.stars);
    this.moon = new THREE.Mesh(new THREE.CircleGeometry(34, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 2.6), fog: false, depthWrite: false }));
    this.moon.layers.set(NOINK); this.moon.frustumCulled = false; R.add(this.moon);
    const rg = new THREE.BoxGeometry(0.025, 0.9, 0.025);
    this.rain = new THREE.InstancedMesh(rg, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.25, 1.7), transparent: true, opacity: 0.55, fog: false }), 500);
    this.rain.layers.set(NOINK); this.rain.frustumCulled = false; R.add(this.rain);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    this.S = { office: this.office.g, cabin: this.cabin.g, runway: this.runway.g, sky: this.skyS.g, lake: this.lake.g, bank: this.bank.g };
    for (const g of Object.values(this.S)) R.add(g);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const sh = shotAt(f), t = f / FPS, u = smooth((f - sh.a) / (sh.b - sh.a)), M = MOODS[sh.scene], L = M.p;
    // ---- camera ----
    const pos = lerp3(sh.p0, sh.p1, u), look = lerp3(sh.l0, sh.l1, u);
    if (sh.id === 8) { const k = (t - 23.8) / 2.2; look[0] = -30 + 34 * smooth(k); }
    if (sh.id === 11) { const k = (t - 30.3) / 2.3; look[0] = -14 + 38 * smooth(k); look[1] = 2 + 10 * k * k; pos[0] = -14 + 8 * smooth(k); }
    cam.position.set(...pos); cam.up.set(0, 1, 0); cam.lookAt(...look);
    cam.fov = sh.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = new THREE.Vector3(...look);
    // ---- which scene ----
    for (const [k, g] of Object.entries(this.S)) g.visible = k === sh.scene;
    // ---- light ----
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const sd = new THREE.Vector3(...M.sun).normalize();
    this.sun.position.copy(focus).addScaledVector(sd, 80); this.sun.target.position.copy(focus);
    const R = sh.scene === "sky" || sh.scene === "runway" || sh.scene === "lake" ? 45 : 22, sc = this.sun.shadow.camera;
    sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 5; sc.far = 220; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (R / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(0, 0, 0); TONE.uSat.value = 1.06;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    untone(M.sky[0], this.skyMat.uniforms.top.value); untone(M.sky[1], this.skyMat.uniforms.hor.value);
    this.sky.position.copy(cam.position);
    untone(M.fog[0], this.fog.color); this.fog.near = M.fog[1]; this.fog.far = M.fog[2]; scene.fog = this.fog; scene.background = null;
    this.stars.visible = M.stars; this.stars.position.copy(cam.position);
    this.moon.visible = M.moon; this.moon.position.copy(cam.position).add(new THREE.Vector3(-300, 330, -620)); this.moon.lookAt(cam.position);
    // ---- rain and lightning ----
    const rainy = (sh.scene === "sky") || (sh.scene === "lake" && sh.id === 16);
    this.rain.visible = rainy;
    if (rainy) {
      for (let i = 0; i < 500; i++) {
        const y = ((hh(i, 2) * 40 - t * 26) % 40 + 40) % 40 - 10;
        this.tmp.makeTranslation(pos[0] + (hh(i) - 0.5) * 36, pos[1] + y - 4, pos[2] + (hh(i, 1) - 0.5) * 36 - 8);
        this.rain.setMatrixAt(i, this.tmp);
      }
      this.rain.instanceMatrix.needsUpdate = true;
    }
    if (sh.id === 16) { const fl = Math.max(0, 1 - Math.abs(t - 46.9) * 7) + Math.max(0, 1 - Math.abs(t - 47.6) * 9); this.hemi.intensity += 3.5 * fl; TONE.uLitCol.value.multiplyScalar(1 + 1.8 * fl); }
    // ---- per-scene animation ----
    if (sh.scene === "office") {
      this.office.screen.visible = sh.id >= 20 && sh.id <= 23; this.office.fileBox.visible = sh.id === 19;
      this.office.horns.visible = sh.id === 2 || sh.id === 23;
    }
    if (sh.scene === "cabin") {
      const c = this.cabin;
      c.parachutes.visible = (sh.id === 6 && t > 19.0) || sh.id === 25; c.briefcase.visible = sh.id === 6 || sh.id === 7;
      c.money.visible = sh.id === 6 && t > 18.1; c.note.visible = sh.id === 5; c.glass.visible = sh.id === 7;
      c.money.quaternion.copy(cam.quaternion); c.note.quaternion.copy(cam.quaternion);
      if (sh.id === 25) c.parachutes.position.set(0.6, 0.55, 0);
      else c.parachutes.position.set(0, 0, 0);
    }
    if (sh.scene === "runway") {
      const r = this.runway, k = Math.min(1, Math.max(0, (t - 23.8) / 1.5));
      if (sh.id === 8) { r.plane.position.set(-95 + 95 * (1 - (1 - k) * (1 - k)), 2.1 + 13 * (1 - k) * (1 - k), -3); r.plane.rotation.z = 0.08 * (1 - k); }
      else if (sh.id === 11) { const e = (t - 30.3) / 2.3; r.plane.position.set(60 * e * e * e, 2.1 + 24 * Math.max(0, e - 0.35) ** 2 * 3, -3); r.plane.rotation.z = Math.min(0.5, Math.max(0, e - 0.3) * 0.9); }
      else r.plane.position.set(0, 2.1, -3);
      r.car.position.set(sh.id === 8 ? 36 - 26 * smooth((t - 24.6) / 1.4) : 80, 0, 6.5); r.car.visible = sh.id === 8;
    }
    if (sh.scene === "sky") {
      const s = this.skyS;
      s.plane.position.set(sh.id === 12 ? -14 + (t - 32.6) * 5 : 0, sh.id === 12 ? 0 : 0, 0); s.plane.rotation.z = sh.id === 12 ? 0.04 : 0;
      s.ramp.rotation.z = sh.id === 13 ? -1.0 * smooth((t - 35.8) / 1.0) : 0;
    }
    if (sh.scene === "lake") {
      const l = this.lake, tc = t - 43.2;
      l.coin.visible = sh.id === 15 && tc < 1.7; l.coin.position.y = Math.max(0.05, 4.2 - 4.1 * Math.min(1, tc / 1.7) ** 2); l.coin.rotation.z = tc * 9;
      l.ripples.forEach((rp, i) => { const a = tc - 1.7 - i * 0.35, on = sh.id === 15 && a > 0; rp.visible = on; if (on) { const s = 0.3 + a * 1.8; rp.scale.set(s, s, 1); (rp.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - a * 0.45); } });
      l.beams.forEach((b, i) => {
        b.visible = sh.id === 14;
        const ang = Math.sin(t * 0.9 + i * 2) * 0.7, bx = -16 + i * 32, bz = -14;
        b.position.set(bx + Math.sin(ang) * 14, 12, bz - Math.cos(ang) * 6); b.rotation.set(0.35, 0, -Math.sin(ang) * 0.6);
        b.scale.set(1, 1, 1); b.position.y = 18;
      });
      l.q.visible = sh.id === 14 || sh.id === 16; l.q.quaternion.copy(cam.quaternion);
    }
    if (sh.scene === "bank") this.bank.label.quaternion.copy(cam.quaternion), this.bank.label.visible = sh.id === 18, this.bank.bundle.visible = sh.id === 18 || t > 51.4;

    // ---- cast ----
    const extras = sh.scene === "cabin" && sh.id !== 10 ? PAX : [];
    let ai = 0, fi = 0; const used: Actor[] = [], fused: Fx[] = [];
    for (const c0 of [...extras, ...sh.cast]) {
      const c: CastDef & { roll?: number } = { ...c0, ...(c0.fn ? c0.fn(t, u) : {}) };
      if ((c.t0 !== undefined && t < c.t0) || (c.t1 !== undefined && t > c.t1)) continue;
      const lt = Math.max(0, (t - (c.t0 ?? sh.a / FPS)) / (sh.b / FPS - (c.t0 ?? sh.a / FPS))), mv = c.mv ?? [0, 0, 0], k = Math.min(1, lt);
      const x = c.x + mv[0] * k, y = c.y + mv[1] * k, z = c.z + mv[2] * k, scl = c.sc ?? 0.9;
      const d = cam.position.distanceTo(new THREE.Vector3(x, y + 1, z)) / scl, [w, h, kk] = tier(d);
      const mode = c.mode ?? "stand", expr = c.expr ?? "neutral", phase = c.walk ? q((t * 1.1) % 1, 12) : 0, lid = ((Math.floor(t * 30) + Math.round(hh(c.seed ?? c.x, 3) * 80)) % 78) < 3 ? 1 : 0;
      const o = CAST[c.who] ?? CAST.agent, seed = c.seed ?? ((c.who.length * 3 + Math.round(Math.abs(c.x) * 2)) % 7) + 1;
      const key = `${c.who}|${expr}|${mode}|${phase}|${lid}|${seed}`;
      const a = this.actor(ai++);
      a.r = this.pool.req(key, w, h, kk, (p: Pen) => bodyFront(p, o, { mode: mode === "fall" ? "fall" : mode, expr, phase, blink: lid === 1, seed, light: -2.1 }));
      a.mesh.visible = true; a.mesh.position.set(x, y, z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), c.roll ?? 0);
      a.mesh.scale.set(scl, scl, scl); a.mesh.castShadow = false; used.push(a);
      if (mode !== "sit" && mode !== "fall" && y > -0.1 && y < 0.6) {
        const e = this.fx(fi++); e.r = this.pool.req("blob|contact|#6f6688", 128, 128, 1, (p: Pen) => fxContact(p, "#6f6688"));
        e.use(false); e.mesh.visible = true; e.mesh.position.set(x, y + 0.025, z); e.mesh.rotation.set(-Math.PI / 2, 0, 0); e.mesh.scale.set(0.6 * scl, 0.45 * scl, 1); fused.push(e);
      }
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e of fused) e.bind();
    return { focus, cInf: sh.cInf, light: L };
  }
}
export { SHOTS };
