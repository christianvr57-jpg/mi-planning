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

// Resumen corto para el widget mediano: sin calentamiento ni vuelta a la calma, sin el detalle del funcional
// ni lo que va entre paréntesis. «Mañana: C · 6 × 800 m…» queda «Mañana: 6 × 800 m…».
// Como mucho 80 caracteres: si no cabe, se quitan pasos del final.
function short(steps) {
  const out = [];
  let pre = "";
  for (let x of steps) {
    if (x === "C" || x === "VC" || /^C /.test(x)) continue;
    if (/^(Mañana|Tarde): C$/.test(x)) { pre = x.slice(0, -1); continue; }
    x = x.replace(/\s*\([^)]*\)/g, "").replace(/, rec .*$/, "");
    const fx = x.match(/^(Funcional|Core) ([^:]+):/);
    if (fx) { out.push(pre + fx[1] + " " + fx[2]); break; } // el detalle del finisher va en los pasos siguientes
    if (x.length > 50 && !/^(Mañana|Tarde):/.test(x) && x.includes(":")) x = x.split(":")[0];
    out.push(pre + x);
    pre = "";
  }
  while (out.length > 1 && out.join(" · ").length > 80) out.pop();
  return out.join(" · ");
}

const out = {};
WEEKS.forEach((w) => w.sessions.forEach((s) => {
  const type = dietTypeFor(s), t = DAY_TYPES[type];
  out[s.date] = {
    id: s.id, w: w.week, ph: PHASES[w.phase].name, t: s.title, k: s.kind, i: s.intensity, d: s.duration,
    s: s.steps, r: short(s.steps), dt: t.short, kcal: t.kcal, p: t.p, c: t.c, f: t.f,
  };
}));
fs.writeFileSync(new URL("data/plan-dias.json", root), JSON.stringify(out) + "\n");
console.log(`data/plan-dias.json: ${Object.keys(out).length} días`);
