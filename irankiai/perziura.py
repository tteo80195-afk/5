"""Trumpa teiginių apžvalga: python3 irankiai/perziura.py sukciai [bendra ...]"""
import sys, yaml
B = {'patikrinta': 'OK', 'is_istraukos': 'IS', 'nepatikrinta': 'NE'}
for s in sys.argv[1:]:
    for t in yaml.safe_load(open(f'duomenys/teiginiai/{s}.yaml')):
        k = t.get('terminas'); k = f" [{k['kiek']} {k['vienetas']}]" if k else ''
        c = '' if t.get('citata') else ' (be citatos)'
        print(f"{B[t['busena']]}{c} {t['id']}{k}: {t['teiginys']} «{t.get('aktas') or t.get('nuoroda')}, {t.get('straipsnis') or ''}» {('// ' + t['pastaba']) if t.get('pastaba') else ''}")
