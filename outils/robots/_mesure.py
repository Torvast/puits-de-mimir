import collections,re
from commun import *
an, L = dernier_millesime('https://www.insee.fr/fr/statistiques/fichier/8595130/prenoms-{a}-nat_csv.zip')
print('AN',an,'lignes',len(L),L[0]); livre=dictionnaire()
per=collections.Counter(); hors=collections.Counter()
form=collections.defaultdict(collections.Counter); ann=collections.defaultdict(collections.Counter)
special=collections.Counter()
for l in L[1:]:
    s,n,p,v,*_=l.split(';'); v=int(v)
    if not p.isdigit(): hors[p]+=v; continue
    if not nu(n): special['vide '+n]+=v; continue
    form[nu(n)][n]+=v; ann[nu(n)][int(p)]+=v
    if 'RARE' in n.upper() or n.startswith('_'): special[n]+=v
print('hors période',hors.most_common(5)); print('spéciaux',special.most_common(10))
print('premières lignes',L[1:4]); 
R=[k for k in form if 'rares' in k]; print('clé rares',R)
def mesure(f,nom):
    T=collections.Counter({k:sum(v for a,v in c.items() if f(a)) for k,c in ann.items()}); tot=sum(T.values()); rar=sum(T[k] for k in R)
    best={k:form[k].most_common(1)[0][0] for k in T}
    ent=sum(T[k] for k in T if k in livre); con=sum(T[k] for k in T if connu(best[k],livre)); par=con-ent
    noms=[k for k in T if T[k]>0 and k not in R]; nc=sum(connu(best[k],livre) for k in noms)
    simp=[k for k in noms if not re.search(r'[- ]',best[k])]; comp=[k for k in noms if re.search(r'[- ]',best[k])]
    s=lambda X:sum(T[k] for k in X)
    tout=sum(T[k] for k in comp if k not in livre and all(nu(m) in livre for m in re.split(r'[-\s]+',best[k]) if m))
    print(f'{nom}: total {tot}; rares {rar} ({100*rar/tot:.2f}%); part affichée {100*con/tot:.2f}; prénom entier {100*ent/tot:.2f}; par un morceau {100*par/tot:.2f} dont tous morceaux connus {100*tout/tot:.2f}; hors rares {100*con/(tot-rar):.2f}; noms distincts {len(noms)} connus {nc} ({100*nc/len(noms):.1f}%); simples {len(simp)} {100*s(simp)/tot:.2f}%, composés {len(comp)} {100*s(comp)/tot:.2f}%')
    return T,best
T,best=mesure(lambda a:True,'depuis 1900'); r,_=mesure(lambda a:a>an-10,'récents')
for d in range(1900,2030,10): mesure(lambda a,d=d:d<=a<d+10,str(d))
for a0 in range(an-9,an+1): mesure(lambda a,d=a0:a==d,str(a0))
mor=[k for k in r if k not in livre and connu(best[k],livre)]
print('par un morceau, partiel:',[(best[k],r[k]) for k in sorted((k for k in mor if not all(nu(m) in livre for m in re.split(r'[-\\s]+',best[k]) if m)),key=lambda k:-r[k])[:40]])
# variantes : prénoms muets à une lettre près d'un prénom connu
mu=[k for k in r if r[k]>=500 and not connu(best[k],livre) and k not in R]
print('muets récents >=500 :',len(mu),sum(r[k] for k in mu)); print([(best[k],r[k]) for k in sorted(mu,key=lambda k:-r[k])[:150]])
print('formes multiples', [(k,dict(form[k])) for k in ('leo','chloe','jeanlouis','raphael','zoe')])
print('EL',form['el'],ann['el'].most_common(6))
