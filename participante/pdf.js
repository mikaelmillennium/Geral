// Os dois PDFs sao montados no proprio aparelho: nada do que a familia preenche sai dele.
// D = dados do retiro; L = { branco, escuro } com o logo em PNG.
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const diaMes = s => `${+s.slice(8)} de ${MESES[s.slice(5, 7) - 1]}`;
const barra = s => s.split('-').reverse().join('/');
const nomeEvento = D => (D.tema ? D.tema + ' - ' : '') + D.nome;
function periodo(D) {
  const mesmo = D.inicio.slice(0, 7) === D.fim.slice(0, 7);
  return `${mesmo ? +D.inicio.slice(8) : diaMes(D.inicio)} a ${diaMes(D.fim)} de ${D.fim.slice(0, 4)}`;
}
function novo(titulo) {
  const d = new jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
  d.setProperties({ title: titulo, author: 'Igreja de Nova Vida da Tijuca' });
  d.setLanguage('pt-BR');
  return d;
}
function carimbar(d, D) {
  if (!D.rascunho) return;
  for (let i = 1; i <= d.getNumberOfPages(); i++) {
    d.setPage(i);
    d.setFont('helvetica', 'bold').setFontSize(90).setTextColor(238, 205, 203);
    d.saveGraphicsState(); d.setGState(new d.GState({ opacity: .45 }));
    d.text('RASCUNHO', 105, 190, { angle: 45, align: 'center', baseline: 'middle' });
    d.restoreGraphicsState();
  }
}

// Texto corrido com trechos em negrito, linhas para preencher e notas numeradas.
// trecho: 'texto' | {b:'negrito'} | {v:valor, mm:largura da linha vazia, n:nota}
function paragrafo(d, trechos, x, y, largura, passo, corpo) {
  const pecas = [];
  d.setFontSize(corpo);
  const larg = (t, b) => { d.setFont('helvetica', b ? 'bold' : 'normal'); return d.getTextWidth(t); };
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
        else { d.setFont('helvetica', p.b ? 'bold' : 'normal').setFontSize(corpo); d.text(p.t, cx, y); }
        if (p.n) { d.setFont('helvetica', 'normal').setFontSize(6.5); d.text(String(p.n), cx + p.w - 1.6, y - 1.6); d.setFontSize(corpo); }
        cx += p.w;
      }
    }
    y += passo;
  });
  return y;
}

function pdfAutorizacao(D, L, f = {}) {
  const d = novo('Autorização para menor - ' + D.nome), ano = D.inicio.slice(0, 4);
  carimbar(d, D);
  d.setTextColor(0).setDrawColor(0);
  d.addImage(L.escuro, 'PNG', 83, 14, 44, 10.6);
  d.setFont('helvetica', 'bold').setFontSize(16).text('AUTORIZAÇÃO DO RESPONSÁVEL', 105, 37, { align: 'center' });
  d.setFont('helvetica', 'normal').setFontSize(8.5);
  d.text('AUTORIZAÇÃO PARA MENORES DE 18 ANOS EM EVENTOS PÚBLICOS', 105, 42.5, { align: 'center' });
  d.text('LEI Nº 8.069, DE 13 DE JULHO DE 1990.', 105, 46.5, { align: 'center' });
  const nasc = f.nascimento ? [{ v: f.nascimento, mm: 1, n: 4 }] : [{ mm: 11 }, '/', { mm: 11 }, '/', { mm: 15, n: 4 }];
  let y = paragrafo(d, [
    'Eu, ', { v: f.responsavel, mm: 96, n: 1 }, ', nacionalidade ', { v: f.nacionalidade, mm: 34 }, ', portador do RG nº ', { v: f.rg, mm: 46 },
    ', órgão expedidor ', { v: f.orgao, mm: 32 }, ' e inscrito no CPF/MF nº ', { v: f.cpf, mm: 46 }, ' declaro para os devidos fins, na qualidade de ',
    { v: f.parentesco, mm: 34, n: 2 }, ' do(a) menor ', { v: f.menor, mm: 100, n: 3 }, ', nascido(a) em ', ...nasc,
    ', que autorizo a sua participação do evento denominado “', { b: nomeEvento(D).toUpperCase() }, '”, a ser realizado entre os dias ', { b: periodo(D) },
    ', no ', { b: D.local.nome }, ', ' + D.local.termo + ', tendo como transporte ônibus alugado pela Igreja de Nova Vida - Ministério Tijuca, autorizando, inclusive, a título gratuito, a captação e divulgação das imagens (fotos, vídeos e afins) interna (igreja) e externamente (mídias sociais, site da igreja, etc), em que o menor apareça.'
  ], 22, 62, 166, 9.2, 11.5);
  y += 8;
  d.setFont('helvetica', 'normal').setFontSize(11.5);
  const local = ['Rio de Janeiro, ', 14, ' de ', 38, ' de ' + ano];
  let x = 105 - local.reduce((s, p) => s + (p.length ? d.getTextWidth(p) : p), 0) / 2;
  for (const p of local) { if (p.length) { d.text(p, x, y); x += d.getTextWidth(p); } else { d.line(x, y + .8, x + p, y + .8); x += p; } }
  y += 23; d.line(50, y, 160, y);
  d.text('Assinatura do responsável legal', 105, y + 5.5, { align: 'center' });
  const tel = 'Telefone de contato do responsável: ';
  if (f.telefone) d.text(tel + f.telefone, 105, y + 13, { align: 'center' });
  else { const w = d.getTextWidth(tel + '(     ) '); x = 105 - (w + 42) / 2; d.text(tel + '(     ) ', x, y + 13); d.line(x + w, y + 13.8, x + w + 42, y + 13.8); }
  y += 25;
  d.setFillColor(255, 231, 120).rect(22, y - 5, 166, 17, 'F');
  d.setFont('helvetica', 'bold').setFontSize(10);
  d.text(d.splitTextToSize('ATENÇÃO: É OBRIGATÓRIO A APRESENTAÇÃO DE UM DOCUMENTO DO RESPONSÁVEL E DO MENOR COM FOTO, NOME COMPLETO E DATA DE NASCIMENTO JUNTO DESTA AUTORIZAÇÃO.', 158), 26, y);
  y += 18;
  d.setFont('helvetica', 'normal').setFontSize(8.5);
  ['Nome completo de quem está autorizando', 'Parentesco (pai, mãe...)', 'Nome completo do menor', 'Data de nascimento do menor'].forEach((t, i) => d.text(`${i + 1}  ${t}`, 22, y + i * 4.3));
  return d;
}

