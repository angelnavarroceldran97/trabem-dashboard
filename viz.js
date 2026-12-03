/* Visualizaciones e ilustraciones del Dashboard Ángel (SVG puro, sin librerías). */
(function () {
  "use strict";
  const C = { night: "#0A1D3D", ink: "#0A7070", signal: "#1DBDBD", mist: "#C9D7EC", tint: "#E6F6F6", line: "#E8EDF3", muted: "#6B7689", good: "#16865c", bad: "#b53a33" };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let uid = 0;
  const id = (p) => p + (++uid);

  /* Anillo de progreso */
  function ring(val, max, o = {}) {
    const size = o.size || 120, sw = o.stroke || 12, r = (size - sw) / 2, c = 2 * Math.PI * r;
    const p = max > 0 ? Math.max(0, Math.min(val / max, 1)) : 0;
    const gid = id("rg");
    return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(o.aria || "")}">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${o.from || C.signal}"/><stop offset="1" stop-color="${o.to || C.ink}"/></linearGradient></defs>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${o.track || "rgba(127,140,160,.16)"}" stroke-width="${sw}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#${gid})" stroke-width="${sw}" stroke-linecap="round"
        stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})" class="ring-arc"/>
      <text x="50%" y="${o.sub ? "46%" : "50%"}" text-anchor="middle" dominant-baseline="central" font-size="${size * 0.25}" font-weight="800" fill="currentColor" letter-spacing="-1">${esc(o.label != null ? o.label : Math.round(p * 100) + "%")}</text>
      ${o.sub ? `<text x="50%" y="66%" text-anchor="middle" dominant-baseline="central" font-size="${size * 0.1}" font-weight="600" fill="currentColor" opacity=".6">${esc(o.sub)}</text>` : ""}
    </svg>`;
  }

  /* Minigráfico de tendencia */
  function sparkline(values, o = {}) {
    const w = o.w || 160, h = o.h || 44, pad = 4;
    const vals = values.map((v) => (v == null || isNaN(v) ? null : +v));
    const real = vals.filter((v) => v != null);
    if (real.length < 2) return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="100%" height="${h}"><line x1="0" x2="${w}" y1="${h - 6}" y2="${h - 6}" stroke="${o.color || C.signal}" stroke-opacity=".3" stroke-dasharray="3 4" stroke-width="2"/></svg>`;
    const max = Math.max(...real, o.min || 0) || 1;
    const x = (i) => pad + (i * (w - pad * 2)) / (vals.length - 1);
    const y = (v) => h - pad - (v / max) * (h - pad * 2);
    let d = "", started = false, last = null;
    vals.forEach((v, i) => { if (v == null) { started = false; return; } d += (started ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1) + " "; started = true; last = [x(i), y(v)]; });
    const firstI = vals.findIndex((v) => v != null), lastI = vals.length - 1 - [...vals].reverse().findIndex((v) => v != null);
    const area = d + `L${x(lastI).toFixed(1)} ${h} L${x(firstI).toFixed(1)} ${h} Z`;
    const gid = id("sp"), col = o.color || C.signal;
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none">
      <defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".35"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>
      <path d="${area}" fill="url(#${gid})"/>
      <path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
      ${last ? `<circle cx="${last[0]}" cy="${last[1]}" r="3.5" fill="${col}" stroke="#fff" stroke-width="1.5"/>` : ""}
    </svg>`;
  }

  /* Barras por semana (agendadas frente a realizadas) */
  function weekBars(rows, o = {}) {
    const w = o.w || 560, h = o.h || 180, L = 8, B = 26, T = 18;
    const max = Math.max(...rows.map((r) => Math.max(r.a, r.b)), o.target || 0, 1) * 1.15;
    const bw = (w - L * 2) / rows.length;
    const y = (v) => T + (h - T - B) * (1 - v / max);
    let s = `<svg class="wbars" viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Demos agendadas y realizadas por semana">`;
    const tgt = o.target ? `<line x1="${L}" x2="${w - L}" y1="${y(o.target)}" y2="${y(o.target)}" stroke="${C.night}" stroke-opacity=".35" stroke-dasharray="4 4"/><text x="${w - L}" y="${y(o.target) - 5}" text-anchor="end" font-size="10.5" font-weight="700" fill="${C.muted}" stroke="#fff" stroke-width="4" stroke-linejoin="round" paint-order="stroke">ritmo objetivo ${o.target.toString().replace(".", ",")}</text>` : "";
    rows.forEach((r, i) => {
      const cx = L + i * bw + bw / 2, bwi = Math.min(16, bw * 0.28);
      const ha = y(0) - y(r.a), hb = y(0) - y(r.b);
      s += `<rect x="${cx - bwi - 1.5}" y="${y(r.a)}" width="${bwi}" height="${Math.max(ha, 0)}" rx="${bwi / 2.5}" fill="${C.mist}"><title>${esc(r.label)} · agendadas: ${r.a}</title></rect>`;
      s += `<rect x="${cx + 1.5}" y="${y(r.b)}" width="${bwi}" height="${Math.max(hb, 0)}" rx="${bwi / 2.5}" fill="${r.current ? C.signal : C.ink}"><title>${esc(r.label)} · realizadas: ${r.b}</title></rect>`;
      if (r.b > 0) s += `<text x="${cx + 1.5 + bwi / 2}" y="${y(r.b) - 4}" text-anchor="middle" font-size="10" font-weight="800" fill="${C.night}">${r.b}</text>`;
      s += `<text x="${cx}" y="${h - 8}" text-anchor="middle" font-size="10" font-weight="${r.current ? 800 : 500}" fill="${r.current ? C.night : C.muted}">${esc(r.label)}</text>`;
    });
    return s + tgt + `<line x1="${L}" x2="${w - L}" y1="${y(0)}" y2="${y(0)}" stroke="${C.line}"/></svg>`;
  }

  /* Embudo */
  function funnel(stages, o = {}) {
    // stages: [{label, value}] ; o.lastPending
    const W = 440, rowH = 58, gap = 8, cx = 132, top = 236, step = (top - 70) / Math.max(stages.length - 1, 1);
    const fills = [C.mist, "#8EDBDB", C.signal, C.ink, C.night, "#ffffff"];
    const txt = [C.night, C.night, C.night, "#fff", "#fff", C.ink];
    const H = stages.length * (rowH + gap);
    let s = `<svg class="funnelsvg" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Embudo de conversión">`;
    stages.forEach((st, i) => {
      const y = i * (rowH + gap), wt = top - step * i, wb = Math.max(wt - step, 54);
      const x1 = cx - wt / 2, x2 = cx + wt / 2, x3 = cx + wb / 2, x4 = cx - wb / 2;
      const pending = st.pending;
      const fi = Math.min(i, fills.length - 2);
      s += `<path d="M${x1 + 8},${y} L${x2 - 8},${y} Q${x2},${y} ${x2 - 2},${y + 7} L${x3 + 2},${y + rowH - 7} Q${x3},${y + rowH} ${x3 - 8},${y + rowH} L${x4 + 8},${y + rowH} Q${x4},${y + rowH} ${x4 - 2},${y + rowH - 7} L${x1 + 2},${y + 7} Q${x1},${y} ${x1 + 8},${y} Z"
        fill="${pending ? "#fff" : fills[fi]}" ${pending ? `stroke="${C.signal}" stroke-width="2" stroke-dasharray="6 5"` : ""} class="fstage" style="animation-delay:${i * 70}ms"/>`;
      s += `<text x="${cx}" y="${y + rowH / 2 + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="${pending ? C.ink : txt[fi]}" letter-spacing="-.5">${esc(pending ? "?" : st.value)}</text>`;
      s += `<line x1="${x2 - (x2 - x3) / 2 + 8}" x2="292" y1="${y + rowH / 2}" y2="${y + rowH / 2}" stroke="${C.mist}" stroke-dasharray="2 4" stroke-linecap="round"/>`;
      s += `<text x="300" y="${y + rowH / 2 - 3}" font-size="14" font-weight="700" fill="${C.night}">${esc(st.label)}</text>`;
      if (st.note) s += `<text x="300" y="${y + rowH / 2 + 15}" font-size="11.5" fill="${C.muted}">${esc(st.note)}</text>`;
      if (!o.noConv && i > 0 && stages[i - 1].value > 0 && !pending) {
        const conv = Math.round((st.value / stages[i - 1].value) * 100);
        const py = y + rowH / 2;
        s += `<rect x="236" y="${py - 11}" width="52" height="22" rx="11" fill="${C.night}"/><text x="262" y="${py + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="${C.signal}">${conv}%</text>`;
      }
    });
    return s + "</svg>";
  }

  /* Donut */
  function donut(segs, o = {}) {
    const size = o.size || 150, sw = o.stroke || 20, r = (size - sw) / 2, c = 2 * Math.PI * r;
    const tot = segs.reduce((s, x) => s + x.v, 0);
    let off = 0, arcs = "";
    if (tot > 0) segs.forEach((x) => { const len = (x.v / tot) * c; if (len > 0) arcs += `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${x.color}" stroke-width="${sw}" stroke-dasharray="${Math.max(len - 2, 0.1).toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"><title>${esc(x.label)}: ${x.v}</title></circle>`; off += len; });
    return `<svg class="donut" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="${esc(o.aria || "")}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(127,140,160,.14)" stroke-width="${sw}"/>${arcs}
      <text x="50%" y="${o.sub ? "45%" : "50%"}" text-anchor="middle" dominant-baseline="central" font-size="${size * (String(o.label != null ? o.label : tot).length > 4 ? 0.12 : 0.2)}" font-weight="800" fill="currentColor">${esc(o.label != null ? o.label : tot)}</text>
      ${o.sub ? `<text x="50%" y="64%" text-anchor="middle" dominant-baseline="central" font-size="${size * 0.085}" font-weight="600" fill="currentColor" opacity=".55">${esc(o.sub)}</text>` : ""}
    </svg>`;
  }

  /* Calendario de publicaciones (14 días) */
  function calendar(days) {
    // days: [{date, dow, num, today, posts:[{color,title}]}]
    return `<div class="cal">${days.map((d) => `<div class="cday ${d.today ? "today" : ""} ${d.weekend ? "wk" : ""}"><span class="cdow">${esc(d.dow)}</span><span class="cnum">${d.num}</span><span class="cdots">${d.posts.slice(0, 3).map((p) => `<i style="background:${p.color}" title="${esc(p.title)}"></i>`).join("")}${d.posts.length > 3 ? `<b>+${d.posts.length - 3}</b>` : ""}</span></div>`).join("")}</div>`;
  }

  /* Línea de tiempo de tareas */
  function timeline(items, from, to, today, o = {}) {
    const W = o.w || 640, H = 86, L = 14, R = 14, yLine = 44;
    const t = (d) => Date.parse(d + "T12:00:00Z");
    const t0 = t(from), t1 = t(to);
    const X = (d) => L + ((t(d) - t0) / (t1 - t0)) * (W - L - R);
    let s = `<svg class="tline" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Línea de tiempo de tareas">
      <line x1="${L}" x2="${W - R}" y1="${yLine}" y2="${yLine}" stroke="${C.line}" stroke-width="6" stroke-linecap="round"/>`;
    if (today >= from && today <= to) s += `<line x1="${L}" x2="${X(today)}" y1="${yLine}" y2="${yLine}" stroke="${C.signal}" stroke-width="6" stroke-linecap="round"/>`;
    (o.months || []).forEach((m) => { if (m.date >= from && m.date <= to) s += `<text x="${X(m.date)}" y="${H - 6}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${C.muted}">${esc(m.label)}</text><line x1="${X(m.date)}" x2="${X(m.date)}" y1="${yLine + 8}" y2="${yLine + 14}" stroke="${C.mist}"/>`; });
    items.forEach((it) => {
      if (!it.date || it.date < from || it.date > to) return;
      const x = X(it.date), late = !it.done && it.date < today;
      const fill = it.done ? C.ink : late ? C.bad : "#fff", stroke = it.done ? C.ink : late ? C.bad : C.night;
      s += `<circle cx="${x}" cy="${yLine}" r="${it.major ? 7 : 5}" fill="${fill}" stroke="${stroke}" stroke-width="2"><title>${esc(it.title)}</title></circle>`;
    });
    if (today >= from && today <= to) s += `<g><rect x="${X(today) - 22}" y="6" width="44" height="18" rx="9" fill="${C.night}"/><text x="${X(today)}" y="19" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">HOY</text><line x1="${X(today)}" x2="${X(today)}" y1="24" y2="${yLine - 6}" stroke="${C.night}" stroke-width="1.5"/></g>`;
    return s + "</svg>";
  }

  /* Comparativa A/B */
  function abBars(a, b, o = {}) {
    const fmt = (v) => (v == null ? "—" : (v * 100).toFixed(1).replace(".", ",") + " %");
    const max = Math.max(a || 0, b || 0, 0.0001);
    const row = (k, lab, v, col, win) => `<div class="abrow ${win ? "win" : ""}"><span class="abk">${k}</span><span class="abl">${esc(lab)}</span><div class="abtrack"><i style="width:${v == null ? 0 : Math.max((v / max) * 100, 3)}%;background:${col}"></i></div><b>${fmt(v)}</b></div>`;
    return `<div class="ab">${row("A", o.la, a, C.mist, o.win === "A")}${row("B", o.lb, b, C.signal, o.win === "B")}</div>`;
  }

  /* Barra con referencia (bullet) */
  function bullet(now, ref, max, o = {}) {
    const m = Math.max(now || 0, ref || 0, max || 0, 0.0001) * 1.15;
    return `<div class="bullet"><i class="bnow" style="width:${now == null ? 0 : (now / m) * 100}%"></i>${ref != null ? `<b class="bref" style="left:${(ref / m) * 100}%" title="Referencia"></b>` : ""}</div>`;
  }

  /* Ilustraciones */
  const art = {
    hero: () => `<svg class="art hero-art" viewBox="0 0 260 180" aria-hidden="true">
      <defs><linearGradient id="hg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1DBDBD"/><stop offset="1" stop-color="#0A7070"/></linearGradient></defs>
      <circle cx="190" cy="70" r="62" fill="#1DBDBD" opacity=".12"/><circle cx="190" cy="70" r="42" fill="#1DBDBD" opacity=".14"/>
      <rect x="140" y="22" width="78" height="140" rx="16" fill="#0f2a52" stroke="#2a4a78" stroke-width="2"/>
      <rect x="149" y="36" width="60" height="112" rx="8" fill="#14325f"/>
      <rect x="156" y="48" width="38" height="14" rx="7" fill="#C9D7EC" opacity=".9"/>
      <rect x="166" y="68" width="36" height="14" rx="7" fill="url(#hg1)"/>
      <rect x="156" y="88" width="30" height="14" rx="7" fill="#C9D7EC" opacity=".9"/>
      <rect x="164" y="108" width="38" height="14" rx="7" fill="url(#hg1)"/>
      <path d="M110 70c8 8 8 24 0 32M98 62c14 14 14 40 0 54M86 54c20 20 20 56 0 74" fill="none" stroke="#1DBDBD" stroke-width="4" stroke-linecap="round" opacity=".8"/>
      <circle cx="60" cy="92" r="20" fill="#1DBDBD"/><path d="M52 86c0 8 8 16 16 16l3-4-5-3-2 2c-3-1-5-4-6-6l2-2-3-5z" fill="#0A1D3D"/>
      <circle cx="232" cy="140" r="5" fill="#1DBDBD"/><circle cx="34" cy="40" r="4" fill="#C9D7EC" opacity=".6"/><circle cx="246" cy="30" r="3" fill="#C9D7EC" opacity=".6"/>
    </svg>`,
    done: () => `<svg class="art" viewBox="0 0 160 120" aria-hidden="true"><circle cx="80" cy="60" r="40" fill="#E6F6F6"/><circle cx="80" cy="60" r="28" fill="#1DBDBD"/><path d="M68 60l8 8 16-16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="22" y="24" width="8" height="8" rx="2" fill="#C9D7EC" transform="rotate(20 26 28)"/><rect x="128" y="30" width="7" height="7" rx="2" fill="#1DBDBD" transform="rotate(-15 131 33)"/><circle cx="132" cy="92" r="4" fill="#0A7070"/><circle cx="30" cy="90" r="3" fill="#1DBDBD"/></svg>`,
    content: () => `<svg class="art" viewBox="0 0 200 130" aria-hidden="true"><rect x="40" y="16" width="120" height="98" rx="14" fill="#fff" stroke="#E8EDF3" stroke-width="2"/><circle cx="62" cy="38" r="10" fill="#C9D7EC"/><rect x="78" y="32" width="50" height="6" rx="3" fill="#0A1D3D"/><rect x="78" y="42" width="34" height="5" rx="2.5" fill="#C9D7EC"/>
      <rect x="54" y="58" width="92" height="40" rx="8" fill="#E6F6F6"/><path d="M62 90l18-18 12 12 10-8 22 14" fill="none" stroke="#1DBDBD" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="160" cy="24" r="14" fill="#1DBDBD"/><path d="M154 24h12M160 18v12" stroke="#0A1D3D" stroke-width="3" stroke-linecap="round"/></svg>`,
    lab: () => `<svg class="art" viewBox="0 0 200 120" aria-hidden="true"><path d="M86 18h28M90 18v30l-26 46a8 8 0 0 0 7 12h58a8 8 0 0 0 7-12l-26-46V18" fill="#E6F6F6" stroke="#0A1D3D" stroke-width="3" stroke-linejoin="round"/><path d="M72 86h56l6 10a5 5 0 0 1-4 7H70a5 5 0 0 1-4-7z" fill="#1DBDBD"/><circle cx="92" cy="76" r="5" fill="#1DBDBD"/><circle cx="108" cy="66" r="3.5" fill="#0A7070"/><circle cx="140" cy="30" r="10" fill="#C9D7EC"/><text x="140" y="34" text-anchor="middle" font-size="11" font-weight="800" fill="#0A1D3D">A</text><circle cx="160" cy="54" r="10" fill="#1DBDBD"/><text x="160" y="58" text-anchor="middle" font-size="11" font-weight="800" fill="#0A1D3D">B</text></svg>`,
    target: () => `<svg class="art" viewBox="0 0 160 120" aria-hidden="true"><circle cx="72" cy="64" r="44" fill="#E6F6F6"/><circle cx="72" cy="64" r="30" fill="#fff" stroke="#C9D7EC" stroke-width="3"/><circle cx="72" cy="64" r="16" fill="#1DBDBD"/><circle cx="72" cy="64" r="5" fill="#0A1D3D"/><path d="M72 64L128 20" stroke="#0A1D3D" stroke-width="4" stroke-linecap="round"/><path d="M118 16l12 2-2 12" fill="none" stroke="#0A1D3D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    clock: () => `<svg class="art" viewBox="0 0 160 120" aria-hidden="true"><circle cx="80" cy="62" r="44" fill="#E6F6F6"/><circle cx="80" cy="62" r="32" fill="#fff" stroke="#0A1D3D" stroke-width="3"/><path d="M80 42v20l14 10" fill="none" stroke="#1DBDBD" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="62" r="4" fill="#0A1D3D"/><circle cx="130" cy="28" r="6" fill="#1DBDBD"/><circle cx="28" cy="96" r="4" fill="#C9D7EC"/></svg>`,
  };

  window.Viz = { ring, sparkline, weekBars, funnel, donut, calendar, timeline, abBars, bullet, art, C };
})();
