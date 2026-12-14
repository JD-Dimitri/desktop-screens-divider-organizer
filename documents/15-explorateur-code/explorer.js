/* DSDO - Document explicatif interactif.
 * Données : window.CODE_MAP, générées depuis le dépôt par tools/build_code_map.py.
 * Aucune donnée n'est insérée en HTML (textContent uniquement).
 */
"use strict";
const MAP = window.CODE_MAP;
const ROOT_REL = "../../"; // ce fichier est dans documents/15-explorateur-code/
const $ = id => document.getElementById(id);
const ICON = { folder: "📁", open: "📂", rust: "🦀", web: "🌐", sql: "🗄", script: "🐍", config: "⚙", doc: "📄", image: "🖼" };
const PSEUDO_ICON = { "@user": "👤", "@navigateur": "🌐", "@windows": "🖥", "@sqlite": "💾", "@postgres": "🐘" };

function h(tag, attrs, kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined) e.setAttribute(k, v);
  }
  (kids || []).forEach(c => c && e.append(c));
  return e;
}
const base = p => p.split("/").pop();
const parent = p => (p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : ".");
const label = n => (MAP.pseudo[n] ? MAP.pseudo[n] : n);

// ================= ① Documents =================
let currentDoc = null;
function renderDocs() {
  $("docList").replaceChildren(...MAP.documents.map(d => h("li", {}, [
    h("button", { type: "button", onclick: () => openDoc(d) }, [h("strong", { text: d.title }), h("small", { text: d.what })])
  ])));
  $("docClose").addEventListener("click", () => $("docDlg").close());
  $("docLocate").addEventListener("click", () => { $("docDlg").close(); showTab("t-code"); select(currentDoc.path, true); });
}
function openDoc(d) {
  currentDoc = d;
  $("docTitle").textContent = d.title;
  $("docWhat").textContent = d.what;
  $("docContains").textContent = d.contains;
  $("docUse").textContent = d.use;
  $("docWhen").textContent = d.when;
  $("docDwwm").textContent = d.dwwm;
  $("docPath").textContent = d.path;
  $("docOpen").setAttribute("href", ROOT_REL + d.path);
  $("docDlg").showModal();
}

// ================= ② Arborescence =================
const rows = new Map();      // chemin -> élément .row
const lis = new Map();       // dossier -> <li> (pour déplier)
function buildTree() {
  const root = { name: ".", path: ".", dirs: new Map(), files: [] };
  Object.keys(MAP.files).forEach(f => {
    const parts = f.split("/");
    let node = root;
    parts.slice(0, -1).forEach((p, i) => {
      const path = parts.slice(0, i + 1).join("/");
      if (!node.dirs.has(p)) node.dirs.set(p, { name: p, path, dirs: new Map(), files: [] });
      node = node.dirs.get(p);
    });
    node.files.push(f);
  });
  const ul = $("tree");
  ul.append(pseudoRow("@user"), pseudoRow("@navigateur"));
  ul.append(folderNode(root, true));
  ul.append(pseudoRow("@windows"), pseudoRow("@sqlite"), pseudoRow("@postgres"));
}
function pseudoRow(id) {
  const b = h("button", { type: "button", class: "row pseudo", role: "treeitem", onclick: () => select(id) },
    [h("span", { class: "ic", text: PSEUDO_ICON[id] }), h("span", { text: MAP.pseudo[id] })]);
  rows.set(id, b);
  return h("li", {}, [b]);
}
function folderNode(node, open) {
  const li = h("li", { "data-path": node.path });
  const ic = h("span", { class: "ic", text: open ? ICON.open : ICON.folder });
  const name = node.path === "." ? "desktop-screens-divider-organizer (racine)" : node.name + "/";
  const b = h("button", { type: "button", class: "row", role: "treeitem", "aria-expanded": String(open) }, [ic, h("span", { text: name })]);
  const sub = h("ul", { role: "group" });
  if (!open) sub.classList.add("hidden");
  [...node.dirs.values()].sort((a, c) => a.name.localeCompare(c.name)).forEach(d => sub.append(folderNode(d, false)));
  node.files.sort().forEach(f => {
    const fb = h("button", { type: "button", class: "row", role: "treeitem", onclick: () => select(f, false) },
      [h("span", { class: "ic", text: ICON[MAP.files[f].kind] || "📄" }), h("span", { text: base(f) })]);
    const n = MAP.flows.filter(fl => fl.steps.some(s => s.node === f)).length;
    if (n) {
      const first = MAP.flows.find(fl => fl.steps.some(s => s.node === f));
      fb.append(h("span", { class: "badge", role: "button", tabindex: "0", title: `${n} parcours passent par ce fichier : cliquer pour lancer le tracé`, text: `${n} ↯`,
        onclick: e => { e.stopPropagation(); select(f, false); startFlow(first.id, f); },
        onkeydown: e => { if (e.key === "Enter") { e.stopPropagation(); e.preventDefault(); select(f, false); startFlow(first.id, f); } } }));
    }
    rows.set(f, fb);
    sub.append(h("li", { "data-path": f }, [fb]));
  });
  b.addEventListener("click", () => { toggle(node.path); select(node.path, false); });
  rows.set(node.path, b);
  lis.set(node.path, { li, sub, ic, b });
  li.append(b, sub);
  return li;
}
function toggle(path, force) {
  const n = lis.get(path);
  if (!n) return;
  const open = force !== undefined ? force : n.sub.classList.contains("hidden");
  n.sub.classList.toggle("hidden", !open);
  n.ic.textContent = open ? ICON.open : ICON.folder;
  n.b.setAttribute("aria-expanded", String(open));
}
function reveal(path) {
  if (MAP.pseudo[path]) return;
  let p = MAP.files[path] ? parent(path) : path;
  const chain = [];
  while (p && p !== ".") { chain.unshift(p); p = parent(p); }
  chain.forEach(c => toggle(c, true));
}

