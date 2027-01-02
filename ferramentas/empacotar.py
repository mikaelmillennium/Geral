"""Junta site/ em um arquivo so, para a pagina /avanco-app do Wix.
Uso: python3 ferramentas/empacotar.py
Le wix/imagens-wix.json (nome da imagem -> endereco no Wix), se existir.
Gera wix/public/avanco-app.js e, com wix/bruna.json, wix/public/avanco-bruna.js (mesmo app, outro plano)."""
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
dados['imagens'] = [f for f in dados['imagens'] if 'f' not in f or f"img/dia/{f['f']}" in arquivos]
config = {'biblia': '/_functions/biblia', 'semReserva': True, 'dados': dados, 'arquivos': arquivos}
css = re.sub(r'url\((fontes/[^)]+)\)', lambda m: f'url({uri(m[1])})', le('app.css'))
# @font-face so vale no documento; o resto do estilo fica isolado no elemento.
fontes = ''.join(re.findall(r'@font-face\{[^}]*\}', css))
css = re.sub(r'@font-face\{[^}]*\}\s*', '', css)
for de, para in ((':root{', ':host{'), ('\nhtml{', '\n:host{'), ('\nbody{', '\n.corpo{min-height:100%;')):
    assert css.count(de) == 1, de
    css = css.replace(de, para)
