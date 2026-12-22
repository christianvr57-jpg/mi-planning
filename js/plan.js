// Planificación: 10K + fuerza + postura (15 semanas, 23 nov 2026 – 7 mar 2027)
// S1–S4: plan anterior (torso/pierna), se conserva por el historial. Desde la S5: Fuerza running, dos full body de
// hipertrofia y postura, con el volumen de carrera subiendo desde lo que se corría de verdad.
// Cada día: [título, tipo, intensidad, duración, detalle (pasos separados por " · "), fuerza[], métricas]
// tipo: run | strength | hybrid | test | rest | race
// intensidad: suave | media | dura | muy | carrera | libre

const PLAN_START = "2026-11-23"; // lunes S1
const RACE_DATE = "2027-03-06"; // sábado: 10K
const PLAN_END = "2027-03-07";

const ATHLETE = {
  weightRef: 81,
  goal: "10K · 6 mar 2027",
  baseline5k: { date: "2026-12-04", time: "20:27" }, // test de 5 km en pista (Strava): punto de partida de ritmos y predicción
  targets: {
    A: { label: "Objetivo A (41:30)", pace: "4:09/km", total: "41:30" },
    B: { label: "Objetivo B (sub-40)", pace: "3:59/km", total: "39:55" },
  },
};

const PHASES = {
  base: { name: "Base", color: "phase-base" },
  descarga: { name: "Descarga", color: "phase-deload" },
  desarrollo: { name: "Desarrollo", color: "phase-esp1" },
  especifica: { name: "Específica 10K", color: "phase-esp2" },
  afinado: { name: "Afinado", color: "phase-taper" },
  carrera: { name: "Semana del 10K", color: "phase-race" },
};

const METRIC_SETS = {
  test5k: [
    { key: "t5k", label: "Tiempo 5 km", unit: "m:ss", hint: "19:45" },
    { key: "t5k_hr", label: "FC media", unit: "ppm", hint: "" },
  ],
  test10k: [
    { key: "t10k", label: "Tiempo 10 km", unit: "m:ss", hint: "39:30" },
    { key: "t10k_hr", label: "FC media", unit: "ppm", hint: "" },
  ],
  race10k: [
    { key: "race10k", label: "Tiempo oficial 10K", unit: "m:ss", hint: "41:30" },
    { key: "race_hr", label: "FC media", unit: "ppm", hint: "" },
  ],
};

const D = (title, kind, intensity, duration, detail, strength = [], metrics = null) =>
  ({ title, kind, intensity, duration, detail, strength, metrics });

// Finishers funcionales por fase (sin castigar la pierna antes de correr)
const FX = {
  base1: "Funcional 10': 3 rondas de 250 m remo + 10 KB swings (24 kg) + 20 m farmers (2 × 32 kg); 1' entre rondas",
  base2: "Funcional 10': 4 × (25 m sled push moderado + 10 wall balls), rec 1'",
  des1: "Funcional EMOM 12': min 1, 12 cal remo · min 2, 12 KB swings · min 3, 40 m farmers",
  des2: "Funcional AMRAP 12': 200 m SkiErg + 10 burpees + 15 wall balls",
  esp1: "Funcional 10': 5 × (10 cal SkiErg + 8 thrusters con mancuernas 2 × 15 kg), rec 45\"",
  esp2: "Funcional 10': 4 × (25 m sled push pesado + 20 m sandbag carry), rec 1'",
  afi1: "Funcional 8': 4 × (200 m remo progresivo + 10 KB swings), suave",
  core: "Core 10': plancha 3 × 40\" · Pallof 3 × 12/lado · dead bug 3 × 10",
};

