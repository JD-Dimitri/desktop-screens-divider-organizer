/* DSDO - accès au back-end.
 * Dans l'application : commandes Tauri (Rust).
 * Dans un simple navigateur : back-end simulé (prototype / démo), données en localStorage.
 */
"use strict";

(function () {
  const tauri = window.__TAURI__ && window.__TAURI__.core;

  if (tauri) {
    window.DSDO_API = { invoke: (cmd, args) => tauri.invoke(cmd, args || {}), simulated: false };
    return;
  }

  // ---------- Back-end simulé ----------
  const PALETTE = ["#4F7CFF", "#22B07D", "#F2A93B", "#E5546C", "#8E6CF0", "#1FB5C9", "#C97B2A", "#6B7A90"];
  const PRESETS = [["cols2", "2 colonnes"], ["cols3", "3 colonnes"], ["rows2", "2 lignes"],
    ["grid4", "Grille 2 × 2"], ["grid6", "Grille 2 × 3"], ["priority", "Prioritaire (centre + côtés)"]];

  function grid(name, key, rows, cols) {
    const zones = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      zones.push({ id: null, name: "Zone " + (i + 1), kind: "mixed", color: PALETTE[i % 8],
        rect: { x: c / cols, y: r / rows, w: 1 / cols, h: 1 / rows } });
    }
    return { id: null, name, monitor_key: key, gap: 8, zones };
  }
  function priority(name, key) {
    const spec = [["Gauche haut", 0, 0, .2, .5], ["Gauche bas", 0, .5, .2, .5], ["Principale", .2, 0, .6, 1],
      ["Droite haut", .8, 0, .2, .5], ["Droite bas", .8, .5, .2, .5]];
    return { id: null, name, monitor_key: key, gap: 8,
      zones: spec.map((s, i) => ({ id: null, name: s[0], kind: "mixed", color: PALETTE[i], rect: { x: s[1], y: s[2], w: s[3], h: s[4] } })) };
  }
  function preset(id, key) {
    const label = (PRESETS.find(p => p[0] === id) || [])[1];
    if (!label) throw "préréglage inconnu : " + id;
    return { cols2: () => grid(label, key, 1, 2), cols3: () => grid(label, key, 1, 3), rows2: () => grid(label, key, 2, 1),
      grid4: () => grid(label, key, 2, 2), grid6: () => grid(label, key, 2, 3), priority: () => priority(label, key) }[id]();
  }

  const MONITORS = [
    { key: "\\\\.\\DISPLAY1", name: "Écran principal", bounds: { x: 0, y: 0, w: 1920, h: 1080 }, work_area: { x: 0, y: 0, w: 1920, h: 1040 }, scale: 1, primary: true },
    { key: "\\\\.\\DISPLAY2", name: "Écran secondaire", bounds: { x: 1920, y: 0, w: 2560, h: 1440 }, work_area: { x: 1920, y: 0, w: 2560, h: 1400 }, scale: 1.25, primary: false }
  ];
  const ICONS = ["Corbeille", "Projets/", "Factures/", "Rapport annuel.pdf", "Devis client.docx", "vacances.jpg",
    "capture.png", "Chrome.lnk", "Visual Studio Code.lnk", "archives-2025.zip", "démo.mp4"];
  const EXT = { shortcut: ["lnk", "url", "exe"], document: ["pdf", "doc", "docx", "txt", "xlsx", "csv", "md"],
    image: ["png", "jpg", "jpeg", "gif", "webp", "svg"], video: ["mp4", "mkv", "mov", "avi"], audio: ["mp3", "wav", "flac"],
    archive: ["zip", "rar", "7z", "gz"] };
  function category(n) {
    if (n.endsWith("/")) return "folder";
    const m = /\.([^.]+)$/.exec(n); if (!m) return "other";
    const e = m[1].toLowerCase();
    for (const k in EXT) if (EXT[k].includes(e)) return k;
    return "other";
  }

  const KEY = "dsdo-demo-v1";
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.profiles) return s; } catch (_) { /* données corrompues : on repart de zéro */ }
    const p = { id: 1, name: "Par défaut", active: true, layouts: [priority("Prioritaire", "*")] };
    return { seq: 2, profiles: [p], wrules: { 1: [] }, irules: { 1: [
      { id: null, category: "shortcut", name_equals: null, zone_index: 0 }, { id: null, category: "folder", name_equals: null, zone_index: 1 },
      { id: null, category: "document", name_equals: null, zone_index: 3 }, { id: null, category: "image", name_equals: null, zone_index: 4 },
      { id: null, category: "other", name_equals: null, zone_index: 1 }] }, snapshots: [] };
  }
  let db = load();
  const save = () => localStorage.setItem(KEY, JSON.stringify(db));
  const active = () => { const p = db.profiles.find(p => p.active); if (!p) throw "aucun profil actif"; return p; };
  const clone = o => JSON.parse(JSON.stringify(o));

  function validate(p) {
    if (!p.name || !p.name.trim()) throw "le nom ne peut pas être vide";
    const keys = new Set();
    p.layouts.forEach(l => {
      if (keys.has(l.monitor_key)) throw "une seule disposition par écran";
      keys.add(l.monitor_key);
      l.zones.forEach((z, i) => {
        const r = z.rect, e = 1e-9;
        if (!(r.w > 0 && r.h > 0 && r.x >= -e && r.y >= -e && r.x + r.w <= 1 + e && r.y + r.h <= 1 + e)) throw "la zone " + i + " sort de l'écran";
        if (!/^#[0-9a-fA-F]{6}$/.test(z.color)) throw "couleur invalide";
      });
    });
  }
  function layoutFor(p, key) { return p.layouts.find(l => l.monitor_key === key) || p.layouts.find(l => l.monitor_key === "*"); }

  function previewIcons() {
    const p = active(), mon = MONITORS[0], l = layoutFor(p, mon.key), rules = db.irules[p.id] || [];
    const wa = mon.work_area, cw = 76, ch = 86, per = l.zones.map(() => []);
    ICONS.forEach((n, i) => {
      const lname = n.replace(/\/$/, "").toLowerCase();
      let r = rules.find(r => r.name_equals && r.name_equals.toLowerCase() === lname)
        || rules.find(r => !r.name_equals && r.category === category(n))
        || rules.find(r => !r.name_equals && r.category === "other");
      if (r && l.zones[r.zone_index] && l.zones[r.zone_index].kind !== "windows") per[r.zone_index].push({ i, n });
    });
    const out = [];
    per.forEach((list, z) => {
      const zr = l.zones[z].rect, g = l.gap / 2;
      const rx = wa.x + Math.round(zr.x * wa.w) + g, ry = wa.y + Math.round(zr.y * wa.h) + g;
      const rw = Math.round(zr.w * wa.w) - 2 * g, rh = Math.round(zr.h * wa.h) - 2 * g;
      const rows = Math.max(0, Math.floor(rh / ch)), cols = Math.max(0, Math.floor(rw / cw)), cap = rows * cols;
      list.sort((a, b) => (b.n.endsWith("/") - a.n.endsWith("/")) || a.n.localeCompare(b.n));
      list.forEach((it, k) => {
        if (k < cap) out.push({ index: it.i, x: rx + Math.floor(k / rows) * cw, y: ry + (k % rows) * ch, zone_index: z, overflow: false });
        else out.push({ index: it.i, x: rx + rw - cw, y: ry + rh - ch, zone_index: z, overflow: true });
      });
    });
    return out;
  }

  const handlers = {
    overview: () => ({ demo: true, monitors: MONITORS, profiles: clone(db.profiles), active_id: active().id, presets: PRESETS }),
    preset: a => preset(a.id, a.monitorKey),
    save_profile: a => {
      const p = clone(a.profile); validate(p);
      if (p.id) { const i = db.profiles.findIndex(x => x.id === p.id); if (i < 0) throw "profil introuvable"; p.active = db.profiles[i].active; db.profiles[i] = p; }
      else { if (db.profiles.some(x => x.name === p.name)) throw "ce nom de profil existe déjà"; p.id = db.seq++; p.active = false; db.profiles.push(p); db.wrules[p.id] = []; db.irules[p.id] = []; }
      save(); return p.id;
    },
    delete_profile: a => { db.profiles = db.profiles.filter(p => p.id !== a.id); if (!db.profiles.some(p => p.active) && db.profiles[0]) db.profiles[0].active = true; save(); },
    activate_profile: a => { db.profiles.forEach(p => { p.active = p.id === a.id; }); save(); },
    window_rules: () => clone(db.wrules[active().id] || []),
    save_window_rules: a => { a.rules.forEach(r => { if (!r.exe_pattern && !r.title_contains) throw "une règle doit avoir un exécutable ou un titre"; }); db.wrules[active().id] = a.rules; save(); },
    icon_rules: () => clone(db.irules[active().id] || []),
    save_icon_rules: a => { db.irules[active().id] = a.rules; save(); },
    arrange_windows: () => ({ applied: (db.wrules[active().id] || []).filter(r => r.enabled).length, failed: ["mode démo : aucune vraie fenêtre déplacée"] }),
    snap_foreground: () => { throw "mode démo : pas de fenêtre active"; },
    preview_icons: () => previewIcons(),
    arrange_icons: a => {
      const plan = previewIcons();
      db.snapshots.unshift({ id: Date.now(), label: a.label, taken_at: new Date().toISOString(), positions: ICONS.map((n, i) => [n, 20, 20 + 90 * i]) });
      db.snapshots = db.snapshots.slice(0, 20); save();
      return { applied: plan.length, failed: [] };
    },
    snapshots: () => clone(db.snapshots),
    restore_snapshot: a => { const s = db.snapshots.find(s => s.id === a.id); if (!s) throw "instantané introuvable"; return { applied: s.positions.length, failed: [] }; }
  };

  window.DSDO_API = {
    simulated: true,
    invoke(cmd, args) {
      return new Promise((resolve, reject) => {
        try {
          const h = handlers[cmd];
          if (!h) throw "commande inconnue : " + cmd;
          resolve(h(args || {}));
        } catch (e) { reject(String(e)); }
      });
    }
  };
})();
