// "D.B. Cooper and the god who lost a bet": shot list timed to voice/words.json (30 fps, 1080x1920).
import type { Expr, Outfit } from "../bridge/toon";
export const FPS = 30;
export const TOTAL = 2331; // 77.7 s
export type V3 = [number, number, number];
export type SceneId = "office" | "cabin" | "runway" | "sky" | "lake" | "bank";
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const s = (sec: number) => Math.round(sec * FPS);

export type CastDef = {
  who: string; x: number; y: number; z: number; sc?: number; expr?: Expr; mode?: "stand" | "sit" | "stroll" | "fall";
  mv?: V3;               // linear travel over the shot
  walk?: boolean; seed?: number; t0?: number; t1?: number; // visible window (seconds, absolute)
  fn?: (t: number, u: number) => Partial<CastDef> & { roll?: number };
};
export type Shot = {
  id: number; a: number; b: number; scene: SceneId; p0: V3; p1: V3; l0: V3; l1: V3; fov: number; cInf: number; cast: CastDef[];
};
const sh = (id: number, a: number, b: number, scene: SceneId, p0: V3, l0: V3, p1: V3, l1: V3, fov: number, cInf: number, cast: CastDef[]): Shot =>
  ({ id, a: s(a), b: s(b), scene, p0, p1, l0, l1, fov, cInf, cast });

const A = (x: number, e: Expr = "stern", z = -5.7, extra: Partial<CastDef> = {}): CastDef => ({ who: "agent", x, y: 0, z, expr: e, ...extra });
const COOP = (extra: Partial<CastDef> = {}): CastDef => ({ who: "cooper", x: 1.25, y: 0.42, z: -9.5, mode: "sit", expr: "neutral", sc: 0.85, ...extra });

