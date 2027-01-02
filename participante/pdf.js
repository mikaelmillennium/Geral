// Os dois PDFs sao montados no proprio aparelho: nada do que a familia preenche sai dele.
// D = dados do retiro; L = { escuro (logo da igreja), arte (cartaz sobre papel), arteBranca (cartaz sobre branco) }.
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const diaMes = s => `${+s.slice(8)} de ${MESES[s.slice(5, 7) - 1]}`;
const nomeEvento = D => (D.tema ? D.tema + ' - ' : '') + D.nome;
function periodo(D) {
  const mesmo = D.inicio.slice(0, 7) === D.fim.slice(0, 7);
  return `${mesmo ? +D.inicio.slice(8) : diaMes(D.inicio)} a ${diaMes(D.fim)} de ${D.fim.slice(0, 4)}`;
}
const TINTA = [16, 7, 8], VERMELHO = [225, 10, 10], CIANO = [47, 208, 245], PAPEL = [224, 217, 209], BRANCO = [255, 255, 255];
function novo(titulo) {
  const d = new jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
  d.setProperties({ title: titulo, author: 'Igreja de Nova Vida da Tijuca' });
  d.setLanguage('pt-BR');
  for (const [nome, estilo, dados] of [['Anton', 'normal', FONTES_PDF.anton], ['Montserrat', 'normal', FONTES_PDF.texto], ['Montserrat', 'bold', FONTES_PDF.forte]]) {
    d.addFileToVFS(nome + estilo + '.ttf', dados); d.addFont(nome + estilo + '.ttf', nome, estilo);
  }
  return d;
}

// Codigo QR em vetor, sobre branco com a margem que os leitores pedem; no PDF aberto, tambem e um link.
function qr(d, link, x, y, lado) {
  const q = qrcode(0, 'M'); q.addData(link); q.make();
  const n = q.getModuleCount(), m = lado / (n + 8);
  d.setFillColor(...BRANCO).rect(x, y, lado, lado, 'F').setFillColor(0, 0, 0);
  for (let l = 0; l < n; l++) for (let c = 0; c < n; c++) {
    if (!q.isDark(l, c)) continue;
    let k = 1; while (c + k < n && q.isDark(l, c + k)) k++;
    d.rect(x + (c + 4) * m, y + (l + 4) * m, k * m, m + .02, 'F'); c += k;
  }
  d.link(x, y, lado, lado, { url: link });
}

// Texto corrido com trechos em negrito, linhas para preencher e notas numeradas.
// trecho: 'texto' | {b:'negrito'} | {v:valor, mm:largura da linha vazia, n:nota}
function paragrafo(d, trechos, x, y, largura, passo, corpo) {
  const pecas = [];
  d.setFontSize(corpo);
  const larg = (t, b) => { d.setFont('Montserrat', b ? 'bold' : 'normal'); return d.getTextWidth(t); };
  for (const t of trechos) {
    if (t.mm && !t.v) pecas.push({ vazio: true, w: t.mm + (t.n ? 2 : 0), n: t.n, mm: t.mm });
    else {
      const b = !!(t.b || t.v), partes = String(t.b || t.v || t).split(/( )/).filter(Boolean);
      partes.forEach((p, i) => pecas.push({ t: p, b, w: larg(p, b) + (t.n && i === partes.length - 1 ? 2 : 0), n: i === partes.length - 1 ? t.n : 0 }));
    }
  }
  // Pecas sem espaco entre si (valor + virgula) ficam juntas na quebra de linha.
  const blocos = [];
  for (const p of pecas) {
    if (p.t === ' ') blocos.push({ espaco: true, w: p.w });
    else if (blocos.length && !blocos.at(-1).espaco) { blocos.at(-1).p.push(p); blocos.at(-1).w += p.w; }
    else blocos.push({ p: [p], w: p.w });
  }
  const linhas = [[]]; let usado = 0;
  for (const b of blocos) {
    if (b.espaco) { if (linhas.at(-1).length) { linhas.at(-1).push(b); usado += b.w; } continue; }
    if (usado + b.w > largura && linhas.at(-1).length) { linhas.push([]); usado = 0; }
    linhas.at(-1).push(b); usado += b.w;
  }
  linhas.forEach((l, i) => {
    while (l.at(-1) && l.at(-1).espaco) l.pop();
    const sobra = largura - l.reduce((s, b) => s + b.w, 0), vaos = l.filter(b => b.espaco).length;
    const extra = i < linhas.length - 1 && vaos ? sobra / vaos : 0;
    let cx = x;
    for (const b of l) {
      if (b.espaco) { cx += b.w + extra; continue; }
      for (const p of b.p) {
        if (p.vazio) d.setLineWidth(.25).line(cx, y + .8, cx + p.mm, y + .8);
        else { d.setFont('Montserrat', p.b ? 'bold' : 'normal').setFontSize(corpo); d.text(p.t, cx, y); }
        if (p.n) { d.setFont('Montserrat', 'normal').setFontSize(6.5); d.text(String(p.n), cx + p.w - 1.6, y - 1.6); d.setFontSize(corpo); }
        cx += p.w;
      }
    }
    y += passo;
  });
  return y;
}

