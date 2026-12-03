/* Dashboard de marketing de Trabem Flex.
   Sin dependencias de build. Los datos se guardan en este navegador y, si config.js
   tiene un proyecto de Supabase, se sincronizan en tiempo real con todo el equipo. */

(function () {
  "use strict";

  const KEY = "trabem-dashboard-v1";
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MON_SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const ESTADOS = ["Pendiente", "En marcha", "Hecho"];
  const TEST_ESTADOS = ["Pendiente", "En marcha", "Terminado"];

  const VIEWS = [
    { id: "resumen", label: "Resumen" },
    { id: "semanal", label: "Registro semanal" },
    { id: "objetivos", label: "Objetivos" },
    { id: "plan", label: "Plan 90 días" },
    { id: "tests", label: "Tests A/B" },
    { id: "dedicacion", label: "Dedicación" },
    { id: "equipo", label: "Equipo y rutinas" },
    { id: "estrategia", label: "Estrategia" },
    { id: "mas", label: "Más", hidden: true },
  ];
  const TABS = [
    { id: "resumen", label: "Resumen", icon: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 4v4h6V4z"/>' },
    { id: "semanal", label: "Semana", icon: '<path d="M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M9 14l2 2 4-4"/>' },
    { id: "plan", label: "Plan", icon: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>' },
    { id: "tests", label: "Tests", icon: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>' },
    { id: "mas", label: "Más", icon: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>' },
  ];
  const Sync = window.TrabemSync;
  const mq = window.matchMedia("(max-width: 820px)");
  const isMobile = () => mq.matches;

  /* ---------------- estado ---------------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = load();
  let ui = { range: "mes", planFilter: "Todos", month: null, openWeek: null, lastChange: null, deferred: false };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(clone(DEFAULT_DATA), JSON.parse(raw));
    } catch (e) { /* almacenamiento no disponible */ }
    return clone(DEFAULT_DATA);
  }
  function cache() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignorar */ } }
  function save(path) {
    cache();
    if (path && Sync && Sync.user) { const k = keyOf(path); Sync.push(k, getPath(k)); }
    flashSaved();
  }
  function flashSaved() {
    document.querySelectorAll("[data-status]").forEach((el) => { el.classList.add("flash"); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("flash"), 900); });
    updateStatus();
  }

  /* Cada elemento de los datos se sincroniza como una fila: "weeks.3", "tasks.12", "config"... */
  const ARRAYS = ["weeks", "objectives", "tasks", "tests", "hours"];
  function keyOf(path) {
    const s = path.split(".");
    if (ARRAYS.includes(s[0])) return s[0] + "." + s[1];
    if (s[0] === "monthlyChecks") return "monthlyChecks." + s[1];
    return "config";
  }
  function stateToMap(st) {
    const m = { config: st.config };
    ARRAYS.forEach((arr) => st[arr].forEach((v, i) => (m[arr + "." + i] = v)));
    Object.keys(st.monthlyChecks || {}).forEach((k) => (m["monthlyChecks." + k] = st.monthlyChecks[k]));
    return m;
  }
  function applyRow(target, key, value) {
    const s = key.split(".");
    if (key === "config") target.config = Object.assign({}, target.config, value);
    else if (ARRAYS.includes(s[0])) target[s[0]][+s[1]] = value;
    else if (s[0] === "monthlyChecks") target.monthlyChecks[s[1]] = value;
  }
  function removeRow(target, key) {
    const s = key.split(".");
    if (ARRAYS.includes(s[0]) && s[0] === "weeks" && +s[1] === target.weeks.length - 1) target.weeks.pop();
    else if (s[0] === "monthlyChecks") delete target.monthlyChecks[s[1]];
  }
  function stateFromRows(rows) {
    const st = clone(DEFAULT_DATA);
    rows.sort((x, y) => (x.key > y.key ? 1 : -1)).forEach((r) => applyRow(st, r.key, r.value));
    ARRAYS.forEach((arr) => (st[arr] = st[arr].filter((v) => v != null)));
    let last = null;
    rows.forEach((r) => { if (r.updated_at && (!last || r.updated_at > last.updated_at)) last = r; });
    if (last) ui.lastChange = { at: last.updated_at, by: last.updated_by };
    return st;
  }

  /* Añade semanas hasta la semana actual, para que siempre haya fila para hoy. */
  function ensureWeeks() {
    let added = [];
    const today = isoToday();
    while (S.weeks.length && addDays(S.weeks[S.weeks.length - 1].date, 7) <= today) {
      S.weeks.push({ date: addDays(S.weeks[S.weeks.length - 1].date, 7), llamadas: null, agC: null, agH: null, reC: null, reH: null, prop: null, notas: "" });
      added.push("weeks." + (S.weeks.length - 1));
    }
    if (added.length) { cache(); added.forEach((p) => Sync && Sync.user && Sync.push(p, getPath(p))); }
  }
  function currentWeekIndex() {
    const t = isoToday();
    const i = S.weeks.findIndex((w) => t >= w.date && t < addDays(w.date, 7));
    if (i >= 0) return i;
    return t < S.weeks[0].date ? 0 : S.weeks.length - 1;
  }

  function statusInfo() {
    const st = Sync ? Sync.status : "local";
    if (st === "live") return ["live", "En directo"];
    if (st === "connecting") return ["wait", "Conectando…"];
    if (st === "offline") return ["off", Sync && Sync.pendingCount ? "Sin conexión · " + Sync.pendingCount + " cambios por enviar" : "Sin conexión"];
    if (st === "signed-out") return ["off", "Sin sesión"];
    return ["local", "Guardado en este dispositivo"];
  }
  function updateStatus() {
    const [cls, txt] = statusInfo();
    document.querySelectorAll("[data-status]").forEach((el) => { el.dataset.state = cls; el.querySelector("span").textContent = txt; });
  }
  function timeAgo(iso) {
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return "hace unos segundos";
    if (s < 3600) return "hace " + Math.round(s / 60) + " min";
    if (s < 86400) return "hace " + Math.round(s / 3600) + " h";
    return "hace " + Math.round(s / 86400) + " días";
  }

  /* ---------------- utilidades ---------------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const n = (v) => (v === null || v === "" || isNaN(v) ? 0 : Number(v));
  const has = (v) => v !== null && v !== "" && !isNaN(v);
  const pct = (v, d = 0) => (v == null || !isFinite(v) ? "—" : (v * 100).toFixed(d).replace(".", ",") + " %");
  const dec = (v, d = 1) => (v == null || !isFinite(v) ? "—" : v.toFixed(d).replace(".", ","));
  const isoToday = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const monthKey = (iso) => iso.slice(0, 7);
  const monthLabel = (key) => { const [y, m] = key.split("-"); return MONTHS[+m - 1] + " " + y; };
  const shortDate = (iso) => { const [, m, d] = iso.split("-"); return +d + " " + MON_SHORT[+m - 1]; };
  const isIsoDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
  const niceDate = (s) => (isIsoDate(s) ? shortDate(s) + " " + s.slice(0, 4) : s);

  function getPath(path) { return path.split(".").reduce((o, k) => (o == null ? o : o[k]), S); }
  function setPath(path, value) {
    const keys = path.split(".");
    const last = keys.pop();
    const obj = keys.reduce((o, k) => o[k], S);
    obj[last] = value;
  }

  function weekStats(w) {
    const ag = n(w.agC) + n(w.agH);
    const re = n(w.reC) + n(w.reH);
    return {
      ag, re,
      rate: n(w.llamadas) > 0 ? (ag / n(w.llamadas)) * 100 : null,
      att: ag > 0 ? re / ag : null,
    };
  }
  function hasData(w) { return ["llamadas", "agC", "agH", "reC", "reH", "prop"].some((k) => has(w[k])); }
  function agg(weeks) {
    const t = { llamadas: 0, agC: 0, agH: 0, reC: 0, reH: 0, prop: 0, n: 0 };
    weeks.forEach((w) => { if (!hasData(w)) return; t.n++; ["llamadas", "agC", "agH", "reC", "reH", "prop"].forEach((k) => (t[k] += n(w[k]))); });
    t.ag = t.agC + t.agH; t.re = t.reC + t.reH;
    t.rate = t.llamadas > 0 ? (t.ag / t.llamadas) * 100 : null;
    t.att = t.ag > 0 ? t.re / t.ag : null;
    t.d2p = t.re > 0 ? t.prop / t.re : null;
    return t;
  }
  function weeksInMonth(key) { return S.weeks.filter((w) => monthKey(w.date) === key); }
  function months() { return [...new Set(S.weeks.map((w) => monthKey(w.date)))].sort(); }
  function baseline() {
    const ws = S.weeks.filter((w) => w.date >= S.config.baselineFrom && w.date <= S.config.baselineTo);
    return agg(ws);
  }
  function currentMonthKey() {
    const k = monthKey(isoToday());
    const ms = months();
    if (ms.includes(k)) return k;
    return k < ms[0] ? ms[0] : ms[ms.length - 1];
  }
  function lastWeeks(count) {
    const filled = S.weeks.filter(hasData);
    return filled.slice(-count);
  }

  /* ---------------- gráficos SVG ---------------- */
  function chartMonthly() {
    const ms = months();
    const target = n(S.config.objClinicas) + n(S.config.objHospitales);
    const rows = ms.map((k) => { const a = agg(weeksInMonth(k)); return { k, c: a.reC, h: a.reH }; });
    const max = Math.max(target, ...rows.map((r) => r.c + r.h), 1) * 1.2;
    const W = 640, H = 240, L = 36, B = 32, T = 16, R = 12;
    const bw = (W - L - R) / rows.length;
    const y = (v) => T + (H - T - B) * (1 - v / max);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Demos realizadas por mes frente al objetivo">`;
    const step = max > 12 ? 5 : max > 6 ? 2 : 1;
    for (let v = 0; v <= max; v += step) s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#E1E7EF"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#566376">${v}</text>`;
    rows.forEach((r, i) => {
      const x = L + i * bw + bw * 0.22, w = bw * 0.56;
      const yc = y(r.c), yh = y(r.c + r.h);
      s += `<rect x="${x}" y="${yc}" width="${w}" height="${y(0) - yc}" rx="4" fill="#0A7070"><title>${monthLabel(r.k)} · clínicas: ${r.c}</title></rect>`;
      if (r.h > 0) s += `<rect x="${x}" y="${yh}" width="${w}" height="${yc - yh}" rx="4" fill="#1DBDBD"><title>${monthLabel(r.k)} · hospitales: ${r.h}</title></rect>`;
      const tot = r.c + r.h;
      s += `<text x="${x + w / 2}" y="${yh - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#0A1D3D">${tot}</text>`;
      s += `<text x="${x + w / 2}" y="${H - 10}" text-anchor="middle" font-size="12" fill="#566376">${MON_SHORT[+r.k.slice(5) - 1]} ${r.k.slice(2, 4)}</text>`;
    });
    s += `<line x1="${L}" x2="${W - R}" y1="${y(target)}" y2="${y(target)}" stroke="#0A1D3D" stroke-dasharray="5 4" stroke-width="1.4"/><text x="${W - R}" y="${y(target) - 6}" text-anchor="end" font-size="11.5" font-weight="700" fill="#0A1D3D">Objetivo ${target}</text>`;
    return s + "</svg>";
  }

  function chartLine(points, opts) {
    const W = 640, H = 200, L = 40, B = 28, T = 16, R = 16;
    const vals = points.filter((p) => p.v != null).map((p) => p.v);
    const ref = opts.ref;
    const max = Math.max(...vals, ref || 0, opts.min || 0) * 1.25 || 1;
    const x = (i) => L + (points.length <= 1 ? 0 : (i * (W - L - R)) / (points.length - 1));
    const y = (v) => T + (H - T - B) * (1 - v / max);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label)}">`;
    [0, 0.5, 1].forEach((f) => { const v = max * f; s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#E1E7EF"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="#566376">${opts.fmt(v)}</text>`; });
    if (ref != null) s += `<line x1="${L}" x2="${W - R}" y1="${y(ref)}" y2="${y(ref)}" stroke="#0A1D3D" stroke-dasharray="5 4"/><text x="${W - R}" y="${y(ref) - 6}" text-anchor="end" font-size="11" font-weight="700" fill="#0A1D3D">Referencia ${opts.fmt(ref)}</text>`;
    let d = "", started = false;
    points.forEach((p, i) => { if (p.v == null) { started = false; return; } d += (started ? "L" : "M") + x(i) + " " + y(p.v) + " "; started = true; });
    if (d) s += `<path d="${d}" fill="none" stroke="${opts.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    points.forEach((p, i) => {
      if (p.v != null) s += `<circle cx="${x(i)}" cy="${y(p.v)}" r="4" fill="#fff" stroke="${opts.color}" stroke-width="2"><title>${shortDate(p.date)} · ${opts.fmt(p.v)}</title></circle>`;
      if (points.length <= 14 || i % 2 === 0) s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="10.5" fill="#566376">${shortDate(p.date)}</text>`;
    });
    if (!vals.length) s += `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" font-size="13" fill="#566376">Sin datos todavía: rellena el registro semanal</text>`;
    return s + "</svg>";
  }

  function chartHours() {
    const key = S.config.plan === "20" ? "p20" : "p40";
    const rows = S.hours;
    const max = Math.max(...rows.map((r) => Math.max(n(r[key]), n(r.real))), 1);
    const W = 640, rowH = 34, L = 230, R = 40, H = rows.length * rowH + 10;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Horas planificadas frente a horas reales por bloque">`;
    rows.forEach((r, i) => {
      const y0 = 6 + i * rowH; const sc = (v) => (v / max) * (W - L - R);
      s += `<text x="0" y="${y0 + 17}" font-size="12.5" fill="#0A1D3D">${esc(r.bloque)}</text>`;
      s += `<rect x="${L}" y="${y0 + 4}" width="${Math.max(sc(n(r[key])), 2)}" height="11" rx="5" fill="#C9D7EC"><title>Plan: ${n(r[key])} h</title></rect>`;
      if (has(r.real)) s += `<rect x="${L}" y="${y0 + 17}" width="${Math.max(sc(n(r.real)), 2)}" height="11" rx="5" fill="#0A7070"><title>Real: ${n(r.real)} h</title></rect>`;
      s += `<text x="${W}" y="${y0 + 15}" text-anchor="end" font-size="12" font-weight="700" fill="#0A1D3D">${n(r[key])} h</text>`;
      if (has(r.real)) s += `<text x="${W}" y="${y0 + 28}" text-anchor="end" font-size="12" font-weight="700" fill="#0A7070">${n(r.real)} h</text>`;
    });
    return s + "</svg>";
  }

  function funnelHtml(a) {
    const steps = [["Llamadas del SDR", a.llamadas], ["Demos agendadas", a.ag], ["Demos realizadas", a.re], ["Propuestas enviadas", a.prop]];
    const max = Math.max(steps[0][1], 1);
    return `<div class="funnel">${steps.map((s, i) => {
      const prev = i > 0 ? steps[i - 1][1] : null;
      const conv = prev ? pct(s[1] / prev) : "";
      return `<div class="frow"><span>${s[0]}</span><div><div class="fb" style="width:${Math.max((s[1] / max) * 100, 8)}%">${s[1]}</div></div><span class="conv">${i > 0 ? conv : ""}</span></div>`;
    }).join("")}</div><p class="small muted mt">A la derecha, el porcentaje que pasa desde la fase anterior.</p>`;
  }

  /* ---------------- vistas ---------------- */
  function head(title, sub, right = "") {
    return `<div class="head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}</div>${right}</div>`;
  }
  function delta(now, ref, isPct) {
    if (now == null || ref == null || !isFinite(now) || !isFinite(ref) || ref === 0) return "";
    const d = (now - ref) / ref;
    const cls = d >= 0 ? "up" : "down";
    return `<span class="delta ${cls}">${d >= 0 ? "▲" : "▼"} ${Math.abs(d * 100).toFixed(0)} % vs referencia</span>`;
  }

  function vResumen() {
    const mk = currentMonthKey();
    const m = agg(weeksInMonth(mk));
    const oc = n(S.config.objClinicas), oh = n(S.config.objHospitales);
    const base = baseline();
    const recent = agg(lastWeeks(4));
    const doneTasks = S.tasks.filter((t) => t.done).length;
    const testsOn = S.tests.filter((t) => t.estado === "En marcha").length;
    const testsDone = S.tests.filter((t) => t.estado === "Terminado").length;
    const range = ui.range;
    const fAgg = range === "mes" ? m : range === "4" ? recent : agg(S.weeks);
    const pendingObjs = S.objectives.filter((o) => o.estado !== "Hecho").slice(0, 4);

    return head("Marketing para 7 demos al mes", `El SDR consigue las demos llamando a la lista ICP1. Marketing hace que cada llamada cueste menos y que cada demo salga mejor. Mes en curso: <b>${monthLabel(mk)}</b>.`,
      `<div class="pills">${ui.lastChange ? `<span class="pill p-line">Último cambio ${timeAgo(ui.lastChange.at)}${ui.lastChange.by ? " · " + esc(ui.lastChange.by.split("@")[0]) : ""}</span>` : ""}<span class="pill p-teal">Primeros 90 días · 7 dic – 5 mar</span></div>`) +
      (isMobile() ? quickWeek() : "") +
      `<div class="grid g4">
        <div class="card dark kpi"><div class="label">Demos con clínicas · ${MON_SHORT[+mk.slice(5) - 1]}</div><div class="value">${m.reC} <small>/ ${oc}</small></div><div class="bar"><i style="width:${Math.min((m.reC / (oc || 1)) * 100, 100)}%"></i></div><div class="sub">Agendadas: ${m.agC}</div></div>
        <div class="card dark kpi"><div class="label">Demos con hospitales · ${MON_SHORT[+mk.slice(5) - 1]}</div><div class="value">${m.reH} <small>/ ${oh}</small></div><div class="bar"><i style="width:${Math.min((m.reH / (oh || 1)) * 100, 100)}%"></i></div><div class="sub">Agendadas: ${m.agH}</div></div>
        <div class="card kpi"><div class="label">Plan 90 días</div><div class="value">${doneTasks} <small>/ ${S.tasks.length} tareas</small></div><div class="bar"><i style="width:${(doneTasks / S.tasks.length) * 100}%;background:var(--ink)"></i></div><div class="sub">${S.tasks.length - doneTasks} pendientes</div></div>
        <div class="card kpi"><div class="label">Tests A/B</div><div class="value">${testsOn} <small>en marcha</small></div><div class="sub">${testsDone} terminados · ${S.tests.length - testsOn - testsDone} pendientes</div></div>
      </div>

      <h2 class="mt2">Lo que aporta marketing <span class="muted small" style="font-weight:500">· últimas 4 semanas con datos frente a la referencia de partida</span></h2>
      <div class="grid g3">
        <div class="card kpi"><div class="label">Demos agendadas por 100 llamadas</div><div class="value">${dec(recent.rate)}</div><div class="sub">Referencia: ${dec(base.rate)} ${delta(recent.rate, base.rate)}</div></div>
        <div class="card kpi"><div class="label">Asistencia a las demos</div><div class="value">${pct(recent.att)}</div><div class="sub">Referencia: ${pct(base.att)} ${delta(recent.att, base.att)}</div></div>
        <div class="card kpi"><div class="label">Paso de demo a propuesta</div><div class="value">${pct(recent.d2p)}</div><div class="sub">Referencia: ${pct(base.d2p)} ${delta(recent.d2p, base.d2p)}</div></div>
      </div>
      <p class="small muted mt">La referencia se calcula con las semanas del ${shortDate(S.config.baselineFrom)} al ${shortDate(S.config.baselineTo)} (mes 1). Puedes cambiar ese rango en <a href="#objetivos">Objetivos</a>.</p>

      <div class="grid g2 mt2">
        <div class="card chart"><div class="card-head"><h2>Demos realizadas por mes</h2></div>${chartMonthly()}
          <div class="legend"><span><i style="background:#0A7070"></i>Clínicas</span><span><i style="background:#1DBDBD"></i>Hospitales</span><span><i style="background:none;border-top:2px dashed #0A1D3D;border-radius:0;height:0"></i>Objetivo mensual</span></div></div>
        <div class="card"><div class="card-head"><h2>Embudo</h2>
          <div class="seg" data-seg="range">${[["mes", "Este mes"], ["4", "4 semanas"], ["todo", "Todo"]].map(([k, l]) => `<button type="button" data-range="${k}" class="${range === k ? "on" : ""}">${l}</button>`).join("")}</div></div>
          ${funnelHtml(fAgg)}</div>
      </div>

      <div class="grid g2 mt2">
        <div class="card"><div class="card-head"><h2>Próximos objetivos</h2><a class="pill p-teal" href="#objetivos">Ver todos</a></div>
          ${pendingObjs.length ? `<table class="static"><tbody>${pendingObjs.map((o) => `<tr><td>${esc(o.text)}</td><td class="num"><span class="pill p-line">${esc(niceDate(o.fecha))}</span></td><td class="num">${estadoPill(o.estado)}</td></tr>`).join("")}</tbody></table>` : `<div class="empty">Todos los objetivos están hechos.</div>`}</div>
        <div class="card"><div class="card-head"><h2>Siguientes tareas</h2><a class="pill p-teal" href="#plan">Plan 90 días</a></div>
          ${S.tasks.map((t, i) => ({ t, i })).filter((x) => !x.t.done).slice(0, 5).map(({ t, i }) => checkRow(`tasks.${i}.done`, t.done, t.text, `<span class="pill p-mist">${esc(t.quien)}</span>`)).join("") || `<div class="empty">No quedan tareas pendientes.</div>`}</div>
      </div>`;
  }

  function estadoPill(e) {
    const cls = e === "Hecho" || e === "Terminado" ? "p-good" : e === "En marcha" ? "p-teal" : "p-line";
    return `<span class="pill ${cls}">${esc(e)}</span>`;
  }
  function checkRow(path, done, text, extra = "") {
    return `<label class="check ${done ? "done" : ""}"><input type="checkbox" data-bind="${path}" data-type="bool" ${done ? "checked" : ""}><span class="t">${esc(text)}</span>${extra}</label>`;
  }
  function numCell(path, v) {
    return `<input class="cell" type="number" min="0" step="1" inputmode="numeric" data-bind="${path}" data-type="num" value="${has(v) ? v : ""}" placeholder="–">`;
  }

  function stepper(path, label, v, big) {
    return `<div class="stepper"><span class="lbl">${label}</span><div class="ctl">
      <button type="button" class="sbtn" data-step="${path}" data-delta="-1" aria-label="Restar 1">−</button>
      <input class="sval" type="number" inputmode="numeric" pattern="[0-9]*" min="0" data-bind="${path}" data-type="num" value="${has(v) ? v : ""}" placeholder="0" aria-label="${label}">
      <button type="button" class="sbtn plus" data-step="${path}" data-delta="1" aria-label="Sumar 1">+</button>
      ${big ? `<button type="button" class="sbtn ten" data-step="${path}" data-delta="10" aria-label="Sumar 10">+10</button>` : ""}
    </div></div>`;
  }
  function weekEditor(i) {
    const w = S.weeks[i], st = weekStats(w);
    return `<div class="steppers">
      ${stepper(`weeks.${i}.llamadas`, "Llamadas del SDR", w.llamadas, true)}
      <div class="sgroup">Demos agendadas</div>
      ${stepper(`weeks.${i}.agC`, "Clínicas", w.agC)}
      ${stepper(`weeks.${i}.agH`, "Hospitales", w.agH)}
      <div class="sgroup">Demos realizadas</div>
      ${stepper(`weeks.${i}.reC`, "Clínicas", w.reC)}
      ${stepper(`weeks.${i}.reH`, "Hospitales", w.reH)}
      <div class="sgroup">Después de la demo</div>
      ${stepper(`weeks.${i}.prop`, "Propuestas enviadas", w.prop)}
      <textarea class="cell notes" data-bind="weeks.${i}.notas" rows="2" placeholder="Notas de la semana">${esc(w.notas)}</textarea>
      <div class="pills" style="margin-top:10px"><span class="pill p-teal">${dec(st.rate)} demos / 100 llamadas</span><span class="pill p-mist">Asistencia ${pct(st.att)}</span></div>
    </div>`;
  }
  function quickWeek() {
    const i = currentWeekIndex(), w = S.weeks[i], st = weekStats(w);
    return `<a class="card quick" href="#semanal"><div><div class="label">Semana del ${shortDate(w.date)}</div><b>${st.ag} agendadas · ${st.re} realizadas</b><div class="small muted">${n(w.llamadas)} llamadas · ${n(w.prop)} propuestas</div></div><span class="pill p-signal">Apuntar</span></a>`;
  }
  function vSemanalMobile() {
    const ci = currentWeekIndex();
    const base = baseline();
    const others = S.weeks.map((w, i) => ({ w, i })).filter((x) => x.i !== ci).reverse();
    return head("Esta semana", `Semana del ${shortDate(S.weeks[ci].date)} al ${shortDate(addDays(S.weeks[ci].date, 6))}. Toca + cada vez que pase algo: se guarda al momento.`) +
      `<div class="card">${weekEditor(ci)}</div>
      <h2 class="mt2">Otras semanas</h2>
      <div class="card list">${others.map(({ w, i }) => { const st = weekStats(w); const open = ui.openWeek === i; return `<div class="wrow ${open ? "open" : ""}">
        <button type="button" class="whead" data-open-week="${i}"><span><b>${shortDate(w.date)} ${w.date.slice(0, 4)}</b><span class="small muted">${hasData(w) ? `${n(w.llamadas)} llamadas · ${st.ag} agendadas · ${st.re} realizadas` : "Sin datos"}</span></span><span class="chev">${open ? "−" : "+"}</span></button>
        ${open ? weekEditor(i) : ""}</div>`; }).join("")}</div>
      <button class="btn block mt" type="button" data-action="add-week">+ Añadir semana</button>
      <h2 class="mt2">Por mes</h2>
      <div class="card list">${months().map((k) => { const a = agg(weeksInMonth(k)); const obj = n(S.config.objClinicas) + n(S.config.objHospitales); return `<div class="mrow"><span style="text-transform:capitalize"><b>${monthLabel(k)}</b><span class="small muted">${a.reC} clínicas · ${a.reH} hospitales</span></span>${estadoPillPct(obj ? a.re / obj : null)}</div>`; }).join("")}</div>
      <div class="card chart mt2"><h2>Demos agendadas por 100 llamadas</h2>${chartLine(S.weeks.map((w) => ({ date: w.date, v: weekStats(w).rate })), { label: "Demos agendadas por 100 llamadas", color: "#0A7070", fmt: (v) => dec(v), ref: base.rate })}</div>
      <div class="card chart mt"><h2>Asistencia a las demos</h2>${chartLine(S.weeks.map((w) => ({ date: w.date, v: weekStats(w).att })), { label: "Asistencia a las demos", color: "#1DBDBD", fmt: (v) => pct(v), ref: base.att, min: 1 })}</div>`;
  }

  function vSemanal() {
    if (isMobile()) return vSemanalMobile();
    const cur = monthKey(isoToday());
    const totals = agg(S.weeks);
    const rows = S.weeks.map((w, i) => {
      const st = weekStats(w);
      const isCur = isoToday() >= w.date && isoToday() < addDays(w.date, 7);
      return `<tr class="${isCur ? "current" : ""}">
        <td style="white-space:nowrap;font-weight:600">${shortDate(w.date)} ${w.date.slice(0, 4)}${isCur ? ` <span class="pill p-signal">Esta semana</span>` : ""}</td>
        <td>${numCell(`weeks.${i}.llamadas`, w.llamadas)}</td>
        <td>${numCell(`weeks.${i}.agC`, w.agC)}</td>
        <td>${numCell(`weeks.${i}.agH`, w.agH)}</td>
        <td>${numCell(`weeks.${i}.reC`, w.reC)}</td>
        <td>${numCell(`weeks.${i}.reH`, w.reH)}</td>
        <td>${numCell(`weeks.${i}.prop`, w.prop)}</td>
        <td class="calc">${dec(st.rate)}</td>
        <td class="calc">${pct(st.att)}</td>
        <td><input class="cell" type="text" data-bind="weeks.${i}.notas" value="${esc(w.notas)}" placeholder="Notas"></td>
      </tr>`;
    }).join("");
    const pts = S.weeks.map((w) => ({ date: w.date, v: weekStats(w).rate }));
    const pts2 = S.weeks.map((w) => ({ date: w.date, v: weekStats(w).att }));
    const base = baseline();
    return head("Registro semanal", "Rellena una fila cada lunes con las cifras de la semana. Las columnas en negrita se calculan solas.",
      `<button class="btn" type="button" data-action="add-week">+ Añadir semana</button>`) +
      `<div class="card"><div class="table-wrap"><table>
        <thead><tr><th>Semana (lunes)</th><th class="num">Llamadas SDR</th><th class="num">Agendadas · clínicas</th><th class="num">Agendadas · hospitales</th><th class="num">Realizadas · clínicas</th><th class="num">Realizadas · hospitales</th><th class="num">Propuestas</th><th class="num">Agendadas / 100 llamadas</th><th class="num">Asistencia</th><th>Notas</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td>Total</td><td class="num">${totals.llamadas}</td><td class="num">${totals.agC}</td><td class="num">${totals.agH}</td><td class="num">${totals.reC}</td><td class="num">${totals.reH}</td><td class="num">${totals.prop}</td><td class="num">${dec(totals.rate)}</td><td class="num">${pct(totals.att)}</td><td></td></tr></tfoot>
      </table></div></div>
      <div class="grid g2 mt2">
        <div class="card chart"><h2>Demos agendadas por 100 llamadas</h2>${chartLine(pts, { label: "Demos agendadas por 100 llamadas", color: "#0A7070", fmt: (v) => dec(v), ref: base.rate })}</div>
        <div class="card chart"><h2>Asistencia a las demos</h2>${chartLine(pts2, { label: "Asistencia a las demos", color: "#1DBDBD", fmt: (v) => pct(v), ref: base.att, min: 1 })}</div>
      </div>
      <h2 class="mt2">Resumen por mes</h2>
      <div class="card"><div class="table-wrap"><table class="static">
        <thead><tr><th>Mes</th><th class="num">Demos clínicas</th><th class="num">Objetivo</th><th class="num">Demos hospitales</th><th class="num">Objetivo</th><th class="num">Total</th><th class="num">Cumplimiento</th></tr></thead>
        <tbody>${months().map((k) => { const a = agg(weeksInMonth(k)); const obj = n(S.config.objClinicas) + n(S.config.objHospitales); const c = obj ? a.re / obj : null; return `<tr class="${k === cur ? "current" : ""}"><td style="font-weight:600;text-transform:capitalize">${monthLabel(k)}</td><td class="num">${a.reC}</td><td class="num muted">${n(S.config.objClinicas)}</td><td class="num">${a.reH}</td><td class="num muted">${n(S.config.objHospitales)}</td><td class="num"><b>${a.re}</b></td><td class="num">${estadoPillPct(c)}</td></tr>`; }).join("")}</tbody>
      </table></div></div>`;
  }
  function estadoPillPct(c) {
    if (c == null) return "—";
    const cls = c >= 1 ? "p-good" : c >= 0.6 ? "p-warn" : "p-bad";
    return `<span class="pill ${cls}">${pct(c)}</span>`;
  }
  function addDays(iso, d) { const x = new Date(iso + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); }

  function vObjetivos() {
    return head("Objetivos", "Lo que hay que conseguir, con su fecha y su responsable. Cambia el estado según avances.") +
      `<div class="grid g3">
        <div class="card"><h2>Objetivo mensual de demos</h2>
          <div class="grid g2"><div class="field"><label>Clínicas</label><input type="number" min="0" data-bind="config.objClinicas" data-type="num" value="${esc(S.config.objClinicas)}"></div>
          <div class="field"><label>Hospitales</label><input type="number" min="0" data-bind="config.objHospitales" data-type="num" value="${esc(S.config.objHospitales)}"></div></div>
          <p class="small muted mt">Total: <b>${n(S.config.objClinicas) + n(S.config.objHospitales)} demos al mes</b>, unas ${dec((n(S.config.objClinicas) + n(S.config.objHospitales)) / 4.33)} por semana.</p></div>
        <div class="card span2"><h2>Referencia de partida (mes 1)</h2>
          <div class="grid g2"><div class="field"><label>Desde</label><input type="date" data-bind="config.baselineFrom" value="${esc(S.config.baselineFrom)}"></div>
          <div class="field"><label>Hasta</label><input type="date" data-bind="config.baselineTo" value="${esc(S.config.baselineTo)}"></div></div>
          <p class="small muted mt">Con estas semanas se calcula la referencia de las tres métricas de marketing: demos agendadas por 100 llamadas, asistencia y paso de demo a propuesta. La meta de mejora se fija con dirección en enero.</p></div>
      </div>
      <div class="card mt2"><div class="table-wrap"><table>
        <thead><tr><th>Objetivo</th><th>Meta</th><th>Fecha</th><th>Quién</th><th>Estado</th></tr></thead>
        <tbody>${S.objectives.map((o, i) => `<tr>
          <td style="font-weight:600">${esc(o.text)}</td><td>${esc(o.meta)}</td><td style="white-space:nowrap">${esc(niceDate(o.fecha))}</td><td class="muted">${esc(o.quien)}</td>
          <td style="width:150px"><select class="cell" data-bind="objectives.${i}.estado">${ESTADOS.map((e) => `<option ${e === o.estado ? "selected" : ""}>${e}</option>`).join("")}</select></td></tr>`).join("")}</tbody>
      </table></div></div>`;
  }

  function vPlan() {
    const people = ["Todos", "Marketing", "SDR", "Juan", "Clínico"];
    const f = ui.planFilter;
    const match = (t) => f === "Todos" || t.quien.toLowerCase().includes(f.toLowerCase());
    const mesNames = { "Mes 1": "7 dic – 8 ene · Material y referencia", "Mes 2": "11 ene – 5 feb · Intensidad", "Mes 3": "8 feb – 5 mar · Qué funciona" };
    const groups = ["Mes 1", "Mes 2", "Mes 3"].map((mes) => {
      const items = S.tasks.map((t, i) => ({ t, i })).filter((x) => x.t.mes === mes);
      const done = items.filter((x) => x.t.done).length;
      let lastSem = "";
      const body = items.filter((x) => match(x.t)).map(({ t, i }) => {
        const sem = t.semana !== lastSem && mes === "Mes 1" ? `<div class="group-title"><span>${esc(t.semana)}</span></div>` : "";
        lastSem = t.semana;
        return sem + checkRow(`tasks.${i}.done`, t.done, t.text, `<span class="pill p-mist">${esc(t.quien)}</span>`);
      }).join("");
      return `<div class="card"><div class="card-head"><div><h2 style="margin-bottom:2px">${mes}</h2><span class="muted small">${mesNames[mes]}</span></div><span class="pill ${done === items.length ? "p-good" : "p-teal"}">${done} / ${items.length}</span></div>
        <div class="bar" style="margin:0 0 10px"><i style="width:${(done / items.length) * 100}%;background:var(--ink)"></i></div>${body || `<div class="empty">Ninguna tarea para este filtro.</div>`}</div>`;
    }).join("");
    return head("Plan 90 días", "Marca cada tarea al acabarla. Filtra por persona para ver lo que le toca a cada uno.",
      `<div class="seg">${people.map((p) => `<button type="button" data-filter="${p}" class="${f === p ? "on" : ""}">${p}</button>`).join("")}</div>`) +
      `<div class="grid">${groups}</div>`;
  }

  function vTests() {
    return head("Tests A/B", "Cada test compara dos versiones de una sola cosa. Apunta cuántos contactos ve cada versión y cuántos convierten: la tasa se calcula sola.") +
      `<div class="grid g2">${S.tests.map((t, i) => {
        const rA = has(t.nA) && n(t.nA) > 0 && has(t.okA) ? n(t.okA) / n(t.nA) : null;
        const rB = has(t.nB) && n(t.nB) > 0 && has(t.okB) ? n(t.okB) / n(t.nB) : null;
        const small = (n(t.nA) + n(t.nB)) > 0 && Math.min(n(t.nA), n(t.nB)) < 30;
        return `<div class="card">
          <div class="card-head"><div><span class="pill p-night">Test ${i + 1} · ${esc(t.fase)}</span><h3 style="margin-top:8px">${esc(t.name)}</h3></div>
            <select class="cell" style="width:140px" data-bind="tests.${i}.estado">${TEST_ESTADOS.map((e) => `<option ${e === t.estado ? "selected" : ""}>${e}</option>`).join("")}</select></div>
          <div class="pills"><span class="pill p-teal">Mide: ${esc(t.metric)}</span><span class="pill p-line">${esc(t.mes)}</span></div>
          <div class="vs"><div class="opt ${t.ganador === "A" ? "win" : ""}"><div class="k">VERSIÓN A</div>${esc(t.a)}<div class="rate">${pct(rA, 1)}</div></div><div class="x">VS</div><div class="opt b ${t.ganador === "B" ? "win" : ""}"><div class="k">VERSIÓN B</div>${esc(t.b)}<div class="rate">${pct(rB, 1)}</div></div></div>
          <div class="res">
            <div class="field"><label>A · contactos</label><input type="number" min="0" data-bind="tests.${i}.nA" data-type="num" value="${has(t.nA) ? t.nA : ""}"></div>
            <div class="field"><label>B · contactos</label><input type="number" min="0" data-bind="tests.${i}.nB" data-type="num" value="${has(t.nB) ? t.nB : ""}"></div>
            <div class="field"><label>A · convierten</label><input type="number" min="0" data-bind="tests.${i}.okA" data-type="num" value="${has(t.okA) ? t.okA : ""}"></div>
            <div class="field"><label>B · convierten</label><input type="number" min="0" data-bind="tests.${i}.okB" data-type="num" value="${has(t.okB) ? t.okB : ""}"></div>
          </div>
          ${small ? `<div class="notice mt">Muestra pequeña: con menos de 30 contactos por versión, la diferencia puede ser casualidad.</div>` : ""}
          <div class="grid g2 mt"><div class="field"><label>Ganador</label><select data-bind="tests.${i}.ganador">${["", "A", "B", "Sin diferencia"].map((g) => `<option value="${g}" ${g === t.ganador ? "selected" : ""}>${g || "—"}</option>`).join("")}</select></div>
          <div class="field"><label>Aprendizaje</label><input type="text" data-bind="tests.${i}.aprendizaje" value="${esc(t.aprendizaje)}" placeholder="Qué hemos aprendido"></div></div>
        </div>`;
      }).join("")}</div>
      <div class="notice mt2">Reglas: un test cada vez en cada punto del proceso, las versiones A y B se reparten por igual entre los contactos, y el resultado se apunta antes de cambiar nada.</div>`;
  }

  function vDedicacion() {
    const key = S.config.plan === "20" ? "p20" : "p40";
    const plan = S.hours.reduce((s, r) => s + n(r[key]), 0);
    const real = S.hours.reduce((s, r) => s + n(r.real), 0);
    const anyReal = S.hours.some((r) => has(r.real));
    return head("Dedicación", "Horas semanales por bloque de trabajo. Apunta tus horas reales para revisar la estimación al final del mes 1.",
      `<div class="seg">${[["40", "40 h / semana"], ["20", "20 h / semana"]].map(([k, l]) => `<button type="button" data-plan="${k}" class="${S.config.plan === k ? "on" : ""}">${l}</button>`).join("")}</div>`) +
      `<div class="grid g3">
        <div class="card dark kpi"><div class="label">Plan</div><div class="value">${plan} h</div><div class="sub">${S.config.plan === "20" ? "Media jornada: sin campañas ni trato a hospitales" : "Dedicación completa"}</div></div>
        <div class="card kpi"><div class="label">Horas reales</div><div class="value">${anyReal ? real + " h" : "—"}</div><div class="sub">${anyReal ? (real - plan >= 0 ? "+" : "") + (real - plan) + " h frente al plan" : "Aún sin apuntar"}</div></div>
        <div class="card kpi"><div class="label">Bloques sin horas en este plan</div><div class="value">${S.hours.filter((r) => n(r[key]) === 0).length}</div><div class="sub">${S.hours.filter((r) => n(r[key]) === 0).map((r) => esc(r.bloque)).join(", ") || "Ninguno"}</div></div>
      </div>
      <div class="grid mt2">
        <div class="card"><div class="table-wrap"><table>
          <thead><tr><th>Bloque</th><th class="num">Plan</th><th class="num">Real</th><th class="num">Dif.</th></tr></thead>
          <tbody>${S.hours.map((r, i) => `<tr><td><b>${esc(r.bloque)}</b><div class="small muted">${esc(r.detalle)}</div></td><td class="num">${n(r[key])} h</td><td style="width:90px">${numCell(`hours.${i}.real`, r.real)}</td><td class="calc">${has(r.real) ? (n(r.real) - n(r[key]) >= 0 ? "+" : "") + (n(r.real) - n(r[key])) : "—"}</td></tr>`).join("")}</tbody>
          <tfoot><tr><td>Total</td><td class="num">${plan} h</td><td class="num">${anyReal ? real + " h" : "—"}</td><td class="num">${anyReal ? (real - plan >= 0 ? "+" : "") + (real - plan) : "—"}</td></tr></tfoot>
        </table></div></div>
        <div class="card chart narrow"><h2>Plan frente a real</h2>${chartHours()}<div class="legend"><span><i style="background:#C9D7EC"></i>Plan</span><span><i style="background:#0A7070"></i>Real</span></div></div>
      </div>`;
  }

  function vEquipo() {
    const mk = ui.month || currentMonthKey();
    const checks = S.monthlyChecks[mk] || [];
    const team = [
      ["Responsable de marketing", "Lidera el plan", ["Marca y contenido en LinkedIn", "Material de ventas y dossieres", "Lista ICP1, tests y medición"], true],
      ["SDR", "Abre la puerta", ["Llama a la lista ICP1", "Seguimiento por email con las plantillas", "Agenda las demos"]],
      ["Clínico", "Demuestra", ["Hace las demos de Flex", "Voz experta en los vídeos", "Publica en su perfil"]],
      ["Juan", "Cierra y decide", ["Cierres en reunión presencial", "Publica y presta su perfil", "Aprueba presupuesto y objetivos"]],
    ];
    const week = [
      ["Lunes", "Publica resultados reales y rellena el registro. Reunión de 30 min de los cuatro", "Comparte cifras de llamadas", "Comparte las demos de la semana", "Revisa cifras"],
      ["Martes", "Publica y prepara el material de las demos", "Llama y agenda demos", "—", "—"],
      ["Miércoles", "Publica un vídeo de Flex y escribe posts de perfiles", "Llama y agenda demos", "Publica en su perfil", "Publica en su perfil"],
      ["Jueves", "Publica y prepara los dossieres a medida", "Llama y agenda demos", "Bloque de demos", "—"],
      ["Viernes", "Publica y revisa tests y campañas", "Seguimiento por email", "—", "Revisa propuestas y fija visitas"],
    ];
    return head("Equipo y rutinas", "Cuatro personas y cada demo pasa por todas.") +
      `<div class="flow">${team.map(([p, r, items, me]) => `<div class="st"><span class="pill ${me ? "p-signal" : "p-night"}">${p}</span><h3>${r}</h3>${items.map((x) => `<div class="small ${p === "Juan" ? "" : "muted"}">· ${x}</div>`).join("")}</div>`).join("")}</div>
      <div class="card mt2"><div class="card-head"><h2>Semana tipo</h2><span class="pill p-line">Propuesta: ajustar en la primera reunión</span></div>
        <div class="table-wrap"><table class="routine"><thead><tr><th>Día</th><th>Marketing</th><th>SDR</th><th>Clínico</th><th>Juan</th></tr></thead>
        <tbody>${week.map((r) => `<tr>${r.map((c, j) => `<td>${j === 0 ? `<b>${c}</b>` : esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>
      <div class="card mt2"><div class="card-head"><h2>Cierre de mes (último viernes)</h2>
        <select class="cell" style="width:200px;text-transform:capitalize" data-action="month">${months().map((k) => `<option value="${k}" ${k === mk ? "selected" : ""}>${monthLabel(k)}</option>`).join("")}</select></div>
        ${S.monthlyChecklist.map((t, i) => `<label class="check ${checks[i] ? "done" : ""}"><input type="checkbox" data-month-check="${mk}" data-idx="${i}" ${checks[i] ? "checked" : ""}><span class="t">${esc(t)}</span></label>`).join("")}</div>`;
  }

  function vEstrategia() {
    const changes = [
      ["Objetivo", "20 demos entre marzo y junio", "7 demos al mes: 5 clínicas y 2 hospitales"],
      ["Arranque", "1 de enero de 2027", "Diciembre de 2026, con el CSV ICP1 ya preparado"],
      ["Cómo se consiguen las demos", "Secuencia de 21 días en LinkedIn", "El SDR llama a la lista ICP1"],
      ["Papel de marketing", "Llevar todo el embudo", "Marca, material de ventas y tests A/B"],
      ["Material", "Dossier general y a medida", "Vídeo de caso de éxito antes de la demo, documentación y dossier a medida"],
    ];
    return head("Estrategia", "El resumen de la estrategia de captación y de lo que ha cambiado con la petición de dirección.") +
      `<div class="grid g2">
        <div class="card dark"><span class="pill p-signal">La estrategia en una frase</span><p style="font-size:17px;margin-top:12px;line-height:1.45">El <b style="color:var(--signal)">SDR</b> consigue las demos llamando a la lista ICP1. <b style="color:var(--signal)">Marketing</b> hace que cada llamada cueste menos y que cada demo salga mejor: marca antes de la llamada, material antes y después de la demo, y tests A/B para saber qué funciona.</p></div>
        <div class="card tint"><span class="pill p-night">Posicionamiento</span><p style="font-size:15px;margin-top:12px"><b>Trabem Flex atiende a los pacientes por voz y WhatsApp y resuelve la gestión dentro del sistema del centro.</b> No es un chatbot más: es la operación de la clínica funcionando 24/7.</p></div>
      </div>
      <div class="card mt2"><h2>Qué ha cambiado</h2><div class="table-wrap"><table class="static"><thead><tr><th>Tema</th><th>Plan anterior</th><th>Ahora</th></tr></thead><tbody>${changes.map((c) => `<tr><td><b>${c[0]}</b></td><td class="muted">${c[1]}</td><td>${c[2]}</td></tr>`).join("")}</tbody></table></div></div>
      <h2 class="mt2">Quién decide la compra</h2>
      <div class="grid g3">
        <div class="card"><span class="pill p-night">Firma</span><h3 style="margin:8px 0 4px">Dirección general / CEO</h3><p class="small muted">Rentabilidad, crecimiento y coste de no cambiar.</p><p class="small" style="margin-top:8px;color:var(--ink);font-weight:600">«Cada llamada sin atender es una cita perdida. Flex la recupera.»</p></div>
        <div class="card"><span class="pill p-night">Valida</span><h3 style="margin:8px 0 4px">Dirección médica</h3><p class="small muted">Experiencia del paciente y carga del equipo.</p><p class="small" style="margin-top:8px;color:var(--ink);font-weight:600">«Pacientes atendidos al momento y un equipo centrado en la atención.»</p></div>
        <div class="card"><span class="pill p-night">Evalúa</span><h3 style="margin:8px 0 4px">Gerencia, operaciones e IT</h3><p class="small muted">Integración, seguridad y RGPD.</p><p class="small" style="margin-top:8px;color:var(--ink);font-weight:600">«Se conecta a vuestro sistema sin cambiarlo y cumple el RGPD.»</p></div>
      </div>
      <h2 class="mt2">Las pruebas que repetimos</h2>
      <div class="grid g4">
        <div class="card dark kpi"><div class="value" style="color:var(--signal)">797</div><div class="sub">llamadas gestionadas por Flex en un solo lunes en un centro</div></div>
        <div class="card dark kpi"><div class="value" style="color:var(--signal)">~90 %</div><div class="sub">de las llamadas absorbidas por el sistema*</div></div>
        <div class="card dark kpi"><div class="value" style="color:var(--signal)">40→9,4 %</div><div class="sub">de no-shows en un centro en producción*</div></div>
        <div class="card dark kpi"><div class="value" style="color:var(--signal)">100 h</div><div class="sub">al mes liberadas en Policlínica Volta*</div></div>
      </div>
      <p class="small muted mt">* Cifras publicadas en trabem.es: confirmar con dirección que siguen vigentes antes de usarlas en campaña.</p>
      <h2 class="mt2">Dónde</h2>
      <div class="grid g4">
        ${[["Murcia", "Mercado base", "Clientes actuales como referencia"], ["Alicante", "Proximidad", "Contacto directo y visitas"], ["Valencia", "Crecimiento", "Policlínicas y grupos medianos"], ["Madrid", "Mayor potencial", "Grupos hospitalarios privados"]].map(([z, r, d]) => `<div class="card"><span class="pill p-mist">${r}</span><h3 style="margin:8px 0 4px;font-size:18px">${z}</h3><p class="small muted">${d}</p></div>`).join("")}
      </div>`;
  }

  function vMas() {
    const [cls, txt] = statusInfo();
    const links = VIEWS.filter((v) => !["resumen", "semanal", "plan", "tests", "mas"].includes(v.id));
    return head("Más", "") +
      `<div class="card list">${links.map((v) => `<a class="mrow link" href="#${v.id}"><b>${v.label}</b><span class="chev">›</span></a>`).join("")}</div>
      <h2 class="mt2">Sincronización</h2>
      <div class="card"><div class="status-line" data-status data-state="${cls}"><i></i><span>${txt}</span></div>
        ${Sync && Sync.user ? `<p class="small muted mt">Sesión: ${esc(Sync.user.email)}</p><button class="btn light block mt" type="button" data-action="signout">Cerrar sesión</button>` : `<p class="small muted mt">${Sync && Sync.enabled ? "" : "Para compartir los datos con el equipo en tiempo real, configura Supabase en config.js (ver README)."}</p>`}
      </div>
      <h2 class="mt2">Datos</h2>
      <div class="card"><div class="data-actions light">
        <button class="btn light block" type="button" data-action="export">Exportar datos</button>
        <label class="btn light block" for="file-import">Importar datos</label>
        <button class="btn light block danger" type="button" data-action="reset">Restablecer</button>
      </div></div>`;
  }

  const RENDER = { mas: vMas, resumen: vResumen, semanal: vSemanal, objetivos: vObjetivos, plan: vPlan, tests: vTests, dedicacion: vDedicacion, equipo: vEquipo, estrategia: vEstrategia };

  /* ---------------- render y eventos ---------------- */
  function currentView() { const h = location.hash.replace("#", ""); return RENDER[h] ? h : "resumen"; }
  function renderNav() {
    const v = currentView();
    document.getElementById("nav").innerHTML = VIEWS.filter((x) => !x.hidden).map((x) => `<a href="#${x.id}" class="${x.id === v ? "on" : ""}"><span class="dot"></span>${x.label}</a>`).join("");
    const inMas = !TABS.some((t) => t.id === v);
    document.getElementById("tabbar").innerHTML = TABS.map((t) => `<a href="#${t.id}" class="${t.id === v || (t.id === "mas" && inMas) ? "on" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${t.icon}</svg><span>${t.label}</span></a>`).join("");
  }
  function render(keepScroll) {
    const main = document.getElementById("main");
    const y = window.scrollY;
    renderNav();
    main.innerHTML = RENDER[currentView()]();
    if (keepScroll) window.scrollTo(0, y);
    updateStatus();
    ui.deferred = false;
  }
  /* Si llega un cambio remoto mientras escribes, se espera a que salgas del campo. */
  function renderSoon() {
    const ae = document.activeElement;
    if (ae && ae.closest && ae.closest("#main") && /INPUT|TEXTAREA|SELECT/.test(ae.tagName)) { ui.deferred = true; return; }
    render(true);
  }
  document.addEventListener("focusout", () => setTimeout(() => { if (ui.deferred) renderSoon(); }, 50));

  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.bind) {
      let v;
      if (el.dataset.type === "bool") v = el.checked;
      else if (el.dataset.type === "num") v = el.value === "" ? null : Number(el.value);
      else v = el.value;
      setPath(el.dataset.bind, v);
      save(el.dataset.bind); render(true);
    } else if (el.dataset.monthCheck) {
      const k = el.dataset.monthCheck;
      S.monthlyChecks[k] = S.monthlyChecks[k] || [];
      S.monthlyChecks[k][+el.dataset.idx] = el.checked;
      save("monthlyChecks." + k); render(true);
    } else if (el.dataset.action === "month") {
      ui.month = el.value; render(true);
    } else if (el.id === "file-import" && el.files && el.files[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (!data || !Array.isArray(data.weeks)) throw new Error("formato");
          S = Object.assign(clone(DEFAULT_DATA), data); cache(); render();
          if (Sync && Sync.user) Sync.replaceAll(stateToMap(S)).catch(() => alertBox("No se pudieron subir los datos importados."));
          alertBox("Datos importados.");
        } catch (err) { alertBox("El archivo no es una exportación válida del dashboard."); }
        el.value = "";
      };
      reader.readAsText(el.files[0]);
    }
  });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.step) {
      const path = b.dataset.step;
      const v = Math.max(0, n(getPath(path)) + Number(b.dataset.delta));
      setPath(path, v); save(path); render(true);
      return;
    }
    if (b.dataset.openWeek) { const i = +b.dataset.openWeek; ui.openWeek = ui.openWeek === i ? null : i; render(true); return; }
    if (b.dataset.action === "signout") { Sync.signOut().then(() => location.reload()); return; }
    if (b.dataset.action === "export") { document.getElementById("btn-export").click(); return; }
    if (b.dataset.action === "reset") { document.getElementById("btn-reset").click(); return; }
    if (b.dataset.range) { ui.range = b.dataset.range; render(true); }
    else if (b.dataset.filter) { ui.planFilter = b.dataset.filter; render(true); }
    else if (b.dataset.plan) { S.config.plan = b.dataset.plan; save("config.plan"); render(true); }
    else if (b.dataset.action === "add-week") {
      const last = S.weeks[S.weeks.length - 1];
      S.weeks.push({ date: addDays(last ? last.date : isoToday(), 7), llamadas: null, agC: null, agH: null, reC: null, reH: null, prop: null, notas: "" });
      save("weeks." + (S.weeks.length - 1)); render(true);
    } else if (b.id === "btn-export") {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "trabem-marketing-" + isoToday() + ".json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } else if (b.id === "btn-reset") {
      confirmBox("¿Restablecer todos los datos? Se borrará lo que has apuntado en este navegador. Exporta antes si quieres guardarlo.", () => {
        S = clone(DEFAULT_DATA); ensureWeeks(); cache(); render();
        if (Sync && Sync.user) Sync.replaceAll(stateToMap(S)).catch(() => alertBox("No se pudo restablecer en el servidor."));
      });
    }
  });

  /* diálogos propios (sin alert/confirm del navegador) */
  function alertBox(msg) { confirmBox(msg, null); }
  function confirmBox(msg, onOk) {
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:fixed;inset:0;background:rgba(10,29,61,.45);display:grid;place-items:center;z-index:50;padding:20px";
    wrap.innerHTML = `<div class="card" style="max-width:420px;width:100%"><p style="font-size:15px">${esc(msg)}</p><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px">${onOk ? `<button class="btn light" data-x="no" type="button">Cancelar</button>` : ""}<button class="btn" data-x="ok" type="button">${onOk ? "Sí, restablecer" : "Entendido"}</button></div></div>`;
    wrap.addEventListener("click", (ev) => {
      const x = ev.target.dataset && ev.target.dataset.x;
      if (x === "ok" && onOk) onOk();
      if (x || ev.target === wrap) wrap.remove();
    });
    document.body.appendChild(wrap);
  }

  window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
  mq.addEventListener("change", () => render(true));

  /* ---------------- login ---------------- */
  function showLogin(msg) {
    const box = document.getElementById("login");
    box.hidden = false;
    box.innerHTML = `<form class="login-card" id="login-form">
      <div class="brand big"><i></i><div><b>Trabem Health</b><span>Marketing · 7 demos/mes</span></div></div>
      <h1>Inicia sesión</h1><p class="muted">Con tu usuario del equipo, para ver y editar los datos en tiempo real.</p>
      <div class="field"><label for="lg-email">Email</label><input id="lg-email" type="email" autocomplete="username" required></div>
      <div class="field"><label for="lg-pass">Contraseña</label><input id="lg-pass" type="password" autocomplete="current-password" required></div>
      ${msg ? `<div class="notice bad">${esc(msg)}</div>` : ""}
      <button class="btn block" type="submit">Entrar</button>
    </form>`;
    document.getElementById("login-form").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const btn = ev.target.querySelector("button"); btn.disabled = true; btn.textContent = "Entrando…";
      try {
        await Sync.signIn(document.getElementById("lg-email").value.trim(), document.getElementById("lg-pass").value);
        box.hidden = true; box.innerHTML = "";
        await startSync();
      } catch (err) { showLogin("Email o contraseña incorrectos."); }
    });
  }

  async function startSync() {
    try {
      const rows = await Sync.start();
      if (!rows.length) {
        await Sync.pushAll(stateToMap(S)); // primera vez: el servidor está vacío, se sube lo que hay
      } else {
        S = stateFromRows(rows); cache();
      }
      ensureWeeks();
      render(true);
    } catch (e) { updateStatus(); render(true); }
  }

  function onRemote(key, value, row) {
    applyRow(S, key, value);
    if (row && row.updated_at) ui.lastChange = { at: row.updated_at, by: row.updated_by };
    cache(); renderSoon();
  }
  function onRemoteDelete(key) { removeRow(S, key); cache(); renderSoon(); }
  function onRefresh(rows) { if (rows && rows.length) { S = stateFromRows(rows); cache(); renderSoon(); } }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    ensureWeeks();
    if (Sync && Sync.user) Sync.refresh().then(onRefresh); else renderSoon();
  });

  async function boot() {
    ensureWeeks();
    render();
    const res = Sync ? await Sync.init({ onRemote, onRemoteDelete, onRefresh, onStatus: () => updateStatus() }) : { mode: "local" };
    if (res.mode === "login") showLogin();
    else if (res.mode === "sync") await startSync();
    updateStatus();
    setInterval(() => { if (currentView() === "resumen" && ui.lastChange) renderSoon(); }, 60000);
  }
  boot();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
