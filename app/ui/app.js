/* DSDO - interface de l'application (sans framework, sans dépendance).
 * Règle de sécurité : aucune donnée n'est injectée en HTML (pas d'innerHTML avec des
 * données) ; tout passe par textContent / value pour empêcher l'injection (XSS).
 */
"use strict";

const api = () => window.DSDO_API;
const $ = id => document.getElementById(id);
const KIND_LABEL = { mixed: "fenêtres + icônes", windows: "fenêtres", icons: "icônes" };
const CATEGORIES = [["folder", "Dossiers"], ["document", "Documents"], ["image", "Images"], ["video", "Vidéos"],
  ["audio", "Audio"], ["archive", "Archives"], ["shortcut", "Raccourcis / applis"], ["other", "Autres"]];
const MIN = 0.05; // taille minimale d'une zone (5 % de l'écran)

const state = { ov: null, profile: null, monitorKey: null, layout: null, selected: -1, iconPreview: [] };

function el(tag, props, children) {
  const e = document.createElement(tag);
  Object.entries(props || {}).forEach(([k, v]) => {
    if (k === "text") e.textContent = v;
    else if (k === "on") Object.entries(v).forEach(([ev, fn]) => e.addEventListener(ev, fn));
    else if (k in e && typeof v !== "string") e[k] = v;
    else e.setAttribute(k, v);
  });
  (children || []).forEach(c => e.append(c));
  return e;
}

let toastTimer;
function toast(msg, isErr) {
  const t = $("toast");
  t.textContent = msg;
  t.className = "toast show" + (isErr ? " err" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.className = "toast"; }, 4000);
}
async function call(cmd, args, okMsg) {
  try {
    const r = await api().invoke(cmd, args);
    if (okMsg) toast(okMsg);
    return r;
  } catch (e) {
    toast(String(e), true);
    throw e;
  }
}
const clone = o => JSON.parse(JSON.stringify(o));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const round = v => Math.round(v * 1000) / 1000;

// ---------- Chargement ----------
async function refresh(keepMonitor) {
  state.ov = await call("overview");
  $("demoBadge").hidden = !state.ov.demo;
  const sel = $("profileSelect");
  sel.replaceChildren(...state.ov.profiles.map(p => el("option", { value: String(p.id), text: p.name + (p.active ? " (actif)" : "") })));
  const current = state.profile && state.ov.profiles.find(p => p.id === state.profile.id);
  state.profile = clone(current || state.ov.profiles.find(p => p.active) || state.ov.profiles[0]);
  sel.value = String(state.profile.id);
  $("presetSelect").replaceChildren(...state.ov.presets.map(([id, label]) => el("option", { value: id, text: label })));
  if (!keepMonitor || !state.ov.monitors.some(m => m.key === state.monitorKey)) {
    const prim = state.ov.monitors.find(m => m.primary) || state.ov.monitors[0];
    state.monitorKey = prim && prim.key;
  }
  renderMonitors();
  loadLayout();
}

function monitor() { return state.ov.monitors.find(m => m.key === state.monitorKey); }

function loadLayout() {
  const p = state.profile;
  const l = p.layouts.find(l => l.monitor_key === state.monitorKey) || p.layouts.find(l => l.monitor_key === "*");
  state.layout = l ? clone(l) : { id: null, name: "Nouvelle disposition", monitor_key: state.monitorKey, gap: 8, zones: [] };
  $("allMonitors").checked = state.layout.monitor_key === "*";
  $("gapInput").value = state.layout.gap;
  state.selected = -1;
  state.iconPreview = [];
  renderScreen();
}

function renderMonitors() {
  $("monitorList").replaceChildren(...state.ov.monitors.map(m => el("li", {}, [
    el("button", { type: "button", "aria-pressed": String(m.key === state.monitorKey),
      text: `${m.name}${m.primary ? " ★" : ""} - ${m.bounds.w}×${m.bounds.h} (${Math.round(m.scale * 100)} %)`,
      on: { click: () => { state.monitorKey = m.key; renderMonitors(); loadLayout(); } } })
  ])));
}

