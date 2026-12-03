// Datos iniciales del dashboard de marketing de Trabem Flex.
// Se cargan la primera vez; después todo se guarda en el navegador (localStorage).
// Para cambiar los valores por defecto para todo el equipo, edita este archivo.

function mondaysBetween(fromIso, toIso) {
  const out = [];
  const d = new Date(fromIso + "T12:00:00Z");
  const end = new Date(toIso + "T12:00:00Z");
  while (d <= end) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 7);
  }
  return out;
}

const DEFAULT_DATA = {
  version: 2,
  config: {
    objClinicas: 5,
    objHospitales: 2,
    plan: "40",
    baselineFrom: "2026-12-07",
    baselineTo: "2027-01-08",
  },

  weeks: mondaysBetween("2026-12-07", "2027-03-01").map((date) => ({
    date, llamadas: null, agC: null, agH: null, reC: null, reH: null, prop: null, notas: "",
  })),

  objectives: [
    { text: "Demos con clínicas", meta: "5 al mes", fecha: "Desde enero", quien: "SDR y clínico", estado: "Pendiente" },
    { text: "Demos con hospitales", meta: "2 al mes", fecha: "Desde enero", quien: "SDR y clínico, con marketing", estado: "Pendiente" },
    { text: "Plantillas de email de seguimiento para el SDR", meta: "Listas", fecha: "2026-12-11", quien: "Marketing", estado: "Pendiente" },
    { text: "CSV ICP1 completo (decisor, LinkedIn, clínica u hospital)", meta: "100 % de la lista", fecha: "2026-12-18", quien: "Marketing", estado: "Pendiente" },
    { text: "Hojas resumen para clínicas y para hospitales", meta: "2", fecha: "2026-12-18", quien: "Marketing", estado: "Pendiente" },
    { text: "Publicaciones en la página de Trabem", meta: "5 por semana", fecha: "Desde el 2026-12-14", quien: "Marketing", estado: "Pendiente" },
    { text: "Vídeo del caso de éxito", meta: "1", fecha: "2027-01-08", quien: "Marketing, con un cliente", estado: "Pendiente" },
    { text: "Referencia de partida de las tres métricas de marketing", meta: "Tomada", fecha: "2027-01-08", quien: "Marketing", estado: "Pendiente" },
    { text: "Campañas de LinkedIn a la lista ICP1", meta: "Activas", fecha: "Mes 2, con presupuesto", quien: "Marketing", estado: "Pendiente" },
    { text: "Primer informe de tests", meta: "Entregado", fecha: "2027-03-05", quien: "Marketing", estado: "Pendiente" },
  ],

  tareas: TAREAS.map((t) => Object.assign({ done: false, pasosDone: [] }, t)),

  content: CONTENIDO.map((c) => Object.assign({ archived: false }, c)),

  personal: PERSONAL.map((c) => Object.assign({ archived: false }, c)),

  routineChecks: {},

  days: {},

  tests: [
    { name: "Email de seguimiento tras la llamada", fase: "Tras la llamada", a: "Sin vídeo", b: "Con vídeo del caso de éxito", metric: "Demos agendadas", mes: "Mes 1", estado: "Pendiente", nA: null, okA: null, nB: null, okB: null, ganador: "", aprendizaje: "" },
    { name: "Material previo a la demo", fase: "Antes de la demo", a: "Documentación", b: "Vídeo del caso de éxito", metric: "Asistencia y paso a propuesta", mes: "Mes 2", estado: "Pendiente", nA: null, okA: null, nB: null, okB: null, ganador: "", aprendizaje: "" },
    { name: "Mensaje principal en la llamada", fase: "En la llamada", a: "Ahorro económico", b: "Experiencia del paciente", metric: "Demos por llamada (clínicas y hospitales por separado)", mes: "Mes 2", estado: "Pendiente", nA: null, okA: null, nB: null, okB: null, ganador: "", aprendizaje: "" },
    { name: "Formato de contenido en LinkedIn", fase: "LinkedIn", a: "Datos y resultados", b: "Vídeo de Flex en acción", metric: "Alcance entre los centros del CSV", mes: "Mes 3", estado: "Pendiente", nA: null, okA: null, nB: null, okB: null, ganador: "", aprendizaje: "" },
  ],

  hours: [
    { bloque: "Marca y contenido en LinkedIn", p40: 12, p20: 6, real: null, detalle: "Página de Trabem y posts para Juan y el clínico" },
    { bloque: "Material de ventas", p40: 8, p20: 6, real: null, detalle: "Vídeo del caso de éxito, hojas resumen, emails del SDR, dossier a medida" },
    { bloque: "Campañas LinkedIn a la lista ICP1", p40: 5, p20: 0, real: null, detalle: "Anuncios solo a los centros del CSV. Necesita presupuesto" },
    { bloque: "Tests A/B y medición", p40: 5, p20: 4, real: null, detalle: "Tests, registro semanal e informe mensual" },
    { bloque: "Datos y lista ICP1", p40: 4, p20: 2, real: null, detalle: "Decisor, LinkedIn y tipo de centro; priorizar hospitales" },
    { bloque: "Trato personalizado a hospitales", p40: 3, p20: 0, real: null, detalle: "Material a medida para los 2 hospitales al mes" },
    { bloque: "Coordinación con SDR, clínico y Juan", p40: 3, p20: 2, real: null, detalle: "Reunión semanal y feedback de llamadas y demos" },
  ],

  monthlyChecklist: [
    "Comparar las demos del mes con el objetivo",
    "Comparar las tres métricas de marketing con la referencia de partida",
    "Cerrar o lanzar tests y apuntar lo aprendido",
    "Preparar el calendario de publicaciones del mes siguiente",
    "Enviar a Juan el informe mensual: qué funciona, qué no y qué cambiamos",
  ],
  monthlyChecks: {},
};
