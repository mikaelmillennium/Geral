// Página do retiro. Gerado por ferramentas/empacotar-retiro.py; não edite à mão.
// No Wix: Public > custom-elements > retiro-2027.js, tag "retiro-2027".
// Textos, preços e fotos NÃO ficam aqui: mude no CMS do Wix.
const ESTILO = ":host { all: initial; background: #0B0708 !important; position: fixed !important; inset: 0 !important; width: 100% !important; height: 100% !important; height: 100dvh !important; max-width: none !important; max-height: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; overflow: hidden auto !important; overscroll-behavior: contain; display: block !important; z-index: 2147483647 !important; }\n\n:host { padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }\n/* Conceito v2: cartaz de evento jovem. Preto, vermelho e ciano do KV, tipografia compacta em caixa alta, adesivos, faixas em movimento e sombras duras. */\n:host {\n  --rt-bg: #0B0708;\n  --rt-bg-2: #171011;\n  --rt-fg: #F4EDE2;\n  --rt-muted: #B9ADA3;\n  --rt-red: #E10A0A;\n  --rt-red-hot: #FF3B2E;\n  --rt-cyan: #2FD0F5;\n  --rt-cream: #EFE7D8;\n  --rt-ink: #100708;\n  --rt-ink-2: #4B403D;\n  --rt-paper: #E1DAD2;\n  --rt-line: rgba(244, 237, 226, .22);\n  --rt-line-ink: rgba(16, 7, 8, .22);\n  --rt-sans: \"Montserrat\", \"Helvetica Neue\", Arial, sans-serif;\n  --rt-display: \"Anton\", Impact, \"Arial Narrow Bold\", \"Helvetica Neue\", sans-serif;\n  --rt-serif: \"Bodoni Moda\", \"Didot\", \"Times New Roman\", serif;\n  --rt-black: \"UnifrakturCook\", \"Old English Text MT\", Georgia, serif;\n  --rt-gx: clamp(16px, 5vw, 48px);\n  --rt-padl: max(var(--rt-gx), env(safe-area-inset-left, 0px));\n  --rt-padr: max(var(--rt-gx), env(safe-area-inset-right, 0px));\n  --rt-max: 1240px;\n  color-scheme: dark;\n}\n*, *::before, *::after { box-sizing: border-box; }\n:host { background: var(--rt-bg); scroll-padding-top: calc(env(safe-area-inset-top, 0px) + 84px); -webkit-text-size-adjust: 100%; }\n@media (prefers-reduced-motion: no-preference) { :host { scroll-behavior: smooth; } }\n.corpo { margin: 0; background: var(--rt-bg); color: var(--rt-fg); font: 500 17px/1.6 var(--rt-sans); overflow-x: clip; }\n.corpo::before { content: \"\"; position: fixed; inset: 0 0 auto; height: env(safe-area-inset-top, 0px); background: var(--rt-bg); z-index: 60; }\nimg { display: block; max-width: 100%; height: auto; }\na { color: inherit; }\n:focus-visible { outline: 3px solid var(--rt-cyan); outline-offset: 3px; }\n.skip { position: absolute; left: -9999px; top: 0; background: var(--rt-cyan); color: var(--rt-ink); padding: .6em 1em; z-index: 100; }\n.skip:focus { left: 8px; top: 8px; }\n.wrap { max-width: var(--rt-max); margin-inline: auto; padding-left: var(--rt-padl); padding-right: var(--rt-padr); }\n.sec { padding-block: clamp(64px, 9vw, 120px); }\n.sec.dark { background: var(--rt-bg); color: var(--rt-fg); }\n.sec.cream { background: var(--rt-cream); color: var(--rt-ink); --rt-line: var(--rt-line-ink); }\n.sec.red { background: var(--rt-red); color: #fff; --rt-line: rgba(255,255,255,.4); }\n\n/* topo */\n.top { position: sticky; top: env(safe-area-inset-top, 0px); z-index: 50; background: var(--rt-bg); border-bottom: 2px solid var(--rt-fg); }\n.top .in { max-width: var(--rt-max); margin-inline: auto; padding-left: var(--rt-padl); padding-right: var(--rt-padr); display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 66px; }\n.mark { font: 400 27.2px/1 var(--rt-black); color: var(--rt-red-hot); text-decoration: none; white-space: nowrap; }\n.nav { display: flex; align-items: center; gap: clamp(14px, 2.4vw, 30px); }\n.nav .lk { font: 800 12.8px/1 var(--rt-sans); letter-spacing: .14em; text-transform: uppercase; text-decoration: none; }\n.nav .lk:hover { color: var(--rt-cyan); }\n@media (max-width: 900px) { .nav .lk { display: none; } }\n\n/* botoes */\n.btn { display: inline-block; font: 800 14.08px/1 var(--rt-sans); letter-spacing: .08em; text-transform: uppercase; padding: 1.15em 1.9em; border-radius: 999px; text-decoration: none; cursor: pointer; background: var(--rt-red-hot); color: #fff; border: 2px solid var(--rt-ink); box-shadow: 4px 4px 0 var(--rt-cyan); transition: transform .12s, box-shadow .12s; white-space: nowrap; }\n.btn:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 var(--rt-cyan); }\n.btn:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--rt-cyan); }\n.btn.sm { padding: .95em 1.4em; font-size: 12.48px; box-shadow: 3px 3px 0 var(--rt-cyan); }\n.btn.line { background: transparent; color: inherit; border-color: currentColor; box-shadow: none; }\n.btn.paper { background: #fff; color: var(--rt-ink); border-color: var(--rt-ink); box-shadow: 4px 4px 0 var(--rt-ink); }\n.sec.cream .btn { box-shadow: 4px 4px 0 var(--rt-ink); }\n.cbtn { display: inline-flex; align-items: center; gap: .6em; padding: .95em 1.3em; font: 800 12.48px/1 var(--rt-sans); letter-spacing: .08em; text-transform: uppercase; color: var(--rt-cyan); background: transparent; border: 2px solid var(--rt-cyan); border-radius: 999px; text-decoration: none; white-space: nowrap; cursor: pointer; transition: background .15s, color .15s; }\n.sec.cream .cbtn { color: var(--rt-red); border-color: var(--rt-red); }\n.cbtn svg { width: 1.3em; height: 1.3em; flex: none; }\n.cbtn:hover, .cbtn[aria-current=page] { background: var(--rt-cyan); color: var(--rt-ink); }\n.sec.cream .cbtn:hover { background: var(--rt-red); color: #fff; }\nbutton.btn { font-family: var(--rt-sans); }\n\n/* hero */\n.hero { background: var(--rt-paper); }\n.hero img { width: 100%; max-width: 2000px; margin-inline: auto; }\n\n/* faixas */\n.marq { background: var(--rt-red); color: #fff; overflow: hidden; border-block: 3px solid var(--rt-ink); transform: rotate(-1.2deg); margin-block: -6px; position: relative; z-index: 2; }\n.marq.alt { background: var(--rt-cyan); color: var(--rt-ink); transform: rotate(1deg); margin-block: -8px; }\n.marq-track { display: flex; width: max-content; animation: marq 48s linear infinite; }\n.marq-track.rev { animation-direction: reverse; animation-duration: 40s; }\n.marq-set { display: flex; align-items: center; flex: 0 0 auto; }\n.marq-set > * { display: inline-flex; align-items: center; white-space: nowrap; padding: 12px 14px; }\n.marq .bl { font: 400 30.4px/1 var(--rt-display); letter-spacing: .04em; text-transform: uppercase; }\n.marq .it { font: 400 30.4px/1 var(--rt-display); letter-spacing: .04em; text-transform: uppercase; opacity: .9; }\n.marq .sp { width: 20px; height: 20px; fill: currentColor; padding: 0; margin-inline: 12px; }\n@keyframes marq { to { transform: translateX(-50%); } }\n@media (prefers-reduced-motion: reduce) { .marq-track { animation: none; } }\n\n/* acesso do participante */\n.acesso { background: var(--rt-bg); padding-top: clamp(34px, 5vw, 56px); }\n.acesso .in { max-width: var(--rt-max); margin-inline: auto; padding-left: var(--rt-padl); padding-right: var(--rt-padr); display: flex; flex-wrap: wrap; align-items: center; gap: 14px 26px; }\n.acesso p { margin: 0; font: 400 clamp(24px, 2.4vw, 33.6px)/1.15 var(--rt-display); text-transform: uppercase; }\n.acesso .btn { background: var(--rt-cyan); color: var(--rt-ink); border-color: var(--rt-fg); box-shadow: 4px 4px 0 var(--rt-red-hot); }\n.acesso .btn:hover { box-shadow: 6px 6px 0 var(--rt-red-hot); }\n@media (max-width: 1100px) { .nav .lk[href^=\"/\"] { display: none; } }\n@media (max-width: 560px) { .acesso .btn { width: 100%; text-align: center; } }\n/* resumo */\n.facts { background: var(--rt-bg); padding-block: clamp(40px, 6vw, 72px) clamp(28px, 4vw, 48px); }\n.facts .in { max-width: var(--rt-max); margin-inline: auto; padding-left: var(--rt-padl); padding-right: var(--rt-padr); display: grid; grid-template-columns: 1.1fr 1fr 1.4fr 1fr; gap: 14px; }\n.fact { min-width: 0; padding: 22px 24px 26px; border: 2px solid var(--rt-fg); border-radius: 22px; background: var(--rt-bg-2); }\n.lab { margin: 0 0 8px; font: 800 11.84px/1.2 var(--rt-sans); letter-spacing: .16em; text-transform: uppercase; color: var(--rt-muted); }\n.val { margin: 0; font: 400 clamp(24px, 2.4vw, 33.6px)/1.1 var(--rt-display); text-transform: uppercase; letter-spacing: .01em; }\n.fact .small { margin: 8px 0 16px; font-size: 14.72px; color: var(--rt-muted); font-weight: 500; }\n.fact.cd { background: var(--rt-cyan); color: var(--rt-ink); border-color: var(--rt-ink); box-shadow: 6px 6px 0 var(--rt-red-hot); }\n.fact.cd .lab { color: var(--rt-ink); }\n.clock { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }\n.clock div { text-align: center; }\n.clock b { display: block; font: 400 clamp(32px, 4vw, 54.4px)/1 var(--rt-display); font-variant-numeric: tabular-nums; }\n.clock span { display: block; font: 800 9.92px/1 var(--rt-sans); letter-spacing: .16em; text-transform: uppercase; margin-top: 4px; }\n.clock .now { grid-column: 1 / -1; font: 400 32px/1.1 var(--rt-display); text-transform: uppercase; }\n.fact:last-child { background: var(--rt-red-hot); border-color: var(--rt-ink); color: #fff; }\n.fact:last-child .lab, .fact:last-child .small { color: rgba(255,255,255,.88); }\n.fact:last-child .btn { background: #fff; color: var(--rt-ink); box-shadow: 3px 3px 0 var(--rt-ink); }\n@media (max-width: 1000px) { .facts .in { grid-template-columns: 1fr 1fr; } .fact.cd { grid-column: 1 / -1; order: -1; } }\n@media (max-width: 560px) { .facts .in { grid-template-columns: 1fr; } }\n\n/* abertura */\n.intro h1 { margin: 0 0 clamp(28px, 4vw, 56px); font-weight: 400; }\n.intro .kick { display: inline-block; margin-bottom: 18px; padding: .55em 1.1em; background: var(--rt-cyan); color: var(--rt-ink); border: 2px solid var(--rt-ink); border-radius: 999px; font: 800 12.8px/1.2 var(--rt-sans); letter-spacing: .12em; text-transform: uppercase; transform: rotate(-2deg); box-shadow: 3px 3px 0 var(--rt-ink); }\n.intro .hl { display: block; font: 400 clamp(57.6px, 15vw, 208px)/.88 var(--rt-display); text-transform: uppercase; color: var(--rt-red); letter-spacing: -.005em; text-shadow: .035em .035em 0 var(--rt-cyan), .035em .035em 0 var(--rt-ink); text-wrap: balance; }\n.cols { display: grid; grid-template-columns: 5fr 6fr; gap: clamp(28px, 6vw, 96px); }\n.lede { margin: 0; font: 400 clamp(27.2px, 3.2vw, 43.2px)/1.1 var(--rt-display); text-transform: uppercase; }\n.rest p { margin: 0 0 1.2em; max-width: 58ch; font-size: 16.8px; line-height: 1.75; font-weight: 500; }\n.rest p:last-child { margin-bottom: 0; }\n@media (max-width: 800px) { .cols { grid-template-columns: 1fr; } }\n\n/* noturna */\n.night { position: relative; background: var(--rt-bg); color: var(--rt-fg); overflow: hidden; }\n.night .wrap { position: relative; z-index: 1; }\n.crown { position: absolute; right: -7%; top: 50%; transform: translateY(-50%); width: min(60vw, 780px); max-width: none; pointer-events: none; }\n.night .txt { max-width: 64%; }\n.q { margin: 0; font: 400 clamp(38.4px, 6.4vw, 89.6px)/.98 var(--rt-display); text-transform: uppercase; }\n.q.b { color: var(--rt-cyan); margin-bottom: .5em; }\n.q3 { margin: 0 0 1.8em; max-width: 44ch; color: var(--rt-muted); font-size: clamp(16px, 1.6vw, 19.2px); line-height: 1.7; }\n.go { display: inline-block; margin: 0; padding: .6em 1.1em; background: var(--rt-red-hot); color: #fff; border: 2px solid var(--rt-fg); border-radius: 14px; font: 400 clamp(19.2px, 2.2vw, 27.2px)/1.2 var(--rt-display); text-transform: uppercase; transform: rotate(-1.5deg); }\n@media (max-width: 900px) { .crown { width: 140vw; right: -34vw; opacity: .25; } .night .txt { max-width: none; } }\n\n/* titulos */\n.h2 { margin: 0 0 .2em; font: 400 clamp(54.4px, 10vw, 128px)/.92 var(--rt-display); text-transform: uppercase; letter-spacing: .005em; text-shadow: .03em .03em 0 var(--rt-cyan); }\n.sec.cream .h2 { color: var(--rt-red); text-shadow: .03em .03em 0 var(--rt-ink); }\n.sec.red .h2 { color: #fff; text-shadow: .03em .03em 0 var(--rt-ink); }\n.lead { max-width: 60ch; margin: 0 0 .9em; font-size: 17.6px; font-weight: 500; }\n.hint { margin: 0 0 30px; font: 700 12.48px/1.4 var(--rt-sans); letter-spacing: .1em; text-transform: uppercase; opacity: .85; }\n\n/* carrossel */\n.car { --rt-h: clamp(280px, 60vh, 560px); margin-top: 6px; }\n.track { display: flex; gap: 22px; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; scroll-snap-type: x mandatory; padding-block: 18px 26px;\n  padding-left: max(var(--rt-padl), calc((100% - var(--rt-max)) / 2 + var(--rt-gx)));\n  padding-right: max(var(--rt-padr), calc((100% - var(--rt-max)) / 2 + var(--rt-gx)));\n  scroll-padding-left: max(var(--rt-padl), calc((100% - var(--rt-max)) / 2 + var(--rt-gx))); }\n.track::-webkit-scrollbar { display: none; }\n.track:focus-visible { outline-offset: -3px; }\n.slide { flex: 0 0 auto; height: var(--rt-h); margin: 0; scroll-snap-align: start; }\n.ph { display: flex; height: 100%; padding: 10px 10px 36px; border: 0; background: #fff; border-radius: 6px; cursor: zoom-in; box-shadow: 6px 6px 0 var(--rt-ink); transition: transform .2s; }\n.slide:nth-child(odd) .ph { transform: rotate(-1.6deg); }\n.slide:nth-child(even) .ph { transform: rotate(1.4deg); }\n.ph:hover { transform: rotate(0) scale(1.02) !important; }\n.ph img { height: 100%; width: auto; max-width: none; }\n.car-ui { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-top: 10px; }\n.car-cap { min-width: 0; }\n.count { margin: 0; font: 400 30.4px/1.1 var(--rt-display); letter-spacing: .02em; font-variant-numeric: tabular-nums; }\n.cap { margin: 2px 0 0; font-size: 15.2px; line-height: 1.4; opacity: .92; }\n.car-btns { display: flex; gap: 10px; flex: 0 0 auto; }\n.cb { width: 54px; height: 54px; border-radius: 50%; border: 2px solid var(--rt-ink); background: #fff; color: var(--rt-ink); display: inline-flex; align-items: center; justify-content: center; padding: 0; cursor: pointer; box-shadow: 3px 3px 0 var(--rt-ink); transition: transform .12s, box-shadow .12s; }\n.cb svg { width: 22px; height: 22px; }\n.cb:not([disabled]):hover { transform: translate(-2px, -2px); box-shadow: 5px 5px 0 var(--rt-ink); }\n.cb[disabled] { opacity: .45; cursor: default; box-shadow: none; }\n.bar { height: 6px; background: rgba(255,255,255,.35); margin-top: 22px; border-radius: 99px; overflow: hidden; }\n.bar i { display: block; height: 100%; width: 5%; background: var(--rt-ink); border-radius: 99px; transition: width .25s; }\n@media (prefers-reduced-motion: reduce) { .bar i { transition: none; } }\n\n/* incluso */\n.inc { list-style: none; margin: 40px 0 0; padding: 0; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; }\n.inc li { min-width: 0; padding: 26px 20px 28px; background: #fff; border: 2px solid var(--rt-ink); border-radius: 22px; box-shadow: 6px 6px 0 var(--rt-ink); transition: transform .15s; }\n.inc li:nth-child(odd) { transform: rotate(-1deg); }\n.inc li:nth-child(even) { transform: rotate(1deg); }\n.inc li:hover { transform: rotate(0) translateY(-4px); }\n.ico { position: relative; display: flex; align-items: center; justify-content: center; width: 72px; height: 72px; margin-bottom: 18px; background: var(--rt-red-hot); color: #fff; border: 2px solid var(--rt-ink); border-radius: 50%; }\n.inc li:nth-child(2n) .ico { background: var(--rt-cyan); color: var(--rt-ink); }\n.inc li:nth-child(3n) .ico { background: var(--rt-ink); color: var(--rt-cream); }\n.ico svg.m { width: 32px; height: 32px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }\n.ico .ac { position: absolute; top: -8px; right: -8px; display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 50%; background: #fff; color: var(--rt-ink); border: 2px solid var(--rt-ink); }\n.ico .ac svg { width: 16px; height: 16px; }\n.inc .t { margin: 0; font: 400 clamp(20.8px, 1.9vw, 27.2px)/1.05 var(--rt-display); text-transform: uppercase; color: var(--rt-ink); }\n@media (max-width: 1000px) { .inc { grid-template-columns: repeat(3, minmax(0, 1fr)); } }\n@media (max-width: 640px) { .inc { grid-template-columns: repeat(2, minmax(0, 1fr)); } }\n@media (max-width: 380px) { .inc { grid-template-columns: 1fr; } }\n\n/* lotes */\n.tix { list-style: none; margin: 40px 0 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr 1.35fr; gap: clamp(14px, 2vw, 26px); align-items: stretch; }\n.tk { position: relative; display: flex; flex-direction: column; background: var(--rt-bg-2); border: 2px solid var(--rt-line); border-radius: 26px; overflow: hidden; }\n.tk-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 26px 26px 6px; }\n.tk-name { font: 400 32px/1 var(--rt-display); text-transform: uppercase; letter-spacing: .02em; }\n.tk-mid { flex: 1; padding: 10px 26px 30px; }\n.tk-inst { margin: 0; font: 400 clamp(41.6px, 4.4vw, 57.6px)/1 var(--rt-display); }\n.tk-pix { margin: 0; font-size: 16px; color: var(--rt-muted); }\n.tk-bot { position: relative; padding: 20px 26px 26px; border-top: 2px dashed var(--rt-line); }\n.stamp { flex: none; margin-top: 4px; padding: .4em .8em; border: 2px solid var(--rt-red-hot); border-radius: 4px; color: var(--rt-red-hot); font: 800 11.84px/1 var(--rt-sans); letter-spacing: .16em; text-transform: uppercase; transform: rotate(-7deg); }\n.tk.sold { color: var(--rt-muted); }\n.tk.sold .tk-inst, .tk.sold .tk-pix { text-decoration: line-through; text-decoration-thickness: 2px; }\n.tk.open { background: var(--rt-red-hot); color: #fff; border-color: var(--rt-fg); box-shadow: 8px 8px 0 var(--rt-cyan); transform: rotate(-1deg); }\n.tk.open .tk-name { font-size: 41.6px; }\n.tk.open .tk-inst { font-size: clamp(64px, 7.4vw, 102.4px); margin-bottom: .1em; }\n.tk.open .tk-pix { color: #fff; font-size: 17.6px; font-weight: 700; }\n.tk.open .tk-bot { border-top-color: rgba(255,255,255,.7); }\n@media (max-width: 860px) { .tix { grid-template-columns: 1fr; } .tk.open { order: -1; transform: none; } }\n\n/* pagamento */\n.pay { display: grid; grid-template-columns: 1.2fr 1fr; gap: 16px; margin-top: 40px; }\n.pay > div { min-width: 0; padding: 30px; background: #fff; color: var(--rt-ink); border: 2px solid var(--rt-ink); border-radius: 22px; box-shadow: 6px 6px 0 var(--rt-ink); }\n.pay h3 { margin: 0 0 .5em; font: 400 38.4px/1 var(--rt-display); text-transform: uppercase; color: var(--rt-red); }\n.pay p { margin: 0 0 1em; max-width: 46ch; }\n.pay .lab { color: var(--rt-ink-2); }\n.keybox { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; margin: 8px 0 14px; padding: 14px 16px; border: 2px dashed var(--rt-ink); border-radius: 14px; background: var(--rt-cream); }\n.keybox .key { margin: 0; font: 800 clamp(16px, 2.2vw, 20.8px)/1.3 var(--rt-sans); overflow-wrap: anywhere; }\n.keybox .btn.line { color: var(--rt-ink); box-shadow: none; }\n.copied { min-height: 1.4em; margin: 0 0 1em !important; font-size: 14.4px; font-weight: 700; color: var(--rt-ink-2); }\n.pay .cbtn { color: var(--rt-red); border-color: var(--rt-red); }\n.pay .cbtn:hover { background: var(--rt-red); color: #fff; }\n@media (max-width: 460px) { .pay .cbtn { max-width: 100%; box-sizing: border-box; padding-inline: .9em; font-size: 11.2px; line-height: 1.25; letter-spacing: .02em; white-space: normal; } }\n.brands { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 12px; }\n.brands li { margin: 0; }\n.brands img { display: block; width: clamp(88px, 12vw, 120px); height: auto; border-radius: 12px; border: 2px solid var(--rt-ink); background: #fff; }\n@media (max-width: 760px) { .pay { grid-template-columns: 1fr; } }\n\n/* formulario */\n.rf { display: grid; gap: 26px; max-width: 640px; margin-top: 34px; }\n.rf .hp { position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden; }\n.fld > label:first-child { display: block; margin-bottom: 8px; font: 800 12.48px/1.3 var(--rt-sans); letter-spacing: .14em; text-transform: uppercase; color: var(--rt-cyan); }\n.rf input[type=text] { width: 100%; padding: 17px 18px; font: 600 16px/1.3 var(--rt-sans); color: var(--rt-fg); background: var(--rt-bg-2); border: 2px solid var(--rt-fg); border-radius: 14px; }\n.rf input[type=text]::placeholder { color: var(--rt-muted); opacity: .8; }\n.rf input[type=text]:focus-visible { border-color: var(--rt-cyan); outline: 3px solid var(--rt-cyan); outline-offset: 2px; }\n.vh { position: absolute; width: 1px; height: 1px; opacity: 0; overflow: hidden; }\n.drop { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 32px 16px; text-align: center; cursor: pointer; border: 2px dashed var(--rt-cyan); border-radius: 18px; background: var(--rt-bg-2); transition: background .15s; }\n.drop:hover { background: #1f1517; }\n.drop svg { width: 38px; height: 38px; color: var(--rt-cyan); }\n.drop .dt { font-weight: 800; overflow-wrap: anywhere; }\n.drop .ds { font-size: 14.08px; color: var(--rt-muted); }\n.drop.has { border-style: solid; background: rgba(47,208,245,.14); }\n.fld:focus-within .drop { outline: 3px solid var(--rt-cyan); outline-offset: 2px; }\n.err { margin: 6px 0 0; font-size: 14.4px; font-weight: 700; color: var(--rt-red-hot); }\n.err:empty { display: none; }\n.rf-act { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 20px; }\n.rf-act .btn { font: 800 14.4px/1 var(--rt-sans); }\n.rf-act .btn[disabled] { opacity: .6; cursor: wait; }\n.rf-msg { margin: 0; font-weight: 700; }\n.rf-msg.ok { color: var(--rt-cyan); font-size: 17.6px; }\n.rf-msg.bad { color: var(--rt-red-hot); }\n.rf.done .fld, .rf.done .rf-act { display: none; }\n.ok { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; padding: clamp(28px, 6vw, 48px) 20px; border: 3px solid #22C55E; border-radius: 22px; background: rgba(34, 197, 94, .08); box-shadow: 8px 8px 0 #22C55E; }\n.ok[hidden] { display: none; }\n.okc { width: clamp(110px, 30vw, 150px); height: auto; }\n.okc-bg { fill: #22C55E; transform-origin: 60px 60px; animation: okpop .5s cubic-bezier(.2, 1.4, .4, 1) both; }\n.okc-tick { fill: none; stroke: #fff; stroke-width: 11; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 90; stroke-dashoffset: 90; animation: oktick .45s .35s ease-out forwards; }\n@keyframes okpop { from { transform: scale(0); } to { transform: scale(1); } }\n@keyframes oktick { to { stroke-dashoffset: 0; } }\n@media (prefers-reduced-motion: reduce) { .okc-bg, .okc-tick { animation: none; stroke-dashoffset: 0; } }\n.ok-t { margin: 8px 0 0; font: 400 clamp(35.2px, 7vw, 54.4px)/1 var(--rt-display); text-transform: uppercase; color: #4ADE80; }\n.ok-s { margin: 0; font-size: 17.6px; max-width: 36ch; }\n.ok-p { margin: 0; color: var(--rt-muted); }\n.ok-b { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 14px; }\n.ok-b .btn { border: 0; font: 800 14.4px/1 var(--rt-sans); cursor: pointer; }\n\n/* rodape */\n.foot { background: var(--rt-red); color: #fff; border-top: 3px solid var(--rt-ink); }\n.foot .in { max-width: var(--rt-max); margin-inline: auto; padding-left: var(--rt-padl); padding-right: var(--rt-padr); padding-block: 56px 64px; display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 28px 48px; }\n.foot .big { font: 400 clamp(48px, 8vw, 96px)/1 var(--rt-black); color: #fff; text-shadow: 3px 3px 0 var(--rt-ink); margin: 0 0 10px; }\n.foot p { margin: 0; font-size: 15.2px; line-height: 1.7; font-weight: 600; }\n.foot a { color: #fff; }\n.foot .r { text-align: right; }\n@media (max-width: 600px) { .foot .r { text-align: left; } }\n\n/* ampliar foto */\ndialog.lb { width: 100vw; height: 100vh; max-width: 100vw; max-height: 100vh; padding: 0; border: 0; background: transparent; color: #f4efe9; }\ndialog.lb::backdrop { background: rgba(10, 5, 6, .94); }\n.lb-in { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; width: 100%; height: 100%; padding: 56px 16px 20px; }\n.lb-in img { width: auto; height: auto; max-width: min(96vw, 1400px); max-height: calc(100vh - 150px); object-fit: contain; }\n.lb-cap { margin: 0; font: 600 16px/1.4 var(--rt-sans); text-align: center; }\n.lb button { position: absolute; padding: .7em 1.2em; border: 2px solid #f4efe9; border-radius: 999px; background: rgba(244, 239, 233, .12); color: #f4efe9; font: 800 12.48px/1 var(--rt-sans); letter-spacing: .1em; text-transform: uppercase; cursor: pointer; }\n.lb .x { top: max(14px, env(safe-area-inset-top, 0px)); right: max(14px, env(safe-area-inset-right, 0px)); }\n.lb .prev { left: max(14px, env(safe-area-inset-left, 0px)); top: 50%; transform: translateY(-50%); }\n.lb .next { right: max(14px, env(safe-area-inset-right, 0px)); top: 50%; transform: translateY(-50%); }\n\n/* celular */\n@media (max-width: 600px) { .mark { font-size: 20.8px; } .marq .bl, .marq .it { font-size: 24px; } }\n@media (max-width: 460px) {\n  .top .in .mark { display: none; }\n  .nav { width: 100%; justify-content: space-between; gap: 10px; }\n  .nav .cbtn, .nav .btn { flex: 1 1 0; justify-content: center; text-align: center; min-width: 0; padding-inline: .6em; font-size: 11.2px; letter-spacing: .05em; }\n  .nav .cbtn { flex: 1.7 1 0; }\n}\n\n.fld.two { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }\n.fld.two > div { min-width: 0; }\n.fld.two label { display: block; margin-bottom: 8px; font: 800 11.52px/1.3 var(--rt-sans); letter-spacing: .12em; text-transform: uppercase; color: var(--rt-cyan); }\n.rf input[type=date] { width: 100%; min-height: 3.6em; padding: 17px 18px; font: 600 16px/1.3 var(--rt-sans); color: var(--rt-fg); background: var(--rt-bg-2); border: 2px solid var(--rt-fg); border-radius: 14px; color-scheme: dark; }\n.rf input[type=date]:focus-visible { border-color: var(--rt-cyan); outline: 3px solid var(--rt-cyan); outline-offset: 2px; }\n@media (max-width: 350px) { .nav .cbtn, .nav .btn { font-size: 9.6px; letter-spacing: 0; padding-inline: .4em; } }\n@media (max-width: 460px) { .fld.two { grid-template-columns: 1fr; } }\n\n\n[hidden] { display: none !important; }\n.corpo { min-height: 100%; }\n/* No celular, o cartão verde não passa da borda. */\n.rf > * { min-width: 0; }\n.ok-b .btn { white-space: normal; line-height: 1.3; }\n#tcomp:focus { outline: none; }\n.espera { min-height: 100vh; min-height: 100dvh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; padding: 24px; text-align: center; font: 800 16px/1.5 var(--sans); }\n";
// Página do retiro. O conteúdo vem do CMS do Wix (coleções "Retiro 1" a "Retiro 4").
// Aqui fica só o desenho. ferramentas/empacotar-retiro.py junta tudo em wix/public/retiro-2027.js.
const API = '/_functions/retiro', ENVIO = '/_functions/comprovante', PARTICIPANTE = '/retiro-2027-participante';
// Script do Google que guarda o comprovante na pasta e na planilha do Drive.
const DRIVE = 'https://script.google.com/macros/s/AKfycbwNe_MtFdgqGptmcDrBa7qXT1BLwGjAzCqiWplFP7_ow6ZIXP2qNAPlUeBtUKX4JGJFNg/exec';
const MIDIA = 'https://static.wixstatic.com/media/e80db9_';
const COROA = MIDIA + '334f5b6e86144920988fc5ef070029a5~mv2.webp';
const BANDEIRAS = [['Mastercard', '2e192c14a5df4467a4f3b9fb163b5afa'], ['Visa', '116abe5cbe554d189ede52ccc7f46c4f'], ['Elo', '6126fdaa0bfe490aa709c1f79468ee0c']];
const LIMITE = 3.5 * 1024 * 1024; // o Wix recusa pedido acima de uns 5 MB, e o arquivo cresce um terço no caminho
const TRACO = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const RECIBO = `<svg viewBox="0 0 24 24" ${TRACO}><path d="M6 2.5h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>`;
const SIMBOLOS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="sp" viewBox="0 0 24 24"><path d="M12 0c.8 6.6 4.9 10.8 12 12-7.1 1.2-11.2 5.4-12 12-.8-6.6-4.9-10.8-12-12C7.1 10.8 11.2 6.6 12 0z"/></symbol><symbol id="snow" viewBox="0 0 24 24"><path d="M2 12h20M12 2v20M20 16l-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol></svg>';
const ICONES = {
  cama: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
  onibus: '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
  talheres: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  microfone: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  trofeu: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-1.21 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98 1.21 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  estrela: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1-5.4-3-5.4 3 1.1-6.1L3.2 9.4l6.1-.8z"/>'
};

