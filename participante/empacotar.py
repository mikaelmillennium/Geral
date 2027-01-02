"""Monta o app do retiro. Uso: python3 participante/empacotar.py
Gera wix/participante-dados.js (conteudo, so no servidor), wix/public/retiro-participante.js (a pagina, sem conteudo)
e participante/previa.html (para ver sem o Wix, com um participante de exemplo)."""
import base64, json, pathlib, re
P = pathlib.Path(__file__).resolve().parent
W = P.parent / 'wix'
le = lambda n: (P / n).read_text(encoding='utf-8')
uri = lambda n, t: f'data:{t};base64,' + base64.b64encode((P / n).read_bytes()).decode()
j = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace('\u2028', '').replace('\u2029', '')
# dados.json tem o conteudo real e fica fora do git (o repositorio e publico); sem ele, vale o exemplo.
dados = json.loads(le('dados.json' if (P / 'dados.json').exists() else 'dados-exemplo.json'))

css = re.sub(r'url\((fontes/[^)]+)\)', lambda m: f'url({uri(m[1], "font/woff2")})', le('app.css'))
# @font-face so vale no documento; o resto do estilo fica isolado no elemento.
fontes = ''.join(re.findall(r'@font-face\{[^}]*\}', css))
css = re.sub(r'@font-face\{[^}]*\}\s*', '', css)
css = ':host{all:initial;position:relative!important;width:100%!important;height:auto!important;min-height:100vh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;background:#0B0708!important;overflow:visible!important;overflow-x:clip!important;display:block!important;z-index:2147483647!important}\n' + css
# Na pagina do Wix, o resto do site sai de cena e quem rola e a pagina inteira (igual ao app do Avanco).
pagina = 'html,body{overflow:visible!important;height:auto!important;min-height:0!important;width:auto!important;min-width:0!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;position:static!important;transform:none!important;background:#0B0708!important;scroll-behavior:auto!important}body>:not(#retiro-app){display:none!important}'
corpo = le('corpo.html').replace('src="capa.webp"', f'src="{uri("capa.webp", "image/webp")}"').replace('src="logo-retiro.webp"', f'src="{uri("logo-retiro.webp", "image/webp")}"').replace('src="giro180.webp"', f'src="{uri("giro180.webp", "image/webp")}"').replace('src="logo.webp"', f'src="{uri("logo.webp", "image/webp")}"')
# jsPDF procura tres modulos opcionais que o app nao usa; sem isto, o Wix tentaria instala-los.
jspdf, n = re.subn(r'require\("(?:html2canvas|dompurify|canvg)"\)', 'null', le('vendor/jspdf.umd.min.js'))
assert n == 3, n
jspdf = re.sub(r'\n?//# sourceMappingURL=.*', '', jspdf)
imagens = {'coroa': uri('coroa.webp', 'image/webp'), **{f.stem: uri(f'fotos/{f.name}', 'image/webp') for f in sorted((P / 'fotos').glob('*.webp'))}}
b64 = lambda n: base64.b64encode((P / 'fontes' / n).read_bytes()).decode()
fontes_pdf = {'anton': b64('pdf-anton.ttf'), 'texto': b64('pdf-montserrat-500.ttf'), 'forte': b64('pdf-montserrat-800.ttf')}
nucleo = f"""const IMAGENS = {j(imagens)}, FONTES_PDF = {j(fontes_pdf)};
const jspdf = (() => {{ const exports = {{}}, module = {{ exports }}; let define;
{jspdf}
return exports; }})();
// qrcode-generator 1.4.4, (c) 2009 Kazuhiko Arase, licenca MIT.
const qrcode = (() => {{ const exports = {{}}, module = {{ exports }}; let define;
{le('vendor/qrcode.min.js')}
return module.exports; }})();
{le('pdf.js')}
function app(CONFIG) {{
{le('app.js')}
}}"""

