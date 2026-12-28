#!/usr/bin/env python3
"""Test automatique du générateur, sans navigateur ni réseau."""
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

source = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as temp:
    root = Path(temp)
    for name in ('index.html', 'dbapps.json', 'category.json', 'portfolio.config.json'):
        shutil.copy2(source / name, root / name)
    for name in ('app.css', 'app.js', 'favicon.svg'):
        (root / 'assets').mkdir(exist_ok=True)
        shutil.copy2(source / 'assets' / name, root / 'assets' / name)
    (root / 'scripts').mkdir()
    shutil.copy2(source / 'scripts' / 'build_catalog.py', root / 'scripts' / 'build_catalog.py')
    # Test : dossier contenant une démo, un code CONFIDENTIEL et une image.
    private = root / 'mon_projet_confidentiel'
    private.mkdir()
    (private / 'index.html').write_text('<h1>Interne</h1>', encoding='utf-8')
    (private / 'api_secret.py').write_text('PASSWORD = "TOP_SECRET"', encoding='utf-8')
    (private / 'icon.png').write_bytes(b'\x89PNG\r\n\x1a\n' + b'x' * 30)
    (private / 'project.json').write_text(json.dumps({
        'title': 'Projet confidentiel',
        'description': 'Exemple de fiche publique, source privée.',
        'category': 'desktop',
        'visibility': 'private',
        'demo_url': 'https://example.org/private/',
        'demo_public': False,
        'year': '2026'
    }), encoding='utf-8')
    res = subprocess.run([sys.executable, str(root / 'scripts' / 'build_catalog.py'), '--output', '.site'], capture_output=True, text=True)
    assert res.returncode == 0, res.stderr + '\n' + res.stdout
    out = root / '.site'
    catalog = json.loads((out / 'data' / 'projects.json').read_text(encoding='utf-8'))
    p = next(p for p in catalog if p['id'] == 'mon_projet_confidentiel')
    assert p['has_index'] is True
    assert p['visibility'] == 'private' and p['demo_url'] == '' and p['repo_url'] == ''
    assert (out / 'media' / p['id'] / 'icon.png').is_file()
    assert not (out / 'mon_projet_confidentiel').exists()
    assert not list(out.rglob('*.py'))
    assert not list(out.rglob('project.json'))
    assert not list(out.rglob('check.json'))
    assert 'TOP_SECRET' not in '\n'.join(f.read_text(encoding='utf-8', errors='replace') for f in out.rglob('*.js'))
    assert (out / 'assets' / 'projects.js').is_file()
    assert (out / 'index.html').is_file()
    print('✅ Test réussi : découverte de projet, index détecté, source non publiée, liens privés bloqués.')
