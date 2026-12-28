// Funciones comunes de los datos del panel (web de PC): normalizar, recortar rutas y fusionar fuentes.
// Actividad: { id, d: inicio local, s: deporte, m: metros, t: s en movimiento, el: s totales, up: m de desnivel,
//   hr, hrm, cad, re: carga, kc, g: material, wx: {t,h,w}, tag, race, z: [s en Z1..Z5], poly, pd: [m inicio, m fin] de la ruta visible,
//   st: { t, d, h, a } (muestras alineadas), sets: [{ e, g, s: [[kg, reps]] }] }

export const HR_ZONES = [128, 142, 157, 171]; // límites altos de Z1–Z4 (zonas que tiene puestas en Strava)
// Carga por minuto en cada zona, ajustada a mano al «Esfuerzo relativo» de Strava con 37 sesiones reales
const LOAD_W = [0.12, 0.25, 0.55, 1.6, 2.9];

const SPORT = { Run: "run", TrailRun: "trail", VirtualRun: "run", WeightTraining: "fuerza", Crossfit: "hyrox", HighIntensityIntervalTraining: "hyrox",
  Hyrox: "hyrox", Padel: "padel", PaddleTennis: "padel", Tennis: "padel", Swim: "nado", OpenWaterSwim: "nado", Walk: "camina", Hike: "camina", Ride: "bici", MountainBikeRide: "bici",
  GravelRide: "bici", VirtualRide: "bici", Elliptical: "otro", Workout: "otro", Rowing: "otro", VirtualRow: "otro" };
export const sportOf = (t) => SPORT[t] || "otro";

export function decode(s) {
  const out = []; let i = 0, a = 0, o = 0;
  while (i < s.length) for (const k of [0, 1]) {
    let b, sh = 0, v = 0;
    do { b = s.charCodeAt(i++) - 63; v |= (b & 31) << sh; sh += 5; } while (b >= 32);
    const d = v & 1 ? ~(v >> 1) : v >> 1;
    if (k) { o += d; out.push([a / 1e5, o / 1e5]); } else a += d;
  }
  return out;
}
export function encode(pts) {
  let pa = 0, po = 0, s = "";
  const enc = (v) => { v = v < 0 ? ~(v << 1) : v << 1; while (v >= 32) { s += String.fromCharCode((32 | (v & 31)) + 63); v >>= 5; } s += String.fromCharCode(v + 63); };
  for (const [la, lo] of pts) { const a = Math.round(la * 1e5), o = Math.round(lo * 1e5); enc(a - pa); enc(o - po); pa = a; po = o; }
  return s;
}
export function meters([a1, o1], [a2, o2]) {
  const r = Math.PI / 180, x = (o2 - o1) * r * Math.cos(((a1 + a2) / 2) * r), y = (a2 - a1) * r;
  return Math.sqrt(x * x + y * y) * 6371000;
}

// Privacidad: la web es pública, así que se quita el tramo inicial y final (radio de 200–320 m, distinto en cada ruta).
// En una pista casi todo queda cerca de la salida y no hay nada que esconder: se deja entera.
export function privateRoute(pts, dist, id) {
  if (!pts || pts.length < 5) return {};
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + meters(pts[i - 1], pts[i]));
  const total = cum.at(-1) || 1, R = 200 + (Number(String(id).replace(/\D/g, "").slice(-3)) % 121);
  let a = 0, b = pts.length - 1;
  const near = pts.filter((p) => meters(p, pts[0]) < R).length / pts.length;
  if (near < 0.95) {
    while (a < b && meters(pts[a], pts[0]) < R) a++;
    while (b > a && meters(pts[b], pts.at(-1)) < R) b--;
  }
  if (b - a < 5) return {};
  const k = (dist || total) / total;
  return { poly: encode(pts.slice(a, b + 1)), pd: [Math.round(cum[a] * k), Math.round(cum[b] * k)] };
}

export function zoneSecs(t, h) {
  const z = [0, 0, 0, 0, 0];
  for (let i = 1; i < t.length; i++) { if (!h[i]) continue; const dt = Math.min(t[i] - t[i - 1], 300); z[HR_ZONES.filter((x) => (h[i] + (h[i - 1] || h[i])) / 2 > x).length] += dt; }
  return z.map(Math.round);
}
export const loadFromZones = (z) => Math.round(z.reduce((a, s, i) => a + (s / 60) * LOAD_W[i], 0));

// Reduce las series a n puntos repartidos en el tiempo
export function sample(st, n = 120) {
  const len = st.t.length; if (len <= n) return st;
  const ix = Array.from({ length: n }, (_, i) => Math.round((i * (len - 1)) / (n - 1)));
  return Object.fromEntries(Object.entries(st).filter(([, v]) => v?.length === len).map(([k, v]) => [k, ix.map((i) => v[i])]));
}

