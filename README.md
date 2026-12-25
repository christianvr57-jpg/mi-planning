# Mi planning

Web app para seguir una planificación de 15 semanas hacia un 10K, con fuerza para correr, full body de hipertrofia y postura, y registrar cada sesión.

- **Hoy**: sesión del día, semana en curso, pendientes y semáforo de fatiga.
- **Plan**: las 15 semanas por fases, detalle de cada día y resumen semanal para copiar.
- **Fuerza**: Full body A, Fuerza running y Full body B, con registro por series, historial de cargas y marcas estimadas.
- **Comida**: menús de volumen por tipo de día con checklist, kcal y macros, peso diario con media semanal, extras, pautas y lista de la compra.
- **Alimentos**: base local de ~270 alimentos en español (`js/foods-db.js`) para cambiar o añadir alimentos, y «Mis alimentos» para productos propios.
- **Progreso**: km por semana, carga, peso, tests de 5 km y predicción del 10K.
- **Guía**: zonas, técnica, reglas de ajuste y nutrición.

Los registros se guardan solo en el navegador (localStorage). Exporta copias desde **Datos**.

El plan está en `js/plan.js`.

## Panel para el ordenador (`panel/`)

Web pública en `/panel/`: rutas, pulso, comparaciones, carga, fuerza, simulador de Hyrox, pruebas de movilidad y lecturas de entrenador.

- Datos: `data/panel.json` (entrenos), `data/diario.json` (comida) y `js/plan.js`.
- Actualización: `.github/workflows/panel-datos.yml` ejecuta `tools/panel-datos.mjs` cada 3 horas. Necesita el secreto `INTERVALS_API_KEY` (Suunto a través de intervals.icu) o los de Strava (`STRAVA_CLIENT_ID`, `STRAVA_CLIENT_SECRET`, `STRAVA_REFRESH_TOKEN`).
- Privacidad: `tools/panel-lib.mjs` recorta el inicio y el final de las rutas y no publica títulos ni comentarios.
