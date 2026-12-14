"""Génère documents/15-explorateur-code/data.js à partir du dépôt RÉEL.

- Arborescence : fichiers suivis par Git (et nouveaux fichiers non ignorés).
- Rôles : tools/code_map/descriptions.json (tout fichier/dossier doit être décrit).
- Liens « utilise / utilisé par » : détectés automatiquement dans le code
  (mod/use Rust, include_str!, dépendances Cargo, src/href HTML, objets globaux JS,
  commandes Tauri appelées depuis le JavaScript, chemins cités dans les scripts).
- Parcours fléchés : chaque étape doit pointer vers un fichier existant contenant
  encore le symbole indiqué ; sinon la génération échoue.

Usage : python tools/build_code_map.py          (régénère)
        python tools/build_code_map.py --check  (CI : échoue si non à jour ou incohérent)
"""
import fnmatch
import json
import pathlib
import posixpath
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
DESC = ROOT / "tools" / "code_map" / "descriptions.json"
OUT = ROOT / "documents" / "15-explorateur-code" / "data.js"
TEXT_EXT = {".lock", ".yaml", ".sh", ".txt", ".svg", ".rs", ".js", ".html", ".css", ".toml", ".json", ".py", ".yml", ".sql", ".md"}
PSEUDO = {
    "@user": "Utilisateur (souris, clavier, développeur)",
    "@windows": "Windows : user32, DWM, explorer.exe (hors dépôt)",
    "@sqlite": "Fichier dsdo.sqlite dans %APPDATA% (hors dépôt)",
    "@navigateur": "Navigateur du client (site du Hub)",
    "@postgres": "Serveur PostgreSQL 16, schéma hub (hors dépôt)",
}


def repo_files():
    out = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard"],
        cwd=ROOT, capture_output=True, text=True, check=True,
    ).stdout.split("\n")
    found = {f for f in out if f and (ROOT / f).is_file()}
    found.add(OUT.relative_to(ROOT).as_posix())  # le fichier généré fait partie de l'arbre, même avant sa création
    return sorted(found)


def describe(path, table):
    if path in table:
        return table[path]
    for pat, text in table.items():
        if "*" in pat and fnmatch.fnmatch(path, pat):
            return text
    return None


def kind_of(path):
    p = path.lower()
    if p.startswith("documents/"):
        return "doc"
    if p.endswith((".png", ".ico", ".jpg")):
        return "image"
    if p.endswith((".rs",)):
        return "rust"
    if p.endswith((".js", ".html", ".css")):
        return "web"
    if p.endswith(".sql"):
        return "sql"
    if p.endswith((".py",)):
        return "script"
    return "config"


def rust_crate_src(path):
    m = re.match(r"(crates/[^/]+|app/src-tauri)/", path)
    return f"{m.group(1)}/src" if m else None


def detect_edges(files, texts, commands):
    fileset = set(files)
    folders = {posixpath.dirname(f) for f in files} - {""}
    allpaths = sorted(fileset | folders, key=len, reverse=True)
    edges = set()

    def add(a, b, kind, detail=""):
        if a != b and (b in fileset or b in folders):
            edges.add((a, b, kind, detail))

    crate_src = {"dsdo_core": "crates/dsdo-core/src", "dsdo_platform": "crates/dsdo-platform/src",
                 "dsdo_app_lib": "app/src-tauri/src"}
    for f, t in texts.items():
        d = posixpath.dirname(f)
        if f.endswith(".rs"):
            for m in re.finditer(r"^\s*(?:pub\s+)?mod\s+(\w+)\s*;", t, re.M):
                add(f, posixpath.join(d, m.group(1) + ".rs"), "déclare le module")
            cut = t.find("#[cfg(test)]")
            for m in re.finditer(r"\b(crate|dsdo_core|dsdo_platform|dsdo_app_lib)::(\w+)", t):
                src = rust_crate_src(f) if m.group(1) == "crate" else crate_src[m.group(1)]
                if not src:
                    continue
                target = f"{src}/{m.group(2)}.rs"
                kind = "importe (tests)" if 0 <= cut < m.start() else "importe"
                add(f, target if target in fileset else f"{src}/lib.rs", kind, m.group(2))
            for m in re.finditer(r'include_str!\("([^"]+)"\)', t):
                add(f, posixpath.normpath(posixpath.join(d, m.group(1))), "inclut")
        if f.endswith("Cargo.toml"):
            for m in re.finditer(r'path\s*=\s*"([^"]+)"', t):
                add(f, posixpath.normpath(posixpath.join(d, m.group(1), "Cargo.toml")), "dépend de")
        if f.endswith(".html"):
            for m in re.finditer(r'(?:src|href)="([^"#:?]+)"', t):
                add(f, posixpath.normpath(posixpath.join(d, m.group(1))), "charge")
        if f.endswith(".json"):
            for m in re.finditer(r'"(\.\./[^"]+)"', t):
                add(f, posixpath.normpath(posixpath.join(d, m.group(1))), "désigne")
        if f.endswith(".js"):
            for m in re.finditer(r'\b(?:call|invoke)\(\s*"(\w+)"', t):
                if m.group(1) in commands:
                    add(f, "app/src-tauri/src/lib.rs", "appelle la commande", m.group(1))
        # Chemins du dépôt cités en toutes lettres (scripts, CI, documentation…)
        for p in allpaths:
            if "/" in p and p in t:
                add(f, p, "mentionne")
    # Objets globaux JavaScript : window.X = … défini dans un fichier, utilisé ailleurs
    js = {f: t for f, t in texts.items() if f.endswith(".js")}
    for f, t in js.items():
        for name in set(re.findall(r"window\.(\w+)\s*=", t)):
            for g, u in js.items():
                if g != f and posixpath.dirname(g) == posixpath.dirname(f) and re.search(rf"\b{name}\b", u):
                    add(g, f, "utilise l'objet", name)
    return sorted(edges)