// ---------- Éditeur de zones ----------
function renderScreen() {
  const scr = $("screen");
  const m = monitor();
  if (m) scr.style.aspectRatio = `${m.work_area.w} / ${m.work_area.h}`;
  const nodes = state.layout.zones.map((z, i) => {
    const d = el("div", { class: "zone", tabindex: "0", role: "button",
      "aria-selected": String(i === state.selected),
      "aria-label": `Zone ${i + 1} ${z.name}, ${KIND_LABEL[z.kind]}` }, [
      el("span", { class: "num", text: String(i + 1) }),
      el("span", { text: z.name }),
      el("span", { class: "kind", text: KIND_LABEL[z.kind] }),
      el("span", { class: "handle", "aria-hidden": "true" })
    ]);
    Object.assign(d.style, { left: z.rect.x * 100 + "%", top: z.rect.y * 100 + "%", width: z.rect.w * 100 + "%",
      height: z.rect.h * 100 + "%", borderColor: z.color, background: z.color + "44" });
    d.addEventListener("pointerdown", ev => startDrag(ev, i));
    d.addEventListener("keydown", ev => keyMove(ev, i));
    d.addEventListener("focus", () => select(i, false));
    return d;
  });
  if (m) state.iconPreview.forEach(p => {
    const dot = el("span", { class: "icon-dot" + (p.overflow ? " overflow" : "") });
    dot.style.left = ((p.x - m.work_area.x) / m.work_area.w) * 100 + "%";
    dot.style.top = ((p.y - m.work_area.y) / m.work_area.h) * 100 + "%";
    nodes.push(dot);
  });
  scr.replaceChildren(...nodes);
  renderZoneForm();
}

function select(i, rerender) {
  if (state.selected === i) return;
  state.selected = i;
  if (rerender !== false) renderScreen();
  else {
    document.querySelectorAll(".zone").forEach((z, k) => z.setAttribute("aria-selected", String(k === i)));
    renderZoneForm();
  }
}

function renderZoneForm() {
  const z = state.layout.zones[state.selected];
  $("zoneFields").hidden = !z;
  $("noZone").hidden = !!z;
  if (!z) return;
  $("zoneName").value = z.name;
  $("zoneKind").value = z.kind;
  $("zoneColor").value = z.color.toLowerCase();
  const r = z.rect;
  $("zoneCoords").textContent = `x ${Math.round(r.x * 100)} %, y ${Math.round(r.y * 100)} %, l ${Math.round(r.w * 100)} %, h ${Math.round(r.h * 100)} %`;
}

function startDrag(ev, i) {
  if (ev.button !== 0) return;
  select(i);
  const scr = $("screen").getBoundingClientRect();
  const z = state.layout.zones[i];
  const start = { ...z.rect }, sx = ev.clientX, sy = ev.clientY;
  const resize = ev.target.classList.contains("handle");
  const target = ev.currentTarget;
  target.setPointerCapture(ev.pointerId);
  const move = e => {
    const dx = (e.clientX - sx) / scr.width, dy = (e.clientY - sy) / scr.height;
    if (resize) {
      z.rect.w = round(clamp(start.w + dx, MIN, 1 - start.x));
      z.rect.h = round(clamp(start.h + dy, MIN, 1 - start.y));
    } else {
      z.rect.x = round(clamp(start.x + dx, 0, 1 - start.w));
      z.rect.y = round(clamp(start.y + dy, 0, 1 - start.h));
    }
    Object.assign(target.style, { left: z.rect.x * 100 + "%", top: z.rect.y * 100 + "%", width: z.rect.w * 100 + "%", height: z.rect.h * 100 + "%" });
    renderZoneForm();
  };
  const up = () => { target.removeEventListener("pointermove", move); target.removeEventListener("pointerup", up); renderScreen(); focusZone(i); };
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerup", up);
}

function focusZone(i) { const n = document.querySelectorAll(".zone")[i]; if (n) n.focus(); }

function keyMove(ev, i) {
  const step = ev.ctrlKey ? 0.05 : 0.01;
  const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[ev.key];
  if (ev.key === "Delete") { removeZone(i); ev.preventDefault(); return; }
  if (!d) return;
  ev.preventDefault();
  const r = state.layout.zones[i].rect;
  if (ev.shiftKey) { r.w = round(clamp(r.w + d[0], MIN, 1 - r.x)); r.h = round(clamp(r.h + d[1], MIN, 1 - r.y)); }
  else { r.x = round(clamp(r.x + d[0], 0, 1 - r.w)); r.y = round(clamp(r.y + d[1], 0, 1 - r.h)); }
  renderScreen();
  focusZone(i);
}

function removeZone(i) {
  state.layout.zones.splice(i, 1);
  state.selected = -1;
  renderScreen();
}