const WEEKS = [
  {
    week: 1, phase: "base", title: "Vuelta a correr en Z2", focus: "Rodajes continuos en Z2; cargas de fuerza a RIR 3",
    key: "Apuntar ritmo y FC media de cada rodaje", sunday: "50' Z2", km: 19,
    notes: ["Todo en Z2 continuo. Apunta ritmo y FC media de cada rodaje: es la referencia para ver cómo mejora la forma (mismo pulso, más rápido).",
      "Si algo molesta (tibia, gemelo, rodilla, Aquiles), acorta el rodaje. No hay test hasta la S4.",
      "En fuerza, busca cargas a RIR 3 (cómodas). Apunta todo."],
    days: [
      D("Rodaje Z2 + Torso A", "hybrid", "suave", "35' + 60'", "Mañana: 35' continuos en Z2 · Tarde: Torso A (buscar cargas a RIR 3)", ["TA"]),
      D("Pierna A + funcional", "strength", "dura", "75'", "Pierna A (buscar cargas a RIR 3) · " + FX.base1, ["PA"]),
      D("Torso B", "strength", "media", "65'", "Torso B · 10' de movilidad de cadera y tobillo", ["TB"]),
      D("Rodaje Z2 + Brazos", "hybrid", "suave", "40' + 45'", "Mañana: 40' continuos en Z2 · 4 × 15\" progresivos (sin esprintar) · Tarde: Brazos y hombro", ["BR"]),
      D("Pierna B + funcional", "strength", "dura", "75'", "Pierna B (buscar cargas a RIR 3) · " + FX.base2, ["PB"]),
      D("Descanso", "rest", "libre", "—", "Descanso total · Paseo si te apetece"),
      D("Rodaje largo", "run", "suave", "50'", "50' continuos en Z2 (≈ 9 km)"),
    ],
  },
  {
    week: 2, phase: "base", title: "Base en Z2", focus: "Más minutos en Z2 y aceleraciones",
    key: "Dom: 60' continuos en Z2", sunday: "60' Z2", km: 23,
    notes: ["Compara ritmo y FC con la S1: a igual pulso deberías ir algo más rápido."],
    days: [
      D("Rodaje + Torso A", "hybrid", "suave", "40' + 60'", "Mañana: 40' continuos en Z2 · 6 × 15\" progresivos (sin esprintar) · Tarde: Torso A", ["TA"]),
      D("Pierna A + funcional", "strength", "dura", "75'", "Pierna A · " + FX.base1, ["PA"]),
      D("Torso B", "strength", "media", "65'", "Torso B", ["TB"]),
      D("Rodaje + Brazos", "hybrid", "suave", "45' + 45'", "Mañana: 45' continuos en Z2 · 6 × 20\" progresivos · Tarde: Brazos y hombro", ["BR"]),
      D("Pierna B + funcional", "strength", "dura", "75'", "Pierna B · " + FX.base2, ["PB"]),
      D("Descanso", "rest", "libre", "—", "Descanso total"),
      D("Rodaje largo", "run", "suave", "60'", "60' continuos en Z2 (≈ 11 km)"),
    ],
  },
  // ——— Desde la S3: 3 días de fuerza (Torso A, Pierna, Torso B + brazos) y 5 de carrera ———
  // Lun rodaje + Torso A · Mar series · Mié Pierna · Jue rodaje · Vie umbral + Torso B · Sáb descanso · Dom tirada
  // Ritmos de partida del test de 5 km del 4 dic (20:27): Z5 ≈ 3:55–4:00, Z4 ≈ 4:12–4:20. Se aceleran tras el retest (S8).
  {
    week: 3, phase: "base", title: "Nueva semana tipo: 5 días de carrera", focus: "Pasas a 3 días de fuerza y 5 de carrera; primeros cambios de ritmo",
    key: "Mar: 8 × 1' a ritmo de 5 km", sunday: "12 km Z2", km: 30,
    notes: ["Desde esta semana: fuerza lunes (Torso A), miércoles (Pierna) y viernes (Torso B + brazos). Corres lunes, martes, jueves, viernes y domingo.",
      "Tu test de 5 km (20:27, 4:05/km) marca los ritmos de partida: series cerca de 4:00/km, umbral a 4:15–4:20.",
      "Los días suaves, suaves de verdad: Z2 aunque te parezca lento. Así llegas fresco a las series y a la pierna."],
    days: [
      D("Rodaje Z2 + Torso A", "hybrid", "suave", "35' + 60'", "Mañana: 35' continuos en Z2 · Tarde: Torso A", ["TA"]),
      D("Fartlek", "run", "media", "45'", "C · 8 × 1' a ritmo de 5 km (≈ 4:05), rec 1' trote · VC"),
      D("Pierna + funcional", "strength", "dura", "75'", "Pierna · " + FX.base1, ["PI"]),
      D("Rodaje Z2", "run", "suave", "40'", "40' continuos en Z2 · 6 × 100 m progresivos"),
      D("Tempo + Torso B", "hybrid", "dura", "45' + 65'", "Mañana: C · 15' continuos a 4:30 (Z3) · VC · Tarde: Torso B + brazos", ["TBR"]),
      D("Descanso", "rest", "libre", "—", "Descanso total · Paseo si te apetece"),
      D("Tirada larga", "run", "suave", "65'", "12 km Z2"),
    ],
  },
  {
    week: 4, phase: "descarga", title: "Descarga", focus: "−30 % de volumen para asimilar el cambio de plan",
    key: "Mar: 6 × 400 m", sunday: "10 km Z2", km: 24,
    notes: ["El test de 5 km ya está hecho (20:27 el 4 dic): esta semana solo toca recuperar.",
      "Fuerza con la columna Descarga y sin funcional."],
    days: [
      D("Rodaje + Torso A", "hybrid", "suave", "30' + 45'", "Mañana: 30' Z2 · Tarde: Torso A (descarga)", ["TA"]),
      D("Series cortas", "run", "media", "40'", "C · 6 × 400 m en 1:36 (4:00/km), rec 1'30\" trote · VC"),
      D("Pierna + core", "strength", "media", "50'", "Pierna (descarga) · " + FX.core, ["PI"]),
      D("Rodaje Z2", "run", "suave", "30'", "30' Z2 · 4 × 100 m progresivos"),
      D("Rodaje + Torso B", "hybrid", "suave", "35' + 45'", "Mañana: 35' Z2 · Tarde: Torso B + brazos (descarga)", ["TBR"]),
      D("Descanso", "rest", "libre", "—", "Descanso total"),
      D("Tirada suave", "run", "suave", "55'", "10 km Z2"),
    ],
  },
  // ——— Desde la S5 (21 dic): plan rehecho desde el volumen real de carrera. Rendimiento en 10K + full body + postura ———
  // Lun Full body A (+ rodaje) · Mar series · Mié Fuerza running · Jue rodaje · Vie umbral + Full body B · Sáb descanso · Dom tirada
  // La carrera sube poco a poco: 3 días (S5) → 4 (S6–S9) → 5 (S10 en adelante) y la tirada larga, alrededor de 1 km por semana.
  {
    week: 5, phase: "base", title: "Arranque del nuevo plan (Navidad)", focus: "Aprender los ejercicios nuevos y volver a correr con regularidad",
    key: "Cumplir las 3 carreras, todas suaves", sunday: "6 km Z2", km: 16,
    notes: ["Plan nuevo: el volumen de carrera parte de lo que venías corriendo de verdad y sube cada semana. Correr con regularidad te dará más que cualquier serie suelta.",
      "Fuerza a RIR 3: semana para aprender los saltos y la técnica. Sin series de carrera todavía.",
      "Postura: rutina guiada de 10' los días que no hay gimnasio (botón «Postura» de cada sesión)."],
    days: [
      D("Rodaje suave", "run", "suave", "30'", "5 km Z2"),
      D("Full body A", "strength", "media", "65'", "Full body A (buscar cargas a RIR 3)", ["FA"]),
      D("Fuerza running", "strength", "media", "50'", "Fuerza running (técnica: saltos cortos y silenciosos)", ["FR"]),
      D("Rodaje suave", "run", "suave", "30'", "5 km Z2 · 4 × 80 m progresivos"),
      D("Descanso (Navidad)", "rest", "libre", "—", "Descanso · Postura 10' si te apetece"),
      D("Full body B", "strength", "media", "65'", "Full body B (buscar cargas a RIR 3)", ["FB"]),
      D("Tirada", "run", "suave", "37'", "6 km Z2"),
    ],
  },
  {
    week: 6, phase: "base", title: "Cuarto día de carrera (Año Nuevo)", focus: "Cuatro carreras y primeros cambios de ritmo",
    key: "Mar: 6 × 1' a ritmo de 5 km", sunday: "6,5 km Z2", km: 21,
    notes: ["El lunes, corre por la mañana y haz el gimnasio por la tarde. Si solo puedes ir una vez, primero la fuerza y luego el rodaje, muy suave.",
      "Viernes 1 de enero descansas: Full body B pasa al sábado."],
    days: [
      D("Rodaje corto + Full body A", "hybrid", "suave", "25' + 65'", "Mañana: 4 km Z2 · Tarde: Full body A", ["FA"]),
      D("Fartlek", "run", "media", "35'", "C · 6 × 1' a ritmo de 5 km (≈ 4:05), rec 1' trote · VC"),
      D("Fuerza running", "strength", "dura", "50'", "Fuerza running", ["FR"]),
      D("Rodaje suave", "run", "suave", "30'", "5 km Z2 · 4 × 80 m progresivos"),
      D("Descanso (Año Nuevo)", "rest", "libre", "—", "Descanso · Postura 10'"),
      D("Full body B", "strength", "media", "65'", "Full body B", ["FB"]),
      D("Tirada", "run", "suave", "40'", "6,5 km Z2"),
    ],
  },
  {
    week: 7, phase: "base", title: "Primeras series", focus: "Series cortas en pista y fuerza pesada de verdad",
    key: "Mar: 6 × 400 m", sunday: "7 km Z2", km: 23,
    notes: ["Las series, todas iguales: si la última es la más lenta, la próxima vez sal 2\" más despacio.",
      "Miércoles 6 (Reyes): si el gimnasio cierra, pasa Fuerza running al jueves y el rodaje al miércoles."],
    days: [
      D("Rodaje corto + Full body A", "hybrid", "suave", "30' + 65'", "Mañana: 5 km Z2 · Tarde: Full body A", ["FA"]),
      D("Series cortas", "run", "dura", "40'", "C · 6 × 400 m en 1:37 (≈ 4:03/km), rec 1'30\" trote · VC"),
      D("Fuerza running", "strength", "dura", "55'", "Fuerza running", ["FR"]),
      D("Rodaje suave", "run", "suave", "30'", "5 km Z2 · 4 × 80 m progresivos"),
      D("Full body B", "strength", "media", "65'", "Full body B", ["FB"]),
      D("Descanso", "rest", "libre", "—", "Descanso · Postura 10'"),
      D("Tirada", "run", "suave", "42'", "7 km Z2"),
    ],
  },
  {
    week: 8, phase: "descarga", title: "Descarga y test de 5 km", focus: "Bajar la fatiga y medir",
    key: "Mar: test de 5 km", sunday: "7 km Z2", km: 20,
    notes: ["Referencia: 20:27 el 4 de diciembre. Bajar de 20:00 confirma que el plan funciona.",
      "Con el resultado se ajusta todo: series a tu ritmo de 5 km y umbral a ese ritmo + 15–20\"/km.",
      "Fuerza con la columna Descarga: mismos kilos, menos series."],
    days: [
      D("Full body A (descarga)", "strength", "suave", "40'", "Full body A (descarga)", ["FA"]),
      D("Test 5 km", "test", "dura", "45'", "C (15') con 3 × 80 m progresivos · Test de 5 km: primer km a 4:00, luego lo que tengas · 1 km Z1", [], "test5k"),
      D("Fuerza running (descarga)", "strength", "suave", "35'", "Fuerza running (descarga)", ["FR"]),
      D("Rodaje suave", "run", "suave", "30'", "5 km Z2"),
      D("Full body B (descarga)", "strength", "suave", "40'", "Full body B (descarga)", ["FB"]),
      D("Descanso", "rest", "libre", "—", "Descanso · Postura 10' · Foto de perfil y cintura (ver Guía)"),
      D("Tirada suave", "run", "suave", "42'", "7 km Z2"),
    ],
  },
  {
    week: 9, phase: "desarrollo", title: "Desarrollo: dos días de calidad", focus: "Entra el umbral del viernes",
    key: "Mar: 5 × 800 m", sunday: "8 km Z2", km: 27,
    notes: ["Ritmos escritos para un 5 km de unos 20:00. Usa los de tu test: series a ritmo de 5 km y umbral a ese ritmo + 15–20\"/km.",
      "Viernes doble: umbral por la mañana y Full body B por la tarde, con 6 h y una comida entre medias."],
    days: [
      D("Full body A", "strength", "media", "65'", "Full body A", ["FA"]),
      D("Series", "run", "dura", "50'", "C · 5 × 800 m en 3:12 (4:00/km), rec 2' trote · VC"),
      D("Fuerza running", "strength", "dura", "55'", "Fuerza running", ["FR"]),
      D("Rodaje suave", "run", "suave", "30'", "5 km Z2 · 4 × 80 m progresivos"),
      D("Umbral + Full body B", "hybrid", "dura", "35' + 65'", "Mañana: C · 3 × 1 km a 4:20, rec 1' · VC · Tarde: Full body B", ["FB"]),
      D("Descanso", "rest", "libre", "—", "Descanso · Postura 10'"),
      D("Tirada larga", "run", "suave", "48'", "8 km Z2"),
    ],
  },
  {
    week: 10, phase: "desarrollo", title: "Desarrollo: cinco días de carrera", focus: "Series de 1 km y umbral más largo",
    key: "Mar: 4 × 1.000 m", sunday: "9 km Z2", km: 31,
    notes: ["El rodaje del lunes es para sumar sin cansar. Si el semáforo está en amarillo, es lo primero que se quita."],
    days: [
      D("Rodaje corto + Full body A", "hybrid", "suave", "25' + 65'", "Mañana: 4 km Z2 · Tarde: Full body A", ["FA"]),
      D("Series", "run", "dura", "50'", "C · 4 × 1.000 m en 4:00, rec 2' trote · VC"),
      D("Fuerza running", "strength", "dura", "55'", "Fuerza running", ["FR"]),
      D("Rodaje suave", "run", "suave", "25'", "4 km Z2 · 4 × 80 m progresivos"),
      D("Umbral + Full body B", "hybrid", "dura", "40' + 65'", "Mañana: C · 2 × 2 km a 4:20, rec 2' · VC · Tarde: Full body B", ["FB"]),
      D("Descanso", "rest", "libre", "—", "Descanso · Postura 10'"),
      D("Tirada larga", "run", "suave", "54'", "9 km Z2"),
    ],
  },
  {
    week: 11, phase: "desarrollo", title: "Desarrollo: semana más exigente", focus: "Más volumen a ritmo de 5 km y umbral continuo",
    key: "Mar: 5 × 1.000 m", sunday: "10 km Z2", km: 35, notes: [],
    days: [
      D("Rodaje corto + Full body A", "hybrid", "suave", "30' + 65'", "Mañana: 5 km Z2 · Tarde: Full body A", ["FA"]),
      D("Series", "run", "dura", "55'", "C · 5 × 1.000 m en 3:58, rec 2' trote · VC"),
      D("Fuerza running", "strength", "dura", "55'", "Fuerza running", ["FR"]),
      D("Rodaje suave", "run", "suave", "30'", "5 km Z2 · 4 × 80 m progresivos"),
      D("Umbral + Full body B", "hybrid", "dura", "40' + 65'", "Mañana: C · 20' continuos a 4:18 · VC · Tarde: Full body B", ["FB"]),
      D("Descanso", "rest", "libre", "—", "Descanso · Postura 10'"),
      D("Tirada larga", "run", "suave", "60'", "10 km Z2"),
    ],
  },
  {
    week: 12, phase: "descarga", title: "Descarga y segundo test de 5 km", focus: "Este test decide el ritmo del 10K",
    key: "Mar: test de 5 km", sunday: "8 km Z2", km: 25,
    notes: ["19:10 o menos: sales a por el sub-40 (objetivo B). Más lento: objetivo A, 4:09/km. Cámbialo en Datos.",
      "Fuerza con la columna Descarga."],
    days: [
      D("Full body A (descarga)", "strength", "suave", "40'", "Full body A (descarga)", ["FA"]),
      D("Test 5 km", "test", "dura", "45'", "C (15') con 3 × 80 m progresivos · Test de 5 km, a tope y regular · 1 km Z1", [], "test5k"),
      D("Fuerza running (descarga)", "strength", "suave", "35'", "Fuerza running (descarga)", ["FR"]),
      D("Rodaje suave", "run", "suave", "30'", "5 km Z2"),
      D("Rodaje + Full body B (descarga)", "hybrid", "suave", "30' + 40'", "Mañana: 5 km Z2 · Tarde: Full body B (descarga)", ["FB"]),
      D("Descanso", "rest", "libre", "—", "Descanso · Postura 10' · Foto de perfil y cintura (ver Guía)"),
      D("Tirada suave", "run", "suave", "48'", "8 km Z2"),
    ],
  },
  {
    week: 13, phase: "especifica", title: "Específica: ritmo de 10K", focus: "Aprender el ritmo de carrera; la fuerza pasa a mantenimiento",
    key: "Mar: 4 × 1.600 m a RO", sunday: "11 km, 3 últimos a 4:30", km: 37,
    notes: ["Fuerza: pesado pero con pocas series. Lo ganado se mantiene con mucho menos trabajo."],
    days: [
      D("Rodaje corto + Full body A", "hybrid", "suave", "30' + 50'", "Mañana: 5 km Z2 · Tarde: Full body A", ["FA"]),
      D("Ritmo de 10K", "run", "dura", "55'", "C · 4 × 1.600 m a RO, rec 2' trote · VC"),
      D("Fuerza running", "strength", "media", "45'", "Fuerza running", ["FR"]),
      D("Rodaje suave", "run", "suave", "30'", "5 km Z2 · 4 × 80 m progresivos"),
      D("Umbral + Full body B", "hybrid", "dura", "40' + 50'", "Mañana: C · 4 km continuos a 4:18 · VC · Tarde: Full body B", ["FB"]),
      D("Descanso", "rest", "libre", "—", "Descanso · Postura 10'"),
      D("Tirada con ritmo", "run", "media", "63'", "11 km Z2, los 3 últimos a 4:30"),
    ],
  },
  {
    week: 14, phase: "afinado", title: "Afinado", focus: "Menos kilómetros, misma intensidad",
    key: "Mar: 3 × 2 km a RO", sunday: "7 km Z2", km: 30,
    notes: ["Última Fuerza running del plan el miércoles, ligera. Las ganas de hacer más son buena señal: no lo hagas."],
    days: [
      D("Rodaje corto + Full body A", "hybrid", "suave", "30' + 50'", "Mañana: 5 km Z2 · Tarde: Full body A", ["FA"]),
      D("Ritmo de 10K", "run", "dura", "55'", "C · 3 × 2 km a RO, rec 2'30\" trote · VC"),
      D("Fuerza running ligera", "strength", "suave", "35'", "Fuerza running, con una serie menos por ejercicio", ["FR"]),
      D("Rodaje suave", "run", "suave", "25'", "4 km Z2"),
      D("Toque rápido + Full body B", "hybrid", "media", "35' + 50'", "Mañana: C · 5 × 400 m en 1:34, rec 1'30\" trote · VC · Tarde: Full body B", ["FB"]),
      D("Descanso", "rest", "libre", "—", "Descanso · Postura 10'"),
      D("Rodaje", "run", "suave", "42'", "7 km Z2 · 4 × 80 m progresivos"),
    ],
  },
  {
    week: 15, phase: "carrera", title: "Semana del 10K", focus: "Frescura: poco volumen, toques de ritmo",
    key: "Sáb: 10K", sunday: "Descanso", km: 28,
    notes: ["Los 28 km incluyen la carrera y su calentamiento. Nada de Fuerza running ni de pierna pesada.",
      "Jueves y viernes: hidratos altos (7–8 g/kg) y poca fibra el viernes.",
      "Sábado: desayuno 3 h antes; calentamiento de 20' que termine 10' antes de la salida."],
    days: [
      D("Toque de ritmo + Full body A ligero", "hybrid", "media", "35' + 35'", "Mañana: C · 3 × 1 km a RO, rec 2' · VC · Tarde: Full body A, columna S15", ["FA"]),
      D("Rodaje + Full body B ligero", "hybrid", "suave", "25' + 35'", "Mañana: 4 km Z2 · Tarde: Full body B, columna S15", ["FB"]),
      D("Descanso", "rest", "libre", "—", "Descanso · Postura 10'"),
      D("Activación", "run", "media", "25'", "C · 1 km a RO + 4 × 200 m rápidos, rec 200 m"),
      D("Soltar piernas", "run", "suave", "15'", "15' Z1 + 3 × 80 m · Prepara dorsal, zapatillas y gel"),
      D("10K", "race", "carrera", "~41'", "Desayuno 3 h antes · Calentamiento 20': 10' trote, movilidad, 3 × 80 m progresivos · Km 1 a RO, nunca más rápido · Km 2–7 a RO, sin mirar a nadie · Km 8–10: si vas bien, aprieta · Apunta el tiempo oficial y los parciales", [], "race10k"),
      D("Descanso", "rest", "libre", "—", "Paseo suave · Vuelves al gimnasio el martes"),
    ],
  },
];

