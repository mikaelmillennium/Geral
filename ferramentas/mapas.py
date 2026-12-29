#!/usr/bin/env python3
"""Gera site/mapa.json (contornos) e site/lugares.json (lugares por dia).
Uso: mapas.py PASTA   (ancient.jsonl do OpenBible e ne_10m_{land,lakes,rivers_lake_centerlines}.geojson)"""
import json,sys,collections,pathlib
from shapely.geometry import shape,box
R=pathlib.Path(__file__).resolve().parent.parent;M=pathlib.Path(sys.argv[1])
P=json.load(open(R/'site/plano.json'));cap=collections.defaultdict(list)
for i,(d,ls) in enumerate(P['dias']):
    for b,a,z in ls:
        for c in range(a,z+1): cap[b,c].append(i)
nomes={}
for l in open(R/'ferramentas/lugares.txt'):
    if l[0]!='#' and '=' in l: k,v=l.strip().split('=');nomes[k]=v.split('|')
# ponto do rótulo, onde o ponto da base não fica bem no mapa
POS={'Jordan':(35.56,32.25),'Gilead 1':(35.85,32.3),'Galilee 1':(35.35,32.95),'Moab 1':(35.8,31.3),'Canaan':(35.0,32.2),'Edom':(35.5,30.5),'Ammon':(36.0,31.95),'Great Sea':(33.6,32.4),'Judea 1':(35.05,31.55),'Jabbok':(35.75,32.18),'Arnon':(35.7,31.46),'Lebanon':(35.75,33.8)}
L=[];dias=collections.defaultdict(collections.Counter);vistos=set();fora=[]
for l in open(M/'ancient.jsonl'):
    p=json.loads(l);n=p['friendly_id']
    if n not in nomes: continue
    vistos.add(n);best=None
    for i in p['identifications']:
        s=i['score']['time_total']
        for r in i.get('resolutions',[]):
            if r.get('lonlat') and (best is None or s>best[0]): best=(s,r['lonlat'])
    if not best or best[0]<450: fora.append((n,best));continue
    x,y=POS.get(n) or map(float,best[1].split(','))
    k=len(L);L.append([nomes[n][0],nomes[n][1],round(x,3),round(y,3),int(best[0]<800)])
    for v in p['verses']:
        b,cv=(v['usx'].split(' ')+[''])[:2]
        if ':' in cv and cv.split(':')[0].isdigit():
            for d in cap.get((b,int(cv.split(':')[0])),[]): dias[d][k]+=1
print('não achados',set(nomes)-vistos,'| incertos',fora)
json.dump({'lugares':L,'dias':{str(d):[k for k,_ in c.most_common(9)] for d,c in sorted(dias.items())}},open(R/'site/lugares.json','w'),ensure_ascii=False,separators=(',',':'))
def carrega(n): return [shape(f['geometry']) for f in json.load(open(M/f'ne_10m_{n}.geojson'))['features'] if f['geometry']]
def caminhos(gs,cx,tol,fecha,mn=0):
    out=[]
    for g in gs:
        g=g.buffer(0) if fecha else g
        if not g.intersects(cx): continue
        g=g.intersection(cx).simplify(tol)
        for q in getattr(g,'geoms',[g]):
            if q.is_empty: continue
            if fecha:
                if q.geom_type!='Polygon' or q.area<mn: continue
                ls=[q.exterior,*q.interiors]
            else:
                if q.geom_type!='LineString': continue
                ls=[q]
            for a in ls: out.append([round(v,3) for pt in a.coords for v in pt[:2]])
    return out
G=box(8,10,56,46);S=box(30,26,42,38)
terra,lagos,rios=carrega('land'),carrega('lakes'),carrega('rivers_lake_centerlines')
o={'longe':{'t':caminhos(terra,G,.03,1,.004),'l':caminhos(lagos,G,.02,1,.02),'r':caminhos(rios,G,.03,0)},
   'perto':{'t':caminhos(terra,S,.004,1),'l':caminhos(lagos,S,.004,1),'r':caminhos(rios,S,.005,0)}}
json.dump(o,open(R/'site/mapa.json','w'),separators=(',',':'))
n=[len(v) for v in dias.values()]
print(len(L),'lugares;',len(dias),'dias com lugar;',sum(x>=2 for x in n),'com 2+')