// ---------- Règles ----------
function zoneOptions(selected) {
  return state.layout.zones.map((z, i) => el("option", { value: String(i), text: `${i + 1} - ${z.name}`, selected: i === selected }));
}

function wruleRow(r) {
  const tr = el("tr");
  const name = el("input", { value: r.name || "", "aria-label": "Nom de la règle", maxlength: "60" });
  const exe = el("input", { value: r.exe_pattern || "", "aria-label": "Exécutable", placeholder: "chrome.exe" });
  const title = el("input", { value: r.title_contains || "", "aria-label": "Titre contient" });
  const zone = el("select", { "aria-label": "Zone" }, zoneOptions(r.zone_index));
  const prio = el("input", { type: "number", value: String(r.priority ?? 100), "aria-label": "Priorité" });
  const en = el("input", { type: "checkbox", checked: r.enabled !== false, "aria-label": "Règle active" });
  const del = el("button", { type: "button", class: "danger", text: "✕", "aria-label": "Supprimer la règle", on: { click: () => tr.remove() } });
  tr.append(...[name, exe, title, zone, prio, en, del].map(c => el("td", {}, [c])));
  tr.read = () => ({ id: null, name: name.value.trim() || "Règle", exe_pattern: exe.value.trim() || null,
    title_contains: title.value.trim() || null, monitor_key: null, zone_index: Number(zone.value) || 0,
    priority: Number(prio.value) || 0, enabled: en.checked });
  return tr;
}

function iruleRow(r) {
  const tr = el("tr");
  const cat = el("select", { "aria-label": "Catégorie" }, [el("option", { value: "", text: "-" }),
    ...CATEGORIES.map(([v, l]) => el("option", { value: v, text: l, selected: r.category === v }))]);
  const name = el("input", { value: r.name_equals || "", "aria-label": "Nom exact" });
  const zone = el("select", { "aria-label": "Zone" }, zoneOptions(r.zone_index));
  const del = el("button", { type: "button", class: "danger", text: "✕", "aria-label": "Supprimer la règle", on: { click: () => tr.remove() } });
  tr.append(...[cat, name, zone, del].map(c => el("td", {}, [c])));
  tr.read = () => ({ id: null, category: cat.value || null, name_equals: name.value.trim() || null, zone_index: Number(zone.value) || 0 });
  return tr;
}

async function loadRules() {
  const [w, i] = await Promise.all([call("window_rules"), call("icon_rules")]);
  $("wrulesBody").replaceChildren(...w.map(wruleRow));
  $("irulesBody").replaceChildren(...i.map(iruleRow));
}

async function loadSnapshots() {
  const list = await call("snapshots");
  $("snapshotList").replaceChildren(...(list.length ? list.map(s => el("li", {}, [
    el("span", { text: `${s.label} - ${new Date(s.taken_at).toLocaleString("fr-FR")} - ${s.positions.length} icônes` }),
    el("button", { type: "button", text: "Restaurer", on: { click: guard(async () => {
      const r = await call("restore_snapshot", { id: s.id });
      toast(`${r.applied} icône(s) remise(s) en place` + (r.failed.length ? `, ${r.failed.length} échec(s)` : ""), r.failed.length > 0);
    }) } })
  ])) : [el("li", { text: "Aucun instantané : il en est créé un avant chaque rangement d'icônes." })]));
}

// ---------- Onglets (accessibles au clavier) ----------
function showTab(id) {
  document.querySelectorAll("[role=tab]").forEach(t => {
    const on = t.id === id;
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute("aria-controls")).hidden = !on;
  });
  if (id === "tab-wrules" || id === "tab-irules") guard(loadRules)();
  if (id === "tab-history") guard(loadSnapshots)();
}

// ---------- Câblage ----------
// Les erreurs sont déjà affichées par call() : on les absorbe ici pour éviter les
// rejets de promesse non gérés.
const guard = fn => () => { Promise.resolve().then(fn).catch(() => {}); };
function onClick(id, fn) { $(id).addEventListener("click", guard(fn)); }