// ——— Hipertrofia: Torso/Pierna + brazos ———
// Columnas: S1 (adaptación) · S2–S3 · Descarga (S4, S8, S12) · S5–S7 · S9–S11 · S13–S14 · S15
const COLS = ["S1", "S2–S3", "Descarga", "S5–S7", "S9–S11", "S13–S14", "S15"];
const WEEK_COL = { 1: 0, 2: 1, 3: 1, 4: 2, 5: 3, 6: 3, 7: 3, 8: 2, 9: 4, 10: 4, 11: 4, 12: 2, 13: 5, 14: 5, 15: 6 };

const STRENGTH = {
  TA: {
    name: "Torso A — fuerza e hipertrofia", label: "Torso A", day: "Lunes (tarde)", legs: false,
    cols: COLS, weekCol: WEEK_COL,
    rows: [
      { ex: "Press banca con barra", values: ["4×8 RIR3", "4×6–8 RIR2", "3×6 RIR4", "4×5–7 RIR1–2", "4×6–8 RIR1", "3×6 RIR2", "2×5 RIR3"] },
      { ex: "Dominadas (lastre si haces más de 8)", values: ["4×máx−2", "4×6–8 RIR2", "3×6", "4×6–8 RIR1–2", "4×6–8 RIR1", "3×6 RIR2", "2×5"] },
      { ex: "Press militar con mancuernas", values: ["3×10", "3×8–10 RIR2", "2×8", "4×8–10 RIR1–2", "3×8–10 RIR1", "3×8", "—"] },
      { ex: "Remo con barra", values: ["3×10", "3×8–10 RIR2", "2×8", "4×8–10 RIR1–2", "3×8–10 RIR1", "3×8", "2×8"] },
      { ex: "Press inclinado con mancuernas", values: ["3×10–12", "3×10–12 RIR2", "2×10", "3×10–12 RIR1", "3×10–12 RIR1", "2×10", "—"] },
      { ex: "Face pull", values: ["3×15", "3×15", "2×15", "3×15–20", "3×15–20", "2×15", "2×15"] },
    ],
  },
  PA: {
    name: "Pierna A — sentadilla y cuádriceps", label: "Pierna A", day: "Martes", legs: true,
    cols: COLS, weekCol: WEEK_COL,
    note: "Nunca al fallo en los básicos: la pierna tiene que llegar viva a las series de carrera.",
    rows: [
      { ex: "Sentadilla trasera", values: ["4×8 RIR3", "4×6–8 RIR2", "3×5 RIR4", "4×6–8 RIR2", "4×6 RIR2", "3×5 RIR3", "—"] },
      { ex: "Prensa de piernas", values: ["3×10–12", "3×10–12 RIR2", "2×10", "4×10–12 RIR1", "3×10–12 RIR2", "2×10", "—"] },
      { ex: "Peso muerto rumano", values: ["3×10", "3×8–10 RIR2", "2×8", "3×8–10 RIR2", "3×8 RIR2", "2×8", "—"] },
      { ex: "Extensión de cuádriceps", values: ["3×12–15", "3×12–15 RIR1", "2×12", "4×12–15 RIR0–1", "3×12–15 RIR1", "2×12", "—"] },
      { ex: "Gemelo de pie", values: ["4×10–12", "4×10–12", "2×12", "4×10–12", "4×10–12", "3×12", "—"] },
      { ex: "Rueda abdominal", values: ["3×10", "3×10–12", "2×10", "3×12", "3×12", "2×10", "—"] },
    ],
  },
  TB: {
    name: "Torso B — hipertrofia", label: "Torso B", day: "Miércoles", legs: false,
    cols: COLS, weekCol: WEEK_COL,
    rows: [
      { ex: "Press inclinado con barra", values: ["4×10 RIR3", "4×8–10 RIR2", "3×8", "4×8–10 RIR1", "4×8–10 RIR1", "3×8 RIR2", "2×8 RIR3"] },
      { ex: "Jalón al pecho", values: ["4×10–12", "4×10–12 RIR2", "3×10", "4×10–12 RIR1", "4×10–12 RIR1", "3×10", "2×10"] },
      { ex: "Remo en polea baja", values: ["3×10–12", "3×10–12 RIR2", "2×10", "4×10–12 RIR1", "3×10–12 RIR1", "3×10", "2×10"] },
      { ex: "Fondos en paralelas (lastre si puedes)", values: ["3×8–10", "3×8–10 RIR2", "2×8", "3×8–12 RIR1", "3×8–12 RIR1", "2×8", "—"] },
      { ex: "Aperturas en máquina o polea", values: ["3×12–15", "3×12–15", "2×12", "3×12–15 RIR0–1", "3×12–15 RIR1", "2×12", "—"] },
      { ex: "Elevaciones laterales", values: ["4×12–15", "4×12–20", "2×15", "5×12–20", "4×12–20", "3×15", "2×15"] },
    ],
  },
  BR: {
    name: "Brazos y hombro", label: "Brazos y hombro", day: "Jueves (tarde)", legs: false,
    cols: COLS, weekCol: WEEK_COL,
    rows: [
      { ex: "Curl con barra Z", values: ["3×10", "4×8–12 RIR2", "2×10", "4×8–12 RIR1", "4×8–12 RIR1", "3×10", "2×10"] },
      { ex: "Press francés", values: ["3×10", "4×8–12 RIR2", "2×10", "4×8–12 RIR1", "4×8–12 RIR1", "3×10", "2×10"] },
      { ex: "Curl inclinado con mancuernas", values: ["3×10–12", "3×10–12", "2×10", "3×10–12 RIR0–1", "3×10–12 RIR1", "2×10", "—"] },
      { ex: "Extensión de tríceps en polea", values: ["3×12–15", "3×12–15", "2×12", "3×12–15 RIR0–1", "3×12–15 RIR1", "2×12", "—"] },
      { ex: "Elevaciones laterales en polea", values: ["3×15", "4×12–15", "2×15", "4×15–20", "4×15", "3×15", "2×15"] },
      { ex: "Pájaros (deltoides posterior)", values: ["3×15", "3×15", "2×15", "3×15–20", "3×15", "2×15", "—"] },
      { ex: "Curl martillo", values: ["2×12", "3×12", "2×12", "3×12", "3×12", "2×12", "—"] },
    ],
  },
  PB: {
    name: "Pierna B — bisagra y glúteo", label: "Pierna B", day: "Viernes", legs: true,
    cols: COLS, weekCol: WEEK_COL,
    note: "Vigila lumbar y cadera en el peso muerto: técnica antes que kilos.",
    rows: [
      { ex: "Peso muerto convencional", values: ["4×6 RIR3", "4×5 RIR2", "3×4 RIR4", "4×5 RIR2", "3×5 RIR2", "3×4 RIR3", "—"] },
      { ex: "Zancada búlgara (mancuernas)", values: ["3×8/pierna", "3×8–10 RIR2", "2×8", "3×10 RIR1–2", "3×8 RIR2", "2×8", "—"] },
      { ex: "Hip thrust", values: ["3×10", "4×8–10 RIR2", "2×10", "4×8–12 RIR1", "3×8–10 RIR1", "2×10", "—"] },
      { ex: "Curl femoral", values: ["3×10–12", "4×10–12 RIR1", "2×10", "4×10–12 RIR0–1", "3×10–12 RIR1", "2×10", "—"] },
      { ex: "Gemelo sentado", values: ["3×15", "4×12–15", "2×15", "4×15", "4×15", "3×15", "—"] },
      { ex: "Elevación de piernas colgado", values: ["3×10", "3×12", "2×10", "3×12–15", "3×12–15", "2×12", "—"] },
    ],
  },
};
// Desde la S3 (3 días): Torso A (lunes), Pierna (miércoles) y Torso B + brazos (viernes).
// PA, TB, BR y PB quedan para el historial de las S1–S2.
STRENGTH.PI = {
  name: "Pierna — fuerza y carrera", label: "Pierna", day: "Miércoles", legs: true,
  cols: COLS, weekCol: WEEK_COL,
  note: "Una sola pierna a la semana: pesada pero nunca al fallo en sentadilla y rumano. Tiene que dejarte correr bien el viernes.",
  rows: [
    { ex: "Sentadilla trasera", values: ["4×8 RIR3", "4×6–8 RIR2", "3×5 RIR4", "4×6–8 RIR2", "4×6 RIR2", "3×5 RIR3", "—"] },
    { ex: "Peso muerto rumano", values: ["3×10", "3×8–10 RIR2", "2×8", "3×8–10 RIR2", "3×8 RIR2", "2×8", "—"] },
    { ex: "Zancada búlgara (mancuernas)", values: ["3×8/pierna", "3×8–10 RIR2", "2×8", "3×10 RIR2", "3×8 RIR2", "2×8", "—"] },
    { ex: "Curl femoral", values: ["3×10–12", "3×10–12 RIR1", "2×10", "4×10–12 RIR1", "3×10–12 RIR1", "2×10", "—"] },
    { ex: "Gemelo de pie", values: ["4×10–12", "4×10–12", "2×12", "4×10–12", "4×10–12", "3×12", "—"] },
    { ex: "Elevación de piernas colgado", values: ["3×10", "3×12", "2×10", "3×12–15", "3×12–15", "2×12", "—"] },
  ],
};
STRENGTH.TBR = {
  name: "Torso B + brazos — multiarticulares", label: "Torso B + brazos", day: "Viernes (tarde)", legs: false,
  cols: COLS, weekCol: WEEK_COL,
  note: "Los brazos se trabajan con básicos: las dominadas supinas cargan el bíceps y los fondos el tríceps. Solo las laterales aíslan, porque ningún básico trabaja bien el hombro lateral.",
  rows: [
    { ex: "Press inclinado con barra", values: ["4×10 RIR3", "4×8–10 RIR2", "3×8", "4×8–10 RIR1", "4×8–10 RIR1", "3×8 RIR2", "2×8 RIR3"] },
    { ex: "Dominadas supinas", values: ["4×máx−2", "4×6–10 RIR2", "3×6", "4×6–10 RIR1–2", "4×6–10 RIR1", "3×6 RIR2", "2×6"] },
    { ex: "Remo en polea baja", values: ["3×10–12", "3×10–12 RIR2", "2×10", "4×10–12 RIR1", "3×10–12 RIR1", "3×10", "2×10"] },
    { ex: "Fondos en paralelas (lastre si puedes)", values: ["3×8–10", "3×8–10 RIR2", "2×8", "4×8–12 RIR1", "3×8–12 RIR1", "2×8", "2×8"] },
    { ex: "Elevaciones laterales", values: ["3×12–15", "4×12–20", "2×15", "4×12–20", "4×12–20", "3×15", "2×15"] },
  ],
};
// TA, PI, TBR, PA, TB, BR y PB quedan para el historial de las S1–S4.