(W / 'participante-dados.js').write_text('// Cole no editor do Wix em: Backend > participante-dados.js. Gerado por participante/empacotar.py; edite participante/dados.json.\nexport const RETIRO = ' + json.dumps(dados, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')

elemento = f"""// Retiro 2027. Gerado por participante/empacotar.py; nao edite a mao.
// No Wix: Public > custom-elements > retiro-participante.js, tag "retiro-participante".
const FONTES = {j(fontes)};
const PAGINA = {j(pagina)};
const ESTILO = {j(css)};
const CORPO = {j(corpo)};
{nucleo}
class Retiro extends HTMLElement {{
  connectedCallback() {{
    if (this.caixa) return;
    const caixa = this.caixa = document.createElement('div'), fim = this.fim = new AbortController();
    caixa.id = 'retiro-app'; caixa.lang = 'pt-BR';
    const raiz = caixa.attachShadow({{ mode: 'open' }});
    raiz.innerHTML = '<style>' + ESTILO + '</style><div class="corpo">' + CORPO + '</div>';
    this.extras = [document.createElement('style')];
    this.extras[0].textContent = FONTES + PAGINA;
    for (const [n, c] of [['apple-mobile-web-app-title', 'Retiro 2027'], ['application-name', 'Retiro 2027'], ['robots', 'noindex']]) {{
      const m = document.createElement('meta'); m.name = n; m.content = c; this.extras.push(m);
    }}
    document.head.prepend(...this.extras);
    document.body.appendChild(caixa);
    // No celular o Wix fixa a pagina em 320 px e refaz esse valor depois de carregar, dai a vigia (com limite).
    const meta = () => document.querySelector('meta#wixMobileViewport'), certo = 'width=device-width, initial-scale=1, viewport-fit=cover';
    if (meta()) {{
      this.largura = meta().content;
      let vezes = 0;
      const acertar = () => {{ const m = meta(); if (m && m.content !== certo && vezes++ < 20) m.content = certo; }};
      this.vigia = new MutationObserver(acertar);
      this.vigia.observe(document.head, {{ childList: true, subtree: true, attributes: true, attributeFilter: ['content'] }});
      acertar();
    }}
    // Links internos (#...) nao passam pelo Wix; os externos abrem em outra aba.
    raiz.addEventListener('click', e => {{
      const a = e.target.closest('a[href]');
      if (!a) return;
      const h = a.getAttribute('href');
      if (h[0] === '#' && !a.dataset.ir) {{ e.preventDefault(); e.stopPropagation(); location.hash = h; }}
      else if (/^https:/.test(h)) {{ a.target = '_blank'; a.rel = 'noopener'; }}
    }});
    app({{ api: '/_functions/participante', pedirNascimento: {j(dados['pedirNascimento'])}, raiz, sinal: fim.signal, entrar: this.entrar, dica: this.getAttribute('dica') }});
  }}
  disconnectedCallback() {{
    if (!this.caixa) return;
    this.fim.abort();
    this.caixa.remove();
    this.caixa = null;
    this.extras.forEach(x => x.remove());
    if (this.vigia) {{
      this.vigia.disconnect();
      const m = document.querySelector('meta#wixMobileViewport');
      if (m) m.content = this.largura;
    }}
  }}
}}
if (!customElements.get('retiro-participante')) customElements.define('retiro-participante', Retiro);
"""
(W / 'public/retiro-participante.js').write_text(elemento, encoding='utf-8')

# Previa: o mesmo app, com a entrada simulada. So aceita o CPF de exemplo.
seguro = lambda s: s.replace('</script', '<\\/script').replace('<!--', '<\\!--')
previa = f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Retiro 2027: prévia do app</title>
<meta name="claude:search" content="Prévia do aplicativo dos participantes do Retiro de Carnaval 2027. Entra com CPF de exemplo: um confirmado vê ônibus, mala, orientações e autorização para menor, com PDF; um pendente vê só a situação da inscrição. Identidade Puro & Simples.">
<style>{fontes}html,body{{margin:0;background:#0B0708}}</style></head><body><div id="retiro-app"></div>
<script>{{
const ESTILO = {seguro(j(css))}, CORPO = {seguro(j(corpo))}, DADOS = {seguro(j(dados))};
{seguro(nucleo)}
const raiz = document.querySelector('#retiro-app').attachShadow({{ mode: 'open' }});
raiz.innerHTML = '<style>' + ESTILO + '</style><div class="corpo">' + CORPO + '</div>';
const PESSOAS = {{ '11144477735': ['confirmado', 'Ana', {{ pago: 250, falta: 529 }}], '52998224725': ['pendente', 'Beto', {{ pago: 0, falta: 779 }}] }};
const config = {{ raiz, pedirNascimento: DADOS.pedirNascimento, dica: 'Prévia, com pessoas de exemplo. Confirmada: 111.444.777-35. Pendente: 529.982.247-25.',
  entrar: async p => {{
    const k = p.chave || String(p.cpf).replace(/\\D/g, ''), x = PESSOAS[k];
    if (!x) return {{ status: 401, body: {{}} }};
    const b = {{ status: x[0], chave: k, nome: x[1], saldo: x[2], igreja: 'INV TIJUCA' }};
    return {{ status: 200, body: x[0] === 'confirmado' ? {{ ...b, onibus: null, dados: DADOS }} : {{ ...b, pagamento: DADOS.pagamento, contatos: DADOS.contatos }} }};
  }} }};
if (window.claude && window.claude.use) config.salvar = async (filename, data) => {{
  const d = await window.claude.use('downloads');
  if (!d) return 'Esta prévia não consegue salvar arquivos aqui. Abra no navegador do computador.';
  try {{ await d.save({{ filename, data }}); return 'PDF salvo. Abra o arquivo para imprimir.'; }} catch (e) {{ return e.code === 'declined' ? 'PDF não salvo.' : 'O PDF não foi salvo. Tente de novo.'; }}
}};
app(config);
}}</script></body></html>
"""
(P / 'previa.html').write_text(previa, encoding='utf-8')
print('pagina', len(elemento.encode()) // 1024, 'KB; previa', len(previa.encode()) // 1024, 'KB')
