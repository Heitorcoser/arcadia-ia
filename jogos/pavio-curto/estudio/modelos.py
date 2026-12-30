"""Esculpe tudo de novo: python3 modelos.py [bichos] [coisas]"""
import sys
from formas import grava
so = sys.argv[1:] or ['bichos', 'coisas']
if 'bichos' in so:
    from bichos import BICHOS
    M, X = {}, {'bichos': {}}
    for k, f in BICHOS.items():
        m, X['bichos'][k] = f(); M.update({k+'.'+a: b for a, b in m.items()})
    grava('../dados/bichos.bin', M, X)
if 'coisas' in so:
    from coisas import M; print({k: len(m['i']) for k, m in M.items()}); grava('../dados/coisas.bin', M, {})
