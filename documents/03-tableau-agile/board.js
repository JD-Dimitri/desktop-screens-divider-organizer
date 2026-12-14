/* Tableau agile DSDO : vues Tableau / Backlog / Sprints / Cérémonies / DoR-DoD.
 * Aucune donnée n'est injectée en HTML (textContent uniquement).
 */
"use strict";
const KEY = "dsdo-board-" + window.BOARD_DATA.version;
let data = load();
let view = "board";

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.cards) return s; } catch (_) { /* on repart des données de référence */ }
  return JSON.parse(JSON.stringify(window.BOARD_DATA));
}
const save = () => localStorage.setItem(KEY, JSON.stringify(data));
const $ = s => document.querySelector(s);
function h(tag, attrs, kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  (kids || []).forEach(k => k && e.append(k));
  return e;
}
const epic = id => data.epics.find(e => e.id === id) || { title: "?", color: "#999" };
const sprint = id => data.sprints.find(s => s.id === id) || { name: "-" };
const colTitle = id => (data.columns.find(c => c.id === id) || {}).title || id;

function filtered() {
  const s = $("#fSprint").value, e = $("#fEpic").value, t = $("#fText").value.toLowerCase();
  return data.cards.filter(c => (!s || c.sprint === s) && (!e || c.epic === e) &&
    (!t || (c.id + " " + c.title + " " + c.story).toLowerCase().includes(t)));
}

function stats(cards) {
  const tot = cards.reduce((a, c) => a + Number(c.pts), 0);
  const done = cards.filter(c => c.col === "done").reduce((a, c) => a + Number(c.pts), 0);
  return { tot, done, pct: tot ? Math.round(done * 100 / tot) : 0 };
}

function move(card, dir) {
  const i = data.columns.findIndex(c => c.id === card.col);
  const n = data.columns[i + dir];
  if (n) { card.col = n.id; save(); render(); }
}

function cardEl(c) {
  const el = h("article", { class: "card", draggable: "true", tabindex: "0", "aria-label": `${c.id} ${c.title}, ${c.pts} points` }, [
    h("div", { class: "meta" }, [h("span", { text: c.id + " · " + sprint(c.sprint).name.split(" - ")[0] }), h("span", { class: "pts", text: String(c.pts) })]),
    h("div", { class: "t", text: c.title }),
    h("div", { class: "meta" }, [h("span", { text: epic(c.epic).title })]),
    c.proof ? h("div", { class: "proof", text: "Preuve : " + c.proof }) : null,
    h("div", { class: "moves" }, [
      h("button", { type: "button", text: "◀", "aria-label": "Colonne précédente", onclick: e => { e.stopPropagation(); move(c, -1); } }),
      h("button", { type: "button", text: "▶", "aria-label": "Colonne suivante", onclick: e => { e.stopPropagation(); move(c, 1); } })
    ])
  ]);
  el.style.borderLeftColor = epic(c.epic).color;
  el.addEventListener("dragstart", e => e.dataTransfer.setData("text/plain", c.id));
  el.addEventListener("click", () => edit(c));
  el.addEventListener("keydown", e => { if (e.key === "Enter") edit(c); });
  return el;
}

function renderBoard(cards) {
  return h("div", { class: "board" }, data.columns.map(col => {
    const list = cards.filter(c => c.col === col.id);
    const pts = list.reduce((a, c) => a + Number(c.pts), 0);
    const el = h("section", { class: "col", "aria-label": col.title }, [
      h("h2", {}, [h("span", { text: col.title }), h("span", { text: `${list.length} · ${pts} pts` })]),
      ...list.map(cardEl)
    ]);
    el.addEventListener("dragover", e => { e.preventDefault(); el.classList.add("over"); });
    el.addEventListener("dragleave", () => el.classList.remove("over"));
    el.addEventListener("drop", e => {
      e.preventDefault(); el.classList.remove("over");
      const c = data.cards.find(x => x.id === e.dataTransfer.getData("text/plain"));
      if (c) { c.col = col.id; save(); render(); }
    });
    return el;
  }));
}

function renderBacklog(cards) {
  const rows = [...cards].sort((a, b) => a.sprint.localeCompare(b.sprint) || a.id.localeCompare(b.id));
  return h("table", {}, [
    h("thead", {}, [h("tr", {}, ["ID", "Titre et récit", "Critères d'acceptation", "Epic", "Sprint", "Pts", "État"].map(t => h("th", { scope: "col", text: t })))]),
    h("tbody", {}, rows.map(c => h("tr", {}, [
      h("td", { text: c.id }),
      h("td", {}, [h("strong", { text: c.title }), h("div", { text: c.story })]),
      h("td", {}, [h("ul", {}, (c.ac || []).map(a => h("li", { text: a })))]),
      h("td", { text: epic(c.epic).title }), h("td", { text: sprint(c.sprint).name }),
      h("td", { text: String(c.pts) }), h("td", { text: colTitle(c.col) })
    ])))
  ]);
}

function renderSprints() {
  return h("div", {}, data.sprints.map(s => {
    const st = stats(data.cards.filter(c => c.sprint === s.id));
    const bar = h("div", { class: "bar", role: "progressbar", "aria-valuenow": String(st.pct), "aria-valuemin": "0", "aria-valuemax": "100" }, [h("span")]);
    bar.firstChild.style.width = st.pct + "%";
    return h("section", { class: "sprint" }, [
      h("h3", { text: `${s.name} (${s.status})` }),
      h("p", { text: `Objectif : ${s.goal}` }),
      h("p", { text: `Du ${s.start} au ${s.end} · ${st.done}/${st.tot} points faits (${st.pct} %)` }),
      bar
    ]);
  }));
}

