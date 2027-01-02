// Roda dentro de app(CONFIG): CONFIG.raiz = onde o app vive, CONFIG.sinal = avisa quando a pagina sai.
// CONFIG.entrar(pedido) -> {status, body}; CONFIG.salvar(nome, blob) substitui o download (previa).
const R = CONFIG.raiz, $ = s => R.querySelector(s), $$ = s => [...R.querySelectorAll(s)];
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }, e = t => String(t).replace(/[&<>"']/g, c => ESC[c]);
const CH = 'retiro2027';
const ler = () => { try { return JSON.parse(localStorage[CH]) || {}; } catch { return {}; } };
let S = ler(), D = S.dados;
const guardar = () => { try { localStorage[CH] = JSON.stringify(S); } catch { /* sem espaco ou modo privado: segue so na memoria */ } };
const chamar = CONFIG.entrar || (async pedido => {
  const r = await fetch(CONFIG.api, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(pedido) });
  return { status: r.status, body: await r.json().catch(() => ({})) };
});
const hojeRio = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const semana = s => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' }).format(new Date(s));

const I = {
  inicio: '<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  onibus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 12h16M8 18v3M16 18v3M8 15h.01M16 15h.01"/>',
  mala: '<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M9 11v6M15 11v6"/>',
  guia: '<path d="M4 4h16v13H9l-5 4z"/><path d="M8 9h8M8 13h5"/>',
  menor: '<path d="M6 2h8l5 5v15H6z"/><path d="M9 17c2-4 3-4 3-1s2 1 4 0M9 9h3"/>',
  seta: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  baixar: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>'
}, ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

const capa = (texto) => `<div class="capa"><img src="${$('#capa').src}" width="1000" height="582" alt="Puro &amp; Simples"><p class="oval">${e(texto)}</p></div>`;

/* entrada */
const mascara = (el, cortes) => el.addEventListener('input', () => {
  const n = el.value.replace(/\D/g, ''); let s = '', i = 0;
  for (const [q, sep] of cortes) { if (i >= n.length) break; s += (i ? sep : '') + n.slice(i, i + q); i += q; }
  el.value = s;
});
const CPF = [[3, ''], [3, '.'], [3, '.'], [2, '-']], DATA = [[2, ''], [2, '/'], [4, '/']];
function cpfValido(c) {
  c = c.replace(/\D/g, '');
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += c[i] * (n + 1 - i); return (s * 10) % 11 % 10; };
  return dv(9) === +c[9] && dv(10) === +c[10];
}
function mostrarEntrada(erro = '') {
  $('#app').hidden = $('#situacao').hidden = true; $('#entrada').hidden = false; $('#erro').textContent = erro;
  $('#campo-nasc').hidden = !CONFIG.pedirNascimento;
  $('#dica').textContent = CONFIG.dica || 'Se o seu CPF não for encontrado, fale com o líder da sua igreja.';
}
// Quem nao pagou nada nunca recebe "dados"; se ja tinha entrado antes, o que estava guardado some.
function aceitar(b) {
  const mala = S.chave === b.chave ? S.mala || {} : {};
  S = b.status === 'confirmado'
    ? { status: b.status, chave: b.chave, nome: b.nome, igreja: b.igreja, onibus: b.onibus, dados: b.dados, mala }
    : { status: b.status, chave: b.chave, nome: b.nome, pagamento: b.pagamento, contatos: b.contatos };
  D = S.dados; guardar();
}
function esquecer() { try { localStorage.removeItem(CH); } catch { /* nada guardado */ } S = {}; D = null; $('#tela').innerHTML = $('#situacao').innerHTML = ''; }
function situacao(aviso = '') {
  const p = S.pagamento, cancelada = S.status === 'cancelada';
  $('#entrada').hidden = $('#app').hidden = true; $('#tela').innerHTML = '';
  const el = $('#situacao'); el.hidden = false;
  el.innerHTML = `${capa(cancelada ? 'Inscrição cancelada' : 'Inscrição pendente')}
  <section class="sec ola"><div class="largo">${cancelada
    ? `<h1>${e(S.nome)}, sua inscrição está cancelada</h1><p class="resumo">Por isso as informações do retiro não aparecem aqui. Se não era para estar cancelada, fale com um dos responsáveis.</p>`
    : `<h1>${e(S.nome)}, sua inscrição está pendente</h1><p class="resumo">Ainda não registramos nenhum pagamento seu. A inscrição só é confirmada com o sinal de ${e(p.sinal)}, e é isso que libera aqui as informações do retiro.</p>
    <p class="risco"><b>Sua inscrição corre o risco de ser cancelada.</b> Sem nenhum pagamento, a sua vaga não está garantida.</p>`}</div></section>
  ${cancelada ? '' : `<section class="sec vermelho"><div class="largo"><h2>Como confirmar</h2><ol class="passos"><li><span>Pague o sinal de ${e(p.sinal)} ou o valor total por Pix, na chave <b class="pix">${e(p.pix)}</b></span></li><li><span>Envie o comprovante pelo site da igreja.</span></li></ol>
    <div class="pdfs"><button class="botao" id="copiar">Copiar chave Pix</button><a class="botao vazado" href="${e(p.comprovante)}">Enviar comprovante</a></div><p class="msg" id="copiado" role="status"></p><p>${e(p.cartao)}</p></div></section>`}
  <section class="sec"><div class="largo"><h2>${cancelada ? 'Fale com os responsáveis' : 'Já pagou?'}</h2>${cancelada ? '' : '<p>O pagamento pode ainda não ter sido registrado. Verifique de novo ou fale com um dos responsáveis.</p>'}
    <button class="botao escuro" id="verificar">Verificar de novo</button><p class="msg" id="aviso" role="status">${e(aviso)}</p>
    <ul class="linhas">${contatos(S.contatos)}</ul><button class="troca" id="sair">Entrar com outro CPF</button></div></section>`;
}
const mostrar = () => S.status === 'confirmado' ? abrir() : (situacao(), scrollTo(0, 0), $('#situacao').focus({ preventScroll: true }));
mascara($('#cpf'), CPF); mascara($('#nasc'), DATA);
$('#login').addEventListener('submit', async ev => {
  ev.preventDefault();
  const cpf = $('#cpf').value, nascimento = $('#nasc').value, falha = (t, campo) => { $('#erro').textContent = t; if (campo) $(campo).focus(); };
  if (!cpfValido(cpf)) return falha('Esse CPF não está certo. Confira os 11 números.', '#cpf');
  if (CONFIG.pedirNascimento && !/^\d\d\/\d\d\/\d{4}$/.test(nascimento)) return falha('Preencha a data de nascimento: dia, mês e ano.', '#nasc');
  const b = $('#entrar'); b.disabled = true; b.textContent = 'Entrando…'; falha('');
  try {
    const r = await chamar({ cpf, nascimento });
    if (r.status === 200) { aceitar(r.body); $('#login').reset(); mostrar(); }
    else if (r.status === 401) falha(CONFIG.pedirNascimento ? 'Não encontramos uma inscrição com esse CPF e essa data de nascimento.' : 'Não encontramos uma inscrição com esse CPF.', '#cpf');
    else if (r.status === 429) falha('Foram muitas tentativas. Espere 15 minutos e tente de novo.');
    else falha('Não deu para conferir agora. Tente de novo em alguns minutos.');
  } catch { falha('Sem conexão. Confira a internet e tente de novo.'); }
  b.disabled = false; b.textContent = 'Entrar';
});

