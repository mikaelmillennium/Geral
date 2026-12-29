"""Junta retiro/ em um arquivo só, para a página /retiro2027 do Wix.
Uso: python3 ferramentas/empacotar-retiro.py
Gera wix/public/retiro-2027.js."""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parent.parent
css = (R / 'retiro/estilo.css').read_text(encoding='utf-8')
# Dentro do elemento não existe :root, html nem body.
for de, para in ((':root {', ':host {'), ('\nhtml {', '\n:host {'), ('\nbody {', '\n.corpo {'), ('\nbody::before {', '\n.corpo::before {'), ('{ html { scroll', '{ :host { scroll')):
    assert de in css, de
    css = css.replace(de, para)
css = css.replace(':host { overflow-x: clip;', ':host {')
# "rem" viria da página do Wix: vira px (1rem = 16px).
css = re.sub(r'(\d*\.?\d+)rem\b', lambda m: f'{float(m[1]) * 16:g}px', css)
# O CSS do site vence o :host, por isso o que importa aqui leva !important.
css = ''':host { all: initial; background: #0B0708 !important; position: fixed !important; inset: 0 !important; width: 100% !important; height: 100% !important; height: 100dvh !important; max-width: none !important; max-height: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; overflow: hidden auto !important; overscroll-behavior: contain; display: block !important; z-index: 2147483647 !important; }
''' + css + '''
[hidden] { display: none !important; }
.corpo { min-height: 100%; }
/* No celular, o cartão verde não passa da borda. */
.rf > * { min-width: 0; }
.ok-b .btn { white-space: normal; line-height: 1.3; }
#tcomp:focus { outline: none; }
.espera { min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; padding: 24px; text-align: center; font: 800 16px/1.5 var(--sans); }
'''
js = '// Página do retiro. Gerado por ferramentas/empacotar-retiro.py; não edite à mão.\n// No Wix: Public > custom-elements > retiro-2027.js, tag "retiro-2027".\n// Textos, preços e fotos NÃO ficam aqui: mude no CMS do Wix.\n'
js += 'const ESTILO = ' + json.dumps(css, ensure_ascii=False) + ';\n' + (R / 'retiro/pagina.js').read_text(encoding='utf-8')
(R / 'wix/public/retiro-2027.js').write_text(js, encoding='utf-8')
print(len(js.encode()) // 1024, 'KB')