// Titulo de cartaz: Anton em caixa alta com sombra dura.
function cartaz(d, t, x, y, corpo, cor, sombra, op = {}) {
  d.setFont('Anton', 'normal').setFontSize(corpo); t = t.toUpperCase();
  const s = corpo * .016;
  if (sombra) d.setTextColor(...sombra).text(t, x + s, y + s, op);
  d.setTextColor(...cor).text(t, x, y, op);
}
function caixa(d, x, y, w, h, cor = BRANCO, sombra = TINTA, r = 4) {
  d.setFillColor(...sombra).roundedRect(x + 1.5, y + 1.5, w, h, r, r, 'F');
  d.setFillColor(...cor).setDrawColor(...TINTA).setLineWidth(.55).roundedRect(x, y, w, h, r, r, 'FD');
}

function pdfAutorizacao(D, L, f = {}) {
  const d = novo('Autorização para menor - ' + D.nome), ano = D.inicio.slice(0, 4), X = 20, W = 170;
  d.setFillColor(...VERMELHO).rect(0, 0, 210, 4, 'F').setFillColor(...CIANO).rect(0, 4, 210, 1.6, 'F');
  d.addImage(L.arteBranca, 'JPEG', 70, 8, 70, 50);
  cartaz(d, 'Autorização do responsável', 105, 67, 25, VERMELHO, null, { align: 'center' });
  d.setTextColor(0).setDrawColor(0);
  d.setFont('Montserrat', 'bold').setFontSize(8).text('Autorização para menores de 18 anos em eventos públicos. Lei nº 8.069, de 13 de julho de 1990.', 105, 73, { align: 'center' });
  const nasc = f.nascimento ? [{ v: f.nascimento, mm: 1, n: 4 }] : [{ mm: 11 }, '/', { mm: 11 }, '/', { mm: 15, n: 4 }];
  let y = paragrafo(d, [
    'Eu, ', { v: f.responsavel, mm: 96, n: 1 }, ', nacionalidade ', { v: f.nacionalidade, mm: 34 }, ', portador do RG nº ', { v: f.rg, mm: 46 },
    ', órgão expedidor ', { v: f.orgao, mm: 32 }, ' e inscrito no CPF/MF nº ', { v: f.cpf, mm: 46 }, ' declaro para os devidos fins, na qualidade de ',
    { v: f.parentesco, mm: 34, n: 2 }, ' do(a) menor ', { v: f.menor, mm: 100, n: 3 }, ', nascido(a) em ', ...nasc,
    ', que autorizo a sua participação do evento denominado “', { b: nomeEvento(D).toUpperCase() }, '”, a ser realizado entre os dias ', { b: periodo(D) },
    ', no ', { b: D.local.nome }, ', ' + D.local.termo + ', tendo como transporte ônibus alugado pela Igreja de Nova Vida - Ministério Tijuca, autorizando, inclusive, a título gratuito, a captação e divulgação das imagens (fotos, vídeos e afins) interna (igreja) e externamente (mídias sociais, site da igreja, etc), em que o menor apareça.'
  ], X, 85, W, 8.8, 10);
  y = Math.max(y + 7, 196);
  d.setFont('Montserrat', 'normal').setFontSize(10);
  const local = ['Rio de Janeiro, ', 14, ' de ', 38, ' de ' + ano];
  let x = 105 - local.reduce((s, p) => s + (p.length ? d.getTextWidth(p) : p), 0) / 2;
  for (const p of local) { if (p.length) { d.text(p, x, y); x += d.getTextWidth(p); } else { d.line(x, y + .8, x + p, y + .8); x += p; } }
  y += 19; d.line(50, y, 160, y);
  d.text('Assinatura do responsável legal', 105, y + 5, { align: 'center' });
  const tel = 'Telefone de contato do responsável: ';
  if (f.telefone) d.text(tel + f.telefone, 105, y + 11.5, { align: 'center' });
  else { const w = d.getTextWidth(tel + '(     ) '); x = 105 - (w + 42) / 2; d.text(tel + '(     ) ', x, y + 11.5); d.line(x + w, y + 12.3, x + w + 42, y + 12.3); }
  y += 18;
  caixa(d, X, y, W, 18, CIANO, TINTA, 3);
  cartaz(d, 'Atenção', X + 5, y + 11.6, 19, TINTA);
  d.setFont('Montserrat', 'bold').setFontSize(8.8);
  d.text(d.splitTextToSize('É obrigatório apresentar, junto com esta autorização, um documento com foto do responsável e outro do menor, com nome completo e data de nascimento.', W - 42), X + 36, y + 6);
  y += 26;
  d.setFont('Montserrat', 'normal').setFontSize(7.5);
  ['Nome completo de quem está autorizando', 'Parentesco (pai, mãe...)', 'Nome completo do menor', 'Data de nascimento do menor'].forEach((t, i) => d.text(`${i + 1}  ${t}`, X, y + i * 3.9));
  d.addImage(L.escuro, 'PNG', 148, y - 1, 42, 10.1);
  return d;
}

