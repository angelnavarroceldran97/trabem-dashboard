/* Dashboard Ángel · Trabem Flex
   Web estática sin build. Datos en el navegador y, con Supabase configurado en config.js,
   sincronizados en tiempo real entre tus dispositivos. */

(function () {
  "use strict";

  const KEY = "trabem-dashboard-v1";
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const MON_SHORT = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const ESTADOS = ["Pendiente", "En marcha", "Hecho"];
  const TEST_ESTADOS = ["Pendiente", "En marcha", "Terminado"];
  const Sync = window.TrabemSync;
  const mq = window.matchMedia("(max-width: 820px)");
  const isMobile = () => mq.matches;

  const I = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ICON = {
    resumen: I('<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-4H4zM14 4v4h6V4z"/>'),
    tareas: I('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>'),
    semanal: I('<path d="M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/><path d="M9 14l2 2 4-4"/>'),
    contenido: I('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
    tests: I('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>'),
    objetivos: I('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>'),
    dedicacion: I('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    equipo: I('<circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 18.5"/>'),
    estrategia: I('<path d="M5 20V5l7 3 7-3v15l-7 3z"/><path d="M12 8v15"/>'),
    mas: I('<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'),
    copy: I('<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    plus: I('<path d="M12 5v14M5 12h14"/>'),
    arrow: I('<path d="M9 6l6 6-6 6"/>'),
    back: I('<path d="M15 6l-6 6 6 6"/>'),
    hoy: I('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>'),
    search: I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
    close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
    check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    share: I('<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M5 12.5V19a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6.5"/>'),
    download: I('<path d="M12 3.5V15M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>'),
    phone: I('<path d="M6.5 3.5h3l1.5 4.5-2 1.3a11 11 0 0 0 5.7 5.7l1.3-2 4.5 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>'),
    doc: I('<path d="M7 3.5h7l4 4V19a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1-1.5z"/><path d="M14 3.5V8h4M9 13h6M9 16.5h4"/>'),
    trend: I('<path d="M3.5 7l6 6 4-4 7 7"/><path d="M15 16h5.5v-5.5"/>'),
    offline: I('<path d="M3 3l18 18"/><path d="M8.5 5.6A8 8 0 0 1 19.4 13M6 8.3a8 8 0 0 0-1.7 6.2A4 4 0 0 0 8 19.5h9.5"/>'),
  };
  const NAV = [
    { id: "hoy", label: "Mi día" }, { id: "resumen", label: "Inicio" }, { id: "tareas", label: "Tareas" }, { id: "semanal", label: "Semana" },
    { id: "contenido", label: "Contenido" }, { id: "tests", label: "Tests A/B" },
    { sep: "Más" },
    { id: "objetivos", label: "Objetivos" }, { id: "dedicacion", label: "Dedicación" },
    { id: "equipo", label: "Rutinas y equipo" }, { id: "estrategia", label: "Estrategia" },
  ];
  const TABS = [["hoy", "Mi día"], ["resumen", "Inicio"], ["+", ""], ["tareas", "Tareas"], ["mas", "Más"]];

  /* ---------------- estado ---------------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = load();
  const ui = {
    open: {}, range: "mes", openTask: null, showDone: false, cScope: "empresa", cFilter: "Todos", cPilar: "Todos",
    openContent: null, addingTask: false, addingIdea: false, openWeek: null, lastChange: null, deferred: false, month: null,
    sheet: null, q: "", sumWeek: null, bump: null, scrollTo: null, suppressClick: false,
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.version !== DEFAULT_DATA.version) { delete saved.tasks; delete saved.tareas; delete saved.content; saved.version = DEFAULT_DATA.version; }
        return Object.assign(clone(DEFAULT_DATA), saved);
      }
    } catch (e) { /* sin almacenamiento */ }
    return clone(DEFAULT_DATA);
  }

  /* ---------------- utilidades ---------------- */
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const n = (v) => (v === null || v === "" || isNaN(v) ? 0 : Number(v));
  const has = (v) => v !== null && v !== "" && v !== undefined && !isNaN(v);
  const pct = (v, d = 0) => (v == null || !isFinite(v) ? "—" : (v * 100).toFixed(d).replace(".", ",") + " %");
  const dec = (v, d = 1) => (v == null || !isFinite(v) ? "—" : v.toFixed(d).replace(".", ","));
  const isoToday = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const monthKey = (iso) => iso.slice(0, 7);
  const monthLabel = (key) => { const [y, m] = key.split("-"); return MONTHS[+m - 1] + " " + y; };
  const shortDate = (iso) => { const [, m, d] = iso.split("-"); return +d + " " + MON_SHORT[+m - 1]; };
  const isIsoDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
  const niceDate = (s) => (isIsoDate(s) ? shortDate(s) : s);
  function addDays(iso, d) { const x = new Date(iso + "T12:00:00Z"); x.setUTCDate(x.getUTCDate() + d); return x.toISOString().slice(0, 10); }
  const todayName = () => DAYS[new Date().getDay()];
  const pill = (t, cls = "p-mist") => `<span class="pill ${cls}">${t}</span>`;

  function getPath(path) { return path.split(".").reduce((o, k) => (o == null ? o : o[k]), S); }
  function setPath(path, value) { const ks = path.split("."); const last = ks.pop(); ks.reduce((o, k) => o[k], S)[last] = value; }

  function weekStats(w) {
    const ag = n(w.agC) + n(w.agH), re = n(w.reC) + n(w.reH);
    return { ag, re, rate: n(w.llamadas) > 0 ? (ag / n(w.llamadas)) * 100 : null, att: ag > 0 ? re / ag : null };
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
  const weeksInMonth = (key) => S.weeks.filter((w) => monthKey(w.date) === key);
  const months = () => [...new Set(S.weeks.map((w) => monthKey(w.date)))].sort();
  const baseline = () => agg(S.weeks.filter((w) => w.date >= S.config.baselineFrom && w.date <= S.config.baselineTo));
  function currentMonthKey() { const k = monthKey(isoToday()), ms = months(); return ms.includes(k) ? k : k < ms[0] ? ms[0] : ms[ms.length - 1]; }
  const lastWeeks = (c) => S.weeks.filter(hasData).slice(-c);
  function currentWeekIndex() {
    const t = isoToday(); const i = S.weeks.findIndex((w) => t >= w.date && t < addDays(w.date, 7));
    return i >= 0 ? i : t < S.weeks[0].date ? 0 : S.weeks.length - 1;
  }

  /* ---------------- guardado y sincronización ---------------- */
  const ARRAYS = ["weeks", "objectives", "tareas", "tests", "hours", "content", "personal"];
  const MAPS = ["monthlyChecks", "routineChecks", "days"];
  function cache() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignorar */ } }
  function keyOf(path) { const s = path.split("."); if (ARRAYS.includes(s[0])) return s[0] + "." + s[1]; if (MAPS.includes(s[0])) return s[0] + "." + s[1]; return "config"; }
  function save(path) { cache(); if (path && Sync && Sync.user) { const k = keyOf(path); Sync.push(k, getPath(k)); } updateStatus(true); }
  function stateToMap(st) {
    const m = { config: st.config };
    ARRAYS.forEach((arr) => (st[arr] || []).forEach((v, i) => (m[arr + "." + i] = v)));
    MAPS.forEach((mp) => Object.keys(st[mp] || {}).forEach((k) => (m[mp + "." + k] = st[mp][k])));
    return m;
  }
  function applyRow(target, key, value) {
    const s = key.split(".");
    if (key === "config") target.config = Object.assign({}, target.config, value);
    else if (ARRAYS.includes(s[0])) target[s[0]][+s[1]] = value;
    else if (MAPS.includes(s[0])) { target[s[0]] = target[s[0]] || {}; target[s[0]][s[1]] = value; }
  }
  function removeRow(target, key) {
    const s = key.split(".");
    if (s[0] === "weeks" && +s[1] === target.weeks.length - 1) target.weeks.pop();
    else if (MAPS.includes(s[0]) && target[s[0]]) delete target[s[0]][s[1]];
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
  function ensureWeeks() {
    const added = []; const today = isoToday();
    while (S.weeks.length && addDays(S.weeks[S.weeks.length - 1].date, 7) <= today) {
      S.weeks.push({ date: addDays(S.weeks[S.weeks.length - 1].date, 7), llamadas: null, agC: null, agH: null, reC: null, reH: null, prop: null, notas: "" });
      added.push("weeks." + (S.weeks.length - 1));
    }
    if (added.length) { cache(); added.forEach((p) => Sync && Sync.user && Sync.push(p, getPath(p))); }
  }
  function statusInfo() {
    const st = Sync ? Sync.status : "local";
    if (st === "live") return ["live", "En directo"];
    if (st === "connecting") return ["wait", "Conectando"];
    if (st === "offline") return ["off", Sync && Sync.pendingCount ? "Sin conexión · " + Sync.pendingCount : "Sin conexión"];
    if (st === "signed-out") return ["off", "Sin sesión"];
    return ["local", "En este dispositivo"];
  }
  function updateStatus(flash) {
    const [cls, txt] = statusInfo();
    document.querySelectorAll("[data-status]").forEach((el) => {
      el.dataset.state = cls; const sp = el.querySelector("span"); if (sp) sp.textContent = flash ? "Guardado" : txt;
      if (flash) { clearTimeout(el._t); el._t = setTimeout(() => updateStatus(false), 900); }
    });
  }
  const statusDot = () => { const [cls, txt] = statusInfo(); return `<span class="status" data-status data-state="${cls}"><i></i><span>${txt}</span></span>`; };

  /* ---------------- gráficos ---------------- */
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


  /* ---------------- piezas de interfaz ---------------- */
  function block(key, title, meta, body, open) {
    const isOpen = key in ui.open ? ui.open[key] : !!open;
    return `<details class="fold" data-key="${key}" ${isOpen ? "open" : ""}><summary><span class="bt">${title}</span><span class="bm">${meta || ""}</span><span class="chev">${ICON.arrow}</span></summary><div class="bb">${body}</div></details>`;
  }
  function header(title, pills, action) {
    return `<header class="vh"><div><h1>${title}</h1>${pills ? `<div class="pills">${pills}</div>` : ""}</div><div class="vh-actions"><button type="button" class="ibtn light only-m" data-action="search" aria-label="Buscar">${ICON.search}</button>${action || ""}</div></header>`;
  }
  const iconBtn = (attrs, label) => `<button type="button" class="ibtn" ${attrs} aria-label="${label}">${ICON.plus}</button>`;
  function deltaPill(now, ref) {
    if (now == null || ref == null || !isFinite(now) || !isFinite(ref) || ref === 0) return pill("sin referencia", "p-line");
    const d = (now - ref) / ref;
    return pill(`${d >= 0 ? "▲" : "▼"} ${Math.abs(d * 100).toFixed(0)} %`, d >= 0 ? "p-good" : "p-bad");
  }
  function estadoPill(e) {
    const cls = e === "Hecho" || e === "Terminado" || e === "Publicado" ? "p-good" : e === "En marcha" || e === "Listo" ? "p-teal" : e === "Programado" ? "p-n" : e === "Borrador" ? "p-warn" : "p-line";
    return pill(esc(e), cls);
  }
  function whenPill(f) {
    if (!f) return pill("Sin fecha", "p-line");
    const t = isoToday();
    if (f < t) return pill("Atrasada", "p-bad");
    if (f === t) return pill("Hoy", "p-warn");
    if (f === addDays(t, 1)) return pill("Mañana", "p-warn");
    return pill(shortDate(f), "p-line");
  }
  const numIn = (path, v) => `<input class="cell" type="number" min="0" inputmode="numeric" data-bind="${path}" data-type="num" value="${has(v) ? v : ""}" placeholder="–">`;

  /* ---------------- INICIO ---------------- */
  function nextTaskIndex() {
    let best = -1;
    S.tareas.forEach((t, i) => { if (t.done) return; if (best < 0 || (t.fecha || "9999") < (S.tareas[best].fecha || "9999")) best = i; });
    return best;
  }
  const overdueCount = () => S.tareas.filter((t) => !t.done && t.fecha && t.fecha < isoToday()).length;
  function nextPost() {
    const all = [];
    ["content", "personal"].forEach((arr) => (S[arr] || []).forEach((c, i) => { if (!c.archived && c.fecha && c.estado !== "Publicado" && c.fecha >= isoToday()) all.push({ c, i, arr }); }));
    return all.sort((p, q) => (p.c.fecha > q.c.fecha ? 1 : -1))[0] || null;
  }

  function vResumen() {
    const V = window.Viz;
    const mk = currentMonthKey(), m = agg(weeksInMonth(mk));
    const oc = n(S.config.objClinicas), oh = n(S.config.objHospitales), obj = oc + oh;
    const base = baseline(), recent = agg(lastWeeks(4));
    const ti = nextTaskIndex(), t = ti >= 0 ? S.tareas[ti] : null;
    const wi = currentWeekIndex(), w = S.weeks[wi], ws = weekStats(w);
    const np = nextPost();
    const tOn = S.tests.filter((x) => x.estado === "En marcha").length, tDone = S.tests.filter((x) => x.estado === "Terminado").length;
    const now = new Date();
    const fAgg = ui.range === "mes" ? m : ui.range === "4" ? recent : agg(S.weeks);
    const tasksDone = S.tareas.filter((x) => x.done).length;
    const todayTasks = S.tareas.filter((x) => !x.done && x.fecha && x.fecha <= isoToday()).length;
    const weekPosts = weekPostsCount();
    const from = Math.max(0, wi - 7), wk = S.weeks.slice(from, wi + 1);
    const nS = t ? (t.pasos || []).length : 0, nD = t ? (t.pasosDone || []).filter(Boolean).length : 0;
    return `<section class="hero">
        <div class="hero-txt">
          <div class="hero-top"><div class="avatar md"><img src="icons/angel.jpg" alt="Ángel"></div><div><div class="eyebrow">${DAYS[now.getDay()]}, ${now.getDate()} de ${MONTHS[now.getMonth()]}</div><h1>Hola, Ángel</h1></div></div>
          <div class="pills">${pill(obj - m.re > 0 ? `Faltan <b>${obj - m.re}</b> demos este mes` : "Objetivo del mes cumplido 🎉", "p-glass")}${pill(todayTasks ? `<b>${todayTasks}</b> tareas para hoy` : "Sin tareas urgentes", todayTasks ? "p-signal" : "p-glass")}${pill(`<b>${weekPosts}</b> posts esta semana`, "p-glass")}<button type="button" class="pill p-glass pbtn" data-action="summary">${ICON.share}Resumen semanal</button></div>
        </div>
        ${V.art.hero()}
        <div class="hero-status">${statusDot()}<button type="button" class="ibtn glass only-m" data-action="search" aria-label="Buscar">${ICON.search}</button></div>
      </section>
      ${alertsHtml(alerts())}
      <div class="bento">
        <a class="tile dark span2 ringtile" href="#semanal">
          ${V.ring(m.re, obj, { size: 132, stroke: 13, label: `${m.re}/${obj}`, sub: "demos", track: "rgba(255,255,255,.12)" })}
          <div class="ringside">
            <div class="eyebrow">Demos · ${MONTHS[+mk.slice(5) - 1]}</div>
            <div class="mini"><span>Clínicas</span><b>${m.reC}/${oc}</b></div>${V.bullet(m.reC, null, oc)}
            <div class="mini"><span>Hospitales</span><b>${m.reH}/${oh}</b></div>${V.bullet(m.reH, null, oh)}
            <div class="pills">${pill(`${m.agC + m.agH} agendadas`, "p-glass")}</div>
          </div>
        </a>
        <a class="tile span2 accent" href="#tareas">
          <div class="tile-row">
            <div style="flex:1;min-width:0"><div class="eyebrow">Ahora toca</div>
              ${t ? `<div class="tt2">${esc(t.titulo)}</div><div class="pills">${whenPill(t.fecha)}${t.dur ? pill("⏱ " + esc(t.dur)) : ""}</div>` : `<div class="tt2">Todo hecho ✓</div>`}</div>
            ${t && nS ? `<div class="ink">${V.ring(nD, nS, { size: 76, stroke: 8, label: `${nD}/${nS}`, sub: "pasos" })}</div>` : ""}
          </div>
        </a>
        <div class="tile span2">
          <div class="tile-head"><div class="eyebrow">Embudo</div><div class="seg sm">${[["mes", "Mes"], ["4", "4 sem"], ["todo", "Todo"]].map(([k, l]) => `<button type="button" data-range="${k}" class="${ui.range === k ? "on" : ""}">${l}</button>`).join("")}</div></div>
          ${V.funnel([
            { label: "Llamadas", value: fAgg.llamadas, note: "SDR" },
            { label: "Agendadas", value: fAgg.ag, note: "demos con decisor" },
            { label: "Realizadas", value: fAgg.re, note: "clínico" },
            { label: "Propuestas", value: fAgg.prop, note: "dossier a medida" },
            { label: "Cierres", pending: true, note: "Juan · a definir" },
          ])}
        </div>
        <a class="tile span2" href="#semanal">
          <div class="tile-head"><div class="eyebrow">Demos por semana</div><span class="legend inline"><span><i style="background:var(--mist)"></i>agendadas</span><span><i style="background:var(--ink)"></i>realizadas</span></span></div>
          ${V.weekBars(wk.map((x, k) => ({ label: shortDate(x.date), a: weekStats(x).ag, b: weekStats(x).re, current: from + k === wi })), { target: +(obj / 4.33).toFixed(1) })}
        </a>
        <div class="tile span2">
          <div class="eyebrow">Mis 3 cifras <span class="muted">· 4 semanas frente a referencia</span></div>
          <div class="kpis3v">
            <div><span>Demos / 100 llamadas</span><b>${dec(recent.rate)}</b>${V.bullet(recent.rate, base.rate)}${deltaPill(recent.rate, base.rate)}</div>
            <div><span>Asistencia</span><b>${pct(recent.att)}</b>${V.bullet(recent.att, base.att, 1)}${deltaPill(recent.att, base.att)}</div>
            <div><span>Demo → propuesta</span><b>${pct(recent.d2p)}</b>${V.bullet(recent.d2p, base.d2p, 1)}${deltaPill(recent.d2p, base.d2p)}</div>
          </div>
        </div>
        <a class="tile span2" href="#semanal">
          <div class="tile-head"><div class="eyebrow">Esta semana</div>${pill(`${shortDate(w.date)} – ${shortDate(addDays(w.date, 6))}`, "p-line")}</div>
          <div class="trio"><div><b>${n(w.llamadas)}</b><span>llamadas</span></div><div><b>${ws.ag}</b><span>agendadas</span></div><div><b>${ws.re}</b><span>realizadas</span></div></div>
          <div class="sparkwrap"><span class="muted small">Agendadas / 100 llamadas · 8 semanas</span>${V.sparkline(wk.map((x) => weekStats(x).rate), { color: "#0A7070" })}</div>
        </a>
        <div class="tile span2">
          <div class="tile-head"><div class="eyebrow">Publicaciones · 14 días</div><a class="pill p-teal" href="#contenido">Contenido</a></div>
          ${V.calendar(calDays(14))}
          ${np ? `<div class="nextpost" data-hold="${np.arr}:${np.i}"><div><span class="muted small">Próxima · ${shortDate(np.c.fecha)}</span><b>${esc(np.c.titulo)}</b></div>${np.c.copy ? `<button class="btn sm" type="button" data-copy="${np.arr}:${np.i}">${ICON.copy}Copiar</button>` : ""}</div>` : ""}
        </div>
        <a class="tile" href="#tareas"><div class="eyebrow">Tareas</div><div class="ink center">${V.ring(tasksDone, S.tareas.length, { size: 96, stroke: 10, label: `${Math.round((tasksDone / (S.tareas.length || 1)) * 100)}%`, sub: `${tasksDone}/${S.tareas.length}` })}</div>${overdueCount() ? pill(`${overdueCount()} atrasadas`, "p-bad") : pill("Al día", "p-good")}</a>
        <a class="tile" href="#tests"><div class="eyebrow">Tests A/B</div><div class="testdots">${S.tests.map((x, k) => `<span class="tdot ${x.estado === "Terminado" ? "done" : x.estado === "En marcha" ? "on" : ""}">${k + 1}</span>`).join("")}</div><div class="pills">${pill(`${tOn} en marcha`, "p-teal")}${pill(`${tDone} ${tDone === 1 ? "hecho" : "hechos"}`, "p-good")}</div></a>
      </div>
      ${block("home-chart", "Demos por mes", pill(`objetivo ${obj}`, "p-line"), `<div class="chart">${chartMonthly()}</div><div class="legend"><span><i style="background:#0A7070"></i>Clínicas</span><span><i style="background:#1DBDBD"></i>Hospitales</span></div>`)}`;
  }
  const PIL_COLOR = { Resultados: "#0A1D3D", Producto: "#0A7070", Sector: "#1DBDBD", Personas: "#9fb4d6", Growth: "#0A1D3D", IA: "#0A7070", Marketing: "#1DBDBD", "Diseño": "#9fb4d6" };
  function weekPostsCount() {
    const t0 = S.weeks[currentWeekIndex()].date, t1 = addDays(t0, 7);
    return ["content", "personal"].reduce((s, arr) => s + (S[arr] || []).filter((c) => !c.archived && c.fecha >= t0 && c.fecha < t1).length, 0);
  }
  function calDays(nDays, arrs) {
    const start = S.weeks[currentWeekIndex()].date, today = isoToday(), out = [];
    const L = ["D", "L", "M", "X", "J", "V", "S"];
    for (let k = 0; k < nDays; k++) {
      const d = addDays(start, k), dow = new Date(d + "T12:00:00Z").getUTCDay();
      const posts = [];
      (arrs || ["content", "personal"]).forEach((arr) => (S[arr] || []).forEach((c) => { if (!c.archived && c.fecha === d) posts.push({ color: PIL_COLOR[c.pilar] || "#C9D7EC", title: c.titulo }); }));
      out.push({ date: d, dow: L[dow], num: +d.slice(8), today: d === today, weekend: dow === 0 || dow === 6, posts });
    }
    return out;
  }

  /* ---------------- TAREAS ---------------- */
  function stepsHtml(i, t) {
    const done = t.pasosDone || [];
    return `<ol class="steps">${(t.pasos || []).map((p, j) => `<li><label class="check ${done[j] ? "done" : ""}"><input type="checkbox" data-bind="tareas.${i}.pasosDone.${j}" data-type="bool" ${done[j] ? "checked" : ""}><span class="t">${esc(p)}</span></label></li>`).join("")}</ol>`;
  }
  function taskRow(i) {
    const t = S.tareas[i], open = ui.openTask === i;
    const nS = (t.pasos || []).length, nD = (t.pasosDone || []).filter(Boolean).length;
    return `<div class="trow ${t.done ? "is-done" : ""} ${open ? "open" : ""}" ${t.done || open ? "" : `data-swipe="${i}"`}>${t.done || open ? "" : `<div class="swipe-bg"><span class="sl">${ICON.check}Hecha</span><span class="sr">Mañana${ICON.dedicacion}</span></div>`}
      <div class="thead"><input type="checkbox" class="tcheck" data-bind="tareas.${i}.done" data-type="bool" ${t.done ? "checked" : ""} aria-label="Hecha">
        <button type="button" class="tbtn" data-open-task="${i}"><span class="tt">${esc(t.titulo)}</span><span class="pills">${t.done ? pill("Hecha", "p-good") : whenPill(t.fecha)}${nS ? pill(`${nD}/${nS}`, "p-line") : ""}</span></button>
        <span class="chev ${open ? "up" : ""}">${ICON.arrow}</span></div>
      ${open ? `<div class="tbody">
        ${t.porque ? `<p class="why">${esc(t.porque)}</p>` : ""}
        ${nS ? stepsHtml(i, t) : ""}
        ${t.listo ? `<div class="done-when">✓ ${esc(t.listo)}</div>` : ""}
        <div class="grid g2 mt"><div class="field"><label>Fecha</label><input type="date" data-bind="tareas.${i}.fecha" value="${esc(t.fecha || "")}"></div>
        <div class="field"><label>Notas</label><input type="text" data-bind="tareas.${i}.notas" value="${esc(t.notas || "")}" placeholder="Opcional"></div></div>
      </div>` : ""}</div>`;
  }
  function vTareas() {
    const V = window.Viz;
    const t0 = isoToday(), wEnd = addDays(t0, 7), idx = S.tareas.map((_, i) => i);
    const ni = nextTaskIndex();
    const pend = idx.filter((i) => !S.tareas[i].done && i !== ni).sort((x, y) => ((S.tareas[x].fecha || "9999") > (S.tareas[y].fecha || "9999") ? 1 : -1));
    const late = pend.filter((i) => S.tareas[i].fecha && S.tareas[i].fecha < t0);
    const soon = pend.filter((i) => S.tareas[i].fecha >= t0 && S.tareas[i].fecha < wEnd);
    const later = pend.filter((i) => !S.tareas[i].fecha || S.tareas[i].fecha >= wEnd);
    const done = idx.filter((i) => S.tareas[i].done);
    const wk = S.weeks[currentWeekIndex()].date, rc = (S.routineChecks || {})[wk] || [];
    const isToday = (r) => r.dia === todayName() || (r.dia === "Diario" && !["Sábado", "Domingo"].includes(todayName()));
    const todays = ROUTINE.map((r, k) => ({ r, k })).filter((x) => isToday(x.r));
    const rDone = ROUTINE.filter((_, k) => rc[k]).length;
    const t = ni >= 0 ? S.tareas[ni] : null;
    const nS = t ? (t.pasos || []).length : 0, nD = t ? (t.pasosDone || []).filter(Boolean).length : 0;
    const routineRow = ({ r, k }) => `<label class="chipcheck ${rc[k] ? "on" : ""}"><input type="checkbox" data-routine="${wk}" data-idx="${k}" ${rc[k] ? "checked" : ""}><span>${esc(r.texto)}</span></label>`;
    const dated = S.tareas.filter((x) => x.fecha);
    const from = dated.length ? dated.map((x) => x.fecha).sort()[0] : t0;
    const to = dated.length ? dated.map((x) => x.fecha).sort().slice(-1)[0] : addDays(t0, 30);
    const monthsTicks = []; { let d = from.slice(0, 7) + "-01"; while (d <= to) { if (d >= from) monthsTicks.push({ date: d, label: MON_SHORT[+d.slice(5, 7) - 1] }); const [y, mo] = d.split("-").map(Number); d = mo === 12 ? `${y + 1}-01-01` : `${y}-${String(mo + 1).padStart(2, "0")}-01`; } }
    const doneN = done.length;
    return header("Tareas", `${pill(`${S.tareas.length - doneN} pendientes`, "p-mist")}${late.length ? pill(`${late.length} atrasadas`, "p-bad") : ""}`, iconBtn('data-action="add-task"', "Nueva tarea")) +
      (ui.addingTask ? `<div class="card form"><div class="grid g2"><div class="field"><label>Tarea</label><input type="text" id="nt-title" placeholder="¿Qué hay que hacer?"></div><div class="field"><label>Fecha</label><input type="date" id="nt-date" value="${t0}"></div></div><div class="row-actions"><button class="btn" type="button" data-action="save-task">Guardar</button><button class="btn light" type="button" data-action="cancel-task">Cancelar</button></div></div>` : "") +
      `<div class="card progress-card">
        <div class="ink">${V.ring(doneN, S.tareas.length, { size: 92, stroke: 10, label: `${Math.round((doneN / (S.tareas.length || 1)) * 100)}%`, sub: "hecho" })}</div>
        <div class="pc-body"><div class="tile-head"><div class="eyebrow">Plan de 90 días</div><span class="legend inline"><span><i style="background:var(--ink);border-radius:50%"></i>hecha</span><span><i style="background:#fff;border:2px solid var(--night);border-radius:50%"></i>pendiente</span><span><i style="background:var(--bad);border-radius:50%"></i>atrasada</span></span></div>
        ${V.timeline(S.tareas.map((x) => ({ date: x.fecha, done: x.done, title: x.titulo, major: x.bloque === "Dirección" || x.bloque === "Medición" })), from, to, t0, { months: monthsTicks })}</div>
      </div>
      <div class="grid g2-wide mt">
        ${nowCard(ni)}
        <div class="card">
          <div class="card-head"><h3>Hoy</h3><div class="ink">${V.ring(rDone, ROUTINE.length, { size: 44, stroke: 6, label: `${rDone}` })}</div></div>
          <div class="chips">${todays.length ? todays.map(routineRow).join("") : `<span class="muted small">Hoy no hay rutina. ¡Descansa!</span>`}</div>
          ${block("routine-week", "Toda la semana", pill(`${rDone}/${ROUTINE.length}`, "p-line"), `<div class="chips">${ROUTINE.map((r, k) => ({ r, k })).map((x) => `<div class="rline"><span class="rday">${x.r.dia.slice(0, 3)}</span>${routineRow(x)}</div>`).join("")}</div>`)}
        </div>
      </div>
      ${isMobile() && pend.length ? `<div class="swipehint">${ICON.check}Desliza a la derecha: hecha<span></span>A la izquierda: mañana${ICON.dedicacion}</div>` : ""}
      ${late.length ? `<div class="gl"><span class="gdot bad"></span>Atrasadas</div><div class="card list">${late.map(taskRow).join("")}</div>` : ""}
      ${soon.length ? `<div class="gl"><span class="gdot warn"></span>Próximos 7 días</div><div class="card list">${soon.map(taskRow).join("")}</div>` : ""}
      ${later.length ? block("tasks-later", "Más adelante", pill(later.length, "p-line"), `<div class="list">${later.map(taskRow).join("")}</div>`) : ""}
      ${done.length ? block("tasks-done", "Hechas", pill(done.length, "p-good"), `<div class="list">${done.map(taskRow).join("")}</div>`) : ""}`;
  }

  /* ---------------- SEMANA ---------------- */
  function stepper(path, label, v, big) {
    return `<div class="stepper"><span class="lbl">${label}</span><div class="ctl">
      <button type="button" class="sbtn" data-step="${path}" data-delta="-1" aria-label="Restar">−</button>
      <input class="sval" type="number" inputmode="numeric" pattern="[0-9]*" min="0" data-bind="${path}" data-type="num" value="${has(v) ? v : ""}" placeholder="0" aria-label="${label}">
      <button type="button" class="sbtn plus" data-step="${path}" data-delta="1" aria-label="Sumar">+</button>
      ${big ? `<button type="button" class="sbtn ten" data-step="${path}" data-delta="10">+10</button>` : ""}</div></div>`;
  }
  function weekEditor(i) {
    const w = S.weeks[i];
    return `<div class="steppers">
      ${stepper(`weeks.${i}.llamadas`, "Llamadas", w.llamadas, true)}
      <div class="sgroup">Agendadas</div>${stepper(`weeks.${i}.agC`, "Clínicas", w.agC)}${stepper(`weeks.${i}.agH`, "Hospitales", w.agH)}
      <div class="sgroup">Realizadas</div>${stepper(`weeks.${i}.reC`, "Clínicas", w.reC)}${stepper(`weeks.${i}.reH`, "Hospitales", w.reH)}
      <div class="sgroup">Después</div>${stepper(`weeks.${i}.prop`, "Propuestas", w.prop)}
      <textarea class="cell notes" data-bind="weeks.${i}.notas" rows="2" placeholder="Notas">${esc(w.notas)}</textarea></div>`;
  }
  function vSemanal() {
    const V = window.Viz;
    const ci = currentWeekIndex(), w = S.weeks[ci], st = weekStats(w);
    const mk = currentMonthKey(), m = agg(weeksInMonth(mk)), obj = n(S.config.objClinicas) + n(S.config.objHospitales);
    const base = baseline();
    const others = S.weeks.map((x, i) => ({ x, i })).filter((o) => o.i !== ci).reverse();
    const totals = agg(S.weeks);
    const from = Math.max(0, ci - 7), wk = S.weeks.slice(from, ci + 1);
    return header("Semana", `${pill(`${shortDate(w.date)} – ${shortDate(addDays(w.date, 6))}`, "p-mist")}`, `<button class="btn sm" type="button" data-action="summary">${ICON.share}Resumen</button>`) +
      `<div class="grid g2-wide">
        <div class="card">${weekEditor(ci)}</div>
        <div class="stack">
          <div class="tile dark ringtile">${V.ring(m.re, obj, { size: 116, stroke: 12, label: `${m.re}/${obj}`, sub: MONTHS[+mk.slice(5) - 1], track: "rgba(255,255,255,.12)" })}
            <div class="ringside"><div class="eyebrow">Demos del mes</div><div class="mini"><span>Clínicas</span><b>${m.reC}/${n(S.config.objClinicas)}</b></div>${V.bullet(m.reC, null, n(S.config.objClinicas))}<div class="mini"><span>Hospitales</span><b>${m.reH}/${n(S.config.objHospitales)}</b></div>${V.bullet(m.reH, null, n(S.config.objHospitales))}${pill(`faltan ${Math.max(obj - m.re, 0)}`, "p-glass")}</div></div>
          <div class="tile">
            <div class="eyebrow">Esta semana</div>
            <div class="minirings">
              <div class="ink">${V.ring(st.rate || 0, Math.max(st.rate || 0, base.rate || 0, 10), { size: 74, stroke: 8, label: dec(st.rate) })}<span>/100 llamadas</span></div>
              <div class="ink">${V.ring(st.att || 0, 1, { size: 74, stroke: 8, label: st.att == null ? "—" : Math.round(st.att * 100) + "%" })}<span>asistencia</span></div>
              <div class="ink">${V.ring(n(w.prop), Math.max(st.re, n(w.prop), 1), { size: 74, stroke: 8, label: String(n(w.prop)) })}<span>propuestas</span></div>
            </div>
          </div>
        </div>
      </div>
      <div class="card mt"><div class="tile-head"><div class="eyebrow">Últimas 8 semanas</div><span class="legend inline"><span><i style="background:var(--mist)"></i>agendadas</span><span><i style="background:var(--ink)"></i>realizadas</span></span></div>
        ${V.weekBars(wk.map((x, k) => ({ label: shortDate(x.date), a: weekStats(x).ag, b: weekStats(x).re, current: from + k === ci })), { target: +(obj / 4.33).toFixed(1) })}</div>
      <div class="grid g2 mt">
        <div class="tile"><div class="eyebrow">Agendadas / 100 llamadas</div><div class="kv"><b>${dec(agg(wk).rate)}</b>${deltaPill(agg(wk).rate, base.rate)}</div>${V.sparkline(wk.map((x) => weekStats(x).rate), { color: "#0A7070", h: 54 })}</div>
        <div class="tile"><div class="eyebrow">Asistencia a demos</div><div class="kv"><b>${pct(agg(wk).att)}</b>${deltaPill(agg(wk).att, base.att)}</div>${V.sparkline(wk.map((x) => weekStats(x).att), { color: "#1DBDBD", h: 54, min: 1 })}</div>
      </div>
      ${block("weeks-other", "Otras semanas", pill(others.length, "p-line"), `<div class="list">${others.map(({ x, i }) => { const s = weekStats(x), open = ui.openWeek === i; return `<div class="wrow ${open ? "open" : ""}"><button type="button" class="whead" data-open-week="${i}"><span><b>${shortDate(x.date)}</b>${hasData(x) ? `<span class="pills">${pill(`${n(x.llamadas)} llam.`, "p-line")}${pill(`${s.ag} agend.`, "p-line")}${pill(`${s.re} realiz.`, "p-line")}</span>` : `<span class="muted small">Sin datos</span>`}</span><span class="chev ${open ? "up" : ""}">${ICON.arrow}</span></button>${open ? weekEditor(i) : ""}</div>`; }).join("")}</div><button class="btn light block mt" type="button" data-action="add-week">Añadir semana</button>`)}
      ${block("weeks-month", "Por mes", "", `<div class="chart">${chartMonthly()}</div><div class="list mt">${months().map((k) => { const a = agg(weeksInMonth(k)); const c = obj ? a.re / obj : null; return `<div class="mrow"><span class="cap1">${monthLabel(k)}</span><span class="pills">${pill(`${a.reC} clín.`, "p-line")}${pill(`${a.reH} hosp.`, "p-line")}${c == null ? "" : pill(pct(c), c >= 1 ? "p-good" : c >= 0.6 ? "p-warn" : "p-bad")}</span></div>`; }).join("")}</div>`)}
      ${isMobile() ? "" : block("weeks-table", "Tabla completa", "", `<div class="table-wrap"><table><thead><tr><th>Semana</th><th class="num">Llamadas</th><th class="num">Ag. clín.</th><th class="num">Ag. hosp.</th><th class="num">Re. clín.</th><th class="num">Re. hosp.</th><th class="num">Prop.</th><th class="num">/100</th><th class="num">Asist.</th></tr></thead><tbody>${S.weeks.map((x, i) => { const s = weekStats(x); return `<tr class="${i === ci ? "current" : ""}"><td><b>${shortDate(x.date)}</b></td><td>${numIn(`weeks.${i}.llamadas`, x.llamadas)}</td><td>${numIn(`weeks.${i}.agC`, x.agC)}</td><td>${numIn(`weeks.${i}.agH`, x.agH)}</td><td>${numIn(`weeks.${i}.reC`, x.reC)}</td><td>${numIn(`weeks.${i}.reH`, x.reH)}</td><td>${numIn(`weeks.${i}.prop`, x.prop)}</td><td class="calc">${dec(s.rate)}</td><td class="calc">${pct(s.att)}</td></tr>`; }).join("")}</tbody><tfoot><tr><td>Total</td><td class="num">${totals.llamadas}</td><td class="num">${totals.agC}</td><td class="num">${totals.agH}</td><td class="num">${totals.reC}</td><td class="num">${totals.reH}</td><td class="num">${totals.prop}</td><td class="num">${dec(totals.rate)}</td><td class="num">${pct(totals.att)}</td></tr></tfoot></table></div>`)}`;
  }

  /* ---------------- CONTENIDO ---------------- */
  const PILARES = { Resultados: { cls: "pil-r", target: 0.4 }, Producto: { cls: "pil-p", target: 0.25 }, Sector: { cls: "pil-s", target: 0.2 }, Personas: { cls: "pil-h", target: 0.15 } };
  const PILARES_P = { Growth: { cls: "pil-r", target: 0.35 }, IA: { cls: "pil-p", target: 0.3 }, Marketing: { cls: "pil-s", target: 0.2 }, "Diseño": { cls: "pil-h", target: 0.15 } };
  const ESTADOS_C = ["Idea", "Borrador", "Listo", "Programado", "Publicado"];
  const PERFILES = ["Página TRABEM", "Juan", "Clínico", "Yo"];
  function contentCard(c, i, arr) {
    const key = arr + ":" + i, open = ui.openContent === key;
    const p = PILARES[c.pilar] || PILARES_P[c.pilar] || { cls: "" };
    return `<div class="ccard ${open ? "open" : ""}" ${open ? "" : `data-hold="${key}"`}>
      <button type="button" class="chead" data-open-content="${key}">
        <span class="pills">${pill(esc(c.pilar), p.cls)}${c.fecha ? pill(shortDate(c.fecha), "p-line") : ""}${estadoPill(c.estado)}</span>
        <span class="ctitle">${esc(c.titulo)}</span>
        <span class="csub">${esc(arr === "personal" ? c.formato : c.perfil + " · " + c.formato)}</span>
      </button>
      <div class="cactions">${c.copy ? `<button class="btn sm" type="button" data-copy="${key}">${ICON.copy}Copiar</button>` : `<span class="pill p-line">Sin texto</span>`}<span class="chev ${open ? "up" : ""}" data-open-content="${key}">${ICON.arrow}</span></div>
      ${open ? `<div class="cbody">
        <div class="grid g3"><div class="field"><label>Estado</label><select data-bind="${arr}.${i}.estado">${ESTADOS_C.map((e) => `<option ${e === c.estado ? "selected" : ""}>${e}</option>`).join("")}</select></div>
        <div class="field"><label>Fecha</label><input type="date" data-bind="${arr}.${i}.fecha" value="${esc(c.fecha || "")}"></div>
        <div class="field"><label>Perfil</label><select data-bind="${arr}.${i}.perfil">${(arr === "personal" ? ["Yo"] : PERFILES).map((e) => `<option ${e === c.perfil ? "selected" : ""}>${e}</option>`).join("")}</select></div></div>
        <textarea class="copybox" rows="12" data-bind="${arr}.${i}.copy" placeholder="Escribe aquí el texto">${esc(c.copy || "")}</textarea>
        ${c.visual ? `<div class="hint"><b>Visual</b> ${esc(c.visual)}</div>` : ""}
        ${c.notas ? `<div class="hint warn"><b>Ojo</b> ${esc(c.notas)}</div>` : ""}
        <div class="row-actions"><button class="btn light sm" type="button" data-archive="${key}">Archivar</button></div>
      </div>` : ""}</div>`;
  }
  function vContenido() {
    const V = window.Viz;
    const scope = ui.cScope, arr = scope === "personal" ? "personal" : "content";
    const PIL = scope === "personal" ? PILARES_P : PILARES;
    const live = (S[arr] || []).map((c, i) => ({ c, i })).filter((x) => !x.c.archived);
    const scheduled = live.filter((x) => x.c.fecha);
    const f = ui.cFilter, pf = PIL[ui.cPilar] ? ui.cPilar : "Todos";
    const list = live.filter((x) => (f === "Todos" || x.c.estado === f) && (pf === "Todos" || x.c.pilar === pf)).sort((p, q) => ((p.c.fecha || "9999") > (q.c.fecha || "9999") ? 1 : -1));
    const counts = {}; ESTADOS_C.forEach((e) => (counts[e] = live.filter((x) => x.c.estado === e).length));
    const segs = Object.keys(PIL).map((k) => ({ label: k, v: scheduled.filter((x) => x.c.pilar === k).length, color: PIL_COLOR[k] }));
    const stages = ESTADOS_C.map((e) => ({ e, v: counts[e] }));
    const maxSt = Math.max(...stages.map((s) => s.v), 1);
    return header("Contenido", `${pill(`${counts.Publicado} publicados`, "p-good")}${pill(`${live.length - counts.Publicado - counts.Idea} por publicar`, "p-mist")}`, iconBtn('data-action="add-idea"', "Nueva idea")) +
      `<div class="seg scope">${[["empresa", "TRABEM"], ["personal", "Mi marca"]].map(([k, l]) => `<button type="button" data-cscope="${k}" class="${scope === k ? "on" : ""}">${l}</button>`).join("")}</div>` +
      (ui.addingIdea ? `<div class="card form"><div class="grid g3"><div class="field"><label>Idea</label><input type="text" id="ni-title" placeholder="Título de la idea"></div>
        <div class="field"><label>Pilar</label><select id="ni-pilar">${Object.keys(PIL).map((x) => `<option>${x}</option>`).join("")}</select></div>
        <div class="field"><label>Perfil</label><select id="ni-perfil">${(scope === "personal" ? ["Yo"] : PERFILES).map((x) => `<option>${x}</option>`).join("")}</select></div></div>
        <div class="row-actions"><button class="btn" type="button" data-action="save-idea">Guardar</button><button class="btn light" type="button" data-action="cancel-idea">Cancelar</button></div></div>` : "") +
      `<div class="bento">
        <div class="tile span2"><div class="eyebrow">Calendario · 14 días</div>${V.calendar(calDays(14, [arr]))}</div>
        <div class="tile span2 donutile">
          ${V.donut(segs, { size: 128, stroke: 18, label: scheduled.length, sub: "con fecha" })}
          <div class="dlegend">${segs.map((s) => `<div><i style="background:${s.color}"></i><span>${s.label}</span><b>${s.v}</b><em>${Math.round((PIL[s.label].target) * 100)}%</em></div>`).join("")}<p class="small muted">Número de piezas · objetivo de reparto</p></div>
        </div>
      </div>
      <div class="card pipeline">${stages.map((s) => `<button type="button" class="pstage ${f === s.e ? "on" : ""}" data-cfilter="${f === s.e ? "Todos" : s.e}"><span class="pbar"><i style="height:${Math.max((s.v / maxSt) * 100, 6)}%"></i></span><b>${s.v}</b><span>${s.e}</span></button>`).join(`<span class="parrow">${ICON.arrow}</span>`)}</div>
      <div class="chips scroll mt">${["Todos", ...Object.keys(PIL)].map((e) => `<button type="button" class="chip ${pf === e ? "on" : ""}" data-cpilar="${e}">${PIL[e] ? `<i class="cdot" style="background:${PIL_COLOR[e]}"></i>` : ""}${e === "Todos" ? "Todos los pilares" : e}</button>`).join("")}${f !== "Todos" ? `<button type="button" class="chip on" data-cfilter="Todos">${esc(f)} ✕</button>` : ""}</div>
      <div class="clist">${list.map(({ c, i }) => contentCard(c, i, arr)).join("") || `<div class="empty-art">${V.art.content()}<p class="muted">Nada con estos filtros.</p></div>`}</div>`;
  }

  /* ---------------- TESTS ---------------- */
  function vTests() {
    const V = window.Viz;
    const on = S.tests.filter((x) => x.estado === "En marcha").length, dn = S.tests.filter((x) => x.estado === "Terminado").length;
    return header("Tests A/B", "") +
      `<div class="card labhero"><div class="lab-art">${V.art.lab()}</div><div><div class="eyebrow">Laboratorio de growth</div><div class="stepsbar">${S.tests.map((t, k) => `<div class="sb ${t.estado === "Terminado" ? "done" : t.estado === "En marcha" ? "on" : ""}"><b>${k + 1}</b><span>${esc(t.mes)}</span></div>`).join("")}</div>
        <div class="pills mt">${pill(`${on} en marcha`, "p-teal")}${pill(`${dn} ${dn === 1 ? "terminado" : "terminados"}`, "p-good")}${pill(`${S.tests.length - on - dn} ${S.tests.length - on - dn === 1 ? "pendiente" : "pendientes"}`, "p-line")}</div></div></div>
      <div class="clist mt">${S.tests.map((t, i) => {
        const rA = has(t.nA) && n(t.nA) > 0 && has(t.okA) ? n(t.okA) / n(t.nA) : null;
        const rB = has(t.nB) && n(t.nB) > 0 && has(t.okB) ? n(t.okB) / n(t.nB) : null;
        const small = n(t.nA) + n(t.nB) > 0 && Math.min(n(t.nA), n(t.nB)) < 30;
        const sample = Math.min(n(t.nA), n(t.nB));
        return `<div class="ccard">
          <div class="tile-head"><div class="pills">${pill(`Test ${i + 1}`, "p-n")}${pill(esc(t.mes), "p-line")}${estadoPill(t.estado)}</div><div class="ink" title="Muestra mínima por versión (30)">${V.ring(sample, 30, { size: 46, stroke: 6, label: String(sample) })}</div></div>
          <div class="ctitle">${esc(t.name)}</div>
          ${V.abBars(rA, rB, { la: t.a, lb: t.b, win: t.ganador })}
          <span class="csub">Mide: ${esc(t.metric)}</span>
          ${block("test-" + i, "Apuntar resultados", "", `
            <div class="grid g2"><div class="field"><label>A · contactos</label><input type="number" min="0" data-bind="tests.${i}.nA" data-type="num" value="${has(t.nA) ? t.nA : ""}"></div>
            <div class="field"><label>B · contactos</label><input type="number" min="0" data-bind="tests.${i}.nB" data-type="num" value="${has(t.nB) ? t.nB : ""}"></div>
            <div class="field"><label>A · convierten</label><input type="number" min="0" data-bind="tests.${i}.okA" data-type="num" value="${has(t.okA) ? t.okA : ""}"></div>
            <div class="field"><label>B · convierten</label><input type="number" min="0" data-bind="tests.${i}.okB" data-type="num" value="${has(t.okB) ? t.okB : ""}"></div>
            <div class="field"><label>Estado</label><select data-bind="tests.${i}.estado">${TEST_ESTADOS.map((e) => `<option ${e === t.estado ? "selected" : ""}>${e}</option>`).join("")}</select></div>
            <div class="field"><label>Ganador</label><select data-bind="tests.${i}.ganador">${["", "A", "B", "Sin diferencia"].map((g) => `<option value="${g}" ${g === t.ganador ? "selected" : ""}>${g || "—"}</option>`).join("")}</select></div></div>
            <div class="field mt"><label>Aprendizaje</label><input type="text" data-bind="tests.${i}.aprendizaje" value="${esc(t.aprendizaje)}" placeholder="Qué hemos aprendido"></div>
            ${small ? `<div class="hint warn mt"><b>Ojo</b> Menos de 30 por versión: aún no es concluyente.</div>` : ""}`)}
        </div>`;
      }).join("")}</div>`;
  }

  /* ---------------- OBJETIVOS ---------------- */
  function vObjetivos() {
    const V = window.Viz;
    const done = S.objectives.filter((o) => o.estado === "Hecho").length, on = S.objectives.filter((o) => o.estado === "En marcha").length;
    const dated = S.objectives.filter((o) => isIsoDate(o.fecha));
    const t0 = isoToday();
    const from = dated.length ? [t0, ...dated.map((o) => o.fecha)].sort()[0] : t0;
    const to = dated.length ? dated.map((o) => o.fecha).sort().slice(-1)[0] : addDays(t0, 60);
    return header("Objetivos", "") +
      `<div class="bento">
        <div class="tile dark span2 ringtile">${V.ring(done, S.objectives.length, { size: 120, stroke: 12, label: `${done}/${S.objectives.length}`, sub: "hechos", track: "rgba(255,255,255,.12)" })}
          <div class="ringside"><div class="eyebrow">Estado</div><div class="stackbar"><i style="flex:${done};background:var(--signal)"></i><i style="flex:${on};background:#7fd8d8"></i><i style="flex:${S.objectives.length - done - on};background:rgba(255,255,255,.15)"></i></div>
          <div class="pills">${pill(`${done} hechos`, "p-glass")}${pill(`${on} en marcha`, "p-glass")}${pill(`${S.objectives.length - done - on} pendientes`, "p-glass")}</div></div></div>
        <div class="tile span2 objtile"><div class="obj-art">${V.art.target()}</div><div><div class="eyebrow">Objetivo mensual</div><div class="big">${n(S.config.objClinicas) + n(S.config.objHospitales)}<small> demos</small></div>
          <div class="grid g2 mt"><div class="field"><label>Clínicas</label><input type="number" min="0" data-bind="config.objClinicas" data-type="num" value="${esc(S.config.objClinicas)}"></div><div class="field"><label>Hospitales</label><input type="number" min="0" data-bind="config.objHospitales" data-type="num" value="${esc(S.config.objHospitales)}"></div></div></div></div>
      </div>
      <div class="card"><div class="eyebrow">Hitos con fecha</div>${V.timeline(dated.map((o) => ({ date: o.fecha, done: o.estado === "Hecho", title: o.text, major: true })), from, to, t0, { months: [] })}</div>
      <div class="card list mt">${S.objectives.map((o, i) => `<div class="orow"><span class="sdot ${o.estado === "Hecho" ? "good" : o.estado === "En marcha" ? "teal" : ""}"></span><div class="otext"><b>${esc(o.text)}</b><span class="pills">${pill(esc(o.meta))}${pill(esc(niceDate(o.fecha)), "p-line")}</span></div>
        <select class="pillselect ${o.estado === "Hecho" ? "is-good" : o.estado === "En marcha" ? "is-teal" : ""}" data-bind="objectives.${i}.estado">${ESTADOS.map((e) => `<option ${e === o.estado ? "selected" : ""}>${e}</option>`).join("")}</select></div>`).join("")}</div>
      ${block("obj-base", "Referencia de partida", pill(`${shortDate(S.config.baselineFrom)} – ${shortDate(S.config.baselineTo)}`, "p-line"), `<div class="grid g2"><div class="field"><label>Desde</label><input type="date" data-bind="config.baselineFrom" value="${esc(S.config.baselineFrom)}"></div><div class="field"><label>Hasta</label><input type="date" data-bind="config.baselineTo" value="${esc(S.config.baselineTo)}"></div></div>`)}`;
  }

  /* ---------------- DEDICACIÓN ---------------- */
  function vDedicacion() {
    const V = window.Viz;
    const key = S.config.plan === "20" ? "p20" : "p40";
    const plan = S.hours.reduce((s, r) => s + n(r[key]), 0), real = S.hours.reduce((s, r) => s + n(r.real), 0), anyReal = S.hours.some((r) => has(r.real));
    const max = Math.max(...S.hours.map((r) => Math.max(n(r[key]), n(r.real))), 1);
    const pal = ["#0A1D3D", "#0A7070", "#1DBDBD", "#7fd8d8", "#9fb4d6", "#C9D7EC", "#dfe7f2"];
    const segs = S.hours.map((r, k) => ({ label: r.bloque, v: n(r[key]), color: pal[k % pal.length] }));
    return header("Dedicación", "", `<div class="seg">${[["40", "40 h"], ["20", "20 h"]].map(([k, l]) => `<button type="button" data-plan="${k}" class="${S.config.plan === k ? "on" : ""}">${l}</button>`).join("")}</div>`) +
      `<div class="bento">
        <div class="tile span2 donutile">${V.donut(segs, { size: 150, stroke: 22, label: `${plan} h`, sub: "a la semana" })}
          <div class="dlegend">${segs.filter((s) => s.v > 0).map((s) => `<div><i style="background:${s.color}"></i><span>${esc(s.label)}</span><b>${s.v} h</b></div>`).join("")}</div></div>
        <div class="tile span2 objtile"><div class="obj-art">${V.art.clock()}</div><div><div class="eyebrow">Horas reales</div><div class="big">${anyReal ? real : "—"}<small>${anyReal ? " h" : ""}</small></div>
          ${anyReal ? V.bullet(real, plan, plan) : ""}${anyReal ? pill(`${real - plan >= 0 ? "+" : ""}${real - plan} h frente al plan`, real > plan ? "p-warn" : "p-good") : pill("Apunta tus horas abajo", "p-line")}</div></div>
      </div>
      <div class="card list">${S.hours.map((r, i) => `<div class="hrow2"><div class="hlabel"><span class="sdot" style="background:${pal[i % pal.length]}"></span><b>${esc(r.bloque)}</b><div class="hbars"><i class="plan" style="width:${(n(r[key]) / max) * 100}%"></i>${has(r.real) ? `<i class="real" style="width:${(n(r.real) / max) * 100}%"></i>` : ""}</div></div>
        ${pill(n(r[key]) + " h", "p-mist")}<div class="hin">${numIn(`hours.${i}.real`, r.real)}</div></div>`).join("")}</div>
      <div class="legend"><span><i style="background:var(--mist)"></i>Plan</span><span><i style="background:var(--ink)"></i>Real (escribe tus horas a la derecha)</span></div>`;
  }

  /* ---------------- RUTINAS Y EQUIPO ---------------- */
  function vEquipo() {
    const mk = ui.month || currentMonthKey(), checks = S.monthlyChecks[mk] || [];
    const team = [["Yo", "Marketing", true], ["SDR", "Llama y agenda"], ["Clínico", "Hace las demos"], ["Juan", "Cierra en persona"]];
    const week = [["Lun", "Registro + reunión 30 min"], ["Mar–Jue", "Publicar · material · dossieres"], ["Vie", "Tests y siguiente semana"], ["Fin de mes", "Informe a Juan"]];
    return header("Rutinas y equipo", "") +
      `<div class="flow">${team.map(([p, r, me], k) => `<div class="fstep ${me ? "me" : ""}"><b>${p}</b><span>${r}</span></div>${k < team.length - 1 ? `<span class="farrow">${ICON.arrow}</span>` : ""}`).join("")}</div>
      <div class="card list mt">${week.map(([d, t]) => `<div class="mrow"><span class="pill p-n">${d}</span><span class="rtext">${t}</span></div>`).join("")}</div>
      ${block("month-close", "Cierre de mes", pill(`${checks.filter(Boolean).length}/${S.monthlyChecklist.length}`, "p-line"),
        `<select class="pillselect mb" data-action="month">${months().map((k) => `<option value="${k}" ${k === mk ? "selected" : ""}>${monthLabel(k)}</option>`).join("")}</select>` + S.monthlyChecklist.map((t, i) => `<label class="check ${checks[i] ? "done" : ""}"><input type="checkbox" data-month-check="${mk}" data-idx="${i}" ${checks[i] ? "checked" : ""}><span class="t">${esc(t)}</span></label>`).join(""), true)}`;
  }

  /* ---------------- ESTRATEGIA ---------------- */
  function vEstrategia() {
    const V = window.Viz;
    const pil = Object.keys(PILARES).map((k) => ({ label: k, v: PILARES[k].target * 100, color: PIL_COLOR[k] }));
    const pilP = Object.keys(PILARES_P).map((k) => ({ label: k, v: PILARES_P[k].target * 100, color: PIL_COLOR[k] }));
    return header("Estrategia", "") +
      `<section class="hero slim"><div class="hero-txt"><div class="eyebrow">En una frase</div><p class="quote">El SDR consigue las demos. Yo hago que cada llamada y cada demo <b>conviertan más</b>.</p>
        <div class="pills">${pill("7 demos / mes", "p-signal")}${pill("5 clínicas", "p-glass")}${pill("2 hospitales", "p-glass")}</div></div>${V.art.hero()}</section>
      <div class="card"><div class="eyebrow">Cómo llega una venta</div>
        <div class="flow">${[["Yo", "Marketing", "Marca y material", true], ["SDR", "Llama", "Lista ICP1"], ["Clínico", "Demo", "Flex en vivo"], ["Juan", "Cierra", "En persona"]].map(([p, r, d, me], k, a) => `<div class="fstep ${me ? "me" : ""}"><span class="fnum">${k + 1}</span><b>${p}</b><span>${r} · ${d}</span></div>${k < a.length - 1 ? `<span class="farrow">${ICON.arrow}</span>` : ""}`).join("")}</div></div>
      <div class="bento mt">
        <div class="tile span2"><div class="eyebrow">El embudo y mis cifras</div>${V.funnel([
          { label: "Lista ICP1", value: "1", note: "Marketing · decisor y tipo" },
          { label: "Llamadas", value: "2", note: "SDR · marca previa" },
          { label: "Agendadas", value: "3", note: "① demos / 100 llamadas" },
          { label: "Realizadas", value: "4", note: "② asistencia" },
          { label: "Propuestas", value: "5", note: "③ demo → propuesta" },
          { label: "Firma", pending: true, note: "Juan · objetivo a definir" },
        ], { noConv: true })}</div>
        <div class="tile span2">
          <div class="eyebrow">Reparto de contenido</div>
          <div class="twodonuts"><div>${V.donut(pil, { size: 120, stroke: 18, label: "TRABEM" })}<div class="dlegend sm">${pil.map((s) => `<div><i style="background:${s.color}"></i><span>${s.label}</span><b>${s.v}%</b></div>`).join("")}</div></div>
          <div>${V.donut(pilP, { size: 120, stroke: 18, label: "Mi marca" })}<div class="dlegend sm">${pilP.map((s) => `<div><i style="background:${s.color}"></i><span>${s.label}</span><b>${s.v}%</b></div>`).join("")}</div></div></div>
        </div>
      </div>
      <div class="bento">
        ${[["797", "llamadas en un lunes", "p-n"], ["~90 %", "llamadas absorbidas*", "p-mist"], ["40→9,4 %", "no-shows*", "p-mist"], ["100 h", "al mes en Volta*", "p-mist"]].map(([v, l], k) => `<div class="tile ${k === 0 ? "dark" : ""} stat"><div class="big">${v}</div><span class="${k === 0 ? "" : "muted"} small">${l}</span></div>`).join("")}
      </div>
      <p class="small muted">* Publicadas en trabem.es: confirmar antes de usar.</p>
      ${block("st-decide", "Quién decide y qué le decimos", "", `<div class="list">${[["CEO", "Firma", "«Cada llamada sin atender es una cita perdida»"], ["Dir. médica", "Valida", "«Pacientes atendidos al momento»"], ["Gerencia / IT", "Evalúa", "«Se conecta a vuestro sistema y cumple el RGPD»"]].map(([a, b, c]) => `<div class="mrow"><span><b>${a}</b> ${pill(b, "p-line")}</span><span class="rtext">${c}</span></div>`).join("")}</div>`)}
      ${block("st-zones", "Zonas", "", `<div class="zones">${[["Murcia", "Base"], ["Alicante", "Proximidad"], ["Valencia", "Crecimiento"], ["Madrid", "Mayor potencial"]].map(([z, r], k) => `<div class="zone"><span class="zpin">${k + 1}</span><b>${z}</b><span>${r}</span></div>`).join("")}</div>`)}`;
  }

  /* ---------------- MÁS (móvil) ---------------- */
  function vMas() {
    return header("Más", statusDot()) +
      `<div class="quickrow"><button type="button" class="qa" data-action="search"><span class="qa-ic">${ICON.search}</span><b>Buscar</b></button><button type="button" class="qa" data-action="quick"><span class="qa-ic teal">${ICON.plus}</span><b>Registrar</b></button><button type="button" class="qa" data-action="summary"><span class="qa-ic">${ICON.share}</span><b>Resumen</b></button></div>
      <div class="card list">${NAV.filter((x) => x.id && !TABS.some(([id]) => id === x.id)).map((x) => `<a class="mrow link" href="#${x.id}"><span class="lk">${ICON[x.id]}<b>${x.label}</b></span><span class="chev">${ICON.arrow}</span></a>`).join("")}</div>
      ${block("mas-sync", "Sincronización", "", Sync && Sync.user ? `<p class="small muted">${esc(Sync.user.email)}</p><button class="btn light block mt" type="button" data-action="signout">Cerrar sesión</button>` : `<p class="small muted">${Sync && Sync.enabled ? "Inicia sesión para sincronizar." : "Configura Supabase en config.js para tener tus datos en todos tus dispositivos."}</p>`)}
      ${block("mas-data", "Datos", "", `<div class="row-actions col"><button class="btn light block" type="button" data-action="export">Exportar</button><label class="btn light block" for="file-import">Importar</label><button class="btn light block danger" type="button" data-action="reset">Restablecer</button></div>`)}`;
  }

  /* ================= USABILIDAD ================= */

  /* ---------- feedback: vibración, avisos flotantes ---------- */
  function haptic() {
    try { if (navigator.vibrate) { navigator.vibrate(12); return; } } catch (e) { /* nada */ }
    try { // iPhone (iOS 18+): un interruptor nativo da un toque háptico
      let l = document.getElementById("hap");
      if (!l) { l = document.createElement("label"); l.id = "hap"; l.setAttribute("aria-hidden", "true"); l.style.cssText = "position:fixed;left:-200px;top:0;opacity:0;pointer-events:none"; l.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(l); }
      l.click();
    } catch (e) { /* nada */ }
  }
  function toast(msg, kind) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.className = "toast " + (kind || ""); t.innerHTML = msg;
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 1700);
  }
  function copyText(txt, ok) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, () => fallbackCopy(txt, ok)); else fallbackCopy(txt, ok);
  }

  /* ---------- MI DÍA ---------- */
  const isWorkday = () => !["Sábado", "Domingo"].includes(todayName());
  function dayRec(d) { return (S.days || {})[d || isoToday()] || {}; }
  function setDay(patch) { const d = isoToday(); S.days = S.days || {}; S.days[d] = Object.assign({}, S.days[d] || {}, patch); save("days." + d); }
  function todaysRoutine() { return ROUTINE.map((r, k) => ({ r, k })).filter(({ r }) => r.dia === todayName() || (r.dia === "Diario" && isWorkday())); }
  function postsToday() {
    const t = isoToday(), all = [];
    ["content", "personal"].forEach((arr) => (S[arr] || []).forEach((c, i) => { if (!c.archived && c.fecha === t) all.push({ c, i, arr }); }));
    return all;
  }
  function readyPosts() {
    const all = [];
    ["content", "personal"].forEach((arr) => (S[arr] || []).forEach((c, i) => { if (!c.archived && c.copy && ["Listo", "Programado", "Borrador"].includes(c.estado)) all.push({ c, i, arr }); }));
    const rank = { Listo: 0, Programado: 0, Borrador: 1 };
    return all.sort((p, q) => rank[p.c.estado] - rank[q.c.estado] || ((p.c.fecha || "9999") > (q.c.fecha || "9999") ? 1 : -1));
  }
  function dayItems() {
    const wk = S.weeks[currentWeekIndex()].date, rc = (S.routineChecks || {})[wk] || [];
    const items = todaysRoutine().map(({ r, k }) => ({ kind: "routine", k, wk, label: r.texto, done: !!rc[k] }));
    postsToday().forEach(({ c, i, arr }) => items.push({ kind: "post", key: arr + ":" + i, label: "Publicar «" + c.titulo + "»", done: c.estado === "Publicado" }));
    if (isWorkday()) items.push({ kind: "log", label: "Apuntar los números de hoy", done: !!dayRec().logged });
    return items;
  }
  function nowCard(ni) {
    const V = window.Viz, t = ni >= 0 ? S.tareas[ni] : null;
    const nS = t ? (t.pasos || []).length : 0, nD = t ? (t.pasosDone || []).filter(Boolean).length : 0;
    return `<div class="card dark now">${t ? `
      <div class="pills">${pill("Ahora toca", "p-signal")}${whenPill(t.fecha)}${t.dur ? pill("⏱ " + esc(t.dur), "p-glass") : ""}</div>
      <div class="now-head"><h2 class="now-title">${esc(t.titulo)}</h2>${nS ? `<div class="nowring">${V.ring(nD, nS, { size: 72, stroke: 8, label: `${nD}/${nS}`, track: "rgba(255,255,255,.12)" })}</div>` : ""}</div>
      ${t.porque ? `<p class="why">${esc(t.porque)}</p>` : ""}
      ${nS ? `<details class="inner" data-key="now-steps" ${ui.open["now-steps"] !== false ? "open" : ""}><summary>Pasos<span class="chev">${ICON.arrow}</span></summary>${stepsHtml(ni, t)}</details>` : ""}
      ${t.listo ? `<div class="done-when">✓ ${esc(t.listo)}</div>` : ""}
      <button class="btn signal block" type="button" data-done-task="${ni}">Marcar como hecha</button>` : `<div class="empty-art">${V.art.done()}<h2 class="now-title">Todo hecho</h2><p class="why">Añade la siguiente tarea con el botón +.</p></div>`}
    </div>`;
  }
  function postCard({ c, i, arr }, suggested) {
    const p = PILARES[c.pilar] || PILARES_P[c.pilar] || { cls: "" };
    const txt = c.copy || "";
    return `<div class="daypost" data-hold="${arr}:${i}">
      <div class="pills">${pill(esc(c.pilar), p.cls)}${pill(arr === "personal" ? "Mi marca" : esc(c.perfil), "p-line")}${suggested ? pill("Sugerido", "p-warn") : estadoPill(c.estado)}</div>
      <b class="dp-title">${esc(c.titulo)}</b>
      ${txt ? `<p class="dp-copy">${esc(txt.slice(0, 170))}${txt.length > 170 ? "…" : ""}</p>` : ""}
      <div class="row-actions">${txt ? `<button class="btn sm" type="button" data-copy="${arr}:${i}">${ICON.copy}Copiar</button>` : ""}${c.estado !== "Publicado" ? `<button class="btn sm light" type="button" data-publish="${arr}:${i}">${ICON.check}Ya publicado</button>` : pill("Publicado ✓", "p-good")}</div>
    </div>`;
  }
  function vHoy() {
    const V = window.Viz, now = new Date();
    const items = dayItems(), dn = items.filter((x) => x.done).length, all = items.length;
    const closed = all > 0 && dn === all;
    const ni = nextTaskIndex();
    const posts = postsToday(), ready = posts.length ? [] : readyPosts().slice(0, 1);
    const w = S.weeks[currentWeekIndex()], ws = weekStats(w);
    const row = (x) => {
      const inner = `<span class="dbox">${x.done ? ICON.check : ""}</span><span class="dl">${esc(x.label)}</span>`;
      if (x.kind === "routine") return `<label class="dayitem ${x.done ? "done" : ""}"><input type="checkbox" data-routine="${x.wk}" data-idx="${x.k}" ${x.done ? "checked" : ""}>${inner}</label>`;
      if (x.kind === "post") return `<button type="button" class="dayitem ${x.done ? "done" : ""}" ${x.done ? "" : `data-publish="${x.key}"`}>${inner}</button>`;
      return `<button type="button" class="dayitem ${x.done ? "done" : ""}" data-action="quick">${inner}${x.done ? "" : `<span class="chev">${ICON.arrow}</span>`}</button>`;
    };
    return `<section class="hero slim dayhero">
        <div class="hero-txt"><div class="eyebrow">${DAYS[now.getDay()]}, ${now.getDate()} de ${MONTHS[now.getMonth()]}</div>
          <h1>${closed ? "Día cerrado" : now.getHours() < 14 ? "Buenos días, Ángel" : "Mi día"}</h1>
          <div class="pills">${pill(all ? `<b>${dn} de ${all}</b> hecho` : "Día libre", closed ? "p-signal" : "p-glass")}${pill(`<b>${n(w.llamadas)}</b> llamadas esta semana`, "p-glass")}</div></div>
        <div class="dayring">${V.ring(dn, all || 1, { size: 116, stroke: 12, label: all ? `${dn}/${all}` : "—", sub: "hoy", track: "rgba(255,255,255,.14)" })}</div>
        <div class="hero-status"><button type="button" class="ibtn glass" data-action="search" aria-label="Buscar">${ICON.search}</button></div>
      </section>
      ${alertsHtml(alerts())}
      ${closed ? `<div class="card closed">${V.art.done()}<div><h3>¡Día cerrado!</h3><p class="muted">Lo de hoy está hecho. Si te sobra tiempo, adelanta la tarea que toca.</p></div></div>` : ""}
      <div class="grid g2-wide">
        <div class="stack">
          <div class="card"><div class="card-head"><h3>Checklist de hoy</h3>${pill(`${dn}/${all}`, closed ? "p-good" : "p-line")}</div>
            <div class="daylist">${items.length ? items.map(row).join("") : `<p class="muted small">Fin de semana: nada obligatorio.</p>`}</div></div>
          ${nowCard(ni)}
        </div>
        <div class="stack">
          <div class="card"><div class="card-head"><h3>Post de hoy</h3><a class="pill p-teal" href="#contenido">Contenido</a></div>
            ${posts.length ? posts.map((p) => postCard(p)).join("") : ready.length ? `<p class="muted small mb">Hoy no hay nada programado. Este está listo:</p>${postCard(ready[0], true)}` : `<p class="muted small">No hay posts listos. Escribe uno en Contenido.</p>`}</div>
          <button class="card logcard" type="button" data-action="quick">
            <div class="lc-body"><div class="eyebrow">Números de esta semana</div>
              <div class="trio"><div><b>${n(w.llamadas)}</b><span>llamadas</span></div><div><b>${ws.ag}</b><span>agendadas</span></div><div><b>${ws.re}</b><span>realizadas</span></div></div></div>
            <span class="ibtn">${ICON.plus}</span></button>
          <button class="btn light block" type="button" data-action="summary">${ICON.share}Resumen semanal para Juan</button>
        </div>
      </div>`;
  }

  /* ---------- AVISOS ---------- */
  function alerts() {
    const out = [], t = isoToday(), d = new Date();
    const mk = currentMonthKey(), m = agg(weeksInMonth(mk));
    const obj = n(S.config.objClinicas) + n(S.config.objHospitales);
    if (mk === monthKey(t) && obj && d.getDate() >= 7) {
      const dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      const gap = Math.floor(obj * (d.getDate() / dim) - m.re);
      if (gap >= 1) out.push({ lvl: gap >= 2 ? "bad" : "warn", icon: "trend", text: `Vas ${gap} ${gap === 1 ? "demo" : "demos"} por debajo del ritmo del mes`, href: "#semanal" });
    }
    const pub = [];
    ["content", "personal"].forEach((a) => (S[a] || []).forEach((c) => { if (!c.archived && c.estado === "Publicado" && c.fecha && c.fecha <= t) pub.push(c.fecha); }));
    const last = pub.sort().slice(-1)[0];
    if (last) {
      const days = Math.round((Date.parse(t) - Date.parse(last)) / 864e5);
      if (days >= 3) out.push({ lvl: days >= 5 ? "bad" : "warn", icon: "contenido", text: `${days} días sin publicar`, href: "#contenido" });
    }
    S.tests.forEach((x, k) => { if (x.estado === "En marcha" && n(x.nA) >= 30 && n(x.nB) >= 30) out.push({ lvl: "info", icon: "tests", text: `El test ${k + 1} ya tiene muestra: decide ganador`, href: "#tests" }); });
    const od = overdueCount();
    if (od) out.push({ lvl: od >= 3 ? "bad" : "warn", icon: "dedicacion", text: `${od} ${od === 1 ? "tarea atrasada" : "tareas atrasadas"}`, href: "#tareas" });
    const w = S.weeks[currentWeekIndex()], dow = d.getDay();
    if (!hasData(w) && (dow >= 3 || dow === 0)) out.push({ lvl: "warn", icon: "semanal", text: "Aún no has apuntado números esta semana", action: "quick" });
    const base = baseline(), rec = agg(lastWeeks(4));
    if (base.att != null && rec.att != null && rec.att < base.att * 0.9) out.push({ lvl: "warn", icon: "equipo", text: "La asistencia a demos está bajando", href: "#semanal" });
    if (!out.length) out.push({ lvl: "good", icon: "check", text: "Todo en orden: vas a buen ritmo" });
    return out;
  }
  function alertsHtml(list) {
    return `<div class="alerts">${list.map((a) => {
      const inner = `<span class="al-ic">${ICON[a.icon] || ICON.check}</span><span class="al-t">${esc(a.text)}</span>${a.href || a.action ? `<span class="chev">${ICON.arrow}</span>` : ""}`;
      return a.action ? `<button type="button" class="alert al-${a.lvl}" data-action="${a.action}">${inner}</button>` : a.href ? `<a class="alert al-${a.lvl}" href="${a.href}">${inner}</a>` : `<div class="alert al-${a.lvl}">${inner}</div>`;
    }).join("")}</div>`;
  }

  /* ---------- HOJAS (registro, resumen, buscador) ---------- */
  function sheetFrame(kind, title, eyebrow, body, fresh) {
    return `<div class="sheet-wrap ${kind === "search" ? "top" : ""} ${fresh ? "anim" : ""}" data-close-sheet><div class="sheet sheet-${kind}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="grab"></div>
      ${title ? `<div class="sheet-head"><div>${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ""}<h2>${title}</h2></div><button class="ibtn light" type="button" data-close-sheet aria-label="Cerrar">${ICON.close}</button></div>` : ""}
      ${body}</div></div>`;
  }
  function quickSheet(fresh) {
    const wi = currentWeekIndex(), w = S.weeks[wi], P = (f) => `weeks.${wi}.${f}`;
    const tile = (f, label, tag, ic, cls) => `<div class="qtile ${cls || ""} ${ui.bump === P(f) ? "bump" : ""}">
        <button type="button" class="qmain" data-step="${P(f)}" data-delta="1" data-log="${esc(label)}"><span class="qic">${ic}</span><b>${n(w[f])}</b><span class="ql">${label}</span>${tag ? `<em>${tag}</em>` : ""}</button>
        <div class="qside">${f === "llamadas" ? `<button type="button" class="qten" data-step="${P(f)}" data-delta="10" data-log="10 llamadas">+10</button>` : ""}<button type="button" class="qminus" data-step="${P(f)}" data-delta="-1" aria-label="Restar ${label}">−</button></div></div>`;
    const ready = readyPosts().slice(0, 3);
    const body = `<div class="qgrid">
        ${tile("llamadas", "Llamadas", "del SDR", ICON.phone, "wide")}
        ${tile("agC", "Agendada", "clínica", ICON.semanal)}${tile("agH", "Agendada", "hospital", ICON.semanal)}
        ${tile("reC", "Demo hecha", "clínica", ICON.check)}${tile("reH", "Demo hecha", "hospital", ICON.check)}
        ${tile("prop", "Propuesta", "enviada", ICON.doc, "wide")}
      </div>
      ${ready.length ? `<div class="eyebrow mt">¿Has publicado algo?</div><div class="qposts">${ready.map(({ c, i, arr }) => `<button type="button" class="qpost" data-publish="${arr}:${i}"><span class="cdot" style="background:${PIL_COLOR[c.pilar] || "#C9D7EC"}"></span><span class="qpt">${esc(c.titulo)}</span><span class="pill p-teal">Publicado</span></button>`).join("")}</div>` : ""}
      <button class="btn block mt" type="button" data-close-sheet>Listo</button>`;
    return sheetFrame("quick", "Registro rápido", `Semana del ${shortDate(w.date)} · toca para sumar`, body, fresh);
  }

  function summaryWeekDefault() {
    const ci = currentWeekIndex(), dow = new Date().getDay();
    return (dow === 1 || dow === 2) && ci > 0 && hasData(S.weeks[ci - 1]) ? ci - 1 : ci;
  }
  function weekSummary(wi) {
    const w = S.weeks[wi], st = weekStats(w), base = baseline();
    const t0 = w.date, t1 = addDays(t0, 7);
    const mk = monthKey(t0), m = agg(weeksInMonth(mk)), obj = n(S.config.objClinicas) + n(S.config.objHospitales);
    const posts = []; ["content", "personal"].forEach((a) => (S[a] || []).forEach((c) => { if (!c.archived && c.estado === "Publicado" && c.fecha >= t0 && c.fecha < t1) posts.push(c); }));
    const tests = S.tests.map((x, k) => x.estado === "Terminado" ? `Test ${k + 1} terminado${x.ganador ? ` (gana ${x.ganador})` : ""}` : x.estado === "En marcha" ? `Test ${k + 1} en marcha` : null).filter(Boolean);
    const ni = nextTaskIndex(), next = ni >= 0 ? S.tareas[ni].titulo : null;
    const range = `${shortDate(t0)} – ${shortDate(addDays(t0, 6))}`;
    const lines = [
      `*Resumen semana ${range}* · Marketing Trabem Flex`, "",
      `📞 Llamadas: ${n(w.llamadas)}`,
      `📅 Demos agendadas: ${st.ag} (${n(w.agC)} clínicas · ${n(w.agH)} hospitales)`,
      `✅ Demos realizadas: ${st.re} (${n(w.reC)} clínicas · ${n(w.reH)} hospitales)`,
      `📄 Propuestas: ${n(w.prop)}`,
      `📈 Agendadas por cada 100 llamadas: ${dec(st.rate)}${base.rate != null ? ` (referencia ${dec(base.rate)})` : ""}`, "",
      `🎯 ${MONTHS[+mk.slice(5) - 1][0].toUpperCase() + MONTHS[+mk.slice(5) - 1].slice(1)}: ${m.re} de ${obj} demos`,
      `✍️ Publicaciones: ${posts.length}${posts.length ? " · " + posts.slice(0, 3).map((c) => c.titulo).join(" · ") : ""}`,
      tests.length ? `🧪 ${tests.join(" · ")}` : null,
      w.notas ? `📝 ${w.notas}` : null,
      next ? `➡️ Siguiente paso: ${next}` : null,
    ].filter((x) => x !== null);
    return { w, st, base, m, obj, mk, posts, tests, next, range, text: lines.join("\n") };
  }
  function summarySheet(fresh) {
    if (ui.sumWeek == null) ui.sumWeek = summaryWeekDefault();
    const wi = Math.max(0, Math.min(ui.sumWeek, S.weeks.length - 1)), s = weekSummary(wi), V = window.Viz;
    const canShare = !!(navigator.share);
    const body = `<div class="sumnav"><button type="button" class="ibtn light" data-sumweek="-1" ${wi === 0 ? "disabled" : ""} aria-label="Semana anterior">${ICON.back}</button><b>${s.range}</b><button type="button" class="ibtn light" data-sumweek="1" ${wi >= S.weeks.length - 1 ? "disabled" : ""} aria-label="Semana siguiente">${ICON.arrow}</button></div>
      <div class="sumcard">
        <div class="sc-top"><div><div class="eyebrow">Resumen semanal</div><b>${s.range}</b></div><div class="sc-ring">${V.ring(s.m.re, s.obj, { size: 74, stroke: 8, label: `${s.m.re}/${s.obj}`, sub: "mes", track: "rgba(255,255,255,.14)" })}</div></div>
        <div class="sc-kpis"><div><b>${n(s.w.llamadas)}</b><span>llamadas</span></div><div><b>${s.st.ag}</b><span>agendadas</span></div><div><b>${s.st.re}</b><span>realizadas</span></div><div><b>${n(s.w.prop)}</b><span>propuestas</span></div></div>
        <div class="pills">${pill(`${dec(s.st.rate)} / 100 llamadas`, "p-glass")}${pill(`${s.posts.length} posts`, "p-glass")}${s.next ? pill("Siguiente: " + esc(s.next), "p-signal") : ""}</div>
      </div>
      <details class="fold" data-key="sum-text"><summary><span class="bt">Ver el texto</span><span class="chev">${ICON.arrow}</span></summary><div class="bb"><pre class="sumtext">${esc(s.text)}</pre></div></details>
      <div class="sumactions">
        ${canShare ? `<button class="btn block" type="button" data-action="sum-share">${ICON.share}Compartir</button>` : ""}
        <button class="btn ${canShare ? "light" : ""} block" type="button" data-action="sum-copy">${ICON.copy}Copiar texto</button>
        <button class="btn light block" type="button" data-action="sum-image">${ICON.download}Descargar imagen</button>
      </div>`;
    return sheetFrame("summary", "Resumen para Juan", "Listo para WhatsApp o la reunión", body, fresh);
  }
  function rr(x, X, Y, W, H, R) { x.beginPath(); if (x.roundRect) x.roundRect(X, Y, W, H, R); else { x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); } }
  async function summaryImage(s) {
    try { await document.fonts.ready; } catch (e) { /* nada */ }
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d");
    const F = (wt, sz) => `${wt} ${sz}px Inter, -apple-system, system-ui, sans-serif`;
    let g = x.createLinearGradient(0, 0, 1080, 1350); g.addColorStop(0, "#0A1D3D"); g.addColorStop(1, "#0f2a52"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    g = x.createRadialGradient(1020, 0, 0, 1020, 0, 760); g.addColorStop(0, "rgba(29,189,189,.38)"); g.addColorStop(1, "rgba(29,189,189,0)"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#9fb2cf"; x.font = F(700, 28); x.fillText("TRABEM FLEX · MARKETING", 80, 118);
    x.fillStyle = "#fff"; x.font = F(800, 76); x.fillText("Resumen semanal", 80, 208);
    x.font = F(700, 30); const rw = x.measureText(s.range).width + 48; rr(x, 80, 240, rw, 56, 28); x.fillStyle = "#1DBDBD"; x.fill(); x.fillStyle = "#0A1D3D"; x.fillText(s.range, 104, 279);
    // anillo del mes
    const cx = 900, cy = 220, R = 90, p = s.obj ? Math.min(s.m.re / s.obj, 1) : 0;
    x.lineWidth = 20; x.lineCap = "round"; x.strokeStyle = "rgba(255,255,255,.14)"; x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.stroke();
    x.strokeStyle = "#1DBDBD"; x.beginPath(); x.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p); x.stroke();
    x.fillStyle = "#fff"; x.textAlign = "center"; x.font = F(800, 44); x.fillText(`${s.m.re}/${s.obj}`, cx, cy + 8); x.font = F(600, 22); x.fillStyle = "#9fb2cf"; x.fillText("demos mes", cx, cy + 42); x.textAlign = "left";
    // KPIs
    const k = [["Llamadas", n(s.w.llamadas)], ["Agendadas", s.st.ag], ["Realizadas", s.st.re], ["Propuestas", n(s.w.prop)]];
    k.forEach(([l, v], i) => { const X = 80 + (i % 2) * 470, Y = 350 + Math.floor(i / 2) * 200; rr(x, X, Y, 450, 180, 32); x.fillStyle = "rgba(255,255,255,.07)"; x.fill(); x.fillStyle = "#fff"; x.font = F(800, 84); x.fillText(String(v), X + 36, Y + 108); x.fillStyle = "#9fb2cf"; x.font = F(600, 28); x.fillText(l, X + 36, Y + 150); });
    // embudo
    x.fillStyle = "#9fb2cf"; x.font = F(700, 26); x.fillText("EMBUDO DE LA SEMANA", 80, 800);
    const f = [["Llamadas", n(s.w.llamadas)], ["Agendadas", s.st.ag], ["Realizadas", s.st.re], ["Propuestas", n(s.w.prop)]], mx = Math.max(f[0][1], 1), cols = ["#C9D7EC", "#8EDBDB", "#1DBDBD", "#0A7070"];
    f.forEach(([l, v], i) => { const Y = 830 + i * 76, W = Math.max((v / mx) * 700, 60); rr(x, 80, Y, W, 56, 18); x.fillStyle = cols[i]; x.fill(); x.fillStyle = i < 3 ? "#0A1D3D" : "#fff"; x.font = F(800, 28); x.fillText(String(v), 100, Y + 38); x.fillStyle = "#fff"; x.font = F(600, 26); x.fillText(l, 80 + W + 20, Y + 37);
      if (i > 0 && f[i - 1][1] > 0) { const cv = Math.round((v / f[i - 1][1]) * 100) + "%"; x.font = F(800, 24); x.textAlign = "right"; x.fillStyle = "#1DBDBD"; x.fillText(cv, 1000, Y + 37); x.textAlign = "left"; } });
    // siguiente paso
    if (s.next) { rr(x, 80, 1160, 920, 96, 28); x.fillStyle = "rgba(29,189,189,.16)"; x.fill(); x.fillStyle = "#1DBDBD"; x.font = F(800, 22); x.fillText("SIGUIENTE PASO", 112, 1198); x.fillStyle = "#fff"; x.font = F(700, 30); let tt = s.next; while (x.measureText(tt).width > 850 && tt.length > 4) tt = tt.slice(0, -2); if (tt !== s.next) tt += "…"; x.fillText(tt, 112, 1238); }
    x.fillStyle = "#5f7396"; x.font = F(600, 22); x.fillText(`Dashboard Ángel · ${dec(s.st.rate)} agendadas por 100 llamadas · ${s.posts.length} posts`, 80, 1306);
    return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
  }
  function download(blob, name) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

  /* buscador */
  const norm = (s) => String(s || "").normalize("NFC").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function hl(text, q) {
    const raw = String(text || "").normalize("NFC"), i = q ? norm(raw).indexOf(q) : -1;
    return i < 0 ? esc(raw) : esc(raw.slice(0, i)) + "<mark>" + esc(raw.slice(i, i + q.length)) + "</mark>" + esc(raw.slice(i + q.length));
  }
  function searchResults(qRaw) {
    const q = norm(qRaw).trim();
    if (q.length < 2) return `<div class="ssug"><span class="muted small">Prueba con</span>${["hospitales", "vídeo", "SDR", "LinkedIn", "IA"].map((s) => `<button type="button" class="chip" data-q="${s}">${s}</button>`).join("")}</div>`;
    const terms = q.split(/\s+/).filter(Boolean), first = terms[0];
    const ok = (...f) => { const h = norm(f.join(" ")); return terms.every((t) => h.includes(t)); };
    const groups = [];
    const tk = S.tareas.map((t, i) => ({ t, i })).filter(({ t }) => ok(t.titulo, t.porque, (t.pasos || []).join(" "), t.notas, t.bloque));
    if (tk.length) groups.push(["Tareas", tk.map(({ t, i }) => ({ ref: "task|" + i, icon: "tareas", title: t.titulo, sub: t.done ? "Hecha" : t.fecha ? shortDate(t.fecha) : "Sin fecha", done: t.done }))]);
    [["content", "Contenido TRABEM"], ["personal", "Mi marca"]].forEach(([arr, lab]) => {
      const r = (S[arr] || []).map((c, i) => ({ c, i })).filter(({ c }) => !c.archived && ok(c.titulo, c.copy, c.pilar, c.formato, c.perfil));
      if (r.length) groups.push([lab, r.map(({ c, i }) => ({ ref: "content|" + arr + ":" + i, icon: "contenido", title: c.titulo, sub: `${c.pilar} · ${c.estado}${c.fecha ? " · " + shortDate(c.fecha) : ""}`, dot: PIL_COLOR[c.pilar] }))]);
    });
    const ob = S.objectives.map((o, i) => ({ o, i })).filter(({ o }) => ok(o.text, o.meta, o.quien));
    if (ob.length) groups.push(["Objetivos", ob.map(({ o, i }) => ({ ref: "obj|" + i, icon: "objetivos", title: o.text, sub: o.estado }))]);
    const ts = S.tests.map((t, i) => ({ t, i })).filter(({ t }) => ok(t.name, t.a, t.b, t.metric, t.fase));
    if (ts.length) groups.push(["Tests A/B", ts.map(({ t, i }) => ({ ref: "test|" + i, icon: "tests", title: t.name, sub: `Test ${i + 1} · ${t.estado}` }))]);
    if (!groups.length) return `<div class="sempty">${window.Viz.art.content()}<p class="muted">Nada con «${esc(qRaw)}».</p></div>`;
    return groups.map(([g, list]) => `<div class="sgroup-h"><span>${g}</span><em>${list.length}</em></div><div class="slist">${list.slice(0, 6).map((r) => `<button type="button" class="sres ${r.done ? "done" : ""}" data-sres="${r.ref}"><span class="sic">${r.dot ? `<i class="cdot" style="background:${r.dot}"></i>` : ICON[r.icon]}</span><span class="st"><b>${hl(r.title, first)}</b><span>${esc(r.sub)}</span></span><span class="chev">${ICON.arrow}</span></button>`).join("")}${list.length > 6 ? `<div class="muted small smore">y ${list.length - 6} más</div>` : ""}</div>`).join("");
  }
  function searchSheet(fresh) {
    const body = `<div class="sbox">${ICON.search}<input id="q" type="search" placeholder="Busca tareas, posts, objetivos…" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" value="${esc(ui.q || "")}"><button class="ibtn light" type="button" data-close-sheet aria-label="Cerrar">${ICON.close}</button></div>
      <div id="sresults">${searchResults(ui.q)}</div>`;
    return sheetFrame("search", "", "", body, fresh);
  }
  function renderSheet() {
    let host = document.getElementById("sheet");
    if (!host) { host = document.createElement("div"); host.id = "sheet"; document.body.appendChild(host); }
    if (!ui.sheet) { host.innerHTML = ""; host.dataset.kind = ""; document.body.classList.remove("locked"); return; }
    if (ui.sheet === "search" && host.querySelector("#q")) return;
    const fresh = host.dataset.kind !== ui.sheet, prev = host.querySelector(".sheet"), sy = prev ? prev.scrollTop : 0;
    host.dataset.kind = ui.sheet;
    host.innerHTML = ui.sheet === "quick" ? quickSheet(fresh) : ui.sheet === "summary" ? summarySheet(fresh) : searchSheet(fresh);
    const nx = host.querySelector(".sheet"); if (nx && !fresh) nx.scrollTop = sy;
    document.body.classList.add("locked");
    ui.bump = null;
  }
  function openSheet(kind) {
    ui.sheet = kind; if (kind === "summary") ui.sumWeek = null;
    renderSheet();
    if (kind === "search") { const q = document.getElementById("q"); if (q) { q.focus(); q.select(); } }
  }
  function closeSheet() { ui.sheet = null; renderSheet(); }
  function go(view) { if (currentView() === view) render(); else location.hash = view; }

  document.addEventListener("input", (e) => {
    if (e.target.id === "q") { ui.q = e.target.value; const r = document.getElementById("sresults"); if (r) r.innerHTML = searchResults(ui.q); }
  });
  document.addEventListener("keydown", (e) => {
    const k = e.key;
    if ((e.metaKey || e.ctrlKey) && k.toLowerCase() === "k") { e.preventDefault(); ui.sheet === "search" ? closeSheet() : openSheet("search"); return; }
    if (k === "Escape" && ui.sheet) { closeSheet(); return; }
    if (k === "/" && !ui.sheet && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) { e.preventDefault(); openSheet("search"); }
    if (k === "Enter" && e.target.id === "q") { const b = document.querySelector("#sresults .sres"); if (b) b.click(); }
  });

  /* clics de las funciones nuevas: se atienden antes que el resto */
  document.addEventListener("click", (e) => {
    if (ui.suppressClick) { ui.suppressClick = false; e.preventDefault(); e.stopPropagation(); return; }
    const wrap = e.target.closest(".sheet-wrap");
    if (wrap && (e.target === wrap || e.target.closest("button[data-close-sheet]"))) { e.preventDefault(); e.stopPropagation(); closeSheet(); return; }
    const sr = e.target.closest("[data-sres]");
    if (sr) {
      e.preventDefault(); e.stopPropagation();
      const [kind, ref] = sr.dataset.sres.split("|"); ui.sheet = null; ui.q = ""; renderSheet();
      if (kind === "task") { const i = +ref; ui.openTask = i; ui.open["tasks-later"] = true; ui.open["tasks-done"] = true; ui.scrollTo = `[data-open-task="${i}"]`; go("tareas"); }
      else if (kind === "content") { ui.openContent = ref; ui.cScope = ref.startsWith("personal") ? "personal" : "empresa"; ui.cFilter = "Todos"; ui.cPilar = "Todos"; ui.scrollTo = `.ccard.open`; go("contenido"); }
      else if (kind === "obj") go("objetivos");
      else if (kind === "test") { ui.open["test-" + ref] = true; ui.scrollTo = `details[data-key="test-${ref}"]`; go("tests"); }
      return;
    }
    const qb = e.target.closest("[data-q]");
    if (qb) { const q = document.getElementById("q"); if (q) { q.value = qb.dataset.q; ui.q = qb.dataset.q; document.getElementById("sresults").innerHTML = searchResults(ui.q); q.focus(); } return; }
    const b = e.target.closest("button,a"); if (!b) return;
    const d = b.dataset;
    if (d.publish) {
      e.preventDefault(); e.stopPropagation();
      const [arr, i] = d.publish.split(":"), c = S[arr][+i];
      c.estado = "Publicado"; c.fecha = isoToday();
      save(arr + "." + i); haptic(); toast(`${ICON.check}Publicado: ${esc(c.titulo)}`, "good"); render(true); return;
    }
    if (d.sumweek) { e.preventDefault(); e.stopPropagation(); ui.sumWeek = Math.max(0, Math.min((ui.sumWeek == null ? summaryWeekDefault() : ui.sumWeek) + Number(d.sumweek), S.weeks.length - 1)); renderSheet(); return; }
    const act = d.action;
    if (!act) return;
    if (act === "quick" || act === "search" || act === "summary") { e.preventDefault(); e.stopPropagation(); haptic(); openSheet(act); return; }
    if (act === "sum-copy") { e.stopPropagation(); const s = weekSummary(ui.sumWeek); copyText(s.text, () => { haptic(); toast(`${ICON.check}Texto copiado`, "good"); }); return; }
    if (act === "sum-image" || act === "sum-share") {
      e.stopPropagation(); const s = weekSummary(ui.sumWeek); b.disabled = true;
      summaryImage(s).then(async (blob) => {
        b.disabled = false; const name = `resumen-semana-${s.w.date}.png`;
        if (act === "sum-share") {
          try {
            const file = new File([blob], name, { type: "image/png" });
            if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], text: s.text });
            else await navigator.share({ title: "Resumen semanal", text: s.text });
          } catch (err) { /* cancelado */ }
        } else { download(blob, name); toast(`${ICON.download}Imagen descargada`, "good"); }
      });
      return;
    }
  }, true);

  /* ---------- GESTOS (iPhone) ---------- */
  let swp = null, hold = null;
  document.addEventListener("touchstart", (e) => {
    const p = e.touches[0];
    const row = e.target.closest(".trow[data-swipe]");
    if (row && !e.target.closest("input,textarea,select,.tbody")) swp = { row, i: +row.dataset.swipe, x: p.clientX, y: p.clientY, dx: 0, on: false };
    const h = e.target.closest("[data-hold]");
    if (h && !e.target.closest("input,textarea,select,.cbody,button.btn")) {
      hold = { el: h, x: p.clientX, y: p.clientY, armed: false };
      hold.t = setTimeout(() => { if (!hold) return; hold.armed = true; h.classList.add("armed"); haptic(); }, 420);
    }
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    const p = e.touches[0];
    if (hold && (Math.abs(p.clientX - hold.x) > 10 || Math.abs(p.clientY - hold.y) > 10)) { clearTimeout(hold.t); hold.el.classList.remove("armed"); hold = null; }
    if (!swp) return;
    const dx = p.clientX - swp.x, dy = p.clientY - swp.y;
    if (!swp.on) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) { swp.on = true; swp.row.classList.add("swiping"); }
      else if (Math.abs(dy) > 10) { swp = null; return; }
    }
    if (swp && swp.on) {
      e.preventDefault();
      swp.dx = Math.max(-140, Math.min(140, dx));
      const r = swp.row; r.style.setProperty("--dx", swp.dx + "px");
      r.classList.toggle("dir-r", swp.dx > 0); r.classList.toggle("dir-l", swp.dx < 0);
      const armed = Math.abs(swp.dx) > 84; if (armed !== r.classList.contains("armed")) { r.classList.toggle("armed", armed); if (armed) haptic(); }
    }
  }, { passive: false });
  document.addEventListener("touchend", () => {
    if (hold) {
      clearTimeout(hold.t);
      if (hold.armed) {
        const [arr, i] = hold.el.dataset.hold.split(":"), c = S[arr][+i];
        ui.suppressClick = true; setTimeout(() => { ui.suppressClick = false; }, 450);
        const el = hold.el;
        if (c && c.copy) copyText(c.copy, () => { toast(`${ICON.copy}Texto copiado`, "good"); });
        else toast("Este post aún no tiene texto");
        setTimeout(() => el.classList.remove("armed"), 250);
      }
      hold = null;
    }
    if (swp) {
      const s = swp; swp = null;
      if (s.on) {
        ui.suppressClick = true; setTimeout(() => { ui.suppressClick = false; }, 350);
        const t = S.tareas[s.i];
        if (s.dx > 84) { t.done = true; t.pasosDone = (t.pasos || []).map(() => true); save("tareas." + s.i); toast(`${ICON.check}Hecha: ${esc(t.titulo)}`, "good"); render(true); return; }
        if (s.dx < -84) { t.fecha = addDays(isoToday(), 1); save("tareas." + s.i); toast(`${ICON.dedicacion}Pasada a mañana`); render(true); return; }
        s.row.classList.add("back"); s.row.style.setProperty("--dx", "0px");
        setTimeout(() => s.row.classList.remove("swiping", "dir-r", "dir-l", "armed", "back"), 220);
      }
    }
  });

  /* ---------- SIN CONEXIÓN ---------- */
  function netBanner(state) {
    let b = document.getElementById("net");
    if (!b) { b = document.createElement("div"); b.id = "net"; b.setAttribute("role", "status"); document.body.appendChild(b); }
    if (state === "off") { b.className = "net show off"; b.innerHTML = `${ICON.offline}<span>Sin conexión · lo que apuntes se guarda aquí y se sube al volver</span>`; }
    else { b.className = "net show on"; b.innerHTML = `${ICON.check}<span>Conexión recuperada · sincronizando</span>`; clearTimeout(b._t); b._t = setTimeout(() => (b.className = "net"), 2400); }
  }
  window.addEventListener("offline", () => netBanner("off"));
  window.addEventListener("online", () => netBanner("on"));

  const RENDER = { hoy: vHoy, resumen: vResumen, tareas: vTareas, semanal: vSemanal, contenido: vContenido, tests: vTests, objetivos: vObjetivos, dedicacion: vDedicacion, equipo: vEquipo, estrategia: vEstrategia, mas: vMas };

  /* ---------------- render ---------------- */
  function currentView() { let h = location.hash.replace("#", ""); if (h === "plan") h = "tareas"; return RENDER[h] ? h : isMobile() ? "hoy" : "resumen"; }
  function renderNav() {
    const v = currentView();
    document.getElementById("nav").innerHTML = `<button type="button" class="sbar" data-action="search">${ICON.search}<span>Buscar</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl "}K</kbd></button><button type="button" class="btn signal block navlog" data-action="quick">${ICON.plus}Registrar</button>` + NAV.map((x) => x.sep ? `<div class="navsep">${x.sep}</div>` : `<a href="#${x.id}" class="${x.id === v ? "on" : ""}">${ICON[x.id]}<span>${x.label}</span>${x.id === "tareas" && overdueCount() ? `<i class="badge">${overdueCount()}</i>` : ""}</a>`).join("");
    const inMas = !TABS.some(([id]) => id === v);
    document.getElementById("tabbar").innerHTML = TABS.map(([id, l]) => id === "+" ? `<button type="button" class="fab" data-action="quick" aria-label="Registro rápido">${ICON.plus}</button>` : `<a href="#${id}" class="${id === v || (id === "mas" && inMas) ? "on" : ""}">${ICON[id]}<span>${l}</span></a>`).join("");
  }
  function render(keepScroll) {
    const y = window.scrollY;
    renderNav();
    document.getElementById("main").innerHTML = RENDER[currentView()]();
    if (keepScroll) window.scrollTo(0, y);
    updateStatus(false);
    ui.deferred = false;
    renderSheet();
    if (ui.scrollTo) { const sel = ui.scrollTo; ui.scrollTo = null; setTimeout(() => { const el = document.querySelector(sel); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); }, 60); }
  }
  function renderSoon() {
    const ae = document.activeElement;
    if (ae && ae.closest && ae.closest("#main") && /INPUT|TEXTAREA|SELECT/.test(ae.tagName)) { ui.deferred = true; return; }
    render(true);
  }
  document.addEventListener("focusout", () => setTimeout(() => { if (ui.deferred) renderSoon(); }, 50));
  document.addEventListener("toggle", (e) => { const d = e.target; if (d && d.dataset && d.dataset.key) ui.open[d.dataset.key] = d.open; }, true);

  /* ---------------- eventos ---------------- */
  document.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.bind) {
      let v;
      if (el.dataset.type === "bool") v = el.checked;
      else if (el.dataset.type === "num") v = el.value === "" ? null : Number(el.value);
      else v = el.value;
      const segs = el.dataset.bind.split(".");
      if (segs[0] === "tareas" && segs[2] === "pasosDone" && !Array.isArray(S.tareas[+segs[1]].pasosDone)) S.tareas[+segs[1]].pasosDone = [];
      setPath(el.dataset.bind, v);
      save(el.dataset.bind);
      if (el.tagName === "TEXTAREA") return;
      render(true);
    } else if (el.dataset.monthCheck) {
      const k = el.dataset.monthCheck; S.monthlyChecks[k] = S.monthlyChecks[k] || []; S.monthlyChecks[k][+el.dataset.idx] = el.checked;
      save("monthlyChecks." + k); render(true);
    } else if (el.dataset.routine) {
      const k = el.dataset.routine; S.routineChecks = S.routineChecks || {}; S.routineChecks[k] = S.routineChecks[k] || []; S.routineChecks[k][+el.dataset.idx] = el.checked;
      save("routineChecks." + k); render(true);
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
        } catch (err) { alertBox("El archivo no es una exportación válida."); }
        el.value = "";
      };
      reader.readAsText(el.files[0]);
    }
  });

  function fallbackCopy(txt, ok) {
    const ta = document.createElement("textarea"); ta.value = txt; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:-1000px;opacity:0";
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, txt.length);
    try { document.execCommand("copy"); ok(); } catch (e) { alertBox("No se pudo copiar: ábrelo y cópialo a mano."); }
    ta.remove();
  }

  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-goto-content]");
    if (g) { const k = g.dataset.gotoContent; ui.openContent = k; ui.cScope = k.startsWith("personal") ? "personal" : "empresa"; ui.cFilter = "Todos"; ui.cPilar = "Todos"; if (currentView() === "contenido") setTimeout(() => render(true), 0); return; }
    const oc = e.target.closest("[data-open-content]");
    if (oc && !e.target.closest("[data-copy]")) { const k = oc.dataset.openContent; ui.openContent = ui.openContent === k ? null : k; render(true); return; }
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.step) {
      const v = Math.max(0, n(getPath(d.step)) + Number(d.delta)); setPath(d.step, v); save(d.step);
      if (d.log && Number(d.delta) > 0) { ui.bump = d.step; if (!dayRec().logged) setDay({ logged: true }); haptic(); toast(`<b>+${Number(d.delta) === 10 ? "10" : "1"}</b> ${esc(Number(d.delta) === 10 ? "llamadas" : d.log.toLowerCase())}`, "good"); }
      render(true); return;
    }
    if (d.copy) {
      const [arr, i] = d.copy.split(":"); const txt = S[arr][+i].copy || "";
      const ok = () => { b.classList.add("ok"); b.lastChild.textContent = "Copiado"; setTimeout(() => { b.classList.remove("ok"); b.lastChild.textContent = "Copiar"; }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, () => fallbackCopy(txt, ok)); else fallbackCopy(txt, ok);
      return;
    }
    if (d.doneTask) { const i = +d.doneTask; S.tareas[i].done = true; S.tareas[i].pasosDone = (S.tareas[i].pasos || []).map(() => true); save("tareas." + i); ui.openTask = null; render(true); return; }
    if (d.openTask) { const i = +d.openTask; ui.openTask = ui.openTask === i ? null : i; render(true); return; }
    if (d.openWeek) { const i = +d.openWeek; ui.openWeek = ui.openWeek === i ? null : i; render(true); return; }
    if (d.cscope) { ui.cScope = d.cscope; ui.cPilar = "Todos"; ui.openContent = null; render(true); return; }
    if (d.cfilter) { ui.cFilter = d.cfilter; render(true); return; }
    if (d.cpilar) { ui.cPilar = d.cpilar; render(true); return; }
    if (d.archive) { const [arr, i] = d.archive.split(":"); S[arr][+i].archived = true; save(arr + "." + i); ui.openContent = null; render(true); return; }
    if (d.range) { ui.range = d.range; render(true); return; }
    if (d.plan) { S.config.plan = d.plan; save("config.plan"); render(true); return; }
    switch (d.action) {
      case "add-task": ui.addingTask = true; render(true); setTimeout(() => { const x = document.getElementById("nt-title"); x && x.focus(); }, 30); return;
      case "cancel-task": ui.addingTask = false; render(true); return;
      case "save-task": {
        const tt = (document.getElementById("nt-title").value || "").trim(); if (!tt) return;
        S.tareas.push({ fecha: document.getElementById("nt-date").value || "", titulo: tt, bloque: "Propia", quien: "Yo", dur: "", porque: "", pasos: [], listo: "", done: false, pasosDone: [] });
        ui.addingTask = false; save("tareas." + (S.tareas.length - 1)); render(true); return;
      }
      case "add-idea": ui.addingIdea = true; render(true); setTimeout(() => { const x = document.getElementById("ni-title"); x && x.focus(); }, 30); return;
      case "cancel-idea": ui.addingIdea = false; render(true); return;
      case "save-idea": {
        const tt = (document.getElementById("ni-title").value || "").trim(); if (!tt) return;
        const arr = ui.cScope === "personal" ? "personal" : "content";
        S[arr].push({ titulo: tt, pilar: document.getElementById("ni-pilar").value, perfil: document.getElementById("ni-perfil").value, formato: "Texto", estado: "Idea", fecha: "", visual: "", notas: "", copy: "", archived: false });
        ui.addingIdea = false; ui.cFilter = "Todos"; save(arr + "." + (S[arr].length - 1)); render(true); return;
      }
      case "add-week": {
        const last = S.weeks[S.weeks.length - 1];
        S.weeks.push({ date: addDays(last ? last.date : isoToday(), 7), llamadas: null, agC: null, agH: null, reC: null, reH: null, prop: null, notas: "" });
        save("weeks." + (S.weeks.length - 1)); render(true); return;
      }
      case "signout": Sync.signOut().then(() => location.reload()); return;
      case "export": exportData(); return;
      case "reset": resetData(); return;
    }
    if (b.id === "btn-export") exportData();
    else if (b.id === "btn-reset") resetData();
  });

  function exportData() {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "dashboard-angel-" + isoToday() + ".json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function resetData() {
    confirmBox("¿Restablecer todos los datos? Se borra lo apuntado. Exporta antes si quieres guardarlo.", () => {
      S = clone(DEFAULT_DATA); ensureWeeks(); cache(); render();
      if (Sync && Sync.user) Sync.replaceAll(stateToMap(S)).catch(() => alertBox("No se pudo restablecer en el servidor."));
    });
  }
  function alertBox(msg) { confirmBox(msg, null); }
  function confirmBox(msg, onOk) {
    const wrap = document.createElement("div"); wrap.className = "modal";
    wrap.innerHTML = `<div class="card"><p>${esc(msg)}</p><div class="row-actions">${onOk ? `<button class="btn light" data-x="no" type="button">Cancelar</button>` : ""}<button class="btn" data-x="ok" type="button">${onOk ? "Restablecer" : "Entendido"}</button></div></div>`;
    wrap.addEventListener("click", (ev) => { const x = ev.target.dataset && ev.target.dataset.x; if (x === "ok" && onOk) onOk(); if (x || ev.target === wrap) wrap.remove(); });
    document.body.appendChild(wrap);
  }

  window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
  mq.addEventListener("change", () => render(true));

  /* ---------------- login y arranque ---------------- */
  function showLogin(msg) {
    const box = document.getElementById("login"); box.hidden = false;
    box.innerHTML = `<form class="login-card" id="login-form"><div class="avatar big"><img src="icons/angel.jpg" alt="Ángel"></div><h1>Dashboard Ángel</h1><p class="muted">Trabem Flex</p>
      <div class="field"><label for="lg-email">Email</label><input id="lg-email" type="email" autocomplete="username" required></div>
      <div class="field"><label for="lg-pass">Contraseña</label><input id="lg-pass" type="password" autocomplete="current-password" required></div>
      ${msg ? `<div class="hint warn"><b>Ups</b> ${esc(msg)}</div>` : ""}<button class="btn block" type="submit">Entrar</button></form>`;
    document.getElementById("login-form").addEventListener("submit", async (ev) => {
      ev.preventDefault(); const btn = ev.target.querySelector("button"); btn.disabled = true; btn.textContent = "Entrando…";
      try { await Sync.signIn(document.getElementById("lg-email").value.trim(), document.getElementById("lg-pass").value); box.hidden = true; box.innerHTML = ""; await startSync(); }
      catch (err) { showLogin("Email o contraseña incorrectos."); }
    });
  }
  async function startSync() {
    try {
      const rows = await Sync.start();
      if (!rows.length) await Sync.pushAll(stateToMap(S)); else { S = stateFromRows(rows); cache(); }
      ensureWeeks(); render(true);
    } catch (e) { updateStatus(false); render(true); }
  }
  function onRemote(key, value, row) { applyRow(S, key, value); if (row && row.updated_at) ui.lastChange = { at: row.updated_at, by: row.updated_by }; cache(); renderSoon(); }
  function onRemoteDelete(key) { removeRow(S, key); cache(); renderSoon(); }
  function onRefresh(rows) { if (rows && rows.length) { S = stateFromRows(rows); cache(); renderSoon(); } }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    ensureWeeks();
    if (Sync && Sync.user) Sync.refresh().then(onRefresh); else renderSoon();
  });

  async function boot() {
    const standalone = window.navigator.standalone || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
    if (isMobile() && standalone && (!location.hash || location.hash === "#resumen")) history.replaceState(null, "", "#hoy");
    if (!navigator.onLine) netBanner("off");
    ensureWeeks(); cache(); render();
    const res = Sync ? await Sync.init({ onRemote, onRemoteDelete, onRefresh, onStatus: () => updateStatus(false) }) : { mode: "local" };
    if (res.mode === "login") showLogin(); else if (res.mode === "sync") await startSync();
    updateStatus(false);
  }
  boot();
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