// ——— Desde la S5: Fuerza running (fuerza máxima + saltos) y dos full body de hipertrofia con trabajo postural ———
const COLS_N = ["S5–S6", "S7", "Descarga", "S9–S11", "S13–S14", "S15"];
const WEEK_COL_N = { 1: 0, 2: 0, 3: 0, 4: 2, 5: 0, 6: 0, 7: 1, 8: 2, 9: 3, 10: 3, 11: 3, 12: 2, 13: 4, 14: 4, 15: 5 };
STRENGTH.FR = {
  name: "Fuerza running — fuerza máxima y saltos", label: "Fuerza running", day: "Miércoles", legs: true,
  cols: COLS_N, weekCol: WEEK_COL_N,
  note: "Aquí no buscas congestión: buscas gastar menos a cada zancada. Pocas repeticiones, pesadas y rápidas al subir, descansos completos y nunca al fallo. Los saltos, siempre primero y frescos.",
  rows: [
    { ex: "Pogos (rebotes de tobillo)", values: ["3×15", "4×15", "2×15", "4×20", "3×15", "—"] },
    { ex: "Saltos al cajón", values: ["3×4", "4×4", "2×4", "4×5", "3×4", "—"] },
    { ex: "Sentadilla trasera", values: ["3×6 RIR3", "4×5 RIR2", "2×5 RIR3", "4×4–5 RIR2", "3×3–4 RIR2", "—"] },
    { ex: "Peso muerto rumano", values: ["3×8 RIR3", "3×6 RIR2", "2×6 RIR3", "3×6 RIR2", "2×6 RIR3", "—"] },
    { ex: "Subidas al cajón con mancuernas", values: ["2×8/pierna", "3×6/pierna", "2×6/pierna", "3×6/pierna", "2×6/pierna", "—"] },
    { ex: "Gemelo de pie", values: ["3×10 RIR3", "4×6–8 RIR2", "2×8", "4×6–8 RIR2", "3×6 RIR2", "—"] },
    { ex: "Press Pallof", values: ["2×10/lado", "3×10/lado", "2×10/lado", "3×12/lado", "2×10/lado", "—"] },
  ],
};
STRENGTH.FA = {
  name: "Full body A — hipertrofia y glúteo", label: "Full body A", day: "Lunes", legs: false,
  cols: COLS_N, weekCol: WEEK_COL_N,
  note: "Glúteo y espalda para la postura; pecho para no perder músculo. La pierna va con ejercicios que dejan pocas agujetas, porque el martes hay series. En el hip thrust, acaba con costillas abajo y pelvis metida, sin arquear la lumbar.",
  rows: [
    { ex: "Hip thrust", values: ["3×10 RIR3", "4×8–10 RIR2", "2×8", "4×8–10 RIR1–2", "3×8 RIR2", "2×8 RIR3"] },
    { ex: "Press banca con barra", values: ["3×8 RIR3", "3×6–8 RIR2", "2×6", "4×6–8 RIR1–2", "3×6 RIR2", "2×5 RIR3"] },
    { ex: "Remo en polea baja", values: ["3×10–12 RIR3", "4×10–12 RIR2", "2×10", "4×10–12 RIR1", "3×10", "2×10"] },
    { ex: "Curl femoral", values: ["3×10–12 RIR3", "3×10–12 RIR2", "2×10", "3×10–12 RIR1–2", "2×10", "—"] },
    { ex: "Elevaciones laterales", values: ["3×12–15", "3×12–20", "2×15", "4×12–20", "3×15", "2×15"] },
    { ex: "Face pull", values: ["3×15", "3×15", "2×15", "4×15–20", "3×15", "2×15"] },
    { ex: "Dead bug", values: ["2×8/lado", "3×8/lado", "2×8/lado", "3×10/lado", "2×8/lado", "2×8/lado"] },
  ],
};
STRENGTH.FB = {
  name: "Full body B — hipertrofia y espalda alta", label: "Full body B", day: "Viernes", legs: false,
  cols: COLS_N, weekCol: WEEK_COL_N,
  note: "Más tirón que empuje, para llevar los hombros atrás. En los remos, junta las escápulas 1\" al final. En la búlgara, aprieta el glúteo de la pierna de atrás: estiras el flexor de la cadera mientras trabajas.",
  rows: [
    { ex: "Dominadas supinas", values: ["3×máx−3", "4×6–10 RIR2", "2×6", "4×6–10 RIR1–2", "3×6 RIR2", "2×6"] },
    { ex: "Press inclinado con mancuernas", values: ["3×10 RIR3", "3×8–10 RIR2", "2×8", "3×8–12 RIR1", "2×8 RIR2", "2×8 RIR3"] },
    { ex: "Zancada búlgara (mancuernas)", values: ["2×8/pierna", "3×8–10 RIR2", "2×8/pierna", "3×8–10 RIR2", "2×8 RIR3", "—"] },
    { ex: "Remo en máquina", values: ["3×10–12 RIR3", "3×10–12 RIR2", "2×10", "4×10–12 RIR1", "3×10", "2×10"] },
    { ex: "Press militar con mancuernas", values: ["2×10 RIR3", "3×8–10 RIR2", "2×8", "3×8–10 RIR1–2", "2×8 RIR2", "—"] },
    { ex: "Gemelo sentado", values: ["3×12–15", "3×12–15", "2×12", "4×12–15", "2×12", "—"] },
    { ex: "Pájaros (deltoides posterior)", values: ["3×15", "3×15", "2×15", "3×15–20", "2×15", "2×15"] },
    { ex: "Rueda abdominal", values: ["2×8", "3×8–10", "2×8", "3×10–12", "2×10", "—"] },
  ],
};
const STRENGTH_ORDER = ["FA", "FR", "FB"];

