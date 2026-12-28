#!/usr/bin/env python3
"""Recopie sur le site les données lues dans l'artefact (db_get avec as_file).
   python3 -I outils/maj.py DOSSIER_SITE FICHIER [FICHIER...]
   Reconnaît chaque document à sa forme, refuse ce qui est abîmé, d'une autre date plus ancienne ou anormal."""
import json, os, re, sys
site, fichiers = sys.argv[1], sys.argv[2:]
NOM = {'prix': 'prices/current', 'marche': 'prices/market', 'orbes': 'prices/orbes', 'ladder': 'ladder/current'}
def forme(d):
    if not isinstance(d, dict) or not re.match(r'\d{4}-\d\d-\d\dT', str(d.get('updatedAt'))): return
    if isinstance(d.get('uniques'), list) and isinstance(d.get('items'), list) and len(d['uniques']) > 100 and len(d['items']) > 100 and d.get('divine', 0) > 0: return 'marche'
    if 'uniques' not in d and isinstance(d.get('items'), list) and len(d['items']) >= 30 and all('|Currency|' in str(x) for x in d['items']) and d.get('divine', 0) > 0: return 'orbes'
    if isinstance(d.get('asc'), list) and isinstance(d.get('classes'), dict) and len(d['classes']) >= 8: return 'ladder'
    i = d.get('items')
    if isinstance(i, dict) and i.get('divine', 0) > 0 and i.get('chaos', 0) > 0 and all(isinstance(v, (int, float)) for v in i.values()): return 'prix'
faits, bad = {}, 0
for f in fichiers:
    for l in open(f, encoding='utf8'):
        try: x = json.loads(l)
        except ValueError: continue
        d = x.get('data') if isinstance(x, dict) else None
        k = forme(d)
        if k: faits[k] = d
for k in NOM:
    if k not in faits: print(k, ': ABSENT ou anormal, rien écrit'); bad = 1; continue
    p, d = f'{site}/data/{k}.js', faits[k]
    vieux = json.loads(re.match(r'SOE_DATA\("[^"]+",(.*)\);\s*$', open(p, encoding='utf8').read(), re.S)[1])
    if d == vieux: print(k, ': déjà à jour', d['updatedAt']); continue
    if d['updatedAt'] < vieux['updatedAt']: print(k, ': plus ancien que le site, rien écrit'); bad = 1; continue
    s = json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
    open(p, 'w', encoding='utf8', newline='\n').write(f'SOE_DATA({json.dumps(NOM[k])},{s});\n')
    print(k, ': mis à jour', vieux['updatedAt'], '->', d['updatedAt'])
sys.exit(bad)
