/* Sincronización en tiempo real con Supabase.
   Cada elemento (una semana, una tarea, un test...) es una fila de la tabla dashboard_items,
   así dos personas pueden editar cosas distintas a la vez sin pisarse. */

(function () {
  "use strict";

  const TABLE = "dashboard_items";
  const CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
  const cfg = window.TRABEM_CONFIG || {};
  const enabled = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);

  let client = null;
  let channel = null;
  let handlers = {};
  let user = null;
  const timers = {};
  const pending = new Map();      // key -> value aún no enviado
  let status = enabled ? "connecting" : "local";

  function setStatus(s, detail) { status = s; handlers.onStatus && handlers.onStatus(s, detail); }

  function loadLib() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = CDN; s.async = true;
      s.onload = resolve; s.onerror = () => reject(new Error("No se pudo cargar Supabase"));
      document.head.appendChild(s);
    });
  }

  async function init(h) {
    handlers = h || {};
    if (!enabled) { setStatus("local"); return { mode: "local" }; }
    try {
      await loadLib();
      client = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, storageKey: "trabem-auth" },
      });
      const { data } = await client.auth.getSession();
      user = data && data.session ? data.session.user : null;
      client.auth.onAuthStateChange((_ev, session) => { user = session ? session.user : null; });
      if (!user) { setStatus("signed-out"); return { mode: "login" }; }
      return { mode: "sync" };
    } catch (e) {
      setStatus("offline", e.message);
      return { mode: "offline" };
    }
  }

  async function signIn(email, password) {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    user = data.user;
    return user;
  }
  async function signOut() {
    if (channel) { client.removeChannel(channel); channel = null; }
    await client.auth.signOut();
    user = null;
    setStatus("signed-out");
  }

  async function fetchAll() {
    const { data, error } = await client.from(TABLE).select("key,value,updated_at,updated_by");
    if (error) throw error;
    return data || [];
  }

  function subscribe() {
    if (channel) { client.removeChannel(channel); channel = null; }
    channel = client
      .channel("trabem-dashboard")
      .on("postgres_changes", { event: "*", schema: "public", table: TABLE }, (payload) => {
        const row = payload.new && payload.new.key ? payload.new : null;
        if (payload.eventType === "DELETE") {
          const k = payload.old && payload.old.key;
          if (k && handlers.onRemoteDelete) handlers.onRemoteDelete(k);
          return;
        }
        if (!row || pending.has(row.key)) return; // tenemos un cambio local más nuevo en camino
        handlers.onRemote && handlers.onRemote(row.key, row.value, row);
      })
      .subscribe((st) => {
        if (st === "SUBSCRIBED") setStatus("live");
        else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT" || st === "CLOSED") setStatus("offline");
      });
  }

  /* Carga inicial: devuelve las filas del servidor (o [] si está vacío). */
  async function start() {
    setStatus("connecting");
    const rows = await fetchAll();
    subscribe();
    flush();
    return rows;
  }

  /* Al volver a primer plano (iOS cierra el socket en segundo plano) se recarga todo. */
  async function refresh() {
    if (!client || !user) return null;
    try {
      const rows = await fetchAll();
      if (!channel || status !== "live") subscribe();
      flush();
      return rows;
    } catch (e) { setStatus("offline"); return null; }
  }

  let ver = 0;
  function push(key, value) {
    if (!client || !user) return;
    pending.set(key, { value: JSON.parse(JSON.stringify(value)), v: ++ver });
    clearTimeout(timers[key]);
    timers[key] = setTimeout(() => sendKey(key), 350);
  }

  async function sendKey(key) {
    if (!pending.has(key)) return;
    const item = pending.get(key);
    const value = item.value;
    const { error } = await client.from(TABLE).upsert(
      { key, value, updated_at: new Date().toISOString(), updated_by: user ? user.email : null },
      { onConflict: "key" }
    );
    if (error) { setStatus("offline", error.message); return; } // se reintenta en flush()
    const cur = pending.get(key);
    if (cur && cur.v === item.v) pending.delete(key);
    if (status !== "live" && channel) setStatus("live");
  }

  function flush() { [...pending.keys()].forEach((k) => sendKey(k)); }

  async function pushAll(map) {
    if (!client || !user) return;
    const now = new Date().toISOString();
    const rows = Object.entries(map).map(([key, value]) => ({ key, value, updated_at: now, updated_by: user.email }));
    for (let i = 0; i < rows.length; i += 200) {
      const { error } = await client.from(TABLE).upsert(rows.slice(i, i + 200), { onConflict: "key" });
      if (error) throw error;
    }
  }

  async function replaceAll(map) {
    if (!client || !user) return;
    const { error } = await client.from(TABLE).delete().neq("key", "");
    if (error) throw error;
    await pushAll(map);
  }

  window.addEventListener("online", () => { if (client && user) { flush(); refresh().then((r) => r && handlers.onRefresh && handlers.onRefresh(r)); } });

  window.TrabemSync = {
    enabled, init, signIn, signOut, start, refresh, push, pushAll, replaceAll,
    get user() { return user; },
    get status() { return status; },
    get pendingCount() { return pending.size; },
  };
})();