const STRENGTH_RULES = [
  "RIR = repeticiones en reserva. RIR 2 es acabar sabiendo que podías hacer 2 más.",
  "Dos trabajos distintos: en Fuerza running, pocas repeticiones, mucho peso y descansos de 3'; en los full body, 8–15 repeticiones cerca del fallo (RIR 1–2) para ganar músculo.",
  "Saltos: calidad, no cansancio. Contacto corto y silencioso; si el salto baja o hace ruido, se acabó la serie. Con molestias en el Aquiles o el gemelo, quítalos.",
  "Doble progresión: cuando hagas todas las series en el máximo del rango con el RIR objetivo, sube 2,5 kg en torso y 5 kg en sentadilla, rumano, hip thrust y gemelo.",
  "Si el viernes llegas cargado al umbral, el miércoles siguiente quita una serie de sentadilla y otra de rumano.",
  "Calienta 5' y haz 2–3 series de aproximación del primer ejercicio pesado.",
  "Días dobles: carrera por la mañana y fuerza por la tarde, con al menos 6 h y una comida entre medias.",
  "Volumen semanal aproximado: 6–7 series de pecho, 14–18 de espalda y hombro posterior, 6–8 de glúteo y femoral directo, 7 de sentadilla y búlgara, y 8 de gemelo.",
];

