"""Test de bout en bout du tableau agile (documents/03-tableau-agile).

Usage : python tests/e2e/board_smoke.py [chemin_vers_chrome]
Vérifie : toutes les cartes de data.js s'affichent, le filtre par sprint fonctionne,
les cartes du sprint 5 (Hub) sont présentes, aucune erreur JavaScript.
"""
import pathlib
import re
import sys

from playwright.sync_api import expect, sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
BOARD = ROOT / "documents" / "03-tableau-agile"
expected = len(re.findall(r'\{ id: "US-', (BOARD / "data.js").read_text(encoding="utf-8")))
chrome = sys.argv[1] if len(sys.argv) > 1 else None
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 950})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto((BOARD / "index.html").as_uri())
    expect(page.locator("#stats")).to_contain_text(f"{expected} cartes")
    assert page.locator("article.card").count() == expected
    page.select_option("#fSprint", "S5")
    expect(page.locator("article.card").first).to_be_visible()
    assert page.locator("article.card").count() >= 7, page.locator("article.card").count()
    expect(page.locator("#view")).to_contain_text("Hub : site web")
    browser.close()
assert not errors, errors
print(f"Tableau agile : OK ({expected} cartes)")
