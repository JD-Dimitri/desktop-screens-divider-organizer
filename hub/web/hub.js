// DSDO Hub - script du site (aucune dépendance, aucun innerHTML avec des données).
//
// Sécurité :
// - le jeton d'accès est gardé en mémoire seulement (variable `jeton`) : il disparaît à la
//   fermeture ou au rechargement de l'onglet, et aucun autre script ne peut le lire dans
//   localStorage. Contrepartie assumée : il faut se reconnecter après un rechargement.
// - toutes les données affichées passent par textContent (pas d'interprétation HTML : pas de XSS).
// - les validations ci-dessous sont un confort : le serveur revalide tout.
"use strict";

(function () {
  const API = "/api/v1";
  let jeton = null;

  const $ = (id) => document.getElementById(id);

  /** Crée un élément avec du texte (jamais de HTML). */
  function el(tag, attrs, ...children) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") e.className = v;
      else if (k === "on") for (const [ev, fn] of Object.entries(v)) e.addEventListener(ev, fn);
      else e.setAttribute(k, v);
    }
    for (const c of children) e.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return e;
  }

  function statut(message, type) {
    const s = $("statut");
    s.textContent = message;
    s.className = "status " + (type || "");
  }

  /** Appel de l'API REST ; lève une Error portant le détail renvoyé (problem+json). */
  async function api(method, chemin, corps, entetes) {
    const headers = Object.assign({ Accept: "application/json" }, entetes || {});
    if (jeton) headers.Authorization = "Bearer " + jeton;
    if (corps !== undefined) headers["Content-Type"] = "application/json";
    const res = await fetch(API + chemin, {
      method,
      headers,
      body: corps === undefined ? undefined : JSON.stringify(corps),
      credentials: "omit",
    });
    const texte = await res.text();
    const donnees = texte ? JSON.parse(texte) : null;
    if (!res.ok) {
      if (res.status === 401 && jeton) deconnecter("Session expirée : reconnectez-vous.");
      const err = new Error((donnees && (donnees.detail || donnees.title)) || "Erreur " + res.status);
      err.status = res.status;
      throw err;
    }
    return donnees;
  }

  /** Exécute une action asynchrone et affiche son erreur éventuelle (aucune promesse orpheline). */
  function garde(fn) {
    return (ev) => {
      if (ev) ev.preventDefault();
      Promise.resolve()
        .then(() => fn(ev))
        .catch((e) => statut(e.message, "err"));
    };
  }

  function dateFr(iso) {
    if (!iso) return "-";
    const d = new Date(iso);
    return isNaN(d) ? iso : d.toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
  }

  // ------------------------------------------------------------------ connexion / inscription

  function champ(form, nom) {
    return form.elements.namedItem(nom);
  }

  function verifierEmail(input) {
    const ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.value.trim());
    input.setAttribute("aria-invalid", ok ? "false" : "true");
    if (!ok) throw new Error("Adresse e-mail invalide.");
  }

  async function connexion(form) {
    verifierEmail(champ(form, "email"));
    const r = await api("POST", "/auth/connexion", {
      email: champ(form, "email").value,
      mot_de_passe: champ(form, "mot_de_passe").value,
    });
    jeton = r.jeton;
    form.reset();
    await afficherEspace();
    statut("Connexion réussie.", "ok");
  }

  async function inscription(form) {
    verifierEmail(champ(form, "email"));
    const pw = champ(form, "mot_de_passe");
    if (pw.value.length < 12) {
      pw.setAttribute("aria-invalid", "true");
      throw new Error("Le mot de passe doit contenir au moins 12 caractères.");
    }
    pw.setAttribute("aria-invalid", "false");
    if (!champ(form, "consentement").checked) throw new Error("Veuillez accepter la politique de confidentialité.");
    const r = await api("POST", "/auth/inscription", {
      email: champ(form, "email").value,
      mot_de_passe: pw.value,
      consentement: true,
    });
    form.reset();
    statut(r.message + " Vous pouvez maintenant vous connecter.", "ok");
    $("cEmail").focus();
  }

  function deconnecter(message) {
    jeton = null;
    $("connecte").hidden = true;
    $("deconnecte").hidden = false;
    statut(message || "Vous êtes déconnecté.", "");
  }

  // ------------------------------------------------------------------ espace connecté

  async function afficherEspace() {
    const moi = await api("GET", "/moi");
    $("moiEmail").textContent = moi.email;
    $("compteEmail").textContent = moi.email;
    $("compteCree").textContent = dateFr(moi.cree_le);
    $("deconnecte").hidden = true;
    $("connecte").hidden = false;
    await Promise.all([chargerLicences(), chargerProfils()]);
  }

  async function chargerLicences() {
    const { licences } = await api("GET", "/licences");
    const zone = $("listeLicences");
    zone.replaceChildren();
    if (!licences.length) {
      zone.append(el("p", { class: "muted" }, "Aucune licence pour le moment."));
      return;
    }
    for (const l of licences) {
      const postes = el("ul", { "aria-label": "Postes activés" });
      for (const p of l.postes) {
        postes.append(
          el(
            "li",
            {},
            el("span", {}, p.nom + " (" + p.systeme + ") - vu le " + dateFr(p.vu_le)),
            el(
              "button",
              {
                type: "button",
                "aria-label": "Libérer le poste " + p.nom,
                on: {
                  click: garde(async () => {
                    await api("DELETE", "/licences/" + l.id + "/postes/" + p.id);
                    statut("Poste « " + p.nom + " » libéré.", "ok");
                    await chargerLicences();
                  }),
                },
              },
              "Libérer"
            )
          )
        );
      }
      if (!l.postes.length) postes.append(el("li", {}, el("span", { class: "muted" }, "Aucun poste activé.")));
      zone.append(
        el(
          "article",
          { class: "panel licence" },
          el("h3", {}, "Licence n° " + l.id + " "),
          el("p", {},
            el("span", { class: "pill " + (l.statut === "active" ? "active" : "") }, l.statut),
            " " + l.postes.length + " / " + l.postes_max + " postes · " +
              (l.expire_le ? "expire le " + l.expire_le : "perpétuelle")),
          postes
        )
      );
    }
  }

  async function chargerProfils() {
    const { profils } = await api("GET", "/profils");
    const corps = $("listeProfils");
    corps.replaceChildren();
    $("apercuProfil").hidden = true;
    if (!profils.length) {
      corps.append(el("tr", {}, el("td", { colspan: "5", class: "muted" }, "Aucun profil synchronisé.")));
      return;
    }
    for (const p of profils) {
      const chemin = "/profils/" + encodeURIComponent(p.nom);
      corps.append(
        el(
          "tr",
          {},
          el("th", { scope: "row" }, p.nom),
          el("td", {}, String(p.dispositions)),
          el("td", {}, String(p.version)),
          el("td", {}, dateFr(p.modifie_le)),
          el(
            "td",
            {},
            el("button", { type: "button", on: { click: garde(async () => {
              const r = await api("GET", chemin);
              const pre = $("apercuProfil");
              pre.textContent = JSON.stringify(r.document, null, 2);
              pre.hidden = false;
            }) } }, "Voir"),
            " ",
            el("button", { type: "button", class: "danger", on: { click: garde(async () => {
              await api("DELETE", chemin);
              statut("Profil « " + p.nom + " » supprimé.", "ok");
              await chargerProfils();
            }) } }, "Supprimer")
          )
        )
      );
    }
  }

  async function exporter() {
    const donnees = await api("GET", "/moi/export");
    const blob = new Blob([JSON.stringify(donnees, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = el("a", { href: url, download: "dsdo-mes-donnees.json" });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    statut("Export téléchargé.", "ok");
  }

  async function supprimerCompte(form) {
    await api("DELETE", "/moi", { mot_de_passe: champ(form, "mot_de_passe").value });
    form.reset();
    deconnecter("Votre compte a été supprimé.");
  }

  // ------------------------------------------------------------------ onglets accessibles

  function initOnglets() {
    const onglets = Array.from(document.querySelectorAll('[role="tab"]'));
    const choisir = (cible) => {
      for (const t of onglets) {
        const actif = t === cible;
        t.setAttribute("aria-selected", String(actif));
        t.tabIndex = actif ? 0 : -1;
        $(t.getAttribute("aria-controls")).hidden = !actif;
      }
      cible.focus();
    };
    onglets.forEach((t, i) => {
      t.addEventListener("click", () => choisir(t));
      t.addEventListener("keydown", (e) => {
        const n = onglets.length;
        if (e.key === "ArrowRight") choisir(onglets[(i + 1) % n]);
        else if (e.key === "ArrowLeft") choisir(onglets[(i - 1 + n) % n]);
        else if (e.key === "Home") choisir(onglets[0]);
        else if (e.key === "End") choisir(onglets[n - 1]);
        else return;
        e.preventDefault();
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("formConnexion").addEventListener("submit", garde((e) => connexion(e.target)));
    $("formInscription").addEventListener("submit", garde((e) => inscription(e.target)));
    $("formSuppression").addEventListener("submit", garde((e) => supprimerCompte(e.target)));
    $("btnDeconnexion").addEventListener("click", () => deconnecter());
    $("btnExport").addEventListener("click", garde(exporter));
    initOnglets();
  });
})();