const ZONES = [
  { z: "Z1", name: "Recuperación", use: "Calentar, enfriar", pace: "6:15–6:45/km", erg: "—", hr: "<80 %" },
  { z: "Z2", name: "Aeróbico", use: "Rodajes y tiradas · puedes hablar con frases enteras", pace: "5:45–6:15/km", erg: "—", hr: "80–88 %" },
  { z: "Z3", name: "Ritmo medio", use: "Final de alguna tirada", pace: "4:30–4:50/km", erg: "—", hr: "89–94 %" },
  { z: "Z4", name: "Umbral", use: "Bloques del viernes · ritmo de 5 km + 15–20\"", pace: "4:18–4:25/km", erg: "—", hr: "95–100 %" },
  { z: "RO", name: "Ritmo 10K", use: "A: 4:09 · B: 3:59", pace: "4:09/km", erg: "—", hr: "100–104 %" },
  { z: "Z5", name: "VO2máx", use: "Series de 400–1.000 m · ritmo de 5 km", pace: "3:58–4:05/km", erg: "—", hr: ">102 %" },
  { z: "VEL", name: "Velocidad", use: "200 m y progresivos", pace: "3:35–3:50/km", erg: "—", hr: "—" },
];

const FATIGUE = {
  signals: [
    "FC en reposo 7+ ppm por encima de tu media de la semana.",
    "VFC nocturna por debajo de tu rango normal dos noches seguidas.",
    "Menos de 6 h de sueño.",
    "Piernas pesadas en el calentamiento, o RPE 1–2 puntos más alto al mismo ritmo o peso.",
  ],
  lights: [
    { c: "verde", when: "0 señales", what: "Sesión tal cual." },
    { c: "amarillo", when: "1–2 señales", what: "Series de carrera a Z2 o un 30 % menos. En fuerza, una serie menos por ejercicio y RIR +1." },
    { c: "rojo", when: "3–4 señales, dolor articular, fiebre", what: "Descanso, o 30' Z1 / movilidad. Vuelve a valorar mañana." },
  ],
  missed: [
    "Prioridad si vas justo de tiempo: series del martes > tirada larga > Fuerza running > Full body B > umbral del viernes > Full body A > rodajes suaves. La postura, siempre: son 10'.",
    "Sesión perdida: no la recuperes juntándola con otra. Sigue la semana tal cual.",
    "Pádel: cuenta como día de carrera intenso, no como descanso. Sustituye al rodaje de ese día y evítalo el día antes de series, umbral o test.",
    "Fuerza running nunca el día antes de series, umbral o test.",
    "Semana con menos de la mitad de los km: la siguiente la repites, no saltas a la que toque.",
    "La carrera más larga de la semana no debería pasar por mucho la más larga del último mes. Si vienes de parar, retoma con menos.",
  ],
};

