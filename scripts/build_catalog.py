#!/usr/bin/env python3
"""AppInfos: détecte les dossiers projets et construit une sortie Pages SÛRE.

Utilisation:
  python scripts/build_catalog.py
  python scripts/build_catalog.py --output .site

SECURITE : seuls index.html racine, assets/ du portail, métadonnées
publiques validées et images autorisées sont copiés. Aucun code projet.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[1]
SAFE_IMAGES = {'.png', '.jpg', '.jpeg', '.webp', '.gif'}
CATEGORIES = {'desktop', 'mobile', 'web', 'pwa', 'ia', 'autre'}
ALIAS = {'respapi': 'restapi'}
DEFAULT_EXCLUDED = {'design', 'logos_apps', 'php', 'pwa', 'node_modules',
                    'dist', 'site', '.site', 'archive', 'assets', 'data', 'scripts',
                    'venv', '.venv', '__pycache__', '.github', '.git'}
FIELDS = {'title', 'description', 'category', 'year', 'version', 'visibility',
          'featured', 'technologies', 'demo_url', 'demo_public', 'repo_url',
          'publish', 'cover', 'icon', 'gallery'}


def read_json(path: Path, default):
    if not path.is_file():
        return default
    try:
        return json.loads(path.read_text(encoding='utf-8-sig'))
    except (json.JSONDecodeError, OSError) as exc:
        raise SystemExit(f'JSON invalide dans {path}: {exc}') from exc


def slug(value: str) -> str:
    value = str(value).strip().lower()
    if not re.fullmatch(r'[a-z0-9][a-z0-9_.-]{0,70}', value):
        return ''
    return ALIAS.get(value, value)


def clean_text(value, length=500) -> str:
    return str(value or '').strip()[:length]


def safe_https(value) -> str:
    if not isinstance(value, str):
        return ''
    raw = value.strip()
    parsed = urlparse(raw)
    if parsed.scheme != 'https' or not parsed.netloc or parsed.username or parsed.password:
        return ''
    if any(ch in raw for ch in '\r\n\t<>"\'\\'):
        return ''
    return raw


def is_child(path: Path, parent: Path) -> bool:
    try:
        path.resolve(strict=True).relative_to(parent.resolve(strict=True))
        return True
    except (ValueError, OSError):
        return False


def find_image(directory: Path | None, requested) -> Path | None:
    if not directory or not directory.is_dir() or not requested:
        return None
    requested = str(requested).replace('\\', '/')
    if requested.startswith('/') or '\x00' in requested:
        return None
    # Chemins hérités : « folder/icon.png » -> « icon.png ».
    pieces = Path(requested).parts
    if pieces and pieces[0].casefold() in {directory.name.casefold(), 'respapi', 'resapi'}:
        pieces = pieces[1:]
    if not pieces or any(p in ('..', '.') for p in pieces):
        return None
    candidate = directory.joinpath(*pieces)
    if candidate.is_file() and candidate.suffix.lower() in SAFE_IMAGES and is_child(candidate, directory) and candidate.stat().st_size <= 6_000_000:
        return candidate
    return None


def candidates(directory: Path | None, names: list[str]) -> Path | None:
    if not directory:
        return None
    for filename in names:
        p = find_image(directory, filename)
        if p:
            return p
    return None


def public_images(directory: Path | None, item: dict, legacy: dict, output: Path):
    if not directory or not directory.is_dir():
        return ('', '', [])
    icon = find_image(directory, item.get('icon')) or find_image(directory, legacy.get('icon'))
    cover = find_image(directory, item.get('cover')) or find_image(directory, legacy.get('bg'))
    if not icon:
        icon = candidates(directory, ['icon.png', 'icon.jpg', 'icon.jpeg', 'logo.png', 'logo.jpg', 'assets/icon.png'])
    if not cover:
        cover = candidates(directory, ['cover.webp', 'cover.png', 'cover.jpg', 'dashboard.webp', 'dashboard.png',
                                       'dashboard.JPG', 'dashboard.jpeg', 'screenshot.png', 'preview.png',
                                       'screens/background.png', 'screenshots/cover.png'])
    output_dir = output / 'media' / item['id']

    def copy(path: Path | None, role: str) -> str:
        if not path:
            return ''
        output_dir.mkdir(parents=True, exist_ok=True)
        dest = output_dir / f'{role}{path.suffix.lower()}'
        shutil.copyfile(path, dest)
        return './' + dest.relative_to(output).as_posix()

    icon_url = copy(icon, 'icon')
    cover_url = copy(cover, 'cover')
    gallery = []
    if isinstance(item.get('gallery'), list):
        for ix, path in enumerate(item['gallery'][:8]):
            selected = find_image(directory, path)
            if selected and selected not in (icon, cover):
                gallery.append(copy(selected, f'gallery{ix}'))
    return (icon_url, cover_url, gallery)


def collect(root: Path, out: Path) -> list[dict]:
    config = read_json(root / 'portfolio.config.json', {})
    if not isinstance(config, dict):
        raise SystemExit('portfolio.config.json doit contenir un objet JSON')
    defaults = config.get('defaults', {}) if isinstance(config.get('defaults', {}), dict) else {}
    overrides = config.get('projects', {}) if isinstance(config.get('projects', {}), dict) else {}
    exclude = DEFAULT_EXCLUDED | {str(x).lower() for x in config.get('exclude', [])}

    folders = {}
    for d in sorted(root.iterdir(), key=lambda d: (d.name.casefold(), d.name != d.name.lower())):
        if not d.is_dir() or d.is_symlink() or d.name.startswith('.') or d.name.lower() in exclude:
            continue
        s = slug(d.name)
        if s and s not in folders:
            folders[s] = d

    legacy = {}
    for entry in read_json(root / 'dbapps.json', []):
        if not isinstance(entry, dict):
            continue
        s = slug(entry.get('app', ''))
        if s and s not in legacy:
            legacy[s] = entry

    keys = set(folders) | set(legacy) | {slug(k) for k in overrides}
    keys.discard('')
    result = []
    for key in sorted(keys):
        directory = folders.get(key)
        old = legacy.get(key, {})
        merged = {**defaults}
        # Migration depuis l'ancien dbapps.json : seulement présentation, jamais check.json.
        if old:
            merged.update({
                'title': old.get('title', key), 'description': old.get('description', ''),
                'category': old.get('category', 'autre'), 'version': old.get('version', ''),
                'year': old.get('annee', ''), 'icon': old.get('icon', ''), 'cover': old.get('bg', '')
            })
        if isinstance(overrides.get(key), dict):
            merged.update({k: v for k, v in overrides[key].items() if k in FIELDS})
        if directory:
            meta_path = directory / 'project.json'
            meta = read_json(meta_path, {})
            if not isinstance(meta, dict):
                raise SystemExit(f'{meta_path} doit contenir un objet JSON')
            merged.update({k: v for k, v in meta.items() if k in FIELDS})
        if merged.get('publish') is False:
            continue
        category = str(merged.get('category', 'autre')).strip().lower()
        # Nouveau dossier avec index.html et aucune catégorie déclarée : suggérer Web.
        if category not in CATEGORIES:
            category = 'autre'
        if not old and not (isinstance(overrides.get(key), dict) and 'category' in overrides[key]) and directory and (directory / 'index.html').is_file() and category == 'autre':
            category = 'web'
        visibility = 'public' if merged.get('visibility') == 'public' else 'private'
        year = str(merged.get('year') or '').strip()
        if not re.fullmatch(r'19\d\d|20\d\d|21\d\d', year):
            year = ''
        tech = merged.get('technologies')
        tech = [clean_text(x, 40) for x in tech[:8] if isinstance(x, str)] if isinstance(tech, list) else []
        title = clean_text(merged.get('title') or key.replace('-', ' ').replace('_', ' ').title(), 100)
        item = {
            'id': key,
            'title': title,
            'description': clean_text(merged.get('description'), 600),
            'category': category,
            'year': year,
            'version': clean_text(merged.get('version'), 30),
            'visibility': visibility,
            'featured': merged.get('featured') is True,
            'technologies': tech,
            'demo_url': safe_https(merged.get('demo_url')) if merged.get('demo_public') is True else '',
            'demo_public': merged.get('demo_public') is True,
            'repo_url': safe_https(merged.get('repo_url')) if visibility == 'public' else '',
            'has_index': bool(directory and (directory / 'index.html').is_file()),
        }
        # Ne transmettre aucune autre information, notamment ni code ni secrets.
        icon, cover, gallery = public_images(directory, {**merged, 'id': key}, old, out)
        item.update({'icon': icon, 'cover': cover, 'gallery': gallery})
        result.append(item)
    result.sort(key=lambda p: (-int(p['featured']), -int(p['year'] or 0), p['title'].casefold()))
    return result


def build(out: Path):
    if out.resolve() == ROOT.resolve() or ROOT.resolve() in out.resolve().parents and out.name in {'assets', 'scripts', 'data'}:
        raise SystemExit('Chemin de sortie incorrect : utilisez .site ou un autre dossier distinct.')
    if out.exists():
        shutil.rmtree(out)
    (out / 'assets').mkdir(parents=True)
    (out / 'data').mkdir(parents=True)
    for name in ['app.css', 'app.js', 'favicon.svg']:
        shutil.copy2(ROOT / 'assets' / name, out / 'assets' / name)
    shutil.copy2(ROOT / 'index.html', out / 'index.html')
    (out / '.nojekyll').write_text('', encoding='utf-8')
    projects = collect(ROOT, out)
    payload = json.dumps(projects, ensure_ascii=False, indent=2)
    (out / 'data' / 'projects.json').write_text(payload + '\n', encoding='utf-8')
    # JavaScript data file works even when opening index.html via file:// on Windows.
    (out / 'assets' / 'projects.js').write_text('window.APPINFOS_PROJECTS = ' + payload.replace('<','\\u003c') + ';\n', encoding='utf-8')
    print(f'✅ AppInfos: {len(projects)} projets publiés dans {out}')
    print('🔒 Source de publication filtrée : aucun répertoire de code privé recopié.')
    print('📄 Fiches automatiques: nouveaux dossiers + dbapps.json + project.json facultatifs.')
    for p in projects:
        print(f"  {'★' if p['featured'] else '·'} {p['title']:<25} {p['category']:<8} code {p['visibility']}")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Construit le portfolio AppInfos sans publier les codes source des projets')
    parser.add_argument('--output', default='.site', help='dossier statique à publier (défaut : .site)')
    args = parser.parse_args()
    output = (ROOT / args.output).resolve()
    build(output)
