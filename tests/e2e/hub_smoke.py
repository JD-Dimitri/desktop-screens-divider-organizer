"""Test de bout en bout du site DSDO Hub (navigateur réel + API réelle + PostgreSQL réel).

Prérequis : le serveur `dsdo-hub` tourne (HUB_URL, défaut http://127.0.0.1:8080) sur une
base fraîchement créée, et `psql` peut s'y connecter en administrateur (HUB_ADMIN_DB_URL)
pour préparer une licence et un profil, comme le ferait le paiement et l'application.

Usage : python tests/e2e/hub_smoke.py [chemin_vers_chrome] [dossier_captures]
Vérifie : en-têtes de sécurité, inscription, connexion, licences, libération de poste,
profils, export RGPD, suppression du compte, navigation au clavier, affichage mobile,
aucune erreur JavaScript ni violation de la CSP.
"""
import json
import os
import pathlib
import subprocess
import sys
import urllib.request

from playwright.sync_api import expect, sync_playwright

HUB = os.environ.get("HUB_URL", "http://127.0.0.1:8080")
ADMIN_DB = os.environ.get("HUB_ADMIN_DB_URL", "postgres://postgres:postgres@localhost:5432/dsdo_hub_e2e")
chrome = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] else None
captures = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None
EMAIL, PW = "sofia@example.org", "une phrase de passe solide"


def psql(sql):
    subprocess.run(["psql", ADMIN_DB, "-v", "ON_ERROR_STOP=1", "-q", "-c", sql], check=True)


def shot(page, name):
    if captures:
        captures.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(captures / f"hub-{name}.png"), full_page=True)


# 1. En-têtes de sécurité servis avec la page.
with urllib.request.urlopen(HUB + "/") as r:
    h = r.headers
    assert "frame-ancestors 'none'" in h["Content-Security-Policy"], h["Content-Security-Policy"]
    assert h["X-Content-Type-Options"] == "nosniff"
    assert h["Referrer-Policy"] == "no-referrer"
with urllib.request.urlopen(HUB + "/api/v1/sante") as r:
    assert json.load(r)["base"] == "ok"

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
    ctx = browser.new_context(viewport={"width": 1280, "height": 900}, accept_downloads=True)
    page = ctx.new_page()
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.goto(HUB + "/")
    expect(page).to_have_title("DSDO - Rangez votre bureau Windows en zones")
    assert page.locator('meta[name="description"]').get_attribute("content")
    shot(page, "1-vitrine")

    # 2. Inscription : validations du navigateur, puis succès.
    page.click("#lienEspace")
    page.fill("#iEmail", EMAIL)
    page.fill("#iPw", "court")
    page.click("#formInscription button[type=submit]")
    expect(page.locator("#statut")).to_contain_text("12 caractères")
    page.fill("#iPw", PW)
    page.click("#formInscription button[type=submit]")
    expect(page.locator("#statut")).to_contain_text("politique de confidentialité")
    page.check("#iConsent")
    page.click("#formInscription button[type=submit]")
    expect(page.locator("#statut")).to_contain_text("Vous pouvez maintenant vous connecter")

    # Le paiement (hors périmètre) crée une licence ; l'application de bureau active un poste et envoie un profil.
    psql(
        "SET search_path = hub;"
        "INSERT INTO commande (utilisateur_id, montant_centimes, statut, reference_psp)"
        f"  SELECT id, 1900, 'payee', 'pi_e2e' FROM utilisateur WHERE email = '{EMAIL}';"
        "INSERT INTO licence (commande_id, utilisateur_id, cle_hash) SELECT id, utilisateur_id, 'e2e' FROM commande;"
        "INSERT INTO poste (licence_id, empreinte, nom, systeme) SELECT id, 'x', 'PC salon', 'windows' FROM licence;"
        "INSERT INTO profil_synchro (utilisateur_id, nom, document) SELECT id, 'Travail',"
        ' \'{"layouts":[{"name":"Deux colonnes","monitor_key":"*","gap":8,"zones":[]}]}\' FROM utilisateur;'
    )

    # 3. Mauvais mot de passe puis connexion.
    page.fill("#cEmail", EMAIL)
    page.fill("#cPw", "pas le bon mot de passe")
    page.click("#formConnexion button[type=submit]")
    expect(page.locator("#statut")).to_contain_text("incorrect")
    page.fill("#cPw", PW)
    page.click("#formConnexion button[type=submit]")
    expect(page.locator("#moiEmail")).to_have_text(EMAIL)
    expect(page.locator("#deconnecte")).to_be_hidden()  # formulaires masqués une fois connecté
    expect(page.locator("#listeLicences")).to_contain_text("1 / 2 postes")
    expect(page.locator("#listeLicences")).to_contain_text("PC salon")
    shot(page, "2-licences")

    # 4. Libérer le poste.
    page.get_by_role("button", name="Libérer le poste PC salon").click()
    expect(page.locator("#listeLicences")).to_contain_text("0 / 2 postes")

    # 5. Onglets au clavier, profils.
    page.focus("#tab-licences")
    page.keyboard.press("ArrowRight")
    expect(page.locator("#tab-profils")).to_have_attribute("aria-selected", "true")
    expect(page.locator("#pan-profils")).to_be_visible()
    expect(page.locator("#listeProfils")).to_contain_text("Travail")
    page.get_by_role("button", name="Voir").click()
    expect(page.locator("#apercuProfil")).to_contain_text("Deux colonnes")
    shot(page, "3-profils")

    # 6. Export RGPD (fichier JSON téléchargé et lisible).
    page.keyboard.press("End")
    page.click("#tab-compte")
    with page.expect_download() as dl:
        page.click("#btnExport")
    data = json.loads(pathlib.Path(dl.value.path()).read_text(encoding="utf-8"))
    assert data["compte"]["email"] == EMAIL and data["profils"][0]["nom"] == "Travail", data

    # 7. Affichage mobile : pas de débordement horizontal.
    page.set_viewport_size({"width": 375, "height": 800})
    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    assert overflow <= 0, f"débordement horizontal de {overflow} px sur mobile"
    shot(page, "4-mobile-compte")
    page.set_viewport_size({"width": 1280, "height": 900})

    # 8. Suppression du compte : mauvais mot de passe refusé, puis effacement.
    page.fill("#sPw", "faux mot de passe")
    page.click("#formSuppression button[type=submit]")
    expect(page.locator("#statut")).to_contain_text("Mot de passe incorrect")
    page.fill("#sPw", PW)
    page.click("#formSuppression button[type=submit]")
    expect(page.locator("#statut")).to_contain_text("Votre compte a été supprimé")
    expect(page.locator("#deconnecte")).to_be_visible()
    expect(page.locator("#connecte")).to_be_hidden()
    page.fill("#cEmail", EMAIL)
    page.fill("#cPw", PW)
    page.click("#formConnexion button[type=submit]")
    expect(page.locator("#statut")).to_contain_text("incorrect")

    # 9. Pages légales accessibles depuis le pied de page.
    page.click("text=Confidentialité")
    expect(page.locator("h1")).to_have_text("Politique de confidentialité")
    browser.close()

# Les 401 attendus (mauvais mot de passe) apparaissent dans la console comme ressources en échec :
# on ne garde que les vraies erreurs (exceptions JavaScript, CSP).
real = [e for e in errors if "status of 401" not in e and "status of 403" not in e and "status of 400" not in e]
assert not real, real
print("hub_smoke : OK")