// El reloj tarda unos segundos en fijar altitud y pulso y mientras graba 0: se rellena con el primer valor bueno.
export function fixGaps(v) {
  if (!v?.length) return v;
  let last = v.find((x) => x); if (last == null) return undefined;
  return v.map((x) => (x ? (last = x) : last));
}
export const fixAlt = (v) => { const i = v?.findIndex((x) => x) ?? -1; return i > 0 ? v.map((x, k) => (k < i ? v[i] : x)) : v; };

// Mejor tiempo en segundos para cubrir «dist» metros seguidos dentro de una carrera
export function bestEffort(t, d, dist) {
  let best = Infinity, i = 0;
  for (let j = 1; j < d.length; j++) {
    while (i + 1 < j && d[j] - d[i + 1] >= dist) i++;
    const m = d[j] - d[i]; if (m < dist) continue;
    best = Math.min(best, ((t[j] - t[i]) * dist) / m);
  }
  return Number.isFinite(best) ? Math.round(best) : null;
}
export const BEST = [["1 km", 1000], ["3 km", 3000], ["5 km", 5000], ["10 km", 10000]];
// Añade las marcas de una carrera nueva y deja las tres mejores de cada distancia
export function addBest(list, a, pb) {
  const out = [...list];
  for (const [k, sec] of Object.entries(pb || {})) if (sec > parseFloat(k) * 165 && !out.some((b) => b.k === k && b.id === a.id)) out.push({ k, sec, d: a.d.slice(0, 10), id: a.id });
  return BEST.flatMap(([k]) => out.filter((b) => b.k === k).sort((x, y) => x.sec - y.sec).slice(0, 3));
}

// Del texto libre solo se publica el tipo de entreno («7 × 1000 a 4:45»), nunca nombres ni comentarios
export function tagOf(text = "") {
  const s = text.toLowerCase().replace(/,/g, ".");
  const m = s.match(/(\d{1,2})\s*[x×]\s*\(?\s*(\d{2,4})(?:\s*(m|metros|min|'))?/);
  if (m) {
    const p = s.slice(m.index).match(/(?:@|a|ritmo)\s*(\d[:.]\d{2})/), min = (m[3] === "min") || +m[2] < 60;
    return `${m[1]} × ${m[2]}${min ? "'" : " m"}${p ? ` a ${p[1].replace(".", ":")}` : ""}`;
  }
  const mi = s.match(/(\d+)\s*x\s*\((\d)\s*min/); if (mi) return `${mi[1]} × ${mi[2]}'`;
  if (/tempo|umbral/.test(s)) return "Tempo";
  if (/hyrox/.test(s)) return "Hyrox";
  if (/suave|z2|relax/.test(s)) return "Suave";
  return "";
}
// Una carrera popular lleva la distancia en el título: «Carballo 10k»
export const raceOf = (name = "") => (/\b\d+([.,]\d+)?\s*k\b/i.test(name) ? name.trim().slice(0, 40) : "");

const ms = (d) => Date.parse(d.slice(0, 19) + "Z");
// Lo que ya estaba bien se queda: la segunda fuente aporta pulso, zonas, gráficas y ruta, pero no pisa el resumen ni el tipo de entreno
const KEEP = ["s", "d", "m", "t", "el", "up", "cad", "re", "tag", "race", "g"];
// Une actividades de varias fuentes. Si dos empiezan con menos de 15 min de diferencia y son del mismo deporte, son la misma.
export function merge(old, fresh) {
  const out = [...old];
  for (const f of fresh) {
    // Cada fuente puede llamar distinto al deporte: si empiezan a la vez (3 min) y duran lo mismo, también es la misma
    const same = (o, f) => { const dt = Math.abs(ms(o.d) - ms(f.d)); return (o.s === f.s && dt < 900000) || (dt < 180000 && Math.abs((o.el || o.t) - (f.el || f.t)) < 0.1 * (o.el || o.t)); };
    const i = out.findIndex((o) => o.id === f.id || same(o, f));
    if (i < 0) { out.push(f); continue; }
    const o = out[i], n = { ...o };
    for (const [k, v] of Object.entries(f)) if (v != null && v !== "" && k !== "id" && !(KEEP.includes(k) && o[k] != null && o[k] !== "" && (o[k] !== 0 || k === "re"))) n[k] = v;
    if (f.id !== o.id) n.ids = [...new Set([...(o.ids || []), f.id])]; // para no volver a descargarla
    out[i] = n;
  }
  return out.sort((a, b) => (a.d < b.d ? 1 : -1));
}
export const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== "" && !(Array.isArray(v) && !v.length)));
