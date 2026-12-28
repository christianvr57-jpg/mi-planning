// Métricas y lecturas de entrenador a partir de data/panel.json, el plan y el diario de comidas.
// Sin DOM: se puede probar en Node.
const M = (() => {
  const DAYMS = 86400000;
  const num = (n) => new Date(n * DAYMS).toISOString().slice(0, 10), dn = (iso) => Math.round(Date.parse(iso.slice(0, 10) + "T00:00:00Z") / DAYMS);
  const monday = (iso) => { const d = dn(iso); return num(d - ((new Date(d * DAYMS).getUTCDay() + 6) % 7)); };
  const add = (iso, n) => num(dn(iso) + n);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const sum = (xs, f = (x) => x) => xs.reduce((a, x) => a + (f(x) || 0), 0), avg = (xs) => (xs.length ? sum(xs) / xs.length : null);
  const isRun = (a) => a.s === "run" || a.s === "trail";
  const pace = (a) => (a.m > 0 && a.t ? a.t / (a.m / 1000) : null);
  const clock = (sec) => { sec = Math.round(sec); const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = String(sec % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`; };
  const secs = (t) => String(t || "").split(":").reduce((a, x) => a * 60 + Number(x), 0);
  const n1 = (x, d = 1) => (x == null ? "—" : x.toLocaleString("es-ES", { maximumFractionDigits: d }));
  const ago = (d) => (d === 0 ? "hoy" : d === 1 ? "ayer" : `hace ${d} días`);
  const riegel = (sec, km, to = 10) => sec * Math.pow(to / km, 1.06);

  // Tipo de carrera según la etiqueta, las zonas y el ritmo
  function kind(a) {
    if (a.race) return "Carrera popular";
    if (typeof ATHLETE !== "undefined" && a.d.startsWith(ATHLETE.baseline5k.date)) return "Test de 5 km";
    if (/×/.test(a.tag || "")) return "Series " + a.tag;
    if (a.tag === "Tempo") return "Tempo";
    const p = pace(a), T = sum(a.z || []);
    if (a.s === "trail") return "Monte";
    if (p > 440) return "Trote y caminar";
    if (T && a.z[4] / T > 0.25) return "A tope";
    if (T && (a.z[3] + a.z[4]) / T > 0.35) return "Intensa";
    return "Rodaje";
  }
  const SP = { run: "Carrera", trail: "Monte", fuerza: "Fuerza", padel: "Pádel", nado: "Natación", hyrox: "Hyrox", camina: "Caminata", bici: "Bici", otro: "Otro" };
  const title = (a) => a.race || (isRun(a) ? kind(a) : SP[a.s]);
  const color = (s) => ({ run: "var(--run)", trail: "var(--run)", hyrox: "var(--run)", fuerza: "var(--fuerza)", padel: "var(--padel)", nado: "var(--nado)" }[s] || "var(--otro)");

  // Fondo (42 días), fatiga (7 días) y frescura, con medias exponenciales
  function load(acts, from, to) {
    const by = {}; acts.forEach((a) => (by[a.d.slice(0, 10)] = (by[a.d.slice(0, 10)] || 0) + (a.re || 0)));
    let c = 0, f = 0; const out = [];
    for (let d = dn(from) - 60; d <= dn(to); d++) { const x = by[num(d)] || 0, form = c - f; c += (x - c) / 42; f += (x - f) / 7; if (d >= dn(from)) out.push({ d: num(d), load: x, fit: c, fat: f, form }); }
    return out;
  }
  function weeks(acts, from, to) {
    const out = []; for (let w = monday(from); w <= to; w = add(w, 7)) { const e = add(w, 7), xs = acts.filter((a) => a.d.slice(0, 10) >= w && a.d.slice(0, 10) < e), r = xs.filter(isRun);
      out.push({ w, acts: xs, km: sum(r, (a) => a.m) / 1000, runs: r.length, long: Math.max(0, ...r.map((a) => a.m)) / 1000, load: sum(xs, (a) => a.re), h: sum(xs, (a) => a.t) / 3600 }); }
    return out;
  }

  // Ritmo de un rodaje llevado a 145 ppm: compara tu motor aeróbico entre días
  const REFHR = 145;
  const effRuns = (acts) => acts.filter((a) => a.s === "run" && a.hr >= 122 && a.hr <= 158 && a.m >= 3000 && pace(a) < 420 && !/×/.test(a.tag || "") && !a.race && (a.up || 0) / (a.m / 1000) < 14)
    .map((a) => ({ a, d: a.d.slice(0, 10), v: (pace(a) * a.hr) / REFHR })).sort((x, y) => (x.d < y.d ? -1 : 1));

  // Deriva: cuánto se separan pulso y ritmo entre la primera y la segunda mitad (sin los 5 primeros minutos)
  function drift(a) {
    const s = a.st; if (!s?.h || !s.d || a.t < 1400) return null;
    const T = s.t.at(-1), mid = 300 + (T - 300) / 2;
    const part = (lo, hi) => { let h = 0, w = 0, d0 = null, d1 = 0; s.t.forEach((t, i) => { if (t < lo || t > hi || !i) return; const dt = t - s.t[i - 1]; h += s.h[i] * dt; w += dt; if (d0 == null) d0 = s.d[i - 1]; d1 = s.d[i]; }); return (d1 - d0) / w / (h / w); };
    const x = part(300, mid), y = part(mid, T); return x && y ? (x / y - 1) * 100 : null;
  }
  function splits(a) {
    const s = a.st; if (!s?.d) return [];
    const at = (m, k) => { const i = s.d.findIndex((d) => d >= m); if (i <= 0) return s[k][i < 0 ? s[k].length - 1 : 0]; const q = (m - s.d[i - 1]) / (s.d[i] - s.d[i - 1] || 1); return s[k][i - 1] + (s[k][i] - s[k][i - 1]) * q; };
    const out = [], end = s.d.at(-1);
    for (let m = 0; m < end - 150; m += 1000) { const e = Math.min(end, m + 1000), t0 = at(m, "t"), t1 = at(e, "t"), hs = s.h ? s.h.filter((_, i) => s.d[i] >= m && s.d[i] <= e) : [];
      let up = 0; if (s.a) for (let i = 1; i < s.d.length; i++) if (s.d[i] > m && s.d[i] <= e) up += Math.max(0, s.a[i] - s.a[i - 1]);
      out.push({ km: e - m === 1000 ? m / 1000 + 1 : n1((e - m) / 1000, 2), full: e - m === 1000, p: (t1 - t0) / ((e - m) / 1000), h: avg(hs), up }); }
    return out;
  }
  const e1rm = ([kg, r]) => (kg && r ? kg * (1 + Math.min(r, 12) / 30) : 0);
  function strength(acts, logs = {}, byId = {}) {
    const ex = {}; const put = (e, d, s) => { (ex[e] ||= []).push({ d, s }); };
    acts.forEach((a) => (a.sets || []).forEach((x) => put(x.e, a.d.slice(0, 10), x.s)));
    Object.entries(logs).forEach(([id, l]) => { const d = l.date || byId[id]?.date; if (d) Object.entries(l.sets || {}).forEach(([e, s]) => { if (!(ex[e] || []).some((q) => q.d === d)) put(e, d, s.map((q) => [q.kg, q.reps])); }); });
    Object.values(ex).forEach((h) => h.sort((a, b) => (a.d < b.d ? -1 : 1))); return ex;
  }

  // Plan frente a realidad
  const wantsRun = (s) => ["run", "hybrid", "test", "race"].includes(s.kind), wantsGym = (s) => (s.strength || []).length > 0;
  const isGym = (a) => a.s === "fuerza" || a.s === "hyrox";
  // Lo hecho ese día cuenta primero; lo que sobra de la semana cubre sesiones pendientes («otro día»)
  let memo = new Map(), memoOf = null;
  function moved(s, acts) {
    if (memoOf !== acts) { memo = new Map(); memoOf = acts; }
    const w = WEEKS[s.week - 1]; if (memo.has(w.week)) return memo.get(w.week);
    const res = {}, xs = acts.filter((a) => a.d.slice(0, 10) >= w.start && a.d.slice(0, 10) <= w.end);
    [["run", isRun, wantsRun], ["gym", isGym, wantsGym]].forEach(([k, is, wants]) => {
      const days = new Set(xs.filter(is).map((a) => a.d.slice(0, 10))), need = w.sessions.filter(wants), free = [...days].filter((d) => !need.some((x) => x.date === d));
      need.filter((x) => !days.has(x.date)).forEach((x) => { const i = free.reduce((q, d, j) => (q < 0 || Math.abs(dn(d) - dn(x.date)) < Math.abs(dn(free[q]) - dn(x.date)) ? j : q), -1); if (i >= 0) (res[x.id] ||= {})[k] = free.splice(i, 1)[0]; });
    });
    memo.set(w.week, res); return res;
  }
  function match(s, acts, log) {
    const xs = acts.filter((a) => a.d.slice(0, 10) === s.date), mv = moved(s, acts)[s.id] || {}, r = wantsRun(s) && (xs.some(isRun) || !!mv.run), g = wantsGym(s) && (xs.some(isGym) || !!mv.gym);
    const want = (wantsRun(s) ? 1 : 0) + (wantsGym(s) ? 1 : 0), got = (r ? 1 : 0) + (g ? 1 : 0);
    let st = !want ? "libre" : got === want ? (mv.run || mv.gym ? "otro" : "hecha") : got ? "parcial" : "no"; if (log?.status === "done") st = "hecha"; else if (log?.status === "partial" && st === "no") st = "parcial";
    return { st, acts: xs, want, got, run: r, gym: g };
  }

  const best10 = (db) => { const fresh = add(today(), -90), xs = db.best.filter((b) => ["5 km", "10 km"].includes(b.k)).map((b) => ({ ...b, eq: b.k === "5 km" ? riegel(b.sec, 5) : b.sec })); const now = xs.filter((b) => b.d >= fresh).sort((a, b) => a.eq - b.eq)[0];
    return now || { k: "5 km", sec: secs(ATHLETE.baseline5k.time), d: ATHLETE.baseline5k.date, eq: riegel(secs(ATHLETE.baseline5k.time), 5) }; };

  // ——— Lo que ve el entrenador ———
  function insights(db, sessions, diary, logs) {
    const A = db.activities, T = today(), t = dn(T), runs = A.filter(isRun), out = [], push = (lv, h, p, go) => out.push({ lv, h, p, go });
    const since = (n) => A.filter((a) => dn(a.d) > t - n), race = RACE_DATE, wk = Math.max(0, Math.floor((dn(race) - t) / 7));
    // Marca reciente
    const b5 = db.best.filter((b) => b.k === "5 km").sort((a, b) => a.sec - b.sec);
    if (b5[0] && b5[1] && t - dn(b5[0].d) < 60) push("good", `Tu mejor 5 km de siempre es de ${ago(t - dn(b5[0].d))}`, `<b>${clock(b5[0].sec)}</b>, frente a ${clock(b5[1].sec)} en ${new Date(b5[1].d).toLocaleDateString("es-ES", { month: "long", year: "numeric", timeZone: "UTC" })}. Equivale a un 10K de ${clock(riegel(b5[0].sec, 5))} si el fondo acompaña.`, "#/carrera");
    // Motor aeróbico
    const ef = effRuns(A), now = ef.filter((x) => t - dn(x.d) <= 40), hist = ef.filter((x) => t - dn(x.d) > 40);
    if (now.length >= 2 && hist.length >= 4) { // Media de ahora frente al mejor bloque de 50 días con 3 rodajes o más (bloque con bloque, no con tus mejores días sueltos)
      const v = avg(now.map((x) => x.v)); let h = Infinity, hd = "";
      hist.forEach((x) => { const b = hist.filter((y) => dn(y.d) >= dn(x.d) && dn(y.d) < dn(x.d) + 50); if (b.length >= 3 && avg(b.map((y) => y.v)) < h) { h = avg(b.map((y) => y.v)); hd = b.at(-1).d; } });
      const d = v - h, when = hd && new Date(hd).toLocaleDateString("es-ES", { month: "long", year: "numeric", timeZone: "UTC" });
      if (d > 12) push("alert", "Tienes la velocidad; te falta fondo", `En tus rodajes de ahora vas a <b>${clock(v)}/km a ${REFHR} ppm</b>; en tu mejor bloque (hasta ${when}) ibas a ${clock(h)}/km con el mismo pulso. Son ${Math.round(d)} segundos por km de motor aeróbico que se recuperan con rodajes suaves, no con más series.`, "#/carrera");
      else push("good", "Tu motor aeróbico está en su mejor nivel", `Vas a <b>${clock(v)}/km a ${REFHR} ppm</b>, como en tu mejor bloque (${clock(h)}/km, ${when}).`, "#/carrera"); }
    // Volumen frente a la vez que funcionó
    const W = weeks(A, add(monday(T), -28), add(monday(T), -1)), km = avg(W.map((w) => w.km)), prev = weeks(A, "2025-04-07", "2025-05-31"), pk = avg(prev.map((w) => w.km));
    if (km < pk * 0.75) push("alert", `Corres ${n1(km)} km por semana; tu mejor 10K se hizo con ${n1(pk, 0)}`, `Antes de los 42:26 de Carballo (junio de 2025) llevabas 8 semanas a <b>${n1(pk, 0)} km y ${n1(avg(prev.map((w) => w.runs)), 0)} carreras</b>. En las últimas 4 completas has hecho ${W.map((w) => n1(w.km, 0)).join(", ")} km. Quedan ${wk} semanas: aún hay tiempo si no te saltas rodajes.`, "#/carrera");
    // Tirada larga
    const L60 = Math.max(0, ...runs.filter((a) => t - dn(a.d) <= 60).map((a) => a.m)) / 1000, lastLong = runs.find((a) => a.m >= 8000);
    if (L60 < 8) push("warn", `En dos meses no has pasado de ${n1(L60)} km`, `La última carrera de 8 km o más fue ${lastLong ? "el " + new Date(lastLong.d).toLocaleDateString("es-ES", { day: "numeric", month: "long" }) : "hace mucho"}. La tirada del domingo es la sesión que más te acerca al 10K: mejor lenta y completa que rápida y corta.`, "#/plan");
    // Pádel
    const m28 = since(28), tot = sum(m28, (a) => a.re), pd = m28.filter((a) => a.s === "padel"), pl = sum(pd, (a) => a.re), hard = [...pd].sort((a, b) => b.re - a.re)[0];
    if (tot && pl / tot > 0.25) { const hz = hard.z ? Math.round((hard.z[3] + hard.z[4]) / 60) : 0;
      push("warn", `El pádel es el ${Math.round((pl / tot) * 100)} % de tu carga y no está en el plan`, `En 28 días: ${pd.length} partidos y ${pl} puntos de carga, frente a ${sum(m28.filter(isRun), (a) => a.re)} de carrera. El del ${new Date(hard.d).toLocaleDateString("es-ES", { day: "numeric", month: "long" })} sumó <b>${hard.re} puntos</b>${hz ? ` y ${hz} minutos por encima de 157 ppm` : ""}: más duro que cualquier serie. Cuéntalo como un día de calidad y no pongas series al día siguiente.`, "#/carga"); }
    // Cumplimiento
    const past = sessions.filter((s) => s.date < T && s.date >= add(T, -28)).map((s) => ({ s, m: match(s, A, logs[s.id]) })).filter((x) => x.m.want), r = past.filter((x) => wantsRun(x.s)), rd = r.filter((x) => x.m.run), g = past.filter((x) => wantsGym(x.s)), gd = g.filter((x) => x.m.gym);
    if (r.length && g.length) { const pr = rd.length / r.length, pg = gd.length / g.length;
      push(pr >= 0.8 ? "good" : pr >= 0.5 ? "warn" : "alert", `Has hecho ${rd.length} de ${r.length} carreras del plan y ${gd.length} de ${g.length} días de fuerza`, pr < pg ? `Según lo registrado, en las últimas 4 semanas cumples más en el gimnasio que corriendo. Si el objetivo es el 10K, <b>cuando falte tiempo sacrifica pesas, no el rodaje</b>.` : `Últimas 4 semanas del plan. Lo que más predice una buena marca no es la semana perfecta, sino no fallar varias seguidas.`, "#/plan"); }
    // Suaves demasiado fuertes
    const ez = runs.filter((a) => a.z && kind(a) === "Rodaje").slice(0, 8);
    if (ez.length >= 4) { const T2 = sum(ez, (a) => sum(a.z)), hi = sum(ez, (a) => a.z[2] + a.z[3] + a.z[4]) / T2; if (hi > 0.35) push("info", `El ${Math.round(hi * 100)} % de tus rodajes suaves va por encima de Z2`, `Con tus zonas (Z2 hasta 142 ppm), ese tramo cansa más y no te da más fondo. Prueba a <b>bajar 15–20 segundos por km</b> o a caminar un minuto en las cuestas.`, "#/carrera"); }
    // Subida de carga
    const lo = load(A, add(T, -1), T).at(-1); if (lo.fit > 5 && lo.fat / lo.fit > 1.5) push("warn", "Semana muy por encima de lo habitual", `Tu fatiga de 7 días es ${n1(lo.fat / lo.fit)} veces tu fondo de 6 semanas. Por encima de 1,5 suben las molestias: <b>24–48 h suaves</b>.`, "#/carga");
    // Hora
    const y = A.filter((a) => a.d >= add(T, -180)), late = y.filter((a) => (dn(a.d), Number(a.d.slice(11, 13)) + a.el / 3600 >= 22));
    if (late.length >= 5) push("info", `${late.length} entrenos de los últimos 6 meses acabaron después de las 22:00`, `Entrenar fuerte tan tarde retrasa el sueño, que es cuando se asimila. Reserva las <b>series y los tests para antes de las 20:00</b> y deja para la noche solo rodajes suaves o movilidad.`, "#/carga");
    // Fuerza
    const st = A.filter((a) => a.s === "fuerza" && dn(a.d) > t - 28), logged = new Set(sessions.filter((x) => Object.keys(logs[x.id]?.sets || {}).length).map((x) => x.date)), withSets = st.filter((a) => a.sets || logged.has(a.d.slice(0, 10))); if (st.length >= 3 && withSets.length < st.length / 2) push("info", `Solo ${withSets.length} de ${st.length} sesiones de fuerza tienen tus kilos`, `Sin series apuntadas no se ve si progresas. Apúntalas en la app y trae su copia aquí de vez en cuando, en Datos.`, "#/fuerza");
    // Comida
    const dl = Object.keys(diary).filter((d) => t - dn(d) <= 14 && t - dn(d) >= 0); if (dl.length < 7) push("info", `${dl.length} de los últimos 14 días en el diario de comidas`, `Con menos de la mitad de los días no se puede saber si comes para lo que entrenas. Aunque sea aproximado, cuéntaselo al chat del diario.`, "#/comida");
    const ord = { good: 0, alert: 1, warn: 2, info: 3 }; return out.map((x, i) => [x, i]).sort((a, b) => ord[a[0].lv] - ord[b[0].lv] || a[1] - b[1]).map((x) => x[0]);
  }
  return { num, dn, monday, add, today, sum, avg, isRun, pace, clock, secs, n1, ago, riegel, kind, SP, title, color, load, weeks, REFHR, effRuns, drift, splits, e1rm, strength, wantsRun, wantsGym, match, best10, insights };
})();
if (typeof module !== "undefined") module.exports = M;