/* telas */
const meuOnibus = () => D.onibus.find(o => o.n === S.onibus);
const mapa = (...t) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(t.join(', '));
const lista = (a, pre = '') => `<ul class="linhas">${a.map(t => `<li>${pre}<span>${e(t)}</span></li>`).join('')}</ul>`;
const itens = () => D.levar.flatMap(g => g.itens);
function letreiro() {
  const h = hojeRio(), f = dias(h, D.inicio);
  return f > 1 ? `Faltam ${f} dias` : f === 1 ? 'É amanhã' : f === 0 ? 'É hoje!' : h < D.fim ? 'Está acontecendo' : h === D.fim ? 'Dia da volta' : 'Até a próxima';
}
function embarque(o) {
  const m = D.embarques[o.embarque];
  return `<div class="numero"><b>${o.n}</b><div><h2>Seu ônibus é o ${o.n}</h2><p>Sai da ${e(m.nome)}</p></div></div>
  <dl class="viagem"><dt>${e(D.chegada)}</dt><dd>Chegue a partir desse horário, ${semana(D.inicio)}, ${diaMes(D.inicio)}</dd><dt>${e(D.saida)}</dt><dd>Saída, no máximo. O ônibus não espera nem para depois</dd></dl>
  <a class="botao" href="${e(mapa(m.nome, m.rua, 'Rio de Janeiro'))}">Abrir no mapa: ${e(m.rua)}</a>`;
}
const TELAS = {
  inicio: ['Início', () => {
    const o = meuOnibus(), feitos = itens().filter(i => S.mala[i.id]).length, l = D.local;
    return `${capa(letreiro())}
    <section class="sec ola"><div class="largo"><h1>${S.nome ? `Oi, ${e(S.nome)}!` : 'Oi!'}</h1><p class="resumo">Sua inscrição está <b class="selo">confirmada</b>. O retiro é de ${periodo(D)}, no ${e(l.nome)}, em ${e(l.cidade)}.</p></div></section>
    <section class="sec vermelho"><div class="largo">${o ? embarque(o) + '<a class="troca" href="#onibus">Ver todos os ônibus e regras</a>' : SEM_ONIBUS + '<a class="troca" href="#onibus">Ver locais de saída e regras</a>'}</div></section>
    <section class="sec"><div class="largo"><h2>Antes de viajar</h2><ul class="linhas">
      <li><a href="#mala">Arrume a mala</a><br>${feitos ? `${feitos} de ${itens().length} itens prontos` : 'Marque cada item da lista quando estiver pronto'}</li>
      <li><a href="#menor">Leve a autorização, se tiver menos de 18 anos</a><br>Preencha aqui, imprima e leve assinada pelo responsável</li>
      <li><a href="#guia">Leia as orientações</a><br>Horários, piscina, celular e saúde</li></ul></div></section>
    <section class="sec ciano"><div class="largo"><h2>Onde vai ser</h2><p><b>${e(l.nome)}</b>, ${e(l.cidade)}<br>${l.endereco ? e(l.endereco) : 'O endereço completo aparece aqui assim que for confirmado.'}</p>${l.endereco ? `<p><a class="troca" href="${e(mapa(l.nome, l.endereco, l.cidade))}">Ver o sítio no mapa</a></p>` : ''}<p style="margin-top:12px">A volta é ${semana(D.fim)}, ${diaMes(D.fim)}, com saída do sítio prevista para as ${e(D.volta)}.</p></div></section>
    <section class="sec"><div class="largo"><h2>Para imprimir</h2><div class="pdfs"><button class="botao" data-pdf="guia">${ico('baixar')}Orientações em PDF</button><button class="botao vazado" data-pdf="branco">${ico('baixar')}Autorização em branco</button></div><p class="msg" role="status"></p>
    <h2 style="margin-top:28px">Fale com os responsáveis</h2><ul class="linhas">${contatos()}</ul><p style="margin-top:12px">${e(D.grupo)}</p><button class="troca" id="sair">Sair deste aparelho</button></div></section>`;
  }],
  onibus: ['Ônibus', () => {
    const o = meuOnibus();
    return `<header class="topo"><div class="largo"><h1>Ônibus e embarque</h1><p>${semana(D.inicio)[0].toUpperCase() + semana(D.inicio).slice(1)}, ${diaMes(D.inicio)}, a partir das ${e(D.chegada)}.</p></div></header>
    <section class="sec vermelho"><div class="largo">${o ? embarque(o) : SEM_ONIBUS}</div></section>
    <section class="sec"><div class="largo"><h2>Os três ônibus</h2><ul class="linhas">${D.onibus.map(b => { const m = D.embarques[b.embarque]; return `<li><b>Ônibus ${b.n}: ${e(m.nome)}</b><br>${e(m.rua)}</li>`; }).join('')}</ul>
    <h2 style="margin-top:28px">Regras</h2>${lista(D.regrasOnibus)}</div></section>
    <section class="sec ciano"><div class="largo"><h2>A volta</h2><p>${semana(D.fim)[0].toUpperCase() + semana(D.fim).slice(1)}, ${diaMes(D.fim)}, com saída do sítio prevista para as ${e(D.volta)}${o ? `. O ônibus ${o.n} volta para a ${e(D.embarques[o.embarque].nome)}` : ''}.</p></div></section>`;
  }],
  mala: ['Mala', () => `<header class="topo"><div class="largo"><h1>Sua mala</h1><p>Leve somente o necessário. As marcas ficam salvas neste aparelho.</p><div class="progresso"><i></i></div><p class="conta" role="status"></p></div></header>
    <div class="largo mala" style="padding-bottom:36px">${D.levar.map(g => `<h2>${e(g.grupo)}</h2>${g.itens.map(i => `<label><input type="checkbox" data-item="${e(i.id)}"${S.mala[i.id] ? ' checked' : ''}><span>${e(i.t)}${i.obs ? `<small>${e(i.obs)}</small>` : ''}</span></label>`).join('')}`).join('')}</div>
    <section class="sec nao"><div class="largo"><h2>Não leve</h2>${lista(D.naoLevar, ico('x'))}</div></section>`],
  guia: ['Guia', () => `<header class="topo"><div class="largo"><h1>Orientações do retiro</h1><p>Toque em um assunto para abrir.</p></div></header>
    <section class="sec guia"><div class="largo">${D.guia.map((g, i) => `<details${i ? '' : ' open'}><summary>${e(g.titulo)}${ico('seta')}</summary><ul>${g.itens.map(t => `<li>${e(t)}</li>`).join('')}</ul></details>`).join('')}</div></section>
    <section class="sec vermelho"><div class="largo"><h2>Responsáveis pelo retiro</h2><ul class="linhas">${contatos()}</ul></div></section>
    <section class="sec"><div class="largo"><h2>Leve no papel</h2><p style="margin-bottom:16px">O sinal no sítio pode falhar. Salve ou imprima todas as orientações.</p><div class="pdfs"><button class="botao" data-pdf="guia">${ico('baixar')}Orientações em PDF</button></div><p class="msg" role="status"></p></div></section>`],
  menor: ['Menor', () => {
    const c = (id, rotulo, extra = '') => `<div><label for="a-${id}">${rotulo}</label><input id="a-${id}" name="${id}" autocomplete="off" ${extra}></div>`;
    return `<header class="topo"><div class="largo"><h1>Autorização para menor</h1><p>Obrigatória para quem tem menos de 18 anos.</p></div></header>
    <section class="sec"><div class="largo"><ol class="passos"><li>Preencha os dados abaixo, ou baixe em branco e escreva à mão.</li><li>Imprima. O pai, a mãe ou o responsável legal assina.</li><li>Leve no embarque, junto com um documento com foto do responsável e outro do menor.</li></ol>
    <form id="aut" novalidate><fieldset><legend>Responsável</legend>${c('responsavel', 'Nome completo', 'maxlength="80"')}<div class="par">${c('parentesco', 'Parentesco', 'placeholder="Pai, mãe…" maxlength="30"')}${c('nacionalidade', 'Nacionalidade', 'maxlength="30"')}${c('rg', 'RG', 'maxlength="20"')}${c('orgao', 'Órgão expedidor', 'maxlength="20"')}${c('cpf', 'CPF', 'inputmode="numeric" maxlength="14"')}${c('telefone', 'Telefone', 'inputmode="tel" maxlength="20"')}</div></fieldset>
    <fieldset><legend>Menor</legend>${c('menor', 'Nome completo', 'maxlength="80"')}${c('nascimento', 'Data de nascimento', 'inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa"')}</fieldset>
    <p class="dica">Esses dados não são enviados nem guardados: servem só para montar o PDF neste aparelho. O que ficar vazio sai com linha para escrever à mão.</p>
    <div class="pdfs"><button class="botao" data-pdf="autorizacao">${ico('baixar')}Gerar autorização</button><button type="button" class="botao vazado" data-pdf="branco">${ico('baixar')}Baixar em branco</button></div><p class="msg" role="status"></p></form></div></section>`;
  }]
};
const SEM_ONIBUS = '<h2>Seu ônibus ainda não foi definido</h2><p>O número e o local do embarque aparecem aqui assim que a divisão for fechada.</p>';
const contatos = (c = D.contatos) => c.map(c => `<li class="contato"><b>${e(c.nome)}</b><a href="https://wa.me/55${c.tel.replace(/\D/g, '')}">WhatsApp ${e(c.tel)}</a></li>`).join('');
const aba = () => { const h = location.hash.slice(1); return Object.hasOwn(TELAS, h) ? h : 'inicio'; };
let atual = null;
function desenhar(foco) {
  if (!D || $('#app').hidden) return;
  atual = aba();
  $('#tela').innerHTML = TELAS[atual][1]();
  $('#abas').innerHTML = Object.entries(TELAS).map(([k, [n]]) => `<a href="#${k}"${k === atual ? ' aria-current="page"' : ''}>${ico(k)}${n}</a>`).join('');
  if (atual === 'mala') contar();
  if (atual === 'menor') { mascara($('#a-cpf'), CPF); mascara($('#a-nascimento'), DATA); }
  if (foco) { scrollTo(0, 0); $('#tela').focus({ preventScroll: true }); }
}
function contar() {
  const t = itens(), n = t.filter(i => S.mala[i.id]).length;
  $('.progresso i').style.width = n / t.length * 100 + '%';
  $('.conta').textContent = n === t.length ? 'Mala pronta!' : `${n} de ${t.length} itens prontos`;
}
function abrir() {
  $('#entrada').hidden = $('#situacao').hidden = true; $('#situacao').innerHTML = ''; $('#app').hidden = false; $('#rascunho').hidden = !D.rascunho; desenhar(true);
}

