"""Gera site/plano.json e site/biblia/*.json.

Uso: python3 ferramentas/gerar.py PASTA_USFM
PASTA_USFM = conteúdo de https://ebible.org/Scriptures/porbr2018_usfm.zip (Bíblia Livre, CC BY 3.0 BR)
O plano vem de ferramentas/plano-2027.txt, extraído do PDF "AVANCO 2027 Leitura Biblica".
"""
import calendar, collections, glob, json, os, re, sys

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LIVROS = [l.split(':') for l in '''GEN:Gênesis EXO:Êxodo LEV:Levítico NUM:Números DEU:Deuteronômio JOS:Josué JDG:Juízes RUT:Rute 1SA:1_Samuel 2SA:2_Samuel 1KI:1_Reis 2KI:2_Reis 1CH:1_Crônicas 2CH:2_Crônicas EZR:Esdras NEH:Neemias EST:Ester JOB:Jó PSA:Salmos PRO:Provérbios ECC:Eclesiastes SNG:Cânticos ISA:Isaías JER:Jeremias LAM:Lamentações EZK:Ezequiel DAN:Daniel HOS:Oseias JOL:Joel AMO:Amós OBA:Obadias JON:Jonas MIC:Miqueias NAM:Naum HAB:Habacuque ZEP:Sofonias HAG:Ageu ZEC:Zacarias MAL:Malaquias MAT:Mateus MRK:Marcos LUK:Lucas JHN:João ACT:Atos ROM:Romanos 1CO:1_Coríntios 2CO:2_Coríntios GAL:Gálatas EPH:Efésios PHP:Filipenses COL:Colossenses 1TH:1_Tessalonicenses 2TH:2_Tessalonicenses 1TI:1_Timóteo 2TI:2_Timóteo TIT:Tito PHM:Filemom HEB:Hebreus JAS:Tiago 1PE:1_Pedro 2PE:2_Pedro 1JN:1_João 2JN:2_João 3JN:3_João JUD:Judas REV:Apocalipse'''.split()]
NOMES = {c: n.replace('_', ' ') for c, n in LIVROS}
CODIGO = {n: c for c, n in NOMES.items()}
MESES = 'JANEIRO FEVEREIRO MARÇO ABRIL MAIO JUNHO JULHO AGOSTO SETEMBRO OUTUBRO NOVEMBRO DEZEMBRO'.split()


def biblia(pasta):
    caps = {}
    for cod in NOMES:
        arq, = glob.glob(os.path.join(pasta, f'*-{cod}porbr2018.usfm'))
        t = open(arq, encoding='utf-8-sig').read()
        t = re.sub(r'\\f .*?\\f\*|\\rq .*?\\rq\*|\\x .*?\\x\*', '', t, flags=re.S)
        assert '*' not in t.replace('\\add*', ''), cod
        t = re.sub(r'\\add (.*?)\\add\*', lambda m: '*' + m[1].strip() + '*' + (' ' if m[1].endswith(' ') else ''), t, flags=re.S)
        livro = []
        for bloco in re.split(r'\\c (\d+)', t)[1:][1::2]:
            cap = {'v': []}
            for marca, resto in re.findall(r'\\(d|v|p)\b([^\\]*)', bloco):
                resto = re.sub(r'\s+', ' ', resto).strip()
                if marca == 'd' and resto:
                    cap['t'] = resto
                elif marca == 'v':
                    n, _, txt = resto.partition(' ')
                    cap['v'].append([n, re.sub(r' ([,.;:?!])', r'\1', txt.strip())])
                elif marca == 'p' and resto:
                    raise SystemExit(f'texto solto em {cod}: {resto[:60]}')
            assert cap['v'], cod
            livro.append(cap)
        assert not re.search(r'\\', json.dumps(livro, ensure_ascii=False).replace('\\"', '')), cod
        caps[cod] = len(livro)
        json.dump(livro, open(f'{RAIZ}/site/biblia/{cod}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return caps


def plano(caps):
    oracao, dias, mes = {}, {}, None
    for l in open(f'{RAIZ}/ferramentas/plano-2027.txt', encoding='utf-8').read().replace('\f', '').splitlines():
        m = re.match(r'(\S+) ORAÇÃO (.+)', l)
        if m and m[1] in MESES:
            mes = MESES.index(m[1]) + 1
            oracao[mes] = m[2].strip()
            continue
        m = re.match(r'(\d+) (.+)', l.strip())
        if not m or not mes or int(m[1]) > 31:
            continue
        leitura = []
        for parte in m[2].split(' / '):
            r = re.fullmatch(r'(.+?) (\d+)(?: (?:a|e) (\d+))?', parte.strip())
            if not r or r[1] not in CODIGO:
                leitura = None
                break
            leitura.append([CODIGO[r[1]], int(r[2]), int(r[3] or r[2])])
        if leitura is None:
            print('linha ignorada:', l)
            continue
        chave = f'2027-{mes:02d}-{int(m[1]):02d}'
        assert chave not in dias, chave
        dias[chave] = leitura
    esperado = [f'2027-{m:02d}-{d:02d}' for m in range(1, 13) for d in range(1, calendar.monthrange(2027, m)[1] + 1)]
    assert sorted(dias) == esperado, set(esperado) ^ set(dias)
    vistos = collections.defaultdict(list)
    for d, ls in sorted(dias.items()):
        for b, a, z in ls:
            assert 1 <= a <= z <= caps[b], (d, b, a, z)
            for c in range(a, z + 1):
                vistos[b, c].append(d)
    for b in caps:
        for c in range(1, caps[b] + 1):
            if len(vistos[b, c]) != 1:
                print('ATENÇÃO', NOMES[b], c, vistos[b, c] or 'fora do plano')
    json.dump({'livros': [[c, NOMES[c], caps[c]] for c in NOMES], 'oracao': [oracao[m] for m in range(1, 13)], 'dias': [[d, dias[d]] for d in esperado]},
              open(f'{RAIZ}/site/plano.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(len(dias), 'dias;', sum(caps.values()), 'capítulos')


plano(biblia(sys.argv[1]))