// ================= Sélection, détails, liens =================
function edgesFrom(p) { return MAP.edges.filter(e => e.from === p); }
function edgesTo(p) { return MAP.edges.filter(e => e.to === p); }
function inside(p, folder) { return folder === "." || p === folder || p.startsWith(folder + "/"); }

function linkList(items, kindLabel) {
  if (!items.length) return h("p", { class: "kv", text: "Aucun." });
  return h("ul", { class: "links" }, items.map(([path, k, d]) => h("li", {}, [
    h("button", { type: "button", text: path, onclick: () => select(path, true) }),
    h("span", { class: "k", text: ` ${kindLabel ? k : ""}${d ? " « " + d + " »" : ""}` })
  ])));
}
const isDoc = p => p.startsWith("documents/") || p.endsWith(".md");
function uniq(list) { const s = new Map(); list.forEach(x => { const k = x[0] + "|" + x[1]; if (!s.has(k)) s.set(k, x); }); return [...s.values()]; }

let selected = null;
function select(path, revealIt) {
  stop();
  selected = path;
  if (revealIt !== false) reveal(path);
  rows.forEach(r => r.classList.remove("sel", "used", "dep"));
  const r = rows.get(path);
  if (r) { r.classList.add("sel"); r.scrollIntoView({ block: "nearest" }); }
  const d = $("details");
  let usedBy = [], uses = [];
  if (MAP.pseudo[path]) {
    d.replaceChildren(h("h2", { text: PSEUDO_ICON[path] + " " + MAP.pseudo[path] }),
      h("p", { text: "Élément extérieur au dépôt, présent dans les parcours pour montrer le chemin complet." }));
  } else if (MAP.files[path]) {
    const f = MAP.files[path];
    const into = edgesTo(path);
    usedBy = uniq(into.filter(e => !isDoc(e.from)).map(e => [e.from, e.kind, e.detail]));
    const citedIn = uniq(into.filter(e => isDoc(e.from)).map(e => [e.from, "", ""]));
    uses = uniq(edgesFrom(path).map(e => [e.to, e.kind, e.detail]));
    const flows = MAP.flows.filter(fl => fl.steps.some(s => s.node === path));
    d.replaceChildren(
      h("h2", { text: (ICON[f.kind] || "📄") + " " + path }),
      h("p", { text: f.role }),
      h("p", { class: "kv", text: `${f.lines ? f.lines + " lignes · " : ""}${(f.size / 1024).toFixed(1)} Ko · dossier ${parent(path)}` }),
      h("a", { class: "btn", href: ROOT_REL + path, target: "_blank", rel: "noopener", text: "Ouvrir le fichier" }),
      h("h3", { text: `Utilisé par (${usedBy.length})` }), linkList(usedBy, true),
      h("h3", { text: `Utilise (${uses.length})` }), linkList(uses, true),
      h("h3", { text: `Cité dans la documentation (${citedIn.length})` }), linkList(citedIn, false),
      h("h3", { text: `Parcours qui passent par ce fichier (${flows.length})` }),
      flows.length ? h("div", { class: "flow-list" }, flows.map(fl => h("button", { type: "button", text: "↯ Lancer le tracé : " + fl.title, onclick: () => startFlow(fl.id, path) }))) : h("p", { class: "kv", text: "Aucun parcours défini." })
    );
  } else {
    // Dossier : ses fichiers directs + où il est utilisé depuis l'extérieur
    const direct = Object.keys(MAP.files).filter(f => parent(f) === path);
    const subdirs = Object.keys(MAP.folders).filter(x => x !== path && parent(x) === path);
    const group = (list, key, other) => {
      const m = new Map();
      list.forEach(e => { const k = e[key]; if (!m.has(k)) m.set(k, new Set()); m.get(k).add(e[other]); });
      return [...m.entries()].map(([k, set]) => [k, `${key === "from" ? "→" : "←"} ${[...set].map(base).slice(0, 4).join(", ")}${set.size > 4 ? "…" : ""}`, ""]);
    };
    const inEdges = MAP.edges.filter(e => inside(e.to, path) && !inside(e.from, path));
    usedBy = group(inEdges.filter(e => !isDoc(e.from)), "from", "to");
    const citedIn = group(inEdges.filter(e => isDoc(e.from)), "from", "to");
    uses = group(MAP.edges.filter(e => inside(e.from, path) && !inside(e.to, path) && e.kind !== "mentionne"), "to", "from");
    d.replaceChildren(
      h("h2", { text: "📂 " + (path === "." ? "racine du dépôt" : path + "/") }),
      h("p", { text: MAP.folders[path] || "" }),
      h("h3", { text: `Fichiers (${direct.length})` }),
      h("ul", { class: "links" }, direct.map(f => h("li", {}, [h("button", { type: "button", text: base(f), onclick: () => select(f, true) }), h("span", { class: "k", text: " " + MAP.files[f].role })]))),
      subdirs.length ? h("h3", { text: `Sous-dossiers (${subdirs.length})` }) : null,
      subdirs.length ? h("ul", { class: "links" }, subdirs.map(s => h("li", {}, [h("button", { type: "button", text: base(s) + "/", onclick: () => { toggle(s, true); select(s, true); } }), h("span", { class: "k", text: " " + (MAP.folders[s] || "") })]))) : null,
      h("h3", { text: `Ce dossier est utilisé par (${usedBy.length})` }), linkList(usedBy.slice(0, 40), true),
      h("h3", { text: `Ce dossier utilise (${uses.length})` }), linkList(uses.slice(0, 40), true),
      h("h3", { text: `Cité dans la documentation (${citedIn.length})` }), linkList(citedIn.slice(0, 40), true)
    );
  }
  usedBy.forEach(([p]) => { reveal(p); const x = rows.get(p); if (x) x.classList.add("used"); });
  uses.forEach(([p]) => { reveal(p); const x = rows.get(p); if (x) x.classList.add("dep"); });
  requestAnimationFrame(() => drawLinks(path, usedBy.map(x => x[0]), uses.map(x => x[0])));
}

