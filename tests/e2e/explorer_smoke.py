"""Test de bout en bout du document explicatif interactif (documents/15-explorateur-code).

Usage : python tests/e2e/explorer_smoke.py [chemin_vers_chrome]
Vérifie : boîte d'explication d'un document, arborescence, panneau de dossier,
liens « utilisé par », tracé fléché complet d'un parcours, aucune erreur JavaScript.
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parents[2]
URL = (ROOT / "documents" / "15-explorateur-code" / "index.html").as_uri()
chrome = sys.argv[1] if len(sys.argv) > 1 else None
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 950})
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL)
    docs = page.locator("#docList li")
    assert docs.count() >= 15, docs.count()
    page.get_by_role("button", name="07 · Données").click()
    expect(page.locator("#docWhat")).not_to_be_empty()
    page.click("#docLocate")  # bascule vers l'arborescence sur ce document
    expect(page.locator(".row.sel")).to_contain_text("README.md")

    def open_folder(path):
        btn = page.locator(f'li[data-path="{path}"] > button')
        if btn.get_attribute("aria-expanded") != "true":
            btn.click()
        else:
            btn.click()  # referme puis rouvre : le clic sélectionne aussi le dossier
            btn.click()
        expect(btn).to_have_attribute("aria-expanded", "true")

    open_folder("crates")
    open_folder("crates/dsdo-core")
    expect(page.locator("#details")).to_contain_text("Ce dossier est utilisé par")

    open_folder("crates/dsdo-core/src")
    page.locator('li[data-path="crates/dsdo-core/src/store.rs"] > button').click()
    expect(page.locator("#details")).to_contain_text("Utilisé par")
    assert page.locator(".arrows path.use").count() > 0, "aucun lien « utilisé par » dessiné"

    page.select_option("#speed", "900")
    page.locator("#flowList button").first.click()
    n = page.locator("#steps li").count()
    expect(page.locator("#steps li").nth(n - 1)).to_have_class("now", timeout=n * 1500 + 5000)
    assert page.locator(".arrows path.flow").count() >= n - 3, "tracé fléché incomplet"

    # Parcours web du Hub : navigateur → API → PostgreSQL (nœuds hors dépôt compris).
    page.get_by_role("button", name="Se connecter au Hub").click()
    n = page.locator("#steps li").count()
    assert n >= 10, n
    expect(page.locator("#steps li").nth(n - 1)).to_have_class("now", timeout=n * 1500 + 5000)
    expect(page.locator("#steps")).to_contain_text("Argon2id")
    expect(page.locator('.row.pseudo').filter(has_text="PostgreSQL")).to_be_visible()
    browser.close()

assert not errors, f"erreurs JavaScript : {errors}"
print("Explorateur : OK")