def build():
    desc = json.loads(DESC.read_text(encoding="utf-8"))
    files = repo_files()
    errors = []
    texts = {}
    for f in files:
        if pathlib.Path(f).suffix in TEXT_EXT and not f.endswith("15-explorateur-code/data.js"):
            texts[f] = (ROOT / f).read_text(encoding="utf-8", errors="replace")
    commands = set(re.findall(r"#\[tauri::command\]\s*fn\s+(\w+)", texts.get("app/src-tauri/src/lib.rs", "")))

    file_info = {}
    for f in files:
        role = describe(f, desc["files"])
        if role is None:
            errors.append(f"fichier non décrit : {f}")
        lines = texts[f].count("\n") + 1 if f in texts else None
        size = (ROOT / f).stat().st_size if (ROOT / f).exists() else 0
        if f == OUT.relative_to(ROOT).as_posix():
            lines, size = None, 0  # taille non figée : sinon le fichier dépendrait de lui-même
        file_info[f] = {"role": role or "(non décrit)", "kind": kind_of(f), "lines": lines, "size": size}
    folders = sorted({posixpath.dirname(f) or "." for f in files})
    folder_info = {}
    for d in folders:
        parts = d.split("/") if d != "." else ["."]
        for i in range(1, len(parts) + 1):
            sub = "/".join(parts[:i])
            if sub not in folder_info:
                role = desc["folders"].get(sub)
                if role is None:
                    errors.append(f"dossier non décrit : {sub}")
                folder_info[sub] = role or "(non décrit)"
    for key in desc["files"]:
        if "*" not in key and key not in file_info:
            errors.append(f"description d'un fichier qui n'existe plus : {key}")

    for doc in desc["documents"]:
        if doc["path"] not in file_info:
            errors.append(f"document introuvable : {doc['path']}")

    flows = []
    for fl in desc["flows"]:
        steps = []
        for i, s in enumerate(fl["steps"]):
            node = s["node"]
            line = None
            if node in PSEUDO:
                pass
            elif node not in file_info:
                errors.append(f"parcours « {fl['title']} », étape {i + 1} : fichier introuvable {node}")
            elif s.get("symbol"):
                text = texts.get(node, "")
                pos = text.find(s["symbol"])
                if pos < 0:
                    errors.append(f"parcours « {fl['title']} », étape {i + 1} : « {s['symbol']} » absent de {node}")
                else:
                    line = text.count("\n", 0, pos) + 1
            steps.append({**s, "line": line})
        flows.append({**fl, "steps": steps})

    edges = [{"from": a, "to": b, "kind": k, "detail": d} for a, b, k, d in detect_edges(files, texts, commands)]
    data = {
        "pseudo": PSEUDO,
        "files": file_info,
        "folders": folder_info,
        "edges": edges,
        "documents": desc["documents"],
        "flows": flows,
        "commands": sorted(commands),
    }
    js = ("/* Fichier GÉNÉRÉ par tools/build_code_map.py à partir du dépôt : ne pas modifier à la main. */\n"
          "window.CODE_MAP = " + json.dumps(data, ensure_ascii=False, indent=1, sort_keys=True) + ";\n")
    return js, errors


def main():
    js, errors = build()
    if errors:
        print("Incohérences :", *errors, sep="\n - ")
        sys.exit(1)
    if "--check" in sys.argv:
        current = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
        if current != js:
            print(f"{OUT.relative_to(ROOT)} n'est pas à jour : lancez python tools/build_code_map.py")
            sys.exit(1)
        print("Explorateur de code : à jour, tous les fichiers décrits, tous les parcours valides.")
        return
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(js, encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)} : {len(js)} octets")


if __name__ == "__main__":
    main()