// ================= Dessin SVG =================
function anchor(path) {
  const r = rows.get(path);
  if (!r || r.offsetParent === null) return null;
  const wrap = $("treeWrap").getBoundingClientRect(), b = r.getBoundingClientRect();
  const st = $("treeWrap");
  return { x: b.right - wrap.left + st.scrollLeft, y: b.top - wrap.top + st.scrollTop + b.height / 2, left: b.left - wrap.left + st.scrollLeft };
}
function sizeSvg() {
  const svg = $("arrows"), t = $("tree");
  svg.setAttribute("width", String(t.scrollWidth + 160));
  svg.setAttribute("height", String(t.scrollHeight + 10));
}
function clearSvg(cls) { $("arrows").querySelectorAll(cls ? "." + cls : "path, text").forEach(n => n.remove()); }
function curve(a, b, k, cls) {
  const x = Math.max(a.x, b.x) + 30 + k;
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", `M${a.x + 2},${a.y} C${x},${a.y} ${x},${b.y} ${b.x + 6},${b.y}`);
  p.setAttribute("class", cls);
  p.setAttribute("marker-end", `url(#mk-${cls})`);
  $("arrows").append(p);
  return p;
}
function drawLinks(path, usedBy, uses) {
  sizeSvg(); clearSvg();
  const a = anchor(path); if (!a) return;
  usedBy.slice(0, 25).forEach((p, i) => { const b = anchor(p); if (b) curve(b, a, 14 + (i % 6) * 9, "use"); });
  uses.slice(0, 25).forEach((p, i) => { const b = anchor(p); if (b) curve(a, b, 8 + (i % 6) * 9, "dep"); });
}

