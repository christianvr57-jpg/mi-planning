// Monigotes animados (SVG) para los ejercicios de movilidad sin foto.
// Cada pose es un conjunto de articulaciones; la animación interpola entre poses en bucle.
// Prefijo n = lado cercano, f = lado lejano (más claro). E codo, W muñeca, K rodilla, A tobillo, T punta del pie.
// hl: segmentos resaltados (músculo que se estira) [desde, hasta] o un punto de articulación con radio.
const Figs = (() => {
  const P = (o) => o;
  const FIGS = {
    // Sentado sobre los dedos (dedos flexionados)
    toe_sit: { dur: 3600, hl: [["nA", "nT"], ["fA", "fT"]], poses: [
      P({ H: [90, 44], N: [88, 57], P: [84, 100], nE: [92, 80], nW: [104, 103], fE: [95, 79], fW: [107, 102], nK: [112, 125], nA: [82, 112], nT: [74, 127], fK: [115, 123], fA: [85, 110], fT: [77, 125] }),
      P({ H: [84, 46], N: [83, 59], P: [83, 101], nE: [89, 81], nW: [103, 104], fE: [92, 80], fW: [106, 103], nK: [112, 125], nA: [82, 112], nT: [74, 127], fK: [115, 123], fA: [85, 110], fT: [77, 125] })] },
    // Sentado sobre los tobillos (empeines en el suelo)
    ankle_sit: { dur: 3600, hl: [["nK", "nA"], ["fK", "fA"]], poses: [
      P({ H: [90, 52], N: [88, 65], P: [84, 108], nE: [92, 88], nW: [104, 110], fE: [95, 87], fW: [107, 109], nK: [114, 125], nA: [82, 123], nT: [66, 127], fK: [117, 123], fA: [85, 121], fT: [69, 125] }),
      P({ H: [84, 54], N: [83, 67], P: [83, 109], nE: [89, 89], nW: [103, 111], fE: [92, 88], fW: [106, 110], nK: [114, 125], nA: [82, 123], nT: [66, 127], fK: [117, 123], fA: [85, 121], fT: [69, 125] })] },
    // Cadera 90/90 (vista frontal): las rodillas caen a un lado y al otro
    hip9090: { dur: 4200, front: true, hl: [{ pt: "P", r: 13 }], poses: [
      P({ H: [100, 56], N: [100, 69], P: [100, 116], nH: [92, 118], fH: [108, 118], nE: [84, 88], nW: [100, 84], fE: [116, 88], fW: [100, 84], nK: [66, 121], nA: [86, 128], fK: [100, 126], fA: [132, 124] }),
      P({ H: [100, 56], N: [100, 69], P: [100, 116], nH: [92, 118], fH: [108, 118], nE: [84, 88], nW: [100, 84], fE: [116, 88], fW: [100, 84], nK: [80, 92], nA: [72, 127], fK: [120, 92], fA: [128, 127] }),
      P({ H: [100, 56], N: [100, 69], P: [100, 116], nH: [92, 118], fH: [108, 118], nE: [84, 88], nW: [100, 84], fE: [116, 88], fW: [100, 84], nK: [100, 126], nA: [68, 124], fK: [134, 121], fA: [114, 128] }),
      P({ H: [100, 56], N: [100, 69], P: [100, 116], nH: [92, 118], fH: [108, 118], nE: [84, 88], nW: [100, 84], fE: [116, 88], fW: [100, 84], nK: [80, 92], nA: [72, 127], fK: [120, 92], fA: [128, 127] })] },
    // Extensión en cangrejo: sube la cadera y lleva un brazo por encima
    crab: { dur: 3400, hl: [["P", "nK"]], poses: [
      P({ H: [82, 70], N: [80, 83], P: [92, 121], nE: [70, 105], nW: [60, 127], fE: [73, 104], fW: [63, 126], nK: [120, 95], nA: [136, 125], nT: [147, 128], fK: [123, 97], fA: [139, 124], fT: [150, 127] }),
      P({ H: [64, 82], N: [74, 94], P: [104, 98], nE: [88, 74], nW: [110, 62], fE: [66, 111], fW: [60, 127], nK: [132, 100], nA: [136, 125], nT: [147, 128], fK: [135, 101], fA: [139, 124], fT: [150, 127] })] },
    // Sentadilla profunda a estiramiento de isquios (manos en la punta de los pies)
    squat_ham: { dur: 3600, hl: [["P", "nK"], ["P", "fK"]], poses: [
      P({ H: [122, 64], N: [114, 76], P: [96, 112], nE: [117, 100], nW: [121, 123], fE: [120, 99], fW: [124, 122], nK: [124, 99], nA: [110, 124], nT: [124, 128], fK: [127, 98], fA: [113, 123], fT: [127, 127] }),
      P({ H: [140, 107], N: [132, 95], P: [104, 64], nE: [128, 111], nW: [121, 123], fE: [131, 110], fW: [124, 122], nK: [107, 95], nA: [110, 124], nT: [124, 128], fK: [110, 94], fA: [113, 123], fT: [127, 127] })] },
    // Sentadilla cosaca (vista frontal): baja a un lado con la otra pierna estirada
    cossack: { dur: 4400, front: true, hl: [["fH", "fK"], ["nH", "nK"]], poses: [
      P({ H: [84, 52], N: [84, 64], P: [82, 104], nH: [76, 106], fH: [88, 106], nE: [72, 82], nW: [84, 78], fE: [96, 82], fW: [84, 78], nK: [58, 98], nA: [60, 124], fK: [114, 114], fA: [142, 122] }),
      P({ H: [100, 26], N: [100, 39], P: [100, 80], nH: [93, 82], fH: [107, 82], nE: [88, 58], nW: [100, 54], fE: [112, 58], fW: [100, 54], nK: [78, 104], nA: [62, 124], fK: [122, 104], fA: [138, 124] }),
      P({ H: [116, 52], N: [116, 64], P: [118, 104], nH: [112, 106], fH: [124, 106], nE: [104, 82], nW: [116, 78], fE: [128, 82], fW: [116, 78], nK: [86, 114], nA: [58, 122], fK: [142, 98], fA: [140, 124] }),
      P({ H: [100, 26], N: [100, 39], P: [100, 80], nH: [93, 82], fH: [107, 82], nE: [88, 58], nW: [100, 54], fE: [112, 58], fW: [100, 54], nK: [78, 104], nA: [62, 124], fK: [122, 104], fA: [138, 124] })] },
    // Paloma: pierna delantera cruzada, la de atrás estirada; luego inclinarse adelante
    pigeon: { dur: 4400, hl: [{ pt: "P", r: 12 }], poses: [
      P({ H: [106, 56], N: [104, 69], P: [100, 110], nE: [109, 93], nW: [116, 120], fE: [112, 92], fW: [119, 119], nK: [128, 121], nA: [100, 126], nT: [92, 127], fK: [66, 124], fA: [34, 125], fT: [24, 127] }),
      P({ H: [152, 108], N: [140, 102], P: [100, 112], nE: [152, 118], nW: [170, 123], fE: [155, 117], fW: [173, 122], nK: [128, 121], nA: [100, 126], nT: [92, 127], fK: [66, 124], fA: [34, 125], fT: [24, 127] })] },
    // Perro boca abajo alternando talones (gemelos)
    calf_alt: { dur: 2600, hl: [["nK", "nA"], ["fK", "fA"]], poses: [
      P({ H: [66, 104], N: [74, 92], P: [110, 64], nE: [62, 109], nW: [50, 126], fE: [65, 108], fW: [53, 125], nK: [128, 94], nA: [146, 120], nT: [136, 128], fK: [122, 101], fA: [143, 113], fT: [138, 127] }),
      P({ H: [66, 104], N: [74, 92], P: [110, 64], nE: [62, 109], nW: [50, 126], fE: [65, 108], fW: [53, 125], nK: [119, 100], nA: [140, 114], nT: [135, 128], fK: [131, 93], fA: [149, 119], fT: [139, 127] })] },
    // Balanceo de pierna adelante-atrás (mano en la pared)
    leg_front: { dur: 1600, wall: 152, hl: [["P", "nK"]], poses: [
      P({ H: [100, 22], N: [100, 35], P: [100, 77], nE: [124, 48], nW: [149, 52], fE: [92, 56], fW: [96, 76], nK: [123, 99], nA: [142, 115], nT: [151, 110], fK: [100, 101], fA: [100, 124], fT: [111, 127] }),
      P({ H: [102, 22], N: [101, 35], P: [99, 77], nE: [124, 48], nW: [149, 52], fE: [92, 56], fW: [96, 76], nK: [86, 102], nA: [72, 122], nT: [66, 127], fK: [100, 101], fA: [100, 124], fT: [111, 127] })] },
    // Balanceo lateral de pierna (vista frontal, manos en la pared)
    leg_side: { dur: 1600, front: true, hl: [["nH", "nK"]], poses: [
      P({ H: [100, 22], N: [100, 35], P: [100, 77], fH: [93, 79], nH: [107, 79], nE: [86, 54], nW: [86, 38], fE: [114, 54], fW: [114, 38], fK: [93, 102], fA: [93, 125], nK: [96, 101], nA: [80, 118] }),
      P({ H: [98, 22], N: [99, 35], P: [101, 77], fH: [94, 79], nH: [108, 79], nE: [86, 54], nW: [86, 38], fE: [114, 54], fW: [114, 38], fK: [93, 102], fA: [93, 125], nK: [128, 95], nA: [146, 110] })] },
    // Dead bug (tumbado boca arriba): brazo y pierna contrarios, sin despegar la lumbar
    deadbug: { dur: 5200, low: true, hl: [["N", "P"]], poses: [
      P({ H: [40, 116], N: [53, 119], P: [97, 121], nE: [54, 98], nW: [55, 76], fE: [57, 98], fW: [59, 76], nK: [101, 97], nA: [126, 97], nT: [129, 87], fK: [104, 96], fA: [129, 95], fT: [132, 85] }),
      P({ H: [40, 116], N: [53, 119], P: [97, 121], nE: [54, 98], nW: [55, 76], fE: [34, 108], fW: [12, 116], nK: [121, 113], nA: [146, 118], nT: [150, 108], fK: [104, 96], fA: [129, 95], fT: [132, 85] }),
      P({ H: [40, 116], N: [53, 119], P: [97, 121], nE: [54, 98], nW: [55, 76], fE: [57, 98], fW: [59, 76], nK: [101, 97], nA: [126, 97], nT: [129, 87], fK: [104, 96], fA: [129, 95], fT: [132, 85] }),
      P({ H: [40, 116], N: [53, 119], P: [97, 121], nE: [34, 107], nW: [12, 115], fE: [57, 98], fW: [59, 76], nK: [101, 97], nA: [126, 97], nT: [129, 87], fK: [121, 112], fA: [146, 116], fT: [150, 106] })] },
    // Ángeles en la pared (vista frontal): de la W a la Y
    wall_angel: { dur: 4200, front: true, hl: [["N", "nE"], ["N", "fE"]], poses: [
      P({ H: [100, 26], N: [100, 40], P: [100, 80], nH: [93, 82], fH: [107, 82], nE: [80, 54], nW: [74, 31], fE: [120, 54], fW: [126, 31], nK: [91, 104], nA: [89, 125], fK: [109, 104], fA: [111, 125] }),
      P({ H: [100, 26], N: [100, 40], P: [100, 80], nH: [93, 82], fH: [107, 82], nE: [83, 25], nW: [78, 5], fE: [117, 25], fW: [122, 5], nK: [91, 104], nA: [89, 125], fK: [109, 104], fA: [111, 125] })] },
    // Y tumbado boca abajo: subir los brazos con los pulgares arriba
    prone_y: { dur: 3600, low: true, hl: [["N", "nE"]], poses: [
      P({ H: [138, 118], N: [126, 121], P: [83, 122], nE: [148, 125], nW: [169, 126], fE: [146, 123], fW: [167, 124], nK: [58, 124], nA: [34, 125], nT: [25, 127], fK: [60, 122], fA: [36, 123], fT: [27, 126] }),
      P({ H: [138, 114], N: [126, 119], P: [83, 122], nE: [147, 110], nW: [167, 100], fE: [145, 108], fW: [165, 98], nK: [58, 124], nA: [34, 125], nT: [25, 127], fK: [60, 122], fA: [36, 123], fT: [27, 126] })] },
    // Pectoral en el marco de la puerta: antebrazo apoyado y paso adelante
    door_pec: { dur: 4400, wall: 78, hl: [["N", "nE"]], poses: [
      P({ H: [98, 22], N: [97, 36], P: [96, 78], nE: [81, 38], nW: [81, 16], fE: [104, 58], fW: [106, 80], nK: [106, 101], nA: [106, 125], nT: [117, 127], fK: [92, 102], fA: [84, 124], fT: [95, 127] }),
      P({ H: [112, 24], N: [109, 38], P: [106, 79], nE: [83, 38], nW: [81, 16], fE: [115, 60], fW: [117, 82], nK: [120, 101], nA: [114, 125], nT: [125, 127], fK: [96, 102], fA: [82, 122], fT: [92, 127] })] },
    // Pogos: rebotes de tobillo con la pierna casi recta
    pogo: { dur: 900, hl: [["nK", "nA"], ["fK", "fA"]], poses: [
      P({ H: [100, 28], N: [100, 41], P: [98, 82], nE: [92, 61], nW: [109, 72], fE: [96, 61], fW: [112, 71], nK: [104, 104], nA: [98, 124], nT: [109, 127], fK: [107, 103], fA: [101, 123], fT: [112, 126] }),
      P({ H: [100, 12], N: [100, 25], P: [99, 67], nE: [92, 45], nW: [109, 54], fE: [96, 45], fW: [112, 53], nK: [101, 91], nA: [99, 111], nT: [107, 121], fK: [104, 90], fA: [102, 110], fT: [110, 120] })] },
    // Salto al cajón
    box_jump: { dur: 4000, box: [118, 101, 60, 28], hl: [["P", "nK"]], poses: [
      P({ H: [66, 54], N: [61, 67], P: [42, 96], nE: [44, 82], nW: [28, 94], fE: [47, 81], fW: [31, 93], nK: [66, 101], nA: [53, 124], nT: [65, 127], fK: [69, 100], fA: [56, 123], fT: [68, 126] }),
      P({ H: [100, 14], N: [97, 27], P: [88, 66], nE: [116, 24], nW: [132, 10], fE: [119, 26], fW: [135, 12], nK: [110, 72], nA: [102, 92], nT: [113, 94], fK: [113, 71], fA: [105, 91], fT: [116, 93] }),
      P({ H: [154, 28], N: [150, 41], P: [134, 72], nE: [168, 52], nW: [184, 44], fE: [171, 53], fW: [187, 45], nK: [158, 77], nA: [146, 97], nT: [157, 99], fK: [161, 76], fA: [149, 96], fT: [160, 99] }),
      P({ H: [148, 8], N: [148, 18], P: [147, 54], nE: [142, 36], nW: [146, 54], fE: [152, 36], fW: [156, 54], nK: [148, 76], nA: [146, 97], nT: [157, 99], fK: [151, 75], fA: [149, 96], fT: [160, 99] })] },
    // Press Pallof: la goma tira de lado y el tronco no gira
    pallof: { dur: 3600, hl: [["N", "P"]], poses: [
      P({ H: [100, 24], N: [99, 37], P: [96, 79], nE: [90, 58], nW: [110, 50], fE: [94, 58], fW: [112, 49], nK: [103, 102], nA: [97, 125], nT: [108, 127], fK: [106, 101], fA: [100, 124], fT: [111, 126] }),
      P({ H: [100, 24], N: [99, 37], P: [96, 79], nE: [120, 46], nW: [142, 48], fE: [122, 45], fW: [144, 47], nK: [103, 102], nA: [97, 125], nT: [108, 127], fK: [106, 101], fA: [100, 124], fT: [111, 126] })] },
  };

  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function poseAt(f, ms) {
    const n = f.poses.length, seg = f.dur / n;
    const k = Math.floor((ms % f.dur) / seg), t = ease(((ms % f.dur) % seg) / seg);
    const a = f.poses[k], b = f.poses[(k + 1) % n], o = {};
    // Con 2 poses: ida y vuelta, con pausa en los extremos
    for (const j in a) o[j] = lerp(a[j], b[j], n === 2 ? ease(Math.min(1, t * 1.25)) : t);
    return o;
  }
  const L = (p, a, b) => (p[a] && p[b] ? `M${p[a][0].toFixed(1)} ${p[a][1].toFixed(1)}L${p[b][0].toFixed(1)} ${p[b][1].toFixed(1)}` : "");
  function draw(svg, f, ms) {
    const p = poseAt(f, ms);
    const hipN = f.front ? "nH" : "P", hipF = f.front ? "fH" : "P";
    const far = [L(p, "N", "fE"), L(p, "fE", "fW"), L(p, hipF, "fK"), L(p, "fK", "fA"), L(p, "fA", "fT")].join("");
    const near = [L(p, "N", "P"), f.front ? L(p, "nH", "fH") : "", L(p, "N", "nE"), L(p, "nE", "nW"), L(p, hipN, "nK"), L(p, "nK", "nA"), L(p, "nA", "nT")].join("");
    const hl = f.hl.map((h) => (Array.isArray(h) ? L(p, h[0], h[1]) : "")).join("");
    const dots = f.hl.filter((h) => !Array.isArray(h)).map((h) => `<circle cx="${p[h.pt][0]}" cy="${p[h.pt][1]}" r="${h.r}"/>`).join("");
    svg.querySelector(".f-far").setAttribute("d", far);
    svg.querySelector(".f-near").setAttribute("d", near);
    svg.querySelector(".f-hl").setAttribute("d", hl);
    svg.querySelector(".f-dot").innerHTML = dots;
    const h = svg.querySelector(".f-head"); h.setAttribute("cx", p.H[0]); h.setAttribute("cy", p.H[1]);
  }
  function svg(id) {
    const f = FIGS[id]; if (!f) return "";
    return `<svg class="fig${f.low ? " low" : ""}" data-fig="${id}" viewBox="0 0 200 140" role="img" aria-label="Animación del ejercicio">
      <line class="f-ground" x1="8" y1="129" x2="192" y2="129"/>${f.wall ? `<line class="f-ground" x1="${f.wall}" y1="10" x2="${f.wall}" y2="129"/>` : ""}${f.box ? `<rect class="f-box" x="${f.box[0]}" y="${f.box[1]}" width="${f.box[2]}" height="${f.box[3]}" rx="3"/>` : ""}
      <g class="f-dot"></g><path class="f-far"/><path class="f-near"/><path class="f-hl"/><circle class="f-head" r="9"/></svg>`;
  }
  let raf = 0;
  function loop(ts) {
    const els = document.querySelectorAll("svg.fig[data-fig]");
    if (!els.length) { raf = 0; return; }
    els.forEach((el) => draw(el, FIGS[el.dataset.fig], ts));
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf) raf = requestAnimationFrame(loop); };
  return { svg, start, has: (id) => !!FIGS[id], drawAt: (el, id, ms) => draw(el, FIGS[id], ms), dur: (id) => FIGS[id].dur, n: (id) => FIGS[id].poses.length };
})();
