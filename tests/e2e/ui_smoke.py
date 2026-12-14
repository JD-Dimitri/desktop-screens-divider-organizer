"""Test fonctionnel de bout en bout de l'interface DSDO (back-end simulé).

Usage : python tests/e2e/ui_smoke.py [chemin_vers_chrome] [dossier_captures]
Prérequis : pip install playwright  (navigateur : Chrome/Chromium déjà installé).
Scénario : chargement, préréglage, ajout/édition/déplacement clavier d'une zone,
enregistrement, règles de fenêtres, aperçu et rangement des icônes, historique,
contrôle d'injection HTML (XSS) dans un nom de zone.
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parents[2]
import os
UI = (ROOT / (os.environ.get("DSDO_UI") or "app/ui/index.html")).as_uri()
chrome = sys.argv[1] if len(sys.argv) > 1 else None
shots = pathlib.Path(sys.argv[2]) if len(sys.argv) > 2 else None

errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 800})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(UI)
    expect(page.locator("#demoBadge")).to_be_visible()
    expect(page.locator(".zone")).to_have_count(5)  # profil par défaut : préréglage « Prioritaire »
    if shots:
        page.screenshot(path=str(shots / "01-zones.png"))

    # Préréglage 2 × 2 puis ajout d'une zone
    page.select_option("#presetSelect", "grid4")
    page.click("#applyPresetBtn")
    expect(page.locator(".zone")).to_have_count(4)
    page.click("#addZoneBtn")
    expect(page.locator(".zone")).to_have_count(5)

    # Nom malveillant : doit rester du texte
    page.fill("#zoneName", "<img src=x onerror=alert(1)>")
    expect(page.locator(".zone img")).to_have_count(0)
    page.fill("#zoneName", "Musique")

    # Déplacement au clavier (accessibilité)
    z = page.locator(".zone").nth(4)
    z.focus()
    before = page.locator("#zoneCoords").inner_text()
    page.keyboard.press("ArrowRight")
    page.locator(".zone").nth(4).focus()
    page.keyboard.press("Shift+ArrowDown")
    assert page.locator("#zoneCoords").inner_text() != before, "la zone n'a pas bougé"

    page.click("#saveLayoutBtn")
    expect(page.locator("#toast")).to_contain_text("Disposition enregistrée")
    page.reload()
    expect(page.locator(".zone")).to_have_count(5)
    expect(page.locator(".zone").nth(4)).to_contain_text("Musique")

    # Règles de fenêtres : une règle vide est refusée, une règle valide est enregistrée
    page.click("#tab-wrules")
    page.click("#addWRuleBtn")
    page.click("#saveWRulesBtn")
    expect(page.locator("#toast")).to_contain_text("exécutable ou un titre")
    page.locator("#wrulesBody tr input").nth(1).fill("chrome*.exe")
    page.click("#saveWRulesBtn")
    expect(page.locator("#toast")).to_contain_text("enregistrées")
    if shots:
        page.screenshot(path=str(shots / "02-regles.png"))

    # Icônes : aperçu, rangement, historique
    page.click("#tab-zones")
    page.click("#previewIconsBtn")
    expect(page.locator(".icon-dot").first).to_be_visible()
    if shots:
        page.screenshot(path=str(shots / "03-apercu-icones.png"))
    page.click("#arrangeIconsBtn")
    expect(page.locator("#toast")).to_contain_text("icône(s) rangée(s)")
    page.click("#tab-history")
    expect(page.locator("#snapshotList li")).to_have_count(1)
    page.click("#snapshotList button")
    expect(page.locator("#toast")).to_contain_text("remise(s) en place")

    # Profils
    page.click("#newProfileBtn")
    expect(page.locator("#profileSelect option")).to_have_count(2)
    browser.close()

assert not errors, f"erreurs JavaScript : {errors}"
print("UI smoke test : OK")