function wire() {
  const tabs = [...document.querySelectorAll("[role=tab]")];
  tabs.forEach((t, k) => {
    t.addEventListener("click", () => showTab(t.id));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { const n = tabs[(k + d + tabs.length) % tabs.length]; n.focus(); showTab(n.id); }
    });
  });
  $("profileSelect").addEventListener("change", e => {
    state.profile = clone(state.ov.profiles.find(p => p.id === Number(e.target.value)));
    loadLayout();
  });
  onClick("activateBtn", async () => {
    await call("activate_profile", { id: state.profile.id }, "Profil activé");
    await refresh(true);
  });
  onClick("newProfileBtn", async () => {
    const base = "Profil " + (state.ov.profiles.length + 1);
    const id = await call("save_profile", { profile: { id: null, name: base, active: false, layouts: [] } }, `« ${base} » créé`);
    state.profile = { id };
    await refresh(true);
  });
  onClick("deleteProfileBtn", async () => {
    if (state.ov.profiles.length <= 1) { toast("Il faut garder au moins un profil.", true); return; }
    await call("delete_profile", { id: state.profile.id }, "Profil supprimé");
    state.profile = null;
    await refresh(true);
  });
  onClick("applyPresetBtn", async () => {
    const key = $("allMonitors").checked ? "*" : state.monitorKey;
    const l = await call("preset", { id: $("presetSelect").value, monitorKey: key });
    l.gap = Number($("gapInput").value) || 0;
    state.layout = l;
    state.selected = -1;
    renderScreen();
  });
  onClick("addZoneBtn", () => {
    const n = state.layout.zones.length;
    if (n >= 32) { toast("32 zones maximum.", true); return; }
    state.layout.zones.push({ id: null, name: "Zone " + (n + 1), kind: "mixed", color: "#8E6CF0", rect: { x: 0.35, y: 0.3, w: 0.3, h: 0.4 } });
    select(n);
    focusZone(n);
  });
  $("zoneName").addEventListener("input", e => { state.layout.zones[state.selected].name = e.target.value; renderScreen(); });
  $("zoneKind").addEventListener("change", e => { state.layout.zones[state.selected].kind = e.target.value; renderScreen(); });
  $("zoneColor").addEventListener("input", e => { state.layout.zones[state.selected].color = e.target.value.toUpperCase(); renderScreen(); });
  onClick("deleteZoneBtn", () => removeZone(state.selected));
  $("zoneForm").addEventListener("submit", e => e.preventDefault());
  onClick("saveLayoutBtn", async () => {
    const l = clone(state.layout);
    l.gap = clamp(Number($("gapInput").value) || 0, 0, 100);
    l.monitor_key = $("allMonitors").checked ? "*" : state.monitorKey;
    if (!l.zones.length) { toast("Ajoutez au moins une zone.", true); return; }
    const p = clone(state.profile);
    p.layouts = p.layouts.filter(x => x.monitor_key !== l.monitor_key);
    p.layouts.push(l);
    await call("save_profile", { profile: p }, "Disposition enregistrée");
    await refresh(true);
  });
  onClick("addWRuleBtn", () => $("wrulesBody").append(wruleRow({ zone_index: 0, priority: 100, enabled: true })));
  onClick("saveWRulesBtn", () =>
    call("save_window_rules", { rules: [...$("wrulesBody").children].map(tr => tr.read()) }, "Règles de fenêtres enregistrées").then(loadRules));
  onClick("addIRuleBtn", () => $("irulesBody").append(iruleRow({ category: "other", zone_index: 0 })));
  onClick("saveIRulesBtn", () =>
    call("save_icon_rules", { rules: [...$("irulesBody").children].map(tr => tr.read()) }, "Règles d'icônes enregistrées").then(loadRules));
  onClick("arrangeWindowsBtn", async () => {
    const r = await call("arrange_windows", { snapUnmatched: $("snapUnmatched").checked });
    toast(`${r.applied} fenêtre(s) rangée(s)` + (r.failed.length ? ` - ${r.failed.join(" ; ")}` : ""), r.failed.length > 0);
  });
  onClick("previewIconsBtn", async () => {
    state.iconPreview = await call("preview_icons");
    const prim = state.ov.monitors.find(m => m.primary);
    if (prim && prim.key !== state.monitorKey) { state.monitorKey = prim.key; renderMonitors(); loadLayout(); state.iconPreview = await call("preview_icons"); }
    renderScreen();
    toast(`${state.iconPreview.length} icône(s) seront rangées (points blancs ; rouge = zone pleine).`);
  });
  onClick("arrangeIconsBtn", async () => {
    const r = await call("arrange_icons", { label: "Avant rangement" });
    toast(`${r.applied} icône(s) rangée(s). Une sauvegarde est disponible dans « Historique icônes ».`, r.failed.length > 0);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  wire();
  refresh(false).catch(() => { /* message déjà affiché */ });
});