const ABBR = [
  ["C", "Calentamiento: 1,5 km Z1–Z2, 5' de movilidad dinámica y 4 × 80 m progresivos."],
  ["VC", "Vuelta a la calma: 1 km en Z1."],
  ["rec", "Recuperación entre series (trotando salvo que diga «andando»)."],
  ["RO", "Ritmo objetivo del 10K: 4:09/km (A, 41:30) o 3:59/km (B, sub-40)."],
  ["RIR", "Repeticiones en reserva al acabar la serie."],
];

const RACE_TIPS = [
  "Km 1: el más peligroso. Sal a RO y nunca más rápido; 5\" de más ahí se pagan con 30\" al final.",
  "Km 2–7: ritmo constante a RO. Corre tu carrera, no la de los de alrededor.",
  "Km 8–10: si vas bien, aprieta poco a poco; los últimos 400 m, todo.",
  "Reloj: vuelta automática cada km y en pantalla el ritmo de la vuelta.",
  "Gel o nada: para unos 40' no hace falta comer. Un sorbo de agua si hay avituallamiento y hace calor.",
  "Zapatillas y ropa: nada nuevo. Prueba lo que llevarás en el test de 5 km (S12).",
];

// ——— Construcción de sesiones con fechas ———
const DOW = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function addDays(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

WEEKS.forEach((w) => {
  w.id = "k" + String(w.week).padStart(2, "0"); // "k" = plan 10K (no choca con registros de planes anteriores)
  w.start = addDays(PLAN_START, (w.week - 1) * 7);
  w.end = addDays(w.start, 6);
  w.sessions = w.days.map((d, i) => {
    const date = addDays(w.start, i);
    const dd = Number(date.slice(8, 10));
    return {
      ...d,
      id: `${w.id}d${i + 1}`,
      week: w.week,
      dow: i + 1,
      date,
      day: `${DOW[i]} ${dd}`,
      steps: d.detail.split(" · ").map((s) => s.trim()).filter(Boolean),
    };
  });
});
