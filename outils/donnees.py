#!/usr/bin/env python3
"""Écrit une donnée du site : python donnees.py CLE FICHIER.json DOSSIER_SITE
   CLE : prix, marche, orbes, ladder ou stuff. Un fichier data/*.js est lisible en ligne comme en double-cliquant sur index.html."""
import json, os, sys
cle, f, site = sys.argv[1:4]
C = {'prix': 'prices/current', 'marche': 'prices/market', 'orbes': 'prices/orbes', 'ladder': 'ladder/current', 'stuff': 'ladder/stuff'}
d = json.load(open(f, encoding='utf8'))
VERIF = {'prix': lambda: d['items']['divine'] > 0 and d['updatedAt'], 'marche': lambda: d['uniques'] and d['items'] and d['updatedAt'], 'orbes': lambda: d['items'] and d['divine'] > 0 and d['updatedAt'], 'ladder': lambda: d['asc'] and d['classes'] and d['updatedAt'], 'stuff': lambda: d['joueurs']}
try: ok = VERIF[cle]()
except Exception: ok = False
if not ok: sys.exit(f'{f} ne ressemble pas à « {cle} » : rien écrit')
os.makedirs(f'{site}/data', exist_ok=True)
s = json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
open(f'{site}/data/{cle}.js', 'w', encoding='utf8', newline='\n').write(f'SOE_DATA({json.dumps(C[cle])},{s});\n')
print(cle, 'écrit,', os.path.getsize(f'{site}/data/{cle}.js'), 'octets')