const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paragrafos = v => String(v ?? '').split(/\n\s*\n/).filter(p => p.trim()).map(p => `<p>${e(p.trim())}</p>`).join('');
const lista = n => n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1];
const semAcento = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function avisoLotes(esgotados) {
  if (!esgotados.length) return '';
  const nums = esgotados.map(l => (/^lote\s+(\d+)$/i.exec(l.nome.trim()) || [])[1]);
  const um = esgotados.length === 1;
  if (nums.every(Boolean)) return um ? `O lote ${nums[0]} já esgotou.` : `Os lotes ${lista(nums)} já esgotaram.`;
  return lista(esgotados.map(l => l.nome)) + (um ? ' já esgotou.' : ' já esgotaram.');
}

function faixa(itens, classe) {
  const grupo = itens.filter(Boolean).map((t, i) => `<span class="${i ? 'it' : 'bl'}">${e(t)}</span><svg class="sp" aria-hidden="true"><use href="#sp"/></svg>`).join('');
  const parte = `<div class="marq-set">${grupo.repeat(3)}</div>`;
  return `<div class="marq${classe ? ' alt' : ''}" aria-hidden="true"><div class="marq-track${classe ? ' rev' : ''}">${parte}${parte}</div></div>`;
}

function desenhar({ textos: t, lotes, fotos, incluso }) {
  const tema = e(t.tema), esgotados = lotes.filter(l => l.esgotado), aberto = lotes.find(l => !l.esgotado);
  const link = t.inscricoesAbertas && aberto && /^https:\/\//.test(t.linkInscricao || '') ? t.linkInscricao : '';
  const inscreva = classe => link ? `<a class="btn ${classe}" href="${e(link)}" target="_blank" rel="noopener">Inscreva-se</a>` : '';
  const resumoLote = aberto
    ? `<p class="lab">${e(aberto.nome)}${link ? ' aberto' : ''}</p><p class="val">${e(aberto.parcelado)}</p><p class="small">ou ${e(aberto.pix)} à vista no Pix</p>${inscreva('')}`
    : '<p class="lab">inscrições</p><p class="val">Lotes esgotados</p>';
  const cartao = l => {
    if (l === aberto) return `<li class="tk open"><div class="tk-top"><span class="tk-name">${e(l.nome)}</span></div><div class="tk-mid"><p class="tk-inst">${e(l.parcelado)}</p><p class="tk-pix">ou ${e(l.pix)} à vista no Pix</p></div>${link ? `<div class="tk-bot">${inscreva('paper')}</div>` : ''}</li>`;
    return `<li class="tk${l.esgotado ? ' sold' : ''}"><div class="tk-top"><span class="tk-name">${e(l.nome)}</span><span class="stamp">${l.esgotado ? 'Esgotado' : 'Em breve'}</span></div><div class="tk-mid"><p class="tk-inst">${e(l.parcelado)}</p></div><div class="tk-bot"><p class="tk-pix">${e(l.pix)} à vista no Pix</p></div></li>`;
  };
  const aviso = avisoLotes(esgotados);
  const seta = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  return `${SIMBOLOS}
<header class="top"><div class="in">
  <a class="mark" href="#topo" aria-label="${tema}, início">${tema}</a>
  <nav class="nav" aria-label="Seções">
    <a class="lk" href="#sitio">sítio</a><a class="lk" href="#incluso">incluso</a><a class="lk" href="#lotes">lotes</a><a class="lk" href="#pagamento">pagamento</a><a class="lk" href="${PARTICIPANTE}">participante</a>
    <a class="cbtn" id="ircomp" href="#comprovante">${RECIBO}<span>Enviar comprovante</span></a>${inscreva('sm')}
  </nav>
</div></header>
<main id="inicio">
  <section class="hero" aria-label="${e(t.subtitulo)}">${t.capa ? `<img src="${e(t.capa.url)}" width="${t.capa.w || 2000}" height="${t.capa.h || 1125}" alt="${e(t.capaDescricao)}">` : ''}</section>
  ${faixa([t.tema, t.subtitulo, t.datasCurtas, t.cidade])}
  <section class="acesso" aria-label="Participantes"><div class="in"><p>Já fez sua inscrição?</p><a class="btn" id="acesso" href="${PARTICIPANTE}">Acesso do participante</a></div></section>
  <section class="facts" aria-label="Resumo do retiro"><div class="in">
    <div class="fact"><p class="lab">quando</p><p class="val">${e(t.quando)}</p></div>
    <div class="fact"><p class="lab">onde</p><p class="val">${e(t.onde)}</p></div>
    <div class="fact cd" id="contagem"><p class="lab" id="clab">faltam</p><div class="clock" id="clock"><div><b id="cd-d">00</b><span>dias</span></div><div><b id="cd-h">00</b><span>horas</span></div><div><b id="cd-m">00</b><span>min</span></div><div><b id="cd-s">00</b><span>seg</span></div></div></div>
    <div class="fact">${resumoLote}</div>
  </div></section>
  <section class="intro sec cream"><div class="wrap">
    <h1><span class="kick">${e(t.selo)}</span> <span class="hl">${e(t.titulo)}</span></h1>
    <div class="cols"><p class="lede">${e(t.chamada)}</p><div class="rest">${paragrafos(t.texto)}</div></div>
  </div></section>
  <section class="night sec" aria-label="O convite"><img class="crown" src="${COROA}" alt="" width="940" height="547"><div class="wrap"><div class="txt">
    <p class="q">${e(t.convite1)}</p><p class="q b">${e(t.convite2)}</p><p class="q3">${e(t.convite3)}</p>${t.frase ? `<p class="go">${e(t.frase)}</p>` : ''}
  </div></div></section>
  ${faixa(link ? ['Inscrições abertas', aberto.nome, aberto.parcelado, t.sitio] : [t.tema, t.datasCurtas, t.sitio, t.cidade], true)}
  <section id="sitio" class="sec red">
    <div class="wrap"><h2 class="h2">O sítio</h2><p class="lead">${e(t.sitioTexto)}</p>${fotos.length ? '<p class="hint">Arraste para o lado ou use as setas. Toque em uma foto para ampliar.</p>' : ''}</div>
    ${fotos.length ? `<div class="car" role="region" aria-roledescription="carrossel" aria-label="Fotos do sítio">
      <div class="track" id="track" tabindex="0">${fotos.map((f, i) => `<figure class="slide"><button type="button" class="ph" data-cap="${e(f.legenda)}" aria-label="Ampliar foto: ${e(f.legenda)}"><img src="${e(f.foto.url)}" alt="${e(f.legenda)}"${f.foto.w ? ` width="${f.foto.w}" height="${f.foto.h}"` : ''} decoding="async"${i > 2 ? ' loading="lazy"' : ''}></button></figure>`).join('')}</div>
      <div class="wrap"><div class="car-ui"><div class="car-cap" aria-live="polite"><p class="count" id="count"></p><p class="cap" id="carcap"></p></div>
        <div class="car-btns"><button type="button" class="cb" id="cprev" aria-label="Foto anterior">${seta('M15 5l-7 7 7 7')}</button><button type="button" class="cb" id="cnext" aria-label="Próxima foto">${seta('M9 5l7 7-7 7')}</button></div></div>
        <div class="bar" aria-hidden="true"><i id="bar"></i></div></div>
    </div>` : ''}
  </section>
  <section id="incluso" class="sec cream"><div class="wrap"><h2 class="h2">Incluso na inscrição</h2><ul class="inc">${incluso.map(i => `<li><span class="ico"><svg class="m" viewBox="0 0 24 24" aria-hidden="true">${ICONES[semAcento(i.icone)] || ICONES.estrela}</svg>${i.arCondicionado ? '<span class="ac"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#snow"/></svg></span>' : ''}</span><p class="t">${e(i.texto)}</p></li>`).join('')}</ul></div></section>
  <section id="lotes" class="sec dark"><div class="wrap"><h2 class="h2">Lotes</h2>${aviso ? `<p class="lead">${e(aviso)}</p>` : ''}<ol class="tix">${lotes.map(cartao).join('')}</ol></div></section>
  <section id="pagamento" class="sec cream"><div class="wrap"><h2 class="h2">Formas de pagamento</h2><div class="pay">
    <div><h3>Pix</h3><p class="lab">chave pix</p><div class="keybox"><p class="key" id="pixkey">${e(t.chavePix)}</p><button type="button" class="btn line sm" id="copy">Copiar chave</button></div>
      <p class="copied" id="copied" role="status" aria-live="polite"></p><a class="cbtn" href="#comprovante">${RECIBO}<span>Enviar comprovante de pagamento</span></a></div>
    <div><h3>Cartão</h3>${paragrafos(t.cartaoTexto)}<p class="lab">bandeiras aceitas</p><ul class="brands">${BANDEIRAS.map(([n, id]) => `<li><img src="${MIDIA}${id}~mv2.png" alt="${n}" width="160" height="81"></li>`).join('')}</ul></div>
  </div></div></section>
</main>
<main id="envio" hidden><section class="sec dark"><div class="wrap">
  <h1 class="h2" id="tcomp" tabindex="-1">Enviar comprovante</h1><p class="lead">Já pagou? Envie o comprovante aqui. Não precisa de login.</p>
  <form class="rf" id="rf" novalidate>
    <p class="hp" aria-hidden="true"><label>Não preencha: <input id="f-mel" tabindex="-1" autocomplete="off"></label></p>
    <div class="fld"><label for="f-nome">Nome de quem o comprovante pertence</label><input id="f-nome" type="text" maxlength="120" autocomplete="name" required placeholder="Nome completo do inscrito"><p class="err" data-for="f-nome"></p></div>
    <div class="fld"><label for="f-igreja">Nome da igreja</label><input id="f-igreja" type="text" maxlength="120" required placeholder="Ex.: INV Tijuca"><p class="err" data-for="f-igreja"></p></div>
    <div class="fld two"><div><label for="f-valor">Valor pago (R$)</label><input id="f-valor" type="text" maxlength="20" inputmode="decimal" autocomplete="off" required placeholder="Ex.: 250,00"><p class="err" data-for="f-valor"></p></div>
      <div><label for="f-data">Data do pagamento</label><input id="f-data" type="date" required><p class="err" data-for="f-data"></p></div></div>
    <div class="fld"><label for="f-arq">Comprovante</label><label class="drop" for="f-arq" id="drop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg><span class="dt" id="dtxt">Toque para escolher a foto ou o PDF</span><span class="ds">Imagem ou PDF</span></label>
      <input id="f-arq" type="file" accept="image/*,application/pdf" required class="vh"><p class="err" data-for="f-arq"></p></div>
    <div class="rf-act"><button type="submit" class="btn" id="rsend">Enviar comprovante</button><p class="rf-msg" id="rmsg" role="status" aria-live="polite"></p></div>
    <div class="ok" id="rok" role="status" aria-live="polite" hidden><svg class="okc" viewBox="0 0 120 120" aria-hidden="true"><circle class="okc-bg" cx="60" cy="60" r="56"/><path class="okc-tick" d="M34 62l17 17 36-38"/></svg>
      <h3 class="ok-t">Comprovante enviado!</h3><p class="ok-s">Recebemos o comprovante de <strong id="ok-nome"></strong> (<span id="ok-igreja"></span>), no valor de <strong id="ok-valor"></strong>.</p><p class="ok-p">Vamos conferir o pagamento e confirmar com você.</p>
      <div class="ok-b"><button type="button" class="btn" id="rnew">Enviar outro comprovante</button><a class="cbtn" href="#topo"><span>Voltar ao início</span></a></div></div>
  </form>
</div></section></main>
<footer class="foot"><div class="in"><div><p class="big">${tema}</p><p>${e(t.subtitulo)}</p></div><div class="r"><p>Igreja de Nova Vida da Tijuca</p><p>${e([t.datasCurtas, t.cidade].filter(Boolean).join(', '))}</p><p><a href="https://www.novavida.org.br">novavida.org.br</a></p></div></div></footer>
<dialog class="lb" id="lb" aria-label="Foto ampliada"><div class="lb-in"><button type="button" class="x" id="lbx">Fechar</button><button type="button" class="prev" id="lbp" aria-label="Foto anterior">Anterior</button><img id="lbimg" alt=""><p class="lb-cap" id="lbcap"></p><button type="button" class="next" id="lbn" aria-label="Próxima foto">Próxima</button></div></dialog>`;
}

