// Actualiza data/panel.json con los entrenos nuevos. Lo ejecuta GitHub Actions varias veces al día.
//   INTERVALS_API_KEY → intervals.icu (recibe los datos directamente del reloj Suunto: entrenos, sueño, HRV y pulso en reposo)
//   STRAVA_CLIENT_ID, STRAVA_CLIENT_SECRET, STRAVA_REFRESH_TOKEN → Strava (alternativa o complemento)
//   DESDE=2025-03-01 → opcional, para traer historial antiguo una vez (al lanzarlo a mano en Actions)
// Sin ninguna de las dos no toca nada.
import fs from "node:fs";
import { sportOf, privateRoute, zoneSecs, loadFromZones, sample, tagOf, raceOf, merge, clean, fixGaps, fixAlt, bestEffort, addBest, BEST } from "./panel-lib.mjs";

const FILE = new URL("../data/panel.json", import.meta.url);
const db = JSON.parse(fs.readFileSync(FILE, "utf8"));
const env = process.env, DAY = 86400000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
// Se revisan los últimos 14 días, o desde la última actividad guardada si es más antigua
const last = db.activities[0]?.d.slice(0, 10) || "2026-01-01";
const since = /^\d{4}-\d\d-\d\d$/.test(env.DESDE || "") ? env.DESDE : iso(Math.min(Date.now() - 14 * DAY, Date.parse(last) - 2 * DAY)), until = iso(Date.now() + DAY);
const known = (a) => db.activities.find((o) => o.id === a.id || o.ids?.includes(a.id));
const isRun = (s) => ["run", "trail"].includes(s);
async function get(url, headers) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${new URL(url).host} respondió ${r.status} en ${new URL(url).pathname}`);
  return r.json();
}
const pbs = new Map(); // mejores tramos de cada carrera descargada
function withStreams(a, st, pts) {
  if (st?.t?.length && st.h?.length) { a.z = zoneSecs(st.t, st.h); if (a.re == null) a.re = loadFromZones(a.z); }
  if (st?.t?.length && (st.d?.length || st.h?.length)) { const s = sample(st); a.st = { t: s.t, ...(s.d?.length && a.m > 0 ? { d: s.d.map(Math.round) } : {}), ...(s.h ? { h: fixGaps(s.h) } : {}), ...(s.a ? { a: fixAlt(s.a).map((x) => Math.round(x * 10) / 10) } : {}) }; }
  if (isRun(a.s) && st?.d?.length && st.d.length === st.t?.length) pbs.set(a.id, Object.fromEntries(BEST.map(([k, m]) => [k, bestEffort(st.t, st.d, m)]).filter(([, v]) => v)));
  if (pts?.length) Object.assign(a, privateRoute(pts.filter((_, i) => i % Math.ceil(pts.length / 300) === 0 || i === pts.length - 1), a.m, a.id));
  return clean(a);
}

async function fromIntervals() {
  const h = { Authorization: "Basic " + Buffer.from("API_KEY:" + env.INTERVALS_API_KEY).toString("base64") }, base = "https://intervals.icu/api/v1";
  const list = await get(`${base}/athlete/0/activities?oldest=${since}&newest=${until}`, h), out = [];
  for (const x of list) {
    if (!x.type || x.source === "STRAVA" || x.elapsed_time < 180) continue; // intervals.icu no entrega por API lo que le llega de Strava
    const a = { id: String(x.id), src: "suunto", d: x.start_date_local, s: sportOf(x.type), m: Math.round(x.distance || 0), t: x.moving_time, el: x.elapsed_time, up: Math.round(x.total_elevation_gain || 0),
      hr: x.average_heartrate, hrm: x.max_heartrate, cad: x.average_cadence ? Math.round(x.average_cadence * ((isRun(sportOf(x.type)) || sportOf(x.type) === "camina") && x.average_cadence < 100 ? 2 : 1)) : null, kc: x.calories,
      tag: tagOf(`${x.name || ""} ${x.description || ""}`), race: raceOf(x.name), rpe: x.icu_rpe };
    if (known(a)) continue;
    let st = null, pts = null;
    try {
      const s = Object.fromEntries((await get(`${base}/activity/${x.id}/streams.json?types=time,distance,heartrate,altitude,latlng`, h)).map((q) => [q.type, q]));
      st = { t: s.time?.data, d: s.distance?.data, h: s.heartrate?.data, a: s.altitude?.data };
      const g = s.latlng; if (g?.data) pts = (g.data2 ? g.data.map((v, i) => [v, g.data2[i]]) : g.data).filter((p) => p?.[0] != null && p?.[1] != null);
    } catch (e) { console.log(`  sin detalle de ${x.id}: ${e.message}`); }
    out.push(withStreams(a, st, pts));
  }
  const w = (await get(`${base}/athlete/0/wellness.json?oldest=${since}&newest=${until}`, h))
    .map((x) => clean({ d: x.id, hrv: x.hrv, rhr: x.restingHR, sl: x.sleepSecs ? Math.round(x.sleepSecs / 360) / 10 : null, ss: x.sleepScore, kg: x.weight })).filter((x) => Object.keys(x).length > 1);
  const by = Object.fromEntries((db.wellness || []).map((x) => [x.d, x])); w.forEach((x) => (by[x.d] = { ...by[x.d], ...x }));
  db.wellness = Object.values(by).sort((a, b) => (a.d < b.d ? -1 : 1));
  return out;
}

async function fromStrava() {
  const r = await fetch("https://www.strava.com/oauth/token", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_id: env.STRAVA_CLIENT_ID, client_secret: env.STRAVA_CLIENT_SECRET, refresh_token: env.STRAVA_REFRESH_TOKEN, grant_type: "refresh_token" }) });
  if (!r.ok) throw new Error("Strava rechaza las claves (" + r.status + ")");
  const h = { Authorization: "Bearer " + (await r.json()).access_token }, base = "https://www.strava.com/api/v3", out = [];
  for (const x of await get(`${base}/athlete/activities?after=${Date.parse(since) / 1000}&per_page=100`, h)) {
    const s = sportOf(x.sport_type || x.type);
    const a = { id: String(x.id), src: "strava", d: x.start_date_local.slice(0, 19), s, m: Math.round(x.distance || 0), t: x.moving_time, el: x.elapsed_time, up: Math.round(x.total_elevation_gain || 0),
      hr: x.average_heartrate, hrm: x.max_heartrate, cad: x.average_cadence ? Math.round(x.average_cadence * (isRun(s) ? 2 : 1)) : null, re: x.suffer_score, g: x.gear_id?.replace(/^g/, ""), race: raceOf(x.name) };
    if (known(a)) continue;
    let st = null, pts = null;
    try {
      const d = await get(`${base}/activities/${x.id}`, h); a.kc = d.calories; a.tag = tagOf(`${x.name} ${d.description || ""}`);
      const q = await get(`${base}/activities/${x.id}/streams?keys=time,distance,heartrate,altitude,latlng&key_by_type=true`, h);
      st = { t: q.time?.data, d: q.distance?.data, h: q.heartrate?.data, a: q.altitude?.data }; pts = q.latlng?.data;
    } catch (e) { console.log(`  sin detalle de ${x.id}: ${e.message}`); }
    out.push(withStreams(a, st, pts));
  }
  return out;
}

const before = JSON.stringify([db.activities, db.wellness]);
for (const { st } of db.activities) if (st) { if (st.h) st.h = fixGaps(st.h); if (st.a) st.a = fixAlt(st.a); }
let ran = 0, failed = 0;
for (const [name, on, fn] of [["Strava", env.STRAVA_REFRESH_TOKEN, fromStrava], ["Suunto (intervals.icu)", env.INTERVALS_API_KEY, fromIntervals]]) {
  if (!on) { console.log(`${name}: sin configurar`); continue; }
  try { const f = await fn(), had = new Set(db.activities.map((a) => a.id)); db.activities = merge(db.activities, f);
    // Las que ya venían de Strava tienen sus marcas
    for (const x of f) if (!had.has(x.id) && db.activities.some((a) => a.id === x.id)) db.best = addBest(db.best, x, pbs.get(x.id));
    ran++; db.sources = { ...db.sources, [name.split(" ")[0].toLowerCase()]: new Date().toISOString().slice(0, 16) + "Z" }; console.log(`${name}: ${f.length} actividades nuevas`); }
  catch (e) { failed++; console.error(`${name}: ${e.message}`); }
}
if (ran && JSON.stringify([db.activities, db.wellness]) !== before) { db.updated = new Date().toISOString(); fs.writeFileSync(FILE, JSON.stringify(db) + "\n"); console.log("data/panel.json actualizado"); }
else console.log("Sin cambios");
if (failed && !ran) process.exit(1);
