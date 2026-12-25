// Gráficas SVG del panel: línea y barras apiladas, con cursor, tabla de datos y tamaño adaptable.
const G = (() => {
  const reg = new Map(); let uid = 0;
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tipEl = () => document.getElementById("tip");
  function tip(e, html) { const t = tipEl(); if (!html) { t.hidden = true; return; } t.innerHTML = html; t.hidden = false; const w = t.offsetWidth, h = t.offsetHeight; t.style.left = Math.max(6, Math.min(innerWidth - w - 10, e.clientX + 14)) + "px"; t.style.top = (e.clientY + h + 24 > innerHeight ? e.clientY - h - 12 : e.clientY + 16) + "px"; }
  const nice = (lo, hi, n = 4) => { const s0 = (hi - lo) / n || 1, p = 10 ** Math.floor(Math.log10(s0)), s = [1, 2, 2.5, 5, 10].map((k) => k * p).find((k) => k >= s0); const out = []; for (let v = Math.ceil(lo / s) * s; v <= hi + 1e-9; v += s) out.push(+v.toFixed(6)); return out; };
  const niceT = (lo, hi) => { const s = [5, 10, 15, 20, 30, 60, 120, 300, 600].find((k) => (hi - lo) / k <= 5) || 1200, out = []; for (let v = Math.ceil(lo / s) * s; v <= hi; v += s) out.push(v); return out; };

  const html = (spec) => { const id = "c" + ++uid; reg.set(id, spec);
    const leg = spec.series && spec.series.length > 1 && spec.legend !== false ? `<div class="leg">${spec.series.map((s) => `<span><i class="${spec.type === "bars" ? "" : s.dash ? "d" : "l"}" style="--c:${s.c}"></i>${esc(s.n)}</span>`).join("")}</div>` : "";
    return `<div class="ch" data-ch="${id}">${leg}<div class="plot"></div>${spec.table === false ? "" : `<details><summary>Ver los datos</summary><div class="tw"></div></details>`}</div>`; };

  function line(el, sp, W) {
    const H = sp.h || 220, pl = sp.pl ?? 46, pr = sp.pr ?? 16, pt = 14, pb = 26, all = sp.series.flatMap((s) => s.pts).filter((p) => p[1] != null);
    if (!all.length) { el.innerHTML = `<p class="muted small">Todavía no hay datos suficientes.</p>`; return; }
    const xs = all.map((p) => p[0]), x0 = sp.xmin ?? Math.min(...xs), x1 = sp.xmax ?? Math.max(...xs), ys = [...all.map((p) => p[1]), ...(sp.refs || []).map((r) => r.y)];
    let lo = sp.ymin ?? Math.min(...ys), hi = sp.ymax ?? Math.max(...ys); const pad = (hi - lo || Math.abs(hi) * 0.1 || 1) * 0.08; if (sp.ymin == null) lo -= pad; if (sp.ymax == null) hi += pad;
    const X = (v) => pl + ((W - pl - pr) * (v - x0)) / (x1 - x0 || 1), Y = (v) => { const f = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); return pt + (H - pt - pb) * (sp.invert ? f : 1 - f); };
    const fy = sp.fy || ((v) => M.n1(v)), fx = sp.fx || ((v) => M.n1(v)), yt = sp.time ? niceT(lo, hi) : nice(lo, hi, H < 170 ? 3 : 4), xt = sp.xt || nice(x0, x1, W < 480 ? 4 : 7);
    const path = (pts) => { let d = "", up = true; pts.forEach((p) => { if (p[1] == null) { up = true; return; } d += `${up ? "M" : "L"}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`; up = false; }); return d; };
    const by = sp.invert ? pt : H - pb, areaY = sp.areaTo != null ? Y(sp.areaTo) : sp.invert ? H - pb : by;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(sp.label)}">
      ${yt.map((v) => `<line class="g" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl - 8}" y="${Y(v) + 4}" text-anchor="end">${esc(fy(v))}</text>`).join("")}
      ${xt.filter((v) => (v.v ?? v) >= x0 && (v.v ?? v) <= x1).map((v) => `<text x="${X(v.v ?? v)}" y="${H - 7}" text-anchor="middle">${esc(v.t ?? fx(v))}</text>`).join("")}
      ${sp.series.map((s) => { const pts = s.pts.filter((p) => p[1] != null); if (!pts.length) return ""; return (s.area ? `<path d="${path(pts)}L${X(pts.at(-1)[0])} ${areaY}L${X(pts[0][0])} ${areaY}Z" style="fill:${s.c}" opacity=".14"/>` : "")
        + (s.dots === "only" ? "" : `<path d="${path(s.pts)}" fill="none" style="stroke:${s.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="5 5"' : ""}/>`)
        + (s.dots ? pts.map((p) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" style="fill:${p[2]?.c || s.c};stroke:var(--surface)" stroke-width="2"/>`).join("") : ""); }).join("")}
      ${(sp.refs || []).map((r) => `<line class="ref" x1="${pl}" x2="${W - pr}" y1="${Y(r.y)}" y2="${Y(r.y)}"/><text class="reft" x="${pl + 6}" y="${Y(r.y) - 6}">${esc(r.t)}</text>`).join("")}
      <line class="cross" y1="${pt}" y2="${H - pb}" hidden/><g class="hv"></g><rect x="${pl}" y="0" width="${W - pl - pr}" height="${H}" fill="transparent"/></svg>`;
    const svg = el.firstElementChild, cross = svg.querySelector(".cross"), hv = svg.querySelector(".hv"), keys = [...new Set(xs)].sort((a, b) => a - b);
    const show = (x, e) => { const k = keys.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); cross.removeAttribute("hidden"); cross.setAttribute("x1", X(k)); cross.setAttribute("x2", X(k)); const rows = [];
      hv.innerHTML = sp.series.map((s) => { const p = s.pts.find((q) => q[0] === k); if (!p || p[1] == null) return ""; rows.push(`<span><i class="dot" style="--c:${s.c}"></i>${esc(p[2]?.t || (sp.series.length > 1 ? s.n + ": " : "") + (sp.ft || fy)(p[1]))}</span>`); return `<circle cx="${X(k)}" cy="${Y(p[1])}" r="5" style="fill:${s.c};stroke:var(--surface)" stroke-width="2"/>`; }).join("");
      if (e) tip(e, `<b>${esc((sp.fxt || fx)(k))}</b>${rows.join("")}`); if (sp.onx) sp.onx(k); };
    const off = () => { cross.setAttribute("hidden", ""); hv.innerHTML = ""; tip(null, ""); if (sp.onx) sp.onx(null); };
    svg.onpointermove = (e) => { const r = svg.getBoundingClientRect(); show(x0 + ((((e.clientX - r.left) * W) / r.width - pl) / (W - pl - pr)) * (x1 - x0), e); }; svg.onpointerleave = off;
    if (sp.onclick) { svg.style.cursor = "pointer"; svg.onclick = (e) => { const r = svg.getBoundingClientRect(), x = x0 + ((((e.clientX - r.left) * W) / r.width - pl) / (W - pl - pr)) * (x1 - x0); sp.onclick(keys.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a))); }; }
  }

  // Barras: cats [{ t, tt }], series [{ n, c, v: [..] }], line opcional (objetivo) [{...}]
  function bars(el, sp, W) {
    const H = sp.h || 220, pl = sp.pl ?? 40, pr = 8, pt = 16, pb = 26, n = sp.cats.length, tot = sp.cats.map((_, i) => M.sum(sp.series, (s) => s.v[i])), top = Math.max(1, ...tot, ...(sp.goal || []).filter((x) => x != null), ...(sp.refs || []).map((r) => r.y)), yt = nice(0, top * 1.04, 4), hi = Math.max(top * 1.06, yt.at(-1));
    const Y = (v) => pt + (H - pt - pb) * (1 - v / hi), bw = (W - pl - pr) / n, w = Math.min(26, Math.max(3, bw * 0.66)), fy = sp.fy || ((v) => M.n1(v, 0)), skip = Math.ceil((n * 46) / (W - pl - pr));
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(sp.label)}">${yt.map((v) => `<line class="g" x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${pl - 8}" y="${Y(v) + 4}" text-anchor="end">${esc(fy(v))}</text>`).join("")}
      ${sp.cats.map((c, i) => { const x = pl + bw * i + (bw - w) / 2; let y = Y(0), out = ""; const vis = sp.series.filter((s) => s.v[i] > 0);
        vis.forEach((s, j) => { const h = Y(0) - Y(s.v[i]), y1 = y - h, last = j === vis.length - 1, r = last ? Math.min(4, w / 2, h) : 0, hh = Math.max(1, h - (j ? 2 : 0)); out += `<path style="fill:${s.c}" opacity="${c.dim ? 0.35 : 1}" d="M${x} ${y1 + hh}V${y1 + r}Q${x} ${y1} ${x + r} ${y1}H${x + w - r}Q${x + w} ${y1} ${x + w} ${y1 + r}V${y1 + hh}Z"/>`; y = y1; });
        const g = sp.goal?.[i]; if (g != null) out += `<line x1="${x - 3}" x2="${x + w + 3}" y1="${Y(g)}" y2="${Y(g)}" style="stroke:var(--ink)" stroke-width="2"/>`;
        return out + (i % skip === 0 && c.t ? `<text x="${x + w / 2}" y="${H - 7}" text-anchor="middle">${esc(c.t)}</text>` : "") + `<rect data-i="${i}" x="${pl + bw * i}" y="0" width="${bw}" height="${H - pb}" fill="transparent"/>`; }).join("")}
      ${(sp.refs || []).map((r) => `<line class="ref" x1="${pl}" x2="${W - pr}" y1="${Y(r.y)}" y2="${Y(r.y)}"/><text class="reft" x="${W - pr}" y="${Y(r.y) - 6}" text-anchor="end">${esc(r.t)}</text>`).join("")}</svg>`;
    el.firstElementChild.onpointermove = (e) => { const i = e.target.dataset?.i; if (i == null) return tip(null, ""); tip(e, `<b>${esc(sp.cats[i].tt || sp.cats[i].t)}</b>${sp.series.filter((s) => s.v[i] > 0).map((s) => `<span><i class="dot" style="--c:${s.c}"></i>${esc(s.n)}: ${esc((sp.ft || fy)(s.v[i]))}</span>`).join("") || "Sin actividad"}${sp.goal?.[i] != null ? `<span>${esc(sp.goalName || "Objetivo")}: ${esc((sp.ft || fy)(sp.goal[i]))}</span>` : ""}`); };
    el.firstElementChild.onpointerleave = () => tip(null, "");
    if (sp.onclick) el.firstElementChild.onclick = (e) => e.target.dataset?.i != null && sp.onclick(+e.target.dataset.i);
  }
  function table(sp) {
    const f = sp.ft || sp.fy || ((v) => M.n1(v));
    if (sp.type === "bars") return `<table><thead><tr><th></th>${sp.series.map((s) => `<th class="n">${esc(s.n)}</th>`).join("")}${sp.goal ? `<th class="n">${esc(sp.goalName || "Objetivo")}</th>` : ""}</tr></thead><tbody>${sp.cats.map((c, i) => `<tr><td>${esc(c.tt || c.t)}</td>${sp.series.map((s) => `<td class="n">${s.v[i] ? esc(f(s.v[i])) : "—"}</td>`).join("")}${sp.goal ? `<td class="n">${sp.goal[i] != null ? esc(f(sp.goal[i])) : "—"}</td>` : ""}</tr>`).reverse().join("")}</tbody></table>`;
    const ks = [...new Set(sp.series.flatMap((s) => s.pts.map((p) => p[0])))].sort((a, b) => b - a).slice(0, 200);
    return `<table><thead><tr><th></th>${sp.series.map((s) => `<th class="n">${esc(s.n)}</th>`).join("")}</tr></thead><tbody>${ks.map((k) => `<tr><td>${esc((sp.fxt || sp.fx || M.n1)(k))}</td>${sp.series.map((s) => { const p = s.pts.find((q) => q[0] === k); return `<td class="n">${p && p[1] != null ? esc(f(p[1])) : "—"}</td>`; }).join("")}</tr>`).join("")}</tbody></table>`;
  }
  function paint(root = document) {
    root.querySelectorAll("[data-ch]").forEach((c) => { const sp = reg.get(c.dataset.ch), el = c.querySelector(".plot"), W = Math.round(el.clientWidth); if (!sp || !W || +el.dataset.w === W) return; el.dataset.w = W; (sp.type === "bars" ? bars : line)(el, sp, W);
      const d = c.querySelector("details"); if (d) d.ontoggle = () => { if (d.open && !d.lastElementChild.innerHTML) d.lastElementChild.innerHTML = table(sp); }; });
  }
  let raf; addEventListener("resize", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => paint()); });
  const reset = () => { reg.clear(); const t = tipEl(); if (t) t.hidden = true; };
  // Marcas de mes para ejes de fechas (x = número de día)
  const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  function months(x0, x1, max = 9) { const out = []; let d = new Date(x0 * 86400000); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)); while (d / 86400000 <= x1) { out.push({ v: d / 86400000, t: MES[d.getUTCMonth()] + (d.getUTCMonth() === 0 ? " " + String(d.getUTCFullYear()).slice(2) : "") }); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)); } const k = Math.ceil(out.length / max); return out.filter((_, i) => i % k === 0); }
  return { html, paint, reset, esc, months, MES };
})();
