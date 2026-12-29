#!/usr/bin/env python3
"""Monta site/imagens.json e site/img/dia/ a partir de oqueeisso.txt.
Uso: imagens.py PASTA   (obj.json, info.json, escolha.json e obj/*.img baixados da Wikimedia Commons)"""
import json,re,sys,pathlib,urllib.parse
from PIL import Image,ImageOps
R=pathlib.Path(__file__).resolve().parent.parent;M=pathlib.Path(sys.argv[1]);D=R/'site/img/dia';D.mkdir(parents=True,exist_ok=True)
le=lambda n:json.load(open(M/n)) if (M/n).exists() else {}
obj,info,esc=le('obj.json'),le('info.json'),le('escolha.json')
LIVRE=re.compile(r'^(CC BY|CC0|Public domain|No restrictions|PDM)',re.I)
out=[];falta=[];usados=set()
for l in open(R/'ferramentas/oqueeisso.txt'):
    if l[0]=='#' or '|' not in l: continue
    ref,_,art,t,x=l.rstrip('\n').split('|');b,c,v=re.match(r'(\S+) (\d+):(\d+)',ref).groups()
    i=info.get(art) if art in esc else obj.get(art);src=M/'obj'/(re.sub(r'\W+','_',art)+'.img')
    if not i or not src.exists() or not LIVRE.match(i['l'] or ''): falta.append((ref,art,(i or {}).get('l')));continue
    n=re.sub(r'\W+','-',art.encode('ascii','ignore').decode().lower()).strip('-')+'.webp'
    if n not in usados:
        im=ImageOps.exif_transpose(Image.open(src))
        if im.mode in('RGBA','LA','P'):
            im=im.convert('RGBA');f=Image.new('RGBA',im.size,'#FFFFFF');im=Image.alpha_composite(f,im)
        im=im.convert('RGB');im.thumbnail((900,900));im.save(D/n,quality=74,method=6);usados.add(n)
    w,h=Image.open(D/n).size
    out.append(dict(b=b,c=int(c),v=int(v),f=n,w=w,h=h,t=t,x=x,a=re.sub(r'\s+',' ',i['a']).strip(),l=i['l'],p='https://commons.wikimedia.org/wiki/File:'+urllib.parse.quote(i['f'].replace(' ','_'))))
# Curiosidades sem foto propria: usam uma imagem ja existente ou so texto.
for l in open(R/'ferramentas/curiosidades.txt'):
    if l[0]=='#' or '|' not in l: continue
    ref,_,n,t,x=l.rstrip('\n').split('|');b,c,v=re.match(r'(\S+) (\d+):(\d+)',ref).groups();e=dict(b=b,c=int(c),v=int(v),t=t,x=x)
    if n!='-':
        i=next(i for i in out if i['f']==n+'.webp');e|={k:i[k] for k in('f','w','h','a','l','p')}
    out.append(e)
for f in D.glob('*.webp'):
    if f.name not in usados: f.unlink()
json.dump(out,open(R/'site/imagens.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(out),'figuras;',len(usados),'imagens;',sum(f.stat().st_size for f in D.glob('*'))//1024,'KB; faltam',len(falta));print(falta[:60])