// ================= Parcours fléchés =================
let flow = null, idx = -1, timer = null;
function renderFlowButtons() {
  $("flowList").replaceChildren(...MAP.flows.map(fl => h("button", { type: "button", "aria-pressed": String(flow && flow.id === fl.id), title: fl.desc, text: "↯ " + fl.title, onclick: () => startFlow(fl.id, null) })));
}
function startFlow(id, focusPath, autoplay) {
  stop();
  flow = MAP.flows.find(f => f.id === id);
  idx = -1;
  renderFlowButtons();
  $("steps").replaceChildren(...flow.steps.map((s, i) => h("li", { onclick: () => goTo(i) }, [
    h("strong", { text: (PSEUDO_ICON[s.node] ? PSEUDO_ICON[s.node] + " " : "") + (MAP.pseudo[s.node] ? MAP.pseudo[s.node].split(" (")[0] : s.node) }),
    s.line ? h("code", { text: ` ligne ${s.line}` }) : null,
    h("div", { text: s.label })
  ])));
  flow.steps.forEach(s => reveal(s.node));
  rows.forEach(r => r.classList.remove("step", "step-now", "used", "dep", "sel"));
  requestAnimationFrame(() => { sizeSvg(); clearSvg(); if (autoplay !== false) play(); else goTo(Math.max(0, flow.steps.findIndex(s => s.node === focusPath))); });
}
function goTo(i) {
  if (!flow) return;
  idx = Math.max(0, Math.min(i, flow.steps.length - 1));
  rows.forEach(r => r.classList.remove("step", "step-now", "sel", "used", "dep"));
  clearSvg();
  sizeSvg();
  const items = $("steps").children;
  for (let k = 0; k <= idx; k++) {
    const s = flow.steps[k], r = rows.get(s.node);
    if (r) r.classList.add(k === idx ? "step-now" : "step");
    items[k].className = k === idx ? "now" : "done";
    if (k > 0) {
      const a = anchor(flow.steps[k - 1].node), b = anchor(s.node);
      if (a && b) {
        const p = curve(a, b, 18 + (k % 5) * 12, "flow");
        if (k === idx) animate(p);
        const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
        t.setAttribute("x", String(b.x + 10)); t.setAttribute("y", String(b.y - 6)); t.textContent = String(k + 1);
        $("arrows").append(t);
      }
    }
  }
  for (let k = idx + 1; k < items.length; k++) items[k].className = "";
  const cur = rows.get(flow.steps[idx].node);
  if (cur) cur.scrollIntoView({ block: "nearest", behavior: "smooth" });
  items[idx].scrollIntoView({ block: "nearest" });
}
function animate(p) {
  const len = p.getTotalLength();
  p.style.strokeDasharray = String(len);
  p.style.strokeDashoffset = String(len);
  p.getBoundingClientRect();
  p.style.transition = "stroke-dashoffset .7s ease-out";
  p.style.strokeDashoffset = "0";
}
function play() {
  if (!flow) startFlow(MAP.flows[0].id, null, false);
  if (idx >= flow.steps.length - 1) idx = -1;
  $("play").textContent = "⏸ Pause";
  const tick = () => {
    goTo(idx + 1);
    if (idx >= flow.steps.length - 1) { stop(); return; }
    timer = setTimeout(tick, Number($("speed").value));
  };
  tick();
}
function stop() { clearTimeout(timer); timer = null; $("play").textContent = "▶ Lancer"; }

// ================= Onglets, filtre, démarrage =================
function showTab(id) {
  document.querySelectorAll("[role=tab]").forEach(t => {
    const on = t.id === id;
    t.setAttribute("aria-selected", String(on));
    $(t.getAttribute("aria-controls")).hidden = !on;
  });
  if (id === "t-code") requestAnimationFrame(() => (flow && idx >= 0 ? goTo(idx) : selected && select(selected, false)));
}
function filter(q) {
  q = q.trim().toLowerCase();
  document.querySelectorAll("#tree li[data-path]").forEach(li => {
    const p = li.getAttribute("data-path");
    const isFile = !!MAP.files[p];
    if (!q) { li.classList.remove("hidden"); return; }
    if (isFile) li.classList.toggle("hidden", !p.toLowerCase().includes(q));
  });
  if (q) Object.keys(MAP.files).filter(f => f.toLowerCase().includes(q)).forEach(reveal);
  clearSvg();
}
document.addEventListener("DOMContentLoaded", () => {
  renderDocs();
  buildTree();
  renderFlowButtons();
  document.querySelectorAll("[role=tab]").forEach(t => t.addEventListener("click", () => showTab(t.id)));
  $("play").addEventListener("click", () => (timer ? stop() : play()));
  $("prev").addEventListener("click", () => { stop(); goTo(idx - 1); });
  $("next").addEventListener("click", () => { stop(); goTo(idx + 1); });
  $("filter").addEventListener("input", e => filter(e.target.value));
  $("treeWrap").addEventListener("scroll", () => {}, { passive: true });
  window.addEventListener("resize", () => (flow && idx >= 0 ? goTo(idx) : null));
  if (location.hash === "#code") showTab("t-code");
});