function ligar(raiz, dados, sinal) {
  const $ = id => raiz.getElementById(id), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ouvir = (alvo, tipo, f) => alvo.addEventListener(tipo, f, { signal: sinal });

  // Telas: a página e o formulário de comprovante. O endereço guarda em qual se está.
  function rota(deClique) {
    const h = location.hash.slice(1), comp = h === 'comprovante' || (!h && new URLSearchParams(location.search).has('comprovante'));
    $('inicio').hidden = comp; $('envio').hidden = !comp;
    if (comp) $('ircomp').setAttribute('aria-current', 'page'); else $('ircomp').removeAttribute('aria-current');
    const alvo = !comp && /^(sitio|incluso|lotes|pagamento)$/.test(h) && $(h);
    if (alvo) alvo.scrollIntoView({ behavior: deClique && !calmo ? 'smooth' : 'auto' });
    else raiz.host.scrollTo({ top: 0, behavior: 'auto' });
    if (comp && deClique) $('tcomp').focus({ preventScroll: true });
  }
  ouvir(raiz, 'click', ev => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    ev.preventDefault(); ev.stopPropagation();
    if (location.hash === a.getAttribute('href')) rota(true); else location.hash = a.getAttribute('href');
  });
  ouvir(window, 'hashchange', () => rota(true));

  if (dados.fotos.length) {
    const track = $('track'), slides = [...track.querySelectorAll('.slide')], btns = slides.map(s => s.querySelector('.ph'));
    let idx = 0, espera = false, cur = 0;
    const borda = () => parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    // Medido pela posição na tela: offsetLeft não serve, porque depende do elemento de fora.
    const ate = s => s.getBoundingClientRect().left - track.getBoundingClientRect().left - borda();
    const perto = () => {
      if (track.scrollLeft <= 2) return 0;
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return slides.length - 1;
      return slides.reduce((m, s, i) => Math.abs(ate(s)) < Math.abs(ate(slides[m])) ? i : m, 0);
    };
    const pintar = () => {
      $('count').textContent = `${idx + 1} de ${slides.length}`; $('carcap').textContent = btns[idx].dataset.cap;
      $('cprev').disabled = idx === 0; $('cnext').disabled = idx === slides.length - 1;
      $('bar').style.width = (idx + 1) / slides.length * 100 + '%';
    };
    const ir = i => track.scrollTo({ left: track.scrollLeft + ate(slides[Math.max(0, Math.min(slides.length - 1, i))]), behavior: calmo ? 'auto' : 'smooth' });
    ouvir(track, 'scroll', () => { if (!espera) { espera = true; requestAnimationFrame(() => { idx = perto(); pintar(); espera = false; }); } });
    ouvir($('cprev'), 'click', () => ir(idx - 1)); ouvir($('cnext'), 'click', () => ir(idx + 1));
    ouvir(track, 'keydown', ev => {
      if (ev.target !== track || !/^Arrow(Left|Right)$/.test(ev.key)) return;
      ev.preventDefault(); ir(idx + (ev.key === 'ArrowLeft' ? -1 : 1));
    });
    ouvir(window, 'resize', () => { if (!$('inicio').hidden) { idx = perto(); pintar(); } });
    pintar();
    const lb = $('lb'), mostrar = i => {
      cur = (i + btns.length) % btns.length; const f = btns[cur].querySelector('img');
      $('lbimg').src = f.src; $('lbimg').alt = f.alt; $('lbcap').textContent = btns[cur].dataset.cap;
    };
    btns.forEach((b, i) => ouvir(b, 'click', () => { mostrar(i); lb.showModal(); }));
    ouvir($('lbx'), 'click', () => lb.close()); ouvir($('lbp'), 'click', () => mostrar(cur - 1)); ouvir($('lbn'), 'click', () => mostrar(cur + 1));
    ouvir(lb, 'click', ev => { if (ev.target === lb || ev.target.classList.contains('lb-in')) lb.close(); });
    ouvir(document, 'keydown', ev => { if (lb.open && ev.key === 'ArrowLeft') mostrar(cur - 1); if (lb.open && ev.key === 'ArrowRight') mostrar(cur + 1); });
  }

  // Contagem regressiva, sempre no horário do Rio.
  const inicio = Date.parse(dados.textos.inicio + 'T00:00:00-03:00'), fim = Date.parse((dados.textos.fim || dados.textos.inicio) + 'T00:00:00-03:00') + 864e5, dois = n => String(n).padStart(2, '0');
  (function contar() {
    if (sinal.aborted) return;
    const agora = Date.now(), t = Math.floor((inicio - agora) / 1000);
    if (!(t > 0)) {
      if (agora < fim) { $('clab').textContent = 'o retiro'; $('clock').innerHTML = '<div class="now">Está acontecendo</div>'; } else $('contagem').hidden = true;
      return;
    }
    $('cd-d').textContent = Math.floor(t / 86400); $('cd-h').textContent = dois(Math.floor(t % 86400 / 3600)); $('cd-m').textContent = dois(Math.floor(t % 3600 / 60)); $('cd-s').textContent = dois(t % 60);
    setTimeout(contar, 1000 - Date.now() % 1000);
  })();

  ouvir($('copy'), 'click', async () => {
    const chave = $('pixkey').textContent.trim(); let msg = 'Chave copiada.';
    try { await navigator.clipboard.writeText(chave); } catch {
      const r = document.createRange(), s = getSelection(); r.selectNodeContents($('pixkey')); s.removeAllRanges(); s.addRange(r);
      msg = 'Chave selecionada. Use copiar do seu aparelho.';
    }
    $('copied').textContent = msg; setTimeout(() => { $('copied').textContent = ''; }, 3500);
  });

  // Envio do comprovante.
  const f = $('rf'), arq = $('f-arq'), msg = $('rmsg'), VAZIO = 'Toque para escolher a foto ou o PDF'; let escolhido = null;
  const erro = (id, t) => { f.querySelector(`.err[data-for="${id}"]`).textContent = t || ''; return !t; };
  const limpar = () => { escolhido = null; arq.value = ''; $('drop').classList.remove('has'); $('dtxt').textContent = VAZIO; };
  // Foto grande vira JPEG de até 2000 px antes de subir.
  const encolher = file => new Promise(ok => {
    if (!/^image\//.test(file.type) || file.size < 1.2 * 1024 * 1024) return ok(file);
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const r = Math.min(1, 2000 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = Math.round(im.width * r); cv.height = Math.round(im.height * r); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      cv.toBlob(bl => { URL.revokeObjectURL(url); ok(!bl || bl.size >= file.size ? file : new File([bl], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.85);
    };
    im.onerror = () => { URL.revokeObjectURL(url); ok(file); };
    im.src = url;
  });
  const base64 = file => new Promise((ok, nao) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = nao; r.readAsDataURL(file); });
  ouvir(arq, 'change', async () => {
    erro('f-arq'); const file = arq.files[0];
    if (!file) return limpar();
    if (!/^image\//.test(file.type) && file.type !== 'application/pdf') { limpar(); return erro('f-arq', 'Envie uma imagem ou um PDF.'); }
    escolhido = await encolher(file); $('drop').classList.add('has'); $('dtxt').textContent = escolhido.name;
    if (escolhido.size > LIMITE) erro('f-arq', 'Arquivo grande demais. Envie um arquivo de até 3,5 MB.');
  });
  ouvir($('rnew'), 'click', () => { f.reset(); limpar(); $('rok').hidden = true; f.classList.remove('done'); msg.textContent = ''; $('f-nome').focus(); });
  ouvir(f, 'submit', async ev => {
    ev.preventDefault();
    const v = id => $(id).value.trim(), num = parseFloat(v('f-valor').replace(/[^0-9,.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
    const certo = [
      erro('f-valor', num > 0 ? '' : 'Informe o valor pago, por exemplo 250,00.'), erro('f-data', v('f-data') ? '' : 'Informe a data do pagamento.'),
      erro('f-nome', v('f-nome') ? '' : 'Preencha este campo.'), erro('f-igreja', v('f-igreja') ? '' : 'Preencha este campo.'),
      erro('f-arq', !escolhido ? 'Anexe o comprovante.' : escolhido.size > LIMITE ? 'Arquivo grande demais. Envie um arquivo de até 3,5 MB.' : '')
    ].every(Boolean);
    if (!certo) { msg.className = 'rf-msg bad'; msg.textContent = 'Confira os campos acima.'; return; }
    $('rsend').disabled = true; msg.className = 'rf-msg'; msg.textContent = 'Enviando...';
    try {
      const pacote = { nome: v('f-nome'), igreja: v('f-igreja'), valor: v('f-valor'), data_pagamento: v('f-data'), arquivo_nome: escolhido.name, arquivo_tipo: escolhido.type, arquivo_base64: await base64(escolhido) };
      // Primeiro o Wix, que confirma o recebimento; depois o Drive, que não devolve resposta.
      const r = await fetch(ENVIO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...pacote, mel: $('f-mel').value }) });
      if (r.status === 400) { $('rsend').disabled = false; erro('f-arq', 'Não deu para ler este arquivo. Envie uma foto JPG ou PNG, ou um PDF.'); msg.className = 'rf-msg bad'; msg.textContent = 'Confira os campos acima.'; return; }
      if (!r.ok) throw new Error('http ' + r.status);
      if (!$('f-mel').value) await fetch(DRIVE, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(pacote) }).catch(() => {});
      $('ok-nome').textContent = pacote.nome; $('ok-igreja').textContent = pacote.igreja;
      $('ok-valor').textContent = 'R$ ' + num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      msg.textContent = ''; f.classList.add('done'); $('rok').hidden = false; $('rok').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'center' });
    } catch {
      msg.className = 'rf-msg bad'; msg.textContent = 'Não foi possível enviar agora. Tente de novo em instantes ou fale com a liderança da sua igreja.';
    }
    $('rsend').disabled = false;
  });
  rota(false);
}

