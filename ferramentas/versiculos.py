"""Junta ferramentas/versiculos.txt (MMDD LIVRO cap:verso) a site/plano.json. Rode depois de gerar.py."""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
P = json.loads((R / 'site/plano.json').read_text())
P['versos'] = {}
for (d, partes), l in zip(P['dias'], (R / 'ferramentas/versiculos.txt').read_text().splitlines(), strict=True):
    dia, b, c, a, z = re.fullmatch(r'(\d{4}) (\S+) (\d+):(\d+)(?:-(\d+))?', l.strip()).groups()
    assert d[5:].replace('-', '') == dia and any(b == x and i <= int(c) <= f for x, i, f in partes), l
    P['versos'][d[5:]] = [b, int(c), int(a)] + ([int(z)] if z else [])
(R / 'site/plano.json').write_text(json.dumps(P, ensure_ascii=False, separators=(',', ':')))
print(len(P['versos']), 'versiculos')