/* PDF */
let logos;
async function carregarLogos() {
  if (logos) return logos;
  const img = $('#logo'); await img.decode();
  const pintar = cor => { const c = document.createElement('canvas'); c.width = 640; c.height = 154; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 640, 154); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, 640, 154); return c.toDataURL('image/png'); };
  return logos = { branco: pintar('#FFF'), escuro: pintar('#111') };
}
async function baixar(nome, blob) {
  if (CONFIG.salvar) return CONFIG.salvar(nome, blob);
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  return 'PDF baixado. Abra o arquivo para imprimir.';
}
async function gerarPdf(tipo, botao) {
  const msg = botao.closest('.largo').querySelector('.msg'); botao.disabled = true; msg.textContent = 'Montando o PDF…';
  try {
    const L = await carregarLogos(), f = {};
    if (tipo === 'autorizacao') {
      for (const i of $('#aut').elements) if (i.name) f[i.name] = i.value.trim().replace(/\s+/g, ' ');
      const ruim = f.cpf && !cpfValido(f.cpf) ? ['#a-cpf', 'O CPF do responsável não está certo.'] : f.nascimento && !/^\d\d\/\d\d\/\d{4}$/.test(f.nascimento) ? ['#a-nascimento', 'Complete a data de nascimento: dia, mês e ano.'] : null;
      if (ruim) { msg.textContent = ruim[1]; botao.disabled = false; $(ruim[0]).focus(); return; }
    }
    const doc = tipo === 'guia' ? pdfGuia(D, L) : pdfAutorizacao(D, L, f);
    msg.textContent = await baixar(tipo === 'guia' ? 'retiro-2027-orientacoes.pdf' : 'retiro-2027-autorizacao-menor.pdf', doc.output('blob'));
  } catch (erro) { console.error(erro); msg.textContent = 'O PDF não foi salvo. Tente de novo.'; }
  botao.disabled = false;
}

