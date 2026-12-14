// Datos del plan para el widget del iPhone: data/plan-dias.json (sesión y objetivo de comida de cada día).
// Vuelve a ejecutarlo cada vez que cambie el plan: node tools/widget-datos.mjs
import fs from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const ctx = {};
vm.createContext(ctx);
const src = (f) => fs.readFileSync(new URL("js/" + f, root), "utf8");
vm.runInContext(src("plan.js") + ";" + src("foods-db.js") + ";" + src("nutrition.js") + ";this.P = { WEEKS, DAY_TYPES, dietTypeFor, PHASES };", ctx);
const { WEEKS, DAY_TYPES, dietTypeFor, PHASES } = ctx.P;

const out = {};
WEEKS.forEach((w) => w.sessions.forEach((s) => {
  const type = dietTypeFor(s), t = DAY_TYPES[type];
  out[s.date] = {
    id: s.id, w: w.week, ph: PHASES[w.phase].name, t: s.title, k: s.kind, i: s.intensity, d: s.duration,
    s: s.steps, dt: t.short, kcal: t.kcal, p: t.p, c: t.c, f: t.f,
  };
}));
fs.writeFileSync(new URL("data/plan-dias.json", root), JSON.stringify(out) + "\n");
console.log(`data/plan-dias.json: ${Object.keys(out).length} días`);
