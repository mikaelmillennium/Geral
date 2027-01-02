// Testa a página do retiro com o backend real e dados iguais aos do CMS. node testes/retiro.cjs [pasta das fotos]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const R = path.join(__dirname, '..'), le = n => fs.readFileSync(path.join(R, n), 'utf8'), FOTOS = process.argv[2];
const dados = JSON.parse(le('testes/retiro-dados.json')), inicial = JSON.stringify(dados);
const recebidos = [], enviados = []; let quebrado = false;
// Troca só os módulos do Wix por imitações; o resto do retiro.js roda como está.
const modulos = {
  'wix-http-functions': { response: x => x },
  'wix-data': { default: { query: c => { const q = { ascending: () => q, limit: () => q, find: async () => { if (quebrado) throw new Error('CMS fora'); return { items: dados[c] }; } }; return q; }, insert: async (c, i) => { recebidos.push([c, i]); return i; } } },
  'wix-media-backend': { mediaManager: { upload: async (pasta, b, nome, o) => { enviados.push([pasta, b.length, nome, o]); return { fileUrl: 'wix:document://v1/x/' + nome }; } } }
};
globalThis.__wix = modulos;
let fonte = le('wix/retiro.js').replace(/import \{ (\w+) \} from '([^']+)';/g, "const { $1 } = globalThis.__wix['$2'];").replace(/import (\w+) from '([^']+)';/g, "const $1 = globalThis.__wix['$2'].default;");
const HTML = '<!DOCTYPE html><meta charset=utf-8><meta name=viewport id=wixMobileViewport content="width=320, user-scalable=yes"><base href="/"><style>html{font-size:10px}*{color:red;--display:inline-block;--sans:0;--bg:0,0,0;--fg:0,0,0;--red:0}div{background:transparent;font-size:40px;border:9px solid red}header{position:fixed;z-index:99999;background:#ccc;width:100%}</style><header>Menu do site</header><div style="height:3000px;transform:translateZ(0)"><retiro-2027></retiro-2027></div><script type=module src=/r.js></script>';
(async () => {
  const B = await import('data:text/javascript;base64,' + Buffer.from(fonte).toString('base64'));
  assert.equal(B.dia(new Date('2027-02-06T00:00:00Z')), '2027-02-06'); assert.equal(B.dia(''), '');
  assert.equal(B.imagem('wix:image://v1/a~mv2.jpg/f.jpg#originWidth=4000&originHeight=3000', 1280).url, 'https://static.wixstatic.com/media/a~mv2.jpg/v1/fit/w_1280,h_960,q_85/a~mv2.jpg');
  assert.equal(B.tipoDoArquivo(Buffer.from('<script>')), null);
  const s = http.createServer(async (q, r) => {
    const u = q.url.split('?')[0], manda = x => { r.writeHead(x.status, x.headers); r.end(x.body); };
    if (u === '/r.js') { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(le('wix/public/retiro-2027.js')); }
    if (u === '/_functions/retiro') return manda(await B.lerRetiro());
    if (u === '/_functions/comprovante') { let c = ''; for await (const p of q) c += p; return manda(await B.guardarComprovante({ body: { text: async () => c } })); }
    if (u === '/retiro2027') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(HTML); }
    r.writeHead(404); r.end();
  });
  await new Promise(k => s.listen(0, k));
  const base = `http://localhost:${s.address().port}/retiro2027`, b = await chromium.launch(), erros = [];
  const abrir = async (w, h, url = base) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 600, hasTouch: w < 600, locale: 'pt-BR', reducedMotion: 'reduce' }), p = await c.newPage();
    p.on('pageerror', x => erros.push(x.message)); p.drive = [];
    await p.route('https://script.google.com/**', r => { p.drive.push(JSON.parse(r.request().postData())); r.fulfill({ body: '' }); });
    await p.goto(url); return [p, p.locator('#retiro-2027')];
  };
  const largura = async p => assert(await p.evaluate(() => { const c = document.querySelector('#retiro-2027'); return c.scrollWidth <= c.clientWidth; }), 'sobra na lateral');
  // Conteúdo, fotos e tamanho em computador e celular.
  await Promise.all([[1280, 900], [390, 844]].map(async ([w, h]) => {
    const [p, f] = await abrir(w, h);
    await f.locator('.hl').waitFor(); await p.waitForFunction(w => innerWidth === w, w); await largura(p);
    assert.match(await f.locator('#lotes .h2').evaluate(e => getComputedStyle(e).fontFamily), /^"?Anton/); // o Wix usa --display na página
    assert.equal(await f.locator('#acesso').evaluate(a => new URL(a.href).pathname), '/retiro-2027-participante'); assert(await f.locator('#acesso').isVisible());
    assert.equal(await f.locator('.tk.sold').count(), 2); assert.equal(await f.locator('.tk.open .tk-inst').textContent(), '12x R$77');
    assert.equal(await f.getByText('Os lotes 1 e 2 já esgotaram.').count(), 1); assert.equal(await f.locator('.slide').count(), 20);
    assert.equal(await f.locator('#count').textContent(), '1 de 20'); await f.locator('#cnext').click(); await f.getByText('2 de 20').waitFor();
    await f.locator('.ph').nth(1).click(); await f.locator('#lbx').waitFor(); await p.keyboard.press('ArrowRight');
    assert.equal(await f.locator('#lbcap').textContent(), 'Piscina e salão ao entardecer'); await f.locator('#lbx').click();
    if (w > 600) { await f.locator('.lk[href="#lotes"]').click(); await p.waitForFunction(() => { const c = document.querySelector('#retiro-2027').shadowRoot.getElementById('lotes').getBoundingClientRect().top; return c > 0 && c < 200; }); }
    if (FOTOS) {
      await f.evaluate(async c => { for (const i of c.shadowRoot.querySelectorAll('img')) i.loading = 'eager'; });
      await p.waitForFunction(() => [...document.querySelector('#retiro-2027').shadowRoot.querySelectorAll('img[src]')].every(i => i.complete && i.naturalWidth));
      const alto = await f.evaluate(c => { c.scrollTo(0, 0); c.shadowRoot.querySelector('#track').scrollLeft = 0; return c.scrollHeight; });
      await p.setViewportSize({ width: w, height: alto }); await p.waitForTimeout(400); await p.screenshot({ path: `${FOTOS}/novo-${w}.png` }); console.log(w, 'altura', alto);
    }
  }));
  // Nenhum texto de botão passa da borda, nem em celular estreito.
  await Promise.all([390, 360, 320].map(async w => {
    const [p, f] = await abrir(w, 800); await f.locator('.hl').waitFor(); await p.waitForFunction(w => innerWidth === w, w); await p.waitForTimeout(500);
    assert.deepEqual(await f.locator('.btn, .cbtn').evaluateAll(l => l.filter(b => b.offsetWidth && b.scrollWidth > b.clientWidth).map(b => b.textContent.trim())), [], 'botão com texto para fora em ' + w);
    if (FOTOS) await f.locator('.pay').screenshot({ path: `${FOTOS}/pay-${w}.png` });
  }));
  // Comprovante: campos vazios, arquivo falso, PDF certo.
  {
    const [p, f] = await abrir(390, 844, base + '#comprovante');
    await f.locator('#rsend').waitFor(); assert(!await f.locator('.hl').isVisible()); await largura(p);
    await f.locator('#rsend').click(); assert.equal(await f.locator('.err:not(:empty)').count(), 5);
    await f.locator('#f-nome').fill('José <b>Teste</b>'); await f.locator('#f-igreja').fill('INV Tijuca'); await f.locator('#f-valor').fill('1.250,00'); await f.locator('#f-data').fill('2026-12-29');
    await f.locator('#f-arq').setInputFiles({ name: 'falso.pdf', mimeType: 'application/pdf', buffer: Buffer.from('nada') }); await f.locator('#rsend').click();
    await f.getByText('Não deu para ler este arquivo').waitFor(); assert.equal(recebidos.length + p.drive.length, 0);
    await f.locator('#f-arq').setInputFiles({ name: 'grande.pdf', mimeType: 'application/pdf', buffer: Buffer.concat([Buffer.from('%PDF-1.4'), Buffer.alloc(3.8e6)]) });
    await f.locator('.err[data-for="f-arq"]', { hasText: 'até 3,5 MB' }).waitFor({ timeout: 5000 });
    await f.locator('#f-arq').setInputFiles({ name: 'pix.pdf', mimeType: 'application/pdf', buffer: Buffer.concat([Buffer.from('%PDF-1.4'), Buffer.alloc(3.6e6)]) }); await f.locator('#rsend').click();
    await f.locator('#rok').waitFor(); assert.equal(await f.locator('#ok-nome').textContent(), 'José <b>Teste</b>'); assert.match(await f.locator('#ok-valor').textContent(), /1\.250,00/);
    assert.equal(p.drive.length, 1); assert.deepEqual(Object.keys(p.drive[0]), ['nome', 'igreja', 'valor', 'data_pagamento', 'arquivo_nome', 'arquivo_tipo', 'arquivo_base64']);
    assert.equal(recebidos[0][0], 'RetiroComprovantes'); assert.equal(recebidos[0][1].dataPagamento, '2026-12-29'); assert.equal(enviados[0][3].metadataOptions.isPrivate, true);
    assert(await f.locator('#rok').evaluate(x => x.getBoundingClientRect().right <= innerWidth - 12), 'cartão passa da borda');
    if (FOTOS) await p.screenshot({ path: `${FOTOS}/novo-enviado.png` });
    await f.locator('#rok a').click(); await f.locator('.hl').waitFor(); await p.goBack(); await f.locator('#rf').waitFor();
    await p.evaluate(() => document.querySelector('retiro-2027').remove()); assert.equal(await p.locator('#retiro-2027').count(), 0);
  }
  // O que muda quando se edita o CMS.
  {
    dados.RetiroLotes[2].esgotado = true; dados.RetiroLotes.push({ nome: 'Lote 4', ordem: 4, parcelado: '12x R$80', pix: 'R$809', esgotado: false, mostrar: true });
    dados.RetiroFotos[0].mostrar = false; dados.RetiroTextos[0].titulo = '<img src=x onerror=alert(1)>';
    let [, f] = await abrir(1280, 900); await f.locator('.hl').waitFor();
    assert.equal(await f.locator('.tk.open .tk-name').textContent(), 'Lote 4'); assert.equal(await f.getByText('Os lotes 1, 2 e 3 já esgotaram.').count(), 1);
    assert.equal(await f.locator('.slide').count(), 19); assert.equal(await f.locator('.hl img').count(), 0); assert.equal(await f.locator('a.btn[target=_blank]').count(), 3);
    dados.RetiroTextos[0].inscricoesAbertas = false; [, f] = await abrir(1280, 900); await f.locator('.hl').waitFor(); assert.equal(await f.locator('a.btn[target=_blank]').count(), 0);
    dados.RetiroLotes.forEach(l => { l.esgotado = true; }); [, f] = await abrir(1280, 900); await f.getByText('Lotes esgotados').waitFor();
    quebrado = true; [, f] = await abrir(1280, 900); await f.getByText('A página não carregou').waitFor();
    quebrado = false; Object.assign(dados, JSON.parse(inicial)); await f.getByText('Tentar de novo').click(); await f.locator('.hl').waitFor();
  }
  assert.deepEqual(erros, []); console.log('ok retiro'); await b.close(); s.close();
})().catch(x => { console.error(x); process.exit(1); });
