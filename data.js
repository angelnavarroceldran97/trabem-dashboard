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
  version: 1,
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

  tasks: [
    { mes: "Mes 1", semana: "Semana del 7 dic", text: "Cerrar con dirección la dedicación (40 h o 20 h)", quien: "Marketing + Juan", done: false },
    { mes: "Mes 1", semana: "Semana del 7 dic", text: "Recibir el CSV de clínicas ICP1 y acordar con el SDR cómo se registra cada llamada", quien: "Marketing + SDR", done: false },
    { mes: "Mes 1", semana: "Semana del 7 dic", text: "Plantillas de email de seguimiento del SDR, versión A y B para el test 1 (11/12)", quien: "Marketing", done: false },
    { mes: "Mes 1", semana: "Semana del 7 dic", text: "Elegir el cliente para el vídeo del caso de éxito y pedirle permiso con Juan", quien: "Marketing + Juan", done: false },
    { mes: "Mes 1", semana: "Semana del 14 dic", text: "Empezar a publicar 5 veces por semana en la página de Trabem", quien: "Marketing", done: false },
    { mes: "Mes 1", semana: "Semana del 14 dic", text: "Lanzar el test 1: email de seguimiento con vídeo frente a sin vídeo", quien: "Marketing + SDR", done: false },
    { mes: "Mes 1", semana: "Semana del 14 dic", text: "Primeros posts para los perfiles de Juan y del clínico", quien: "Marketing", done: false },
    { mes: "Mes 1", semana: "Semana del 14 dic", text: "Completar el CSV: decisor, LinkedIn y tipo de centro (18/12)", quien: "Marketing", done: false },
    { mes: "Mes 1", semana: "Semana del 14 dic", text: "Hojas resumen para clínicas y para hospitales (18/12)", quien: "Marketing", done: false },
    { mes: "Mes 1", semana: "21 dic – 8 ene", text: "Priorizar con Juan los hospitales de la lista", quien: "Marketing + Juan", done: false },
    { mes: "Mes 1", semana: "21 dic – 8 ene", text: "Grabar y montar el vídeo del caso de éxito (08/01)", quien: "Marketing + cliente", done: false },
    { mes: "Mes 1", semana: "21 dic – 8 ene", text: "Rellenar cada lunes el registro semanal", quien: "Marketing", done: false },
    { mes: "Mes 1", semana: "21 dic – 8 ene", text: "Tomar la referencia de partida de las tres métricas (08/01)", quien: "Marketing", done: false },
    { mes: "Mes 2", semana: "11 ene – 5 feb", text: "Ritmo completo: 5 demos con clínicas y 2 con hospitales", quien: "SDR + clínico", done: false },
    { mes: "Mes 2", semana: "11 ene – 5 feb", text: "Pedir a Juan el presupuesto de anuncios en LinkedIn", quien: "Marketing + Juan", done: false },
    { mes: "Mes 2", semana: "11 ene – 5 feb", text: "Lanzar las campañas de LinkedIn dirigidas a los centros del CSV", quien: "Marketing", done: false },
    { mes: "Mes 2", semana: "11 ene – 5 feb", text: "Enviar el vídeo del caso de éxito antes de cada demo", quien: "SDR", done: false },
    { mes: "Mes 2", semana: "11 ene – 5 feb", text: "Lanzar los tests 2 y 3", quien: "Marketing + SDR + clínico", done: false },
    { mes: "Mes 2", semana: "11 ene – 5 feb", text: "Preparar el dossier a medida después de cada demo", quien: "Marketing", done: false },
    { mes: "Mes 2", semana: "11 ene – 5 feb", text: "Material personalizado para cada hospital con demo agendada", quien: "Marketing", done: false },
    { mes: "Mes 2", semana: "11 ene – 5 feb", text: "Fijar con dirección la meta de mejora de las tres métricas", quien: "Marketing + Juan", done: false },
    { mes: "Mes 3", semana: "8 feb – 5 mar", text: "Cerrar los tests 1, 2 y 3 y quedarse con la versión ganadora", quien: "Marketing", done: false },
    { mes: "Mes 3", semana: "8 feb – 5 mar", text: "Ajustar mensajes, emails y materiales con los resultados", quien: "Marketing", done: false },
    { mes: "Mes 3", semana: "8 feb – 5 mar", text: "Lanzar el test 4", quien: "Marketing", done: false },
    { mes: "Mes 3", semana: "8 feb – 5 mar", text: "Revisar las horas reales frente a las estimadas", quien: "Marketing", done: false },
    { mes: "Mes 3", semana: "8 feb – 5 mar", text: "Entregar el primer informe a dirección (05/03)", quien: "Marketing", done: false },
  ],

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
