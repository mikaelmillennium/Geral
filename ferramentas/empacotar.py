"""Junta site/ em um arquivo so, para a pagina /avanco-app do Wix.
Uso: python3 ferramentas/empacotar.py
Le wix/imagens-wix.json (nome da imagem -> endereco no Wix), se existir.
Gera wix/public/avanco-app.js."""
import base64, json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
S = R / 'site'
le = lambda n: (S / n).read_text(encoding='utf-8')
def uri(n):
    tipo = {'webp': 'image/webp', 'woff2': 'font/woff2'}[n.rsplit('.', 1)[1]]
    return f'data:{tipo};base64,' + base64.b64encode((S / n).read_bytes()).decode()
mapa = R / 'wix/imagens-wix.json'
arquivos = {'img/avanco.webp': uri('img/avanco.webp')}
if mapa.exists():
    arquivos |= {f'img/dia/{k}': v for k, v in json.loads(mapa.read_text()).items()}
dados = {n: json.loads(le(n + '.json')) for n in ('plano', 'imagens', 'lugares', 'mapa')}
# So entram imagens que ja estao no Wix: nunca aparece figura quebrada.
dados['imagens'] = [f for f in dados['imagens'] if f"img/dia/{f['f']}" in arquivos]
config = {'biblia': '/_functions/biblia', 'semReserva': True, 'dados': dados, 'arquivos': arquivos}
css = re.sub(r'url\((fontes/[^)]+)\)', lambda m: f'url({uri(m[1])})', le('app.css'))
corpo = re.search(r'<body>(.*?)<noscript>', le('index.html'), re.S)[1]
corpo = re.sub(r'src="(img/[^"]+)"', lambda m: f'src="{uri(m[1])}"', corpo)
seguro = lambda s: s.replace('</script', '<\\/script').replace('<!--', '<\\!--')
# Dentro do quadro o endereco base e o da pagina do Wix; por isso os links
# internos (#...) sao tratados aqui e os externos abrem em outra aba.
ponte = '''window.CONFIG=JSON.parse(document.getElementById('cfg').textContent);CONFIG.biblia=parent.location.origin+CONFIG.biblia;
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.download)return;const h=a.getAttribute('href');if(h[0]==='#'){e.preventDefault();location.hash=h}else if(/^https?:/.test(h))a.target='_blank'},true);'''
html = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        f'<title>Avanço 2027</title><style>{css}</style></head><body>{corpo}'
        f'<script type="application/json" id="cfg">{json.dumps(config, ensure_ascii=False, separators=(",", ":")).replace("<", chr(92) + "u003c")}</script>'
        f'<script>{ponte}</script><script>{seguro(le("app.js"))}</script></body></html>')
js = f'''// Avanço 2027. Gerado por ferramentas/empacotar.py; não edite à mão.
// No Wix: Public > custom-elements > avanco-app.js, tag "avanco-app".
const PAGINA = {json.dumps(html, ensure_ascii=False).replace(chr(0x2028), "").replace(chr(0x2029), "")};
class AvancoApp extends HTMLElement {{
  connectedCallback() {{
    if (this.quadro) return;
    const q = this.quadro = document.createElement('iframe');
    q.title = 'Avanço 2027, leitura bíblica';
    q.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;height:100dvh;border:0;z-index:2147483647;background:#0E1E2C';
    q.srcdoc = PAGINA;
    document.body.appendChild(q);
    this.rolagem = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
  }}
  disconnectedCallback() {{
    if (!this.quadro) return;
    this.quadro.remove();
    this.quadro = null;
    document.documentElement.style.overflow = this.rolagem;
  }}
}}
if (!customElements.get('avanco-app')) customElements.define('avanco-app', AvancoApp);
'''
(R / 'wix/public/avanco-app.js').write_text(js, encoding='utf-8')
print(len(js.encode()) // 1024, 'KB;', len(dados['imagens']), 'imagens')