R.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.pdf) { ev.preventDefault(); gerarPdf(b.dataset.pdf, b); }
  else if (b.id === 'copiar') copiarPix();
  else if (b.id === 'verificar') { b.disabled = true; b.textContent = 'Verificando…'; conferir(true); }
  else if (b.id === 'sair') { esquecer(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); mostrarEntrada(); scrollTo(0, 0); }
}, { signal: CONFIG.sinal });
R.addEventListener('submit', ev => ev.preventDefault(), { signal: CONFIG.sinal });
R.addEventListener('change', ev => { const i = ev.target.dataset.item; if (i) { S.mala[i] = ev.target.checked; guardar(); contar(); } }, { signal: CONFIG.sinal });
addEventListener('hashchange', () => desenhar(true), { signal: CONFIG.sinal });

async function copiarPix() {
  let ok = false;
  try { await navigator.clipboard.writeText(S.pagamento.pix); ok = true; } catch { const s = getSelection(), f = document.createRange(); f.selectNodeContents($('.pix')); s.removeAllRanges(); s.addRange(f); }
  $('#copiado').textContent = ok ? 'Chave Pix copiada.' : 'Segure o dedo na chave acima para copiar.';
}
// Confere a situacao de novo: pega novidades, libera quem pagou e fecha para quem nao esta mais confirmado.
// Sem internet, vale o que esta guardado.
async function conferir(pedido) {
  const antes = JSON.stringify(S), era = S.status;
  let r; try { r = await chamar({ chave: S.chave }); } catch { r = {}; }
  if (r.status === 200) {
    aceitar(r.body);
    if (S.status !== era) mostrar();
    else if (S.status !== 'confirmado') situacao(!pedido ? '' : S.status === 'pendente' ? 'Ainda não há pagamento registrado.' : 'A inscrição continua cancelada.');
    else if (JSON.stringify(S) !== antes && atual !== 'menor') { $('#rascunho').hidden = !D.rascunho; desenhar(); }
  } else if (r.status === 401) { esquecer(); mostrarEntrada('Entre de novo com o seu CPF.'); }
  else if (pedido) situacao('Não deu para verificar agora. Tente de novo em alguns minutos.');
}
if (S.chave && S.status) { S.mala = S.mala || {}; mostrar(); conferir(); }
else { S = {}; D = null; mostrarEntrada(); }