function renderCeremonies() {
  return h("table", {}, [
    h("thead", {}, [h("tr", {}, ["Date", "Cérémonie / événement", "Notes"].map(t => h("th", { scope: "col", text: t })))]),
    h("tbody", {}, data.ceremonies.map(c => h("tr", {}, [h("td", { text: c.date }), h("td", { text: c.type }), h("td", { text: c.note })])))
  ]);
}

function renderRules() {
  const list = items => h("ul", {}, items.map(t => h("li", { text: t })));
  return h("div", { class: "doc" }, [
    h("h2", { text: "Definition of Ready (une carte peut entrer dans un sprint si…)" }),
    list(["Récit au format « En tant que… je veux… afin de… »", "Critères d'acceptation testables", "Estimée en points (suite de Fibonacci)", "Dépendances identifiées", "Maquette disponible si interface"]),
    h("h2", { text: "Definition of Done (une carte est « Fait » si…)" }),
    list(["Code relu, formaté (rustfmt), sans avertissement clippy", "Tests unitaires/fonctionnels écrits et verts en CI", "Aucune faille connue (cargo audit vert)", "Accessibilité vérifiée pour l'interface", "Documentation et BILAN_BASCULE_HORS_LIMITE.md mis à jour", "Poussé sur une branche, CI verte"]),
    h("h2", { text: "Échelle des points" }),
    list(["1-2 : quelques heures, rien d'inconnu", "3 : une journée", "5 : 2-3 jours, un peu d'inconnu", "8 : une semaine, à découper si possible", "13 : trop gros → découper en plusieurs récits"])
  ]);
}

function render() {
  const cards = filtered();
  const st = stats(cards);
  $("#stats").textContent = `${cards.length} cartes · ${st.done}/${st.tot} pts faits (${st.pct} %)`;
  const v = { board: () => renderBoard(cards), backlog: () => renderBacklog(cards), sprints: renderSprints, ceremonies: renderCeremonies, rules: renderRules }[view]();
  $("#view").replaceChildren(v);
}

function fillSelect(sel, items, withEmpty) {
  sel.replaceChildren(...(withEmpty ? [h("option", { value: "", text: withEmpty })] : []), ...items.map(([v, t]) => h("option", { value: v, text: t })));
}

let editing = null;
// Attention : form.id / form.title désignent les attributs du formulaire, pas les champs.
const F = name => document.getElementById("cardForm").elements.namedItem(name);
function edit(card) {
  editing = card;
  const c = card || { id: "US-" + (Math.max(0, ...data.cards.map(x => Number(x.id.slice(3)) || 0)) + 1), title: "", story: "", ac: [], pts: 3, col: "backlog", sprint: data.sprints[data.sprints.length - 1].id, epic: data.epics[0].id, proof: "" };
  F("id").value = c.id; F("title").value = c.title; F("story").value = c.story; F("ac").value = (c.ac || []).join("\n");
  F("pts").value = String(c.pts); F("col").value = c.col; F("sprint").value = c.sprint; F("epic").value = c.epic; F("proof").value = c.proof || "";
  $("#delBtn").hidden = !card;
  $("#dlg").showModal();
}

function init() {
  $("#ver").textContent = "état au " + data.version;
  fillSelect($("#fSprint"), data.sprints.map(s => [s.id, s.name]), "Tous");
  fillSelect($("#fEpic"), data.epics.map(e => [e.id, e.title]), "Toutes");
  fillSelect(F("col"), data.columns.map(c => [c.id, c.title]));
  fillSelect(F("sprint"), data.sprints.map(s => [s.id, s.name]));
  fillSelect(F("epic"), data.epics.map(e => [e.id, e.title]));
  ["#fSprint", "#fEpic", "#fText"].forEach(s => $(s).addEventListener("input", render));
  document.querySelectorAll("[role=tab]").forEach(t => t.addEventListener("click", () => {
    view = t.dataset.view;
    document.querySelectorAll("[role=tab]").forEach(x => x.setAttribute("aria-selected", String(x === t)));
    render();
  }));
  $("#addCard").addEventListener("click", () => edit(null));
  $("#export").addEventListener("click", () => {
    const a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })), download: "dsdo-tableau-agile.json" });
    a.click();
  });
  $("#reset").addEventListener("click", () => { localStorage.removeItem(KEY); data = load(); render(); });
  $("#dlg").addEventListener("close", () => {
    const v = $("#dlg").returnValue;
    if (v === "delete" && editing) data.cards = data.cards.filter(c => c !== editing);
    if (v === "save") {
      const c = { id: F("id").value.trim(), title: F("title").value.trim(), story: F("story").value.trim(), ac: F("ac").value.split("\n").map(s => s.trim()).filter(Boolean),
        pts: Number(F("pts").value), col: F("col").value, sprint: F("sprint").value, epic: F("epic").value, proof: F("proof").value.trim() };
      if (editing) Object.assign(editing, c); else data.cards.push(c);
    }
    save(); render();
  });
  render();
}
document.addEventListener("DOMContentLoaded", init);