// Guia em paginas de cartaz: capa com a arte, depois cartoes em duas colunas que passam de pagina se o texto crescer.
function pdfGuia(D, L) {
  const d = novo('Orientações gerais - ' + D.nome), X = 14, W = 182, V = 6, C = (W - V) / 2, FIM = 279;
  const fundo = () => d.setFillColor(...PAPEL).rect(0, 0, 210, 297, 'F');
  const pagina = () => {
    d.addPage(); fundo();
    d.addImage(L.arte, 'JPEG', 142, 4, 56, 40, 'arte');
    d.setFillColor(...VERMELHO).rect(0, 15, 5, 20, 'F');
    d.setFont('Montserrat', 'bold').setFontSize(11).setTextColor(...TINTA).text(D.nome, X, 20);
    cartaz(d, 'Orientações gerais', X, 33, 31, VERMELHO, TINTA);
    return 46;
  };
  const secao = (t, y) => { cartaz(d, t, X, y + 9, 25, VERMELHO, TINTA); return y + 13.5; };
  const linhas = (t, w, corpo = 9.6, estilo = 'normal') => { d.setFont('Montserrat', estilo).setFontSize(corpo); return d.splitTextToSize(t, w); };
  const P = 4.5; // altura da linha de texto
  // cartao: { titulo, itens: [{t, obs}], marca: 'caixa' | 'ponto' | 'x', escuro }
  const medir = (c, w) => {
    c.l = c.itens.map(i => ({ t: linhas(i.t, w - 17, 9.6, c.marca === 'caixa' ? 'bold' : 'normal'), o: i.obs ? linhas(i.obs, w - 17, 8.4) : [] }));
    return c.h = 15 + c.l.reduce((s, i) => s + i.t.length * P + i.o.length * 3.9 + 2, 0) + 1.5;
  };
  const desenhar = (c, x, y, w) => {
    if (!c.semCaixa) caixa(d, x, y, w, c.h, c.escuro ? TINTA : BRANCO, c.escuro ? VERMELHO : TINTA);
    cartaz(d, c.titulo, x + 5.5, y + 9.8, 16, c.escuro ? BRANCO : VERMELHO);
    let cy = y + 17;
    const texto = c.escuro ? BRANCO : TINTA;
    for (const i of c.l) {
      const mx = x + 5.8, my = cy - 3;
      if (c.marca === 'caixa') d.setDrawColor(...TINTA).setLineWidth(.5).roundedRect(mx, my - .3, 3.9, 3.9, .9, .9, 'S');
      else if (c.marca === 'x') d.setDrawColor(...CIANO).setLineWidth(.9).line(mx + .4, my + .3, mx + 3, my + 2.9).line(mx + 3, my + .3, mx + .4, my + 2.9);
      else d.setFillColor(...VERMELHO).circle(mx + 1.5, my + 1.7, 1.1, 'F');
      d.setTextColor(...texto).setFont('Montserrat', c.marca === 'caixa' ? 'bold' : 'normal').setFontSize(9.6);
      i.t.forEach(t => { d.text(t, x + 12.5, cy); cy += P; });
      d.setFont('Montserrat', 'normal').setFontSize(8.4);
      i.o.forEach(t => { d.text(t, x + 12.5, cy - .3); cy += 3.9; });
      cy += 2;
    }
  };
  // Cada cartao vai para a coluna mais curta; sem espaco, abre outra pagina.
  const colunas = (cs, y) => {
    let a = [y, y];
    for (const c of cs) {
      medir(c, C);
      let k = a[0] <= a[1] ? 0 : 1;
      if (a[k] + c.h > FIM) k = 1 - k;
      if (a[k] + c.h > FIM) { const n = pagina(); a = [n, n]; k = 0; }
      desenhar(c, X + k * (C + V), a[k], C); a[k] += c.h + V;
    }
    return Math.max(...a);
  };

  // 1: capa, quando, onde e embarque
  fundo();
  d.addImage(L.arte, 'JPEG', 30, 3, 150, 107.1, 'arte');
  d.setFillColor(...TINTA).lines([[214, -5], [0, 17], [-214, 5]], -2, 110.5, [1, 1], 'F', true);
  d.setFillColor(...VERMELHO).lines([[214, -5], [0, 15], [-214, 5]], -2, 111.5, [1, 1], 'F', true);
  cartaz(d, 'Orientações gerais', X, 123.4, 29, BRANCO, TINTA, { angle: 1.34 });
  cartaz(d, `${D.inicio.slice(8)} a ${diaMes(D.fim)} de ${D.fim.slice(0, 4)}`, 196, 119.4, 17, BRANCO, null, { angle: 1.34, align: 'right' });
  let y = 136;
  const ficha = (x, w, r, v, o, cor) => {
    caixa(d, x, y, w, 27, cor, TINTA);
    d.setFont('Montserrat', 'bold').setFontSize(9).setTextColor(...(cor === VERMELHO ? BRANCO : TINTA)).text(r, x + 5, y + 7);
    cartaz(d, v, x + 5, y + 17, 20, cor === VERMELHO ? BRANCO : TINTA);
    d.setFont('Montserrat', 'bold').setFontSize(8.8).text(o, x + 5, y + 23);
  };
  const t3 = (W - 2 * V) / 3;
  ficha(X, t3, 'Onde', D.local.nome, D.local.cidade, BRANCO);
  ficha(X + t3 + V, t3, 'Chegue a partir das', D.chegada, `Sábado, ${diaMes(D.inicio)}`, CIANO);
  ficha(X + 2 * (t3 + V), t3, 'Os ônibus saem às', D.saida, 'No máximo, sem espera', VERMELHO);
  let desce = 0;
  if (D.local.endereco) {
    desce = 7;
    const t = 'Endereço do sítio: ', fim = `${D.local.endereco}, ${D.local.cidade}`;
    d.setFont('Montserrat', 'bold').setFontSize(9).setTextColor(...TINTA).text(t, X, 171.5);
    const w = d.getTextWidth(t); d.setFont('Montserrat', 'normal').text(fim, X + w, 171.5);
    d.link(X, 167.5, w + d.getTextWidth(fim), 6, { url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([D.local.nome, fim].join(', ')) });
  }
  y = secao('Embarque', 172 + desce);
  for (const [i, o] of D.onibus.entries()) {
    const m = D.embarques[o.embarque], x = X + i * (t3 + V);
    const n = linhas(m.nome, t3 - 27, 9, 'bold'), r = linhas(m.rua, t3 - 27, 8.6);
    caixa(d, x, y, t3, 29);
    d.setFillColor(...CIANO).setDrawColor(...TINTA).setLineWidth(.5).roundedRect(x + 4, y + 5, 16, 19, 3, 3, 'FD');
    d.setFont('Montserrat', 'bold').setFontSize(6.6).setTextColor(...TINTA).text('Ônibus', x + 12, y + 9.3, { align: 'center' });
    cartaz(d, String(o.n), x + 12, y + 20.5, 27, TINTA, null, { align: 'center' });
    d.setFont('Montserrat', 'bold').setFontSize(9).text(n, x + 23.5, y + 8.6);
    d.setFont('Montserrat', 'normal').setFontSize(8.6).text(r, x + 23.5, y + 9.2 + n.length * 3.7);
  }
  if (!D.onibus.length) {
    caixa(d, X, y, W, 29, CIANO);
    cartaz(d, 'Ônibus e local a definir', X + 6, y + 13, 22, TINTA);
    d.setFont('Montserrat', 'bold').setFontSize(9.6).text('O seu vai aparecer em novavida.org.br/retiro-2027-participante.', X + 6, y + 22);
  }
  y += 37;
  const regras = { titulo: 'Regras do ônibus', itens: D.regrasOnibus.map(t => ({ t })), marca: 'ponto', escuro: true };
  if (y + medir(regras, W) > FIM + 4) y = pagina();
  desenhar(regras, X, y, W);

  // 2: mala
  y = secao('O que levar', pagina());
  d.setFont('Montserrat', 'bold').setFontSize(10).setTextColor(...TINTA).text('Leve somente o necessário.', X + 62, y - 5);
  y = colunas([...D.levar.map(g => ({ titulo: g.grupo, itens: g.itens, marca: 'caixa' }))], y);
  // em largura total, com a lista partida em duas colunas
  const meio = Math.ceil(D.naoLevar.length / 2) - 1, nao = [D.naoLevar.slice(0, meio), D.naoLevar.slice(meio)].map(l => ({ titulo: 'O que não levar', itens: l.map(t => ({ t })), marca: 'x', escuro: true }));
  const alto = Math.max(...nao.map(c => medir(c, C)));
  if (y + alto > FIM + 3) y = pagina();
  caixa(d, X, y, W, alto, TINTA, VERMELHO);
  nao.forEach((c, i) => desenhar({ ...c, h: alto, semCaixa: true, titulo: i ? '' : c.titulo }, X + i * (C + V), y, C));

  // 3: convivencia, volta e contatos
  y = secao('No sítio', pagina());
  y = colunas(D.guia.map(g => ({ titulo: g.titulo, itens: g.itens.map(t => ({ t })), marca: 'ponto' })), y);
  if (y + 50 > FIM + 3) y = pagina();
  caixa(d, X, y, C, 50, VERMELHO, TINTA);
  cartaz(d, 'Retorno', X + 6, y + 12, 19, BRANCO);
  cartaz(d, `Saída às ${D.volta}`, X + 6, y + 26, 29, BRANCO, TINTA);
  d.setFont('Montserrat', 'bold').setFontSize(10).setTextColor(...BRANCO);
  d.text(d.splitTextToSize(`Quarta-feira, ${diaMes(D.fim)}. Cada ônibus volta para o local onde embarcou.`, C - 12), X + 6, y + 35);
  const x2 = X + C + V;
  caixa(d, x2, y, C, 50, CIANO, TINTA);
  cartaz(d, 'Fale com a gente', x2 + 6, y + 12, 19, TINTA);
  if (D.grupoLink) {
    const lado = 33, qx = x2 + C - lado - 5, qy = y + 13.5, tx = x2 + 6, tl = qx - tx - 3, c = D.contatos[0];
    qr(d, D.grupoLink, qx, qy, lado);
    d.setTextColor(...TINTA).setFont('Montserrat', 'bold').setFontSize(10).text(c.nome, tx, y + 19);
    d.setFont('Anton', 'normal').setFontSize(14).text(c.tel, tx, y + 25.5);
    d.setFont('Montserrat', 'bold').setFontSize(10).text('Grupo no WhatsApp', tx, y + 35);
    d.setFont('Montserrat', 'normal').setFontSize(8.8).text(d.splitTextToSize('Aponte a câmera para o código ou toque nele.', tl), tx, y + 39.5);
  } else {
    let cy = y + 20;
    for (const c of D.contatos) { d.setFont('Montserrat', 'bold').setFontSize(10).setTextColor(...TINTA).text(c.nome, x2 + 6, cy); d.setFont('Anton', 'normal').setFontSize(13).text(c.tel, x2 + C - 6, cy + .3, { align: 'right' }); cy += 7.5; }
    d.setFont('Montserrat', 'normal').setFontSize(8.8).text(d.splitTextToSize(D.grupo, C - 12), x2 + 6, cy + 1);
  }

  const n = d.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    d.setPage(i); d.addImage(L.escuro, 'PNG', X, 285.5, 27, 6.5, 'igreja');
    d.setFont('Montserrat', 'bold').setFontSize(8).setTextColor(...TINTA).text(`Página ${i} de ${n}`, 196, 290, { align: 'right' });
  }
  return d;
}
