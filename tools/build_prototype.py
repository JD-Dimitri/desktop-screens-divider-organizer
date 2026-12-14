"""Génère documents/06-prototype/prototype-dsdo.html : l'interface réelle (app/ui)
en un seul fichier autonome, avec le back-end simulé. S'ouvre hors ligne, y compris
sur téléphone. À relancer après toute modification de app/ui :

    python tools/build_prototype.py
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[1]
UI = ROOT / "app" / "ui"
OUT = ROOT / "documents" / "06-prototype" / "prototype-dsdo.html"

html = (UI / "index.html").read_text(encoding="utf-8")
css = (UI / "styles.css").read_text(encoding="utf-8")
html = html.replace('<link rel="stylesheet" href="styles.css">', "<style>\n" + css + "\n</style>")
for name in ("api.js", "app.js"):
    js = (UI / name).read_text(encoding="utf-8")
    assert "</script" not in js, name
    html = html.replace(f'<script src="{name}" defer></script>', "")
    html = html.replace("</body>", f"<script>\n{js}\n</script>\n</body>")
# Les scripts sont désormais en fin de page : DOMContentLoaded n'est pas encore passé.
html = re.sub(r"<title>(.*?)</title>", r"<title>\1 - prototype</title>", html, count=1)
banner = "<!-- Fichier généré par tools/build_prototype.py : ne pas modifier à la main. -->\n"
OUT.write_text(banner + html, encoding="utf-8")
print(f"{OUT.relative_to(ROOT)} : {OUT.stat().st_size} octets")