# O tamanho de "rem" viria da pagina do Wix: vira px (1rem = 16px).
css = re.sub(r'(\d*\.?\d+)rem\b', lambda m: f'{float(m[1]) * 16:g}px', css)
# O CSS do site vence o :host, por isso o que importa aqui leva !important.
css = ':host{all:initial;background:#F4F1EA!important;position:fixed!important;inset:0!important;width:100%!important;height:100%!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden auto!important;overscroll-behavior:contain;display:block!important;z-index:2147483647!important}\n' + css
corpo = re.search(r'<body>(.*?)<noscript>', le('index.html'), re.S)[1]
corpo = re.sub(r'src="(img/[^"]+)"', lambda m: f'src="{uri(m[1])}"', corpo)
j = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':')).replace(chr(0x2028), '').replace(chr(0x2029), '')
def gerar(tag, config, corpo, css):
    js = f"""// Avanço 2027. Gerado por ferramentas/empacotar.py; não edite à mão.
// No Wix: Public > custom-elements > {tag}.js, tag "{tag}".
const FONTES = {j(fontes)};
const ESTILO = {j(css)};
const CORPO = {j(corpo)};
const BASE = {j(config)};
// Icone do atalho na tela do celular: site/img/icone-512.png, na galeria do Wix.
const ICONE = 'https://static.wixstatic.com/media/e80db9_d8bf585a25ec4f46b0ce3e8bf0c52585~mv2.png';
function app(CONFIG) {{
{le('app.js')}
}}
class AvancoApp extends HTMLElement {{
  connectedCallback() {{
    if (this.caixa) return;
    const doc = document.documentElement, caixa = this.caixa = document.createElement('div'), fim = this.fim = new AbortController();
    caixa.id = 'avanco-2027';
    caixa.lang = 'pt-BR';
    const raiz = caixa.attachShadow({{ mode: 'open' }});
    raiz.innerHTML = '<style>' + ESTILO + '</style><div class="corpo">' + CORPO + '</div>';
    this.fontes = document.createElement('style');
    this.fontes.textContent = FONTES;
    document.head.appendChild(this.fontes);
    document.body.appendChild(caixa);
    // Camada do topo do navegador: cobre o menu do site, qualquer que seja a ordem dele.
    if (caixa.showPopover) {{ caixa.popover = 'manual'; caixa.showPopover(); }}
    this.rolagem = doc.style.overflow;
    doc.style.overflow = 'hidden';
    // No celular o Wix fixa a pagina em 320 px; o app usa a largura real do aparelho.
    // Ele refaz esse valor depois de carregar, dai a vigia (com limite, para nunca brigar sem fim).
    const meta = () => document.querySelector('meta#wixMobileViewport'), certo = 'width=device-width, initial-scale=1, viewport-fit=cover';
    if (meta()) {{
      this.largura = meta().content;
      let vezes = 0;
      const acertar = () => {{ const m = meta(); if (m && m.content !== certo && vezes++ < 20) m.content = certo; }};
      this.vigia = new MutationObserver(acertar);
      this.vigia.observe(document.head, {{ childList: true, subtree: true, attributes: true, attributeFilter: ['content'] }});
      acertar();
    }}
    // Atalho na tela do celular com o icone e o nome do Avanco, so nesta pagina.
    // O Wix pode refazer o cabecalho depois de carregar, dai a vigia (com limite).
    this.nomes = ['apple-mobile-web-app-title', 'application-name'].map(n => {{
      const m = document.createElement('meta');
      m.name = n; m.content = 'Avanço 2027';
      document.head.prepend(m);
      return m;
    }});
    this.icones = new Map();
    let trocas = 0;
    const icones = () => {{
      for (const rel of ['icon', 'apple-touch-icon']) if (!document.head.querySelector(`link[rel="${{rel}}"]`)) {{
        const l = document.createElement('link');
        l.rel = rel; l.href = ICONE;
        document.head.appendChild(l);
        this.icones.set(l, null);
      }}
      for (const l of document.head.querySelectorAll('link[rel~="icon"],link[rel="apple-touch-icon"]')) if (l.href !== ICONE && trocas++ < 40) {{
        if (!this.icones.has(l)) this.icones.set(l, [l.getAttribute('href'), l.getAttribute('type')]);
        l.type = 'image/png';
        l.href = ICONE;
      }}
    }};
    icones();
    this.vigiaIcone = new MutationObserver(icones);
    this.vigiaIcone.observe(document.head, {{ childList: true, subtree: true, attributes: true, attributeFilter: ['href'] }});
    // Links internos (#...) nao passam pelo Wix; os externos abrem em outra aba.
    raiz.addEventListener('click', e => {{
      const a = e.target.closest('a[href]');
      if (!a || a.download) return;
      const h = a.getAttribute('href');
      if (h[0] === '#') {{ e.preventDefault(); e.stopPropagation(); location.hash = h; }}
      else if (/^https?:/.test(h)) a.target = '_blank';
    }});
    app({{ ...BASE, raiz, rolo: caixa, sinal: fim.signal }});
    if (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)) this.toqueNoTopo(doc, caixa, raiz, fim.signal);
  }}
  // iPhone: tocar na barra do relogio leva ao topo so a pagina inteira, e aqui quem rola e a caixa do app.
  // A pagina atras ganha uns poucos pixels de rolagem; quando o iPhone a leva a zero, a caixa sobe junto.
  toqueNoTopo(doc, caixa, raiz, signal) {{
    const calco = this.calco = document.createElement('div'), FOLGA = 12;
    calco.setAttribute('aria-hidden', 'true');
    calco.style.cssText = `position:absolute;left:0;top:0;width:1px;height:calc(100lvh + ${{FOLGA * 4}}px);visibility:hidden;pointer-events:none`;
    document.body.appendChild(calco);
    doc.style.overflow = 'hidden auto';
    let quieto = Date.now() + 1500, dedo = false, t;
    const armar = () => {{ if (!dedo && window.scrollY !== FOLGA) window.scrollTo({{ top: FOLGA, behavior: 'instant' }}); }};
    const espera = ms => {{ quieto = Math.max(quieto, Date.now() + ms); }};
    const op = {{ signal, passive: true, capture: true }};
    window.addEventListener('touchstart', () => {{ dedo = true; }}, op);
    for (const n of ['touchend', 'touchcancel']) window.addEventListener(n, e => {{ dedo = e.touches.length > 0; espera(700); clearTimeout(t); t = setTimeout(armar, 750); }}, op);
    // O teclado e o giro da tela tambem mexem na rolagem da pagina: nao contam como toque no topo.
    raiz.addEventListener('focusout', () => {{ espera(1200); clearTimeout(t); t = setTimeout(armar, 1250); }}, op);
    window.addEventListener('resize', () => {{ espera(800); clearTimeout(t); t = setTimeout(armar, 850); }}, op);
    window.addEventListener('scroll', e => {{
      if (e.target !== document || window.scrollY > 0) return;
      const digitando = raiz.activeElement && /^(TEXTAREA|INPUT)$/.test(raiz.activeElement.tagName);
      if (!dedo && !digitando && Date.now() > quieto) caixa.scrollTo({{ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }});
      if (!digitando) {{ clearTimeout(t); t = setTimeout(armar, 300); }}
    }}, op);
    setTimeout(armar, 300);
  }}
  disconnectedCallback() {{
    if (!this.caixa) return;
    this.fim.abort();
    this.caixa.remove();
    this.fontes.remove();
    if (this.calco) this.calco.remove();
    this.caixa = null;
    this.vigiaIcone.disconnect();
    this.nomes.forEach(m => m.remove());
    this.icones.forEach((v, l) => {{
      if (!v) return l.remove();
      l.setAttribute('href', v[0]);
      if (v[1]) l.type = v[1]; else l.removeAttribute('type');
    }});
    document.documentElement.style.overflow = this.rolagem;
    if (this.vigia) {{
      this.vigia.disconnect();
      const m = document.querySelector('meta#wixMobileViewport');
      if (m) m.content = this.largura;
    }}
  }}
}}
if (!customElements.get('{tag}')) customElements.define('{tag}', AvancoApp);
"""
    (R / f'wix/public/{tag}.js').write_text(js, encoding='utf-8')
    print(tag, len(js.encode()) // 1024, 'KB;', len(config['dados']['imagens']), 'curiosidades;', len(arquivos) - 1, 'imagens')


gerar('avanco-app', config, corpo, css)

# App da Bruna: tudo igual, com o plano dela, uma frase na abertura e os dados guardados a parte.
b = R / 'wix/bruna.json'
if b.exists():
    b = json.loads(b.read_text())
    lema = '<p class="lema">A Bíblia inteira em um ano</p>'
    assert corpo.count(lema) == 1
    gerar('avanco-bruna', {
        **config,
        'chave': 'avanco2027-bruna',
        'copia': 'avanco-2027-bruna',
        'credito': '<p>Ordem das leituras: Falei com Amor (Gábi), <a class="vers" href="https://www.faleicomamor.com.br" rel="noopener">faleicomamor.com.br</a>.</p>',
        'dados': {**dados, 'plano': b['plano'], 'lugares': b['lugares'], 'imagens': dados['imagens'] + b['extras']},
    }, corpo.replace(lema, '<p class="frase">A melhor mulher,<br>esposa e mãe</p>' + lema.replace('lema', 'lema menor')),
        css + '#intro{grid-template-rows:1fr auto auto auto auto}.frase{position:relative;text-align:center;font-weight:800;font-style:italic;font-size:clamp(27px,7.6vw,38px);line-height:1.12;letter-spacing:-.02em}.lema.menor{font-size:16px;margin-top:-8px}@media(max-height:480px){.frase{font-size:20px}}')