export const SHOTS: Shot[] = [
  // ---- hook: the FBI office ----
  sh(1, 0, 2.82, "office", [0.8, 1.6, 0.8], [-2.2, 1.7, -5.6], [-0.2, 1.55, -2.0], [-2.3, 1.8, -6], 38, 9, [A(-2.3, "stern")]),
  sh(2, 2.82, 5.8, "office", [2.0, 2.1, 1.8], [-2.4, 2.6, -8], [0.5, 2.2, -0.3], [-1.6, 2.7, -8], 44, 0, [A(-3.7, "nervous"), A(-1.0, "stern", -5.8, { who: "agent2" })]),
  // ---- the cabin ----
  sh(3, 5.8, 12.26, "cabin", [0.1, 1.75, -0.6], [0.9, 1.0, -14], [0.2, 1.7, -5.2], [1.2, 1.2, -10], 46, 0, [COOP()]),
  sh(4, 12.26, 14.3, "cabin", [0.1, 1.2, -12.8], [1.25, 1.0, -9.6], [0.6, 1.2, -12.0], [1.25, 1.05, -9.6], 30, 8, [COOP({ expr: "neutral" })]),
  sh(5, 14.3, 17.0, "cabin", [-0.7, 1.7, -6.6], [0.8, 1.1, -9.3], [-0.2, 1.7, -7.2], [0.8, 1.1, -9.3], 38, 0,
    [COOP(), { who: "attendant", x: 0.1, y: 0, z: -8.6, sc: 0.85, expr: "nervous" }]),
  sh(6, 17.0, 21.3, "cabin", [0.5, 1.3, -12.9], [1.2, 1.05, -9.5], [0.9, 1.25, -12.0], [1.2, 1.05, -9.5], 32, 6,
    [COOP({ expr: "stern", fn: (t) => ({ expr: t > 18.1 ? "grin" : "stern" }) }), { who: "attendant", x: 0.0, y: 0, z: -8.7, sc: 0.85, expr: "shock" }]),
  sh(7, 21.3, 23.8, "cabin", [0.0, 1.7, -6.4], [1.0, 1.05, -9.6], [0.1, 1.7, -7.3], [1.0, 1.05, -9.6], 40, 0,
    [COOP({ expr: "smile_closed" }), { who: "attendant", x: 0.15, y: 0, z: -8.7, sc: 0.85, expr: "smile_closed" }]),
  // ---- the airfield ----
  sh(8, 23.8, 26.0, "runway", [-10, 6, 62], [-30, 3, -4], [-8, 6, 62], [4, 3, -4], 40, 0, [
    { who: "agent", x: 30, y: 0, z: 7, mode: "stroll", walk: true, mv: [-20, 0, 0], expr: "stern", t0: 24.8 },
    { who: "agent2", x: 33, y: 0, z: 8, mode: "stroll", walk: true, mv: [-20, 0, 0], expr: "stern", t0: 24.8 }]),
  sh(9, 26.0, 27.7, "runway", [-9, 1.8, 9], [-14, 1.4, -2], [-9, 1.8, 8.5], [-13, 1.4, 0], 42, 0,
    [0, 1, 2, 3, 4].map((i): CastDef => ({ who: `pax${i}`, x: -13.5 - i * 0.2, y: 0, z: -3 + i * -0.6, sc: 0.8, mode: "stroll", walk: true, mv: [1.4, 0, 5], expr: i % 2 ? "relief" : "smile_closed", t0: 26.0 + i * 0.1 }))),
  sh(10, 27.7, 30.3, "cabin", [0.0, 1.6, -22.0], [0, 1.2, -29], [0.0, 1.6, -23.2], [0, 1.2, -29], 38, 0, [
    { who: "cooper", x: 0.0, y: 0, z: -25.6, sc: 0.8, expr: "stern" },
    { who: "pilot", x: -1.0, y: 0.3, z: -28.5, sc: 0.85, mode: "sit", expr: "shock" },
    { who: "pilot2", x: 1.0, y: 0.3, z: -28.5, sc: 0.85, mode: "sit", expr: "shock" }]),
  sh(11, 30.3, 32.6, "runway", [-14, 2, 16], [-14, 2, -2], [-6, 2.5, 18], [24, 12, -2], 44, 0, []),
  // ---- the jump ----
  sh(12, 32.6, 35.5, "sky", [12, 1.5, 20], [0, 0, 0], [8, 3, 17], [2, 1, 0], 44, 0, []),
  sh(13, 35.5, 39.1, "sky", [-30, 0.5, 14], [-19, -0.4, 0.5], [-30, -3, 14], [-22, -9, 1.5], 44, 0, [
    { who: "cooper", x: -19.6, y: -0.75, z: 1.5, sc: 0.85, expr: "neutral", mode: "stand",
      fn: (t) => {
        const k = Math.max(0, t - 37.7);
        return { x: -19.6 - 4 * k, z: 1.5 + 3 * k, y: -0.75 - 3 * k - 9 * k * k, expr: t > 37.7 ? "shock" : "neutral", mode: t > 37.7 ? "fall" : "stand", roll: t > 37.7 ? 0.5 * k : 0 };
      } }]),
  // ---- the search, the coin, the storm ----
  sh(14, 39.1, 43.2, "lake", [0, 3, 22], [0, 2, -10], [6, 4, 14], [0, 3, -12], 46, 0, []),
  sh(15, 43.2, 45.6, "lake", [0, 1.3, 6], [0, 1.0, 0], [0, 1.0, 4.2], [0, 0.4, 0], 36, 6, []),
  sh(16, 45.6, 48.1, "lake", [0, 2.5, 10], [0, 3, -15], [0, 6, 22], [0, 3, -15], 46, 0, []),
  // ---- the riverbank ----
  sh(17, 48.1, 53.3, "bank", [3.2, 1.5, 9], [0, 0.9, 0], [1.9, 1.2, 6.2], [0, 0.9, 0], 38, 0, [
    { who: "boy", x: 0, y: 0, z: 0, sc: 0.62, expr: "neutral", fn: (t) => ({ expr: t > 51.0 ? "shock" : "smile" }) },
    { who: "parent", x: -2.8, y: 0, z: -1.5, sc: 0.85, expr: "smile_closed" }]),
  sh(18, 53.3, 55.45, "bank", [-0.3, 0.7, 1.8], [-0.9, 0.2, -0.6], [-0.7, 0.5, 0.9], [-0.9, 0.2, -0.6], 34, 3, [
    { who: "boy", x: 0.0, y: 0, z: -1.2, sc: 0.62, expr: "shock" }]),
  // ---- back to the office ----
  sh(19, 55.45, 58.9, "office", [0.4, 1.7, 0.2], [-2.4, 1.5, -5.6], [0.2, 1.55, -2.6], [-2.4, 1.5, -5.6], 40, 6, [
    A(-2.4, "stern", -5.6, { fn: (t) => ({ expr: t > 57.5 ? "neutral" : "stern" }) })]),
  sh(20, 58.9, 62.4, "office", [0.4, 1.8, 2.0], [3.6, 2.6, -8], [1.8, 2.2, -1.0], [3.4, 2.4, -8], 40, 0,
    [{ who: "timecop", x: 1.4, y: 0, z: -5.4, expr: "neutral", sc: 0.9 }]),
  sh(21, 62.4, 65.9, "office", [0, 1.9, 2.0], [0.8, 1.8, -6], [0.4, 1.9, 0.2], [0.8, 1.8, -6], 44, 0, [
    { who: "timecop", x: 2.0, y: 0, z: -5.2, expr: "neutral", sc: 0.9 }, { who: "trickster", x: -0.2, y: 0, z: -5.4, expr: "smile", sc: 0.9 }]),
  sh(22, 65.9, 69.4, "office", [-0.7, 1.7, -2.3], [-0.2, 1.5, -5.4], [-0.5, 1.65, -3.0], [-0.2, 1.5, -5.4], 30, 10, [
    { who: "trickster", x: -0.2, y: 0, z: -5.4, expr: "smile", sc: 0.9, fn: (t) => ({ expr: t > 67.8 ? "smile_closed" : "smile", y: t > 66.8 && t < 67.5 ? 0.04 : 0 }) }]),
  sh(23, 69.4, 71.5, "office", [0, 2.2, 3.0], [0, 1.6, -6], [0, 2.2, 1.5], [0, 1.9, -6], 46, 0, [
    { who: "timecop", x: 2.0, y: 0, z: -5.2, expr: "smile_closed", sc: 0.9 }, { who: "trickster", x: -0.2, y: 0, z: -5.4, expr: "grin", sc: 0.9 },
    A(-2.6, "relief")]),
  sh(24, 71.5, 73.6, "office", [0, 1.7, 0.2], [0, 1.6, -5.6], [0, 1.65, -2.2], [0, 1.9, -5.6], 40, 8, [A(0, "nervous")]),
  // ---- loop: the parachutes ----
  sh(25, 73.6, 77.7, "cabin", [0.3, 1.1, -6.2], [0.7, 0.6, -10], [0.6, 1.0, -8.0], [0.7, 0.6, -10], 42, 0, [
    { who: "trickster", x: 0.2, y: 0, z: -9.0, expr: "nervous", sc: 0.85 }, { who: "brother", x: 1.2, y: 0, z: -9.3, expr: "grin", sc: 0.95 }]),
];
export const shotAt = (f: number) => SHOTS.find((x) => f >= x.a && f < x.b) ?? SHOTS[SHOTS.length - 1];

export const OUTFITS: Record<string, Outfit> = {};
