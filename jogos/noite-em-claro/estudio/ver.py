import sys; from pecas import *
n=0
for k,f in M.items():
    p=Peca(sum(map(ord,k))); 
    try: f(p); r=p.junta(); n+=len(r[0]); 
    except Exception as e: import traceback; print('ERRO',k); traceback.print_exc(limit=-3)
print(len(M),n)
