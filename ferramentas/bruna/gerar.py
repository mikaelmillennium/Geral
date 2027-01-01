"""Monta wix/bruna.json: o plano, os versiculos, as curiosidades extras e os lugares do app da Bruna.
Uso: python3 ferramentas/bruna/gerar.py PASTA   (PASTA com o ancient.jsonl do OpenBible)
Le leituras.txt (texto tirado do PDF do plano), versiculos.txt e curiosidades.txt desta pasta."""
import collections, datetime, json, pathlib, re, sys
A = pathlib.Path(__file__).resolve().parent
R = A.parent.parent
le = lambda n: json.loads((R / 'site' / n).read_text())
P, IMG, LUG = le('plano.json'), le('imagens.json'), le('lugares.json')
cap = {c: q for c, _, q in P['livros']}
nome = {n: c for c, n, _ in P['livros']} | {'Oséias': 'HOS', 'Miquéias': 'MIC', 'Cânticos': 'SNG'}

# 1. Plano
dias = []
for l in (A / 'leituras.txt').read_text().splitlines():
    d, m, t = re.fullmatch(r'(\d\d)/(\d\d) (.+)', l).groups()
    rs = [re.fullmatch(r'(.+?)(?: (\d+)(?:-(\d+))?)?', x) for x in t.split('; ')]
    dia = f'2027-{m}-{d}'
    if all(r[1] in nome for r in rs):
        dias.append([dia, [[nome[r[1]], int(r[2] or 1), int(r[3] or r[2] or cap[nome[r[1]]])] for r in rs]])
    else:
        dias.append([dia, [], t])
assert [d[0] for d in dias] == [(datetime.date(2027, 1, 1) + datetime.timedelta(i)).isoformat() for i in range(365)]
caps = lambda d: [(b, c) for b, a, z in d[1] for c in range(a, z + 1)]
lidos = collections.Counter(x for d in dias for x in caps(d))
assert lidos == collections.Counter((b, c) for b in cap for c in range(1, cap[b] + 1)), 'a Biblia inteira, uma vez cada capitulo'
assert [d[0] for d in dias if not d[1]] == ['2027-12-31']

# 2. Versiculo do dia: o ja escolhido que cai na leitura, ou o de versiculos.txt
novos = {}
for l in (A / 'versiculos.txt').read_text().splitlines():
    d, b, c, a, z = re.fullmatch(r'(\d{4}) (\S+) (\d+):(\d+)(?:-(\d+))?', l).groups()
    novos[f'{d[:2]}-{d[2:]}'] = [b, int(c), int(a)] + ([int(z)] if z else [])
versos, usados = {}, set()
for d in dias:
    k = d[0][5:]
    velhos = [v for v in P['versos'].values() if (v[0], v[1]) in caps(d)]
    assert bool(velhos) != (k in novos), (k, velhos)
    versos[k] = velhos[0] if velhos else novos[k]
    assert not d[1] or tuple(versos[k][:2]) in caps(d), k

# 3. Curiosidades que faltavam
foto = {f['f']: f for f in IMG if 'f' in f}
extras = []
for l in (A / 'curiosidades.txt').read_text().splitlines():
    if l[0] == '#':
        continue
    ref, n, t, x = l.split('|')
    b, c, v = re.fullmatch(r'(\S+) (\d+):(\d+)', ref).groups()
    e = dict(b=b, c=int(c), v=int(v), t=t, x=x)
    if n != '-':
        i = foto[n + '.webp']
        e |= {k: i[k] for k in ('f', 'w', 'h', 'a', 'l', 'p')}
    extras.append(e)
tem = {(f['b'], f['c']) for f in IMG}
novas = {(f['b'], f['c']) for f in extras}
sem = [d[0] for d in dias if d[1] and not any(x in tem or x in novas for x in caps(d))]
sobra = [x for x in novas if any(x in caps(d) and any(y in tem for y in caps(d)) for d in dias)]
assert not sem and not sobra, (sem, sobra)

# 4. Lugares do mapa: mesma conta de mapas.py, conferida contra o lugares.json da igreja
nomes = {}
for l in open(R / 'ferramentas/lugares.txt'):
    if l[0] != '#' and '=' in l:
        k, v = l.strip().split('=')
        nomes[k] = v.split('|')


def lugares(plano):
    onde = collections.defaultdict(list)
    for i, d in enumerate(plano):
        for x in caps(d):
            onde[x].append(i)
    conta, k = collections.defaultdict(collections.Counter), 0
    for l in open(pathlib.Path(sys.argv[1]) / 'ancient.jsonl'):
        p = json.loads(l)
        if p['friendly_id'] not in nomes:
            continue
        s = [i['score']['time_total'] for i in p['identifications'] for r in i.get('resolutions', []) if r.get('lonlat')]
        if not s or max(s) < 450:
            continue
        for v in p['verses']:
            b, cv = (v['usx'].split(' ') + [''])[:2]
            if ':' in cv and cv.split(':')[0].isdigit():
                for i in onde.get((b, int(cv.split(':')[0])), []):
                    conta[i][k] += 1
        k += 1
    return {str(d): [x for x, _ in c.most_common(9)] for d, c in sorted(conta.items())}


igreja = lugares(P['dias'])
dif = [d for d in LUG['dias'] if igreja.get(d) != LUG['dias'][d]]
assert not dif and len(igreja) == len(LUG['dias']), (len(dif), [(d, igreja.get(d), LUG['dias'][d]) for d in dif[:4]])
L = lugares(dias)
(R / 'wix/bruna.json').write_text(json.dumps({'plano': {**P, 'dias': dias, 'versos': versos}, 'extras': extras, 'lugares': {**LUG, 'dias': L}}, ensure_ascii=False, separators=(',', ':')))
print(len(dias) - 1, 'leituras;', len(novos), 'versiculos novos;', len(extras), 'curiosidades novas;', len(L), 'dias com mapa')