function pdfGuia(D, L) {
  const d = novo('Orientações gerais - ' + D.nome), X = 18, W = 174;
  let y;
  const vermelho = () => d.setTextColor(200, 10, 10), preto = () => d.setTextColor(20, 12, 12);
  const cabe = h => { if (y + h > 282) { d.addPage(); y = 20; } };
  const titulo = (t, h = 22) => { cabe(h); y += 5; vermelho(); d.setFont('helvetica', 'bold').setFontSize(14).text(t, X, y); y += 7; preto(); };
  const sub = (t, h = 14) => { cabe(h); y += 1.5; d.setFont('helvetica', 'bold').setFontSize(10.5).text(t, X, y); y += 5.2; };
  const texto = (t, x = X, w = W) => {
    d.setFont('helvetica', 'normal').setFontSize(10.5);
    const l = d.splitTextToSize(t, w); cabe(l.length * 4.35); d.text(l, x, y, { lineHeightFactor: 1.174 }); y += l.length * 4.35 + 1;
  };
  const item = (t, caixa) => {
    d.setFont('helvetica', 'normal').setFontSize(10.5); cabe(d.splitTextToSize(t, W - 6).length * 4.35);
    if (caixa) d.setDrawColor(20, 12, 12).setLineWidth(.3).rect(X, y - 3, 3.4, 3.4); else d.setFillColor(200, 10, 10).circle(X + 1.4, y - 1.2, .8, 'F');
    texto(t, X + 6, W - 6);
  };
  d.setFillColor(200, 10, 10).rect(0, 0, 210, 34, 'F');
  d.setTextColor(255).setFont('helvetica', 'bold').setFontSize(16).text(nomeEvento(D), X, 16);
  d.setFont('helvetica', 'normal').setFontSize(12).text('Orientações gerais', X, 24);
  d.addImage(L.branco, 'PNG', 154, 11, 38, 9.1);
  y = 41; preto();
  titulo('Local e duração');
  texto(`${D.local.nome}, ${D.local.cidade}${D.local.endereco ? '. ' + D.local.endereco : ''}.`); texto(`De ${periodo(D)}.`);
  titulo('Embarque');
  texto(`Dia ${barra(D.inicio)} (sábado), a partir das ${D.chegada} da manhã. Os ônibus saem no máximo às ${D.saida}.`);
  for (const o of D.onibus) { const e = D.embarques[o.embarque]; item(`Ônibus ${o.n}: ${e.nome}, ${e.rua}`); }
  y += 2; D.regrasOnibus.forEach(t => item(t));
  titulo('O que levar', 30);
  for (const g of D.levar) { sub(g.grupo, 16); g.itens.forEach(i => item(i.t + (i.obs ? ` (${i.obs[0].toLowerCase() + i.obs.slice(1)})` : ''), true)); }
  y += 2; d.setFont('helvetica', 'bold'); texto('Leve somente o necessário.');
  titulo('O que não levar', 30); D.naoLevar.forEach(t => item(t));
  titulo('Orientações', 30);
  for (const g of D.guia) { sub(g.titulo, 18); g.itens.forEach(t => item(t)); }
  titulo('Retorno'); texto(`Dia ${barra(D.fim)}, com saída do sítio prevista para as ${D.volta} da manhã.`);
  titulo('Responsáveis pelo retiro'); D.contatos.forEach(c => texto(`${c.nome}: ${c.tel}`)); texto(D.grupo);
  const n = d.getNumberOfPages();
  for (let i = 1; i <= n; i++) { d.setPage(i); d.setFont('helvetica', 'normal').setFontSize(8.5); d.setTextColor(90, 75, 72); d.text(`${D.nome}, página ${i} de ${n}`, 105, 291, { align: 'center' }); }
  carimbar(d, D);
  return d;
}