async function buscar(sinal) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(API, { signal: sinal });
      if (!r.ok) throw new Error('http ' + r.status);
      return await r.json();
    } catch (x) {
      if (sinal.aborted || i === 2) throw x;
      await new Promise(k => setTimeout(k, 800 * (i + 1)));
    }
  }
}

class Retiro2027 extends HTMLElement {
  connectedCallback() {
    if (this.caixa) return;
    const doc = document.documentElement, caixa = this.caixa = document.createElement('div'), fim = this.fim = new AbortController();
    caixa.id = 'retiro-2027'; caixa.lang = 'pt-BR';
    const raiz = caixa.attachShadow({ mode: 'open' });
    raiz.innerHTML = `<style>${ESTILO}</style><div class="corpo"></div>`;
    this.fontes = document.createElement('link'); this.fontes.rel = 'stylesheet';
    this.fontes.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@500..700&family=UnifrakturCook:wght@700&family=Anton&display=swap';
    document.head.appendChild(this.fontes); document.body.appendChild(caixa);
    // Camada do topo do navegador: cobre o menu do site da igreja.
    if (caixa.showPopover) { caixa.popover = 'manual'; caixa.showPopover(); }
    this.rolagem = doc.style.overflow; doc.style.overflow = 'hidden';
    // No celular o Wix fixa a página em 320 px e refaz esse valor depois de carregar.
    const meta = () => document.querySelector('meta#wixMobileViewport'), certo = 'width=device-width, initial-scale=1, viewport-fit=cover';
    if (meta()) {
      this.largura = meta().content; let vezes = 0;
      const acertar = () => { const m = meta(); if (m && m.content !== certo && vezes++ < 20) m.content = certo; };
      this.vigia = new MutationObserver(acertar);
      this.vigia.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['content'] }); acertar();
    }
    const corpo = raiz.querySelector('.corpo');
    const abrir = async () => {
      corpo.innerHTML = '<div class="espera" role="status">Carregando...</div>';
      try {
        const dados = await buscar(fim.signal);
        if (fim.signal.aborted) return;
        corpo.innerHTML = desenhar(dados); ligar(raiz, dados, fim.signal);
      } catch (x) {
        if (fim.signal.aborted) return;
        console.error('retiro', x);
        corpo.innerHTML = '<div class="espera" role="alert"><p>A página não carregou. Confira sua conexão e tente de novo.</p><button type="button" class="btn">Tentar de novo</button></div>';
        corpo.querySelector('button').onclick = abrir;
      }
    };
    abrir();
  }
  disconnectedCallback() {
    if (!this.caixa) return;
    this.fim.abort(); this.caixa.remove(); this.fontes.remove(); this.caixa = null;
    document.documentElement.style.overflow = this.rolagem;
    if (this.vigia) { this.vigia.disconnect(); const m = document.querySelector('meta#wixMobileViewport'); if (m) m.content = this.largura; }
  }
}
if (!customElements.get('retiro-2027')) customElements.define('retiro-2027', Retiro2027);
