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
const semana = s => new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' }).format(new Date(s));

const I = {
  inicio: '<path d="M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  onibus: '<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 12h16M8 18v3M16 18v3M8 15h.01M16 15h.01"/>',
  mala: '<rect x="4" y="7" width="16" height="14" rx="2"/><path d="M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3M9 11v6M15 11v6"/>',
  guia: '<path d="M4 4h16v13H9l-5 4z"/><path d="M8 9h8M8 13h5"/>',
  menor: '<path d="M6 2h8l5 5v15H6z"/><path d="M9 17c2-4 3-4 3-1s2 1 4 0M9 9h3"/>',
  certo: '<path d="m5 13 4 4L19 7"/>',
  horarios: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  baixar: '<path d="M12 3v12M7 11l5 5 5-5M4 21h16"/>'
}, ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

const FAIXA = ['Puro & Simples', 'Retiro de Carnaval 2027', '6 a 10 de fevereiro'];
function faixa(frases, classe = '') {
  const s = frases.map(f => e(f) + '<svg viewBox="0 0 24 24"><path d="M12 0c1.2 7.5 4.5 10.8 12 12-7.5 1.2-10.8 4.5-12 12-1.2-7.5-4.5-10.8-12-12 7.5-1.2 10.8-4.5 12-12z"/></svg>').join('').repeat(3);
  return `<div class="faixa ${classe}" aria-hidden="true"><div><span>${s}</span><span>${s}</span></div></div>`;
}
const COROA = `<img class="coroa" src="${IMAGENS.coroa}" width="560" height="326" alt="">`;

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
  $('#app').hidden = $('#situacao').hidden = $('#barra').hidden = $('#rodape').hidden = true; $('#entrada').hidden = false; $('#erro').textContent = erro;
  $('#faixa-entrada').innerHTML = faixa(FAIXA);
  $('#campo-nasc').hidden = !CONFIG.pedirNascimento;
  $('#dica').textContent = CONFIG.dica || 'Se o seu CPF não for encontrado, fale com o líder da sua igreja.';
}
// Quem nao pagou nada nunca recebe "dados"; se ja tinha entrado antes, o que estava guardado some.
function aceitar(b) {
  const mala = S.chave === b.chave ? S.mala || {} : {};
  S = b.status === 'confirmado'
    ? { status: b.status, chave: b.chave, nome: b.nome, igreja: b.igreja, onibus: b.onibus, saldo: b.saldo, dados: b.dados, mala }
    : { status: b.status, chave: b.chave, nome: b.nome, saldo: b.saldo, pagamento: b.pagamento, contatos: b.contatos };
  D = S.dados; guardar();
}
function esquecer() { try { localStorage.removeItem(CH); } catch { /* nada guardado */ } S = {}; D = null; $('#tela').innerHTML = $('#situacao').innerHTML = ''; }
function situacao(aviso = '') {
  const p = S.pagamento, cancelada = S.status === 'cancelada';
  $('#entrada').hidden = $('#app').hidden = true; $('#tela').innerHTML = '';
  barra('Trocar CPF');
  const el = $('#situacao'); el.hidden = false;
  el.innerHTML = `<section class="palco preto">${COROA}<div class="largo"><div class="ingresso apagado"><div><div class="cima">
    <div class="linha1"><span class="marca">Puro &amp; Simples</span><span class="carimbo">Vaga ${cancelada ? 'cancelada' : 'pendente'}</span></div>
    <h1>${e(S.nome)}, sua inscrição está ${cancelada ? 'cancelada' : 'pendente'}</h1>
    <p>${cancelada ? 'Por isso as informações do retiro não aparecem aqui. Se não era para estar cancelada, fale com a gente.'
      : `Ainda não registramos nenhum pagamento seu. A inscrição só é confirmada com o sinal de ${e(p.sinal)}, e é isso que libera aqui as informações do retiro.`}</p></div></div></div>
    ${cancelada ? '' : '<p class="risco"><b>Sua inscrição corre o risco de ser cancelada</b>Sem nenhum pagamento, a sua vaga não está garantida.</p>'}</div></section>
  ${cancelada ? '' : `${faixa(['Garanta a sua vaga', `Sinal de ${p.sinal}`], 'azul')}
  <section class="sec creme"><div class="largo"><h2>Como confirmar</h2>${conta()}<div class="cartao"><ol class="passos"><li><div>Pague o sinal de ${e(p.sinal)} ou o valor total por Pix, na chave abaixo.</div></li><li><div>Envie o comprovante pelo site da igreja.</div></li></ol>${pix(p)}</div></div></section>`}
  <section class="sec vermelho" data-fale tabindex="-1"><div class="largo"><h2>${cancelada ? 'Fale com a gente' : 'Já pagou?'}</h2>${cancelada ? '' : '<p style="margin-bottom:20px">O pagamento pode ainda não ter sido registrado. Verifique de novo ou fale com a gente.</p>'}
    <button class="botao branco" id="verificar">Verificar de novo</button><p class="msg" id="aviso" role="status">${e(aviso)}</p>
    ${contatos(S.contatos)}</div></section>`;
}
const dinheiro = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
// Quanto ja entrou e quanto falta, com o caminho para pagar.
function conta(p) {
  const s = S.saldo; if (!s) return '';
  const total = s.pago + s.falta;
  if (!s.falta) return `<div class="cartao conta quitada"><span class="bola">${ico('certo')}</span><div><h3>Tudo pago!</h3><p>${s.pago ? `Recebemos ${dinheiro(s.pago)}. ` : ''}Não falta nada para o seu retiro.</p></div></div>`;
  return `<div class="cartao conta"><p class="rotulo">Falta pagar</p><p class="valor">${dinheiro(s.falta)}</p>
    <div class="progresso" aria-hidden="true"><i style="width:${total ? s.pago / total * 100 : 0}%"></i></div>
    <p>${s.pago ? `Você já pagou <b>${dinheiro(s.pago)}</b> de ${dinheiro(total)}.` : `É o valor total da sua inscrição, à vista no Pix.`}</p>${p ? pix(p) : ''}</div>`;
}
const pix = p => `<b class="pix">${e(p.pix)}</b><div class="pdfs"><button class="botao" id="copiar">Copiar chave Pix</button><a class="botao branco" href="${e(p.comprovante)}">Enviar comprovante</a></div><p class="msg" id="copiado" role="status"></p><p class="dica">${e(p.cartao)}</p>`;
function barra(texto) { $('#barra').hidden = false; $('#rodape').hidden = false; $('#rodape img').src = $('#logo').src; $('#sair').textContent = texto; $('#falar').innerHTML = ZAP; }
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
const itens = () => D.levar.flatMap(g => g.itens);
const umDia = s => semana(s)[0].toUpperCase() + semana(s).slice(1) + ', ' + diaMes(s);
// Conta ate a saida dos onibus; depois disso, so uma frase.
function relogio() {
  const el = $('#relogio'); if (!el) return;
  const h = hojeRio(), f = Date.parse(`${D.inicio}T${D.saida.padStart(5, '0')}:00-03:00`) - Date.now();
  if (f > 0) {
    const s = Math.floor(f / 1e3), v = [[Math.floor(s / 86400), 'dias'], [Math.floor(s / 3600) % 24, 'horas'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 'seg']];
    el.innerHTML = v.map(([n, t]) => `<div><b>${String(n).padStart(2, '0')}</b><i>${t}</i></div>`).join('');
  } else el.innerHTML = `<div class="agora">${h < D.fim ? 'Está acontecendo!' : h === D.fim ? 'Hoje é dia de voltar' : 'Até o próximo retiro'}</div>`;
}
function embarque(o) {
  if (!o) return '<div class="cartao"><h3>Seu ônibus ainda não foi definido</h3><p style="margin-top:8px">O número e o local do embarque aparecem aqui assim que a divisão dos ônibus for feita.</p></div>';
  const m = D.embarques[o.embarque];
  return `<div class="cartao meu"><div class="linhaonibus"><b class="placa">${o.n}</b><div><h3>Seu ônibus é o ${o.n}</h3><p>Sai da ${e(m.nome)}</p></div></div>
  <dl class="viagem"><dt>${e(D.chegada)}</dt><dd>Chegue a partir desse horário</dd><dt>${e(D.saida)}</dt><dd>Saída, no máximo. O ônibus não espera nem para depois</dd></dl>
  <a class="botao" href="${e(mapa(m.nome, m.rua, 'Rio de Janeiro'))}">Abrir ${e(m.rua)} no mapa</a></div>`;
}
const topo = (cor, titulo, texto, extra = '') => `<header class="topo ${cor}"><div class="largo"><h1>${titulo}</h1><p>${texto}</p>${extra}</div></header>`;
const TELAS = {
  inicio: ['Início', () => {
    const o = meuOnibus(), feitos = itens().filter(i => S.mala[i.id]).length, l = D.local;
    const atalho = (h, t, p, ir) => `<li><a class="cartao" href="#${ir ? 'inicio' : h}"${ir ? ` data-ir="${h}"` : ''}><span class="bola">${ico(h)}</span><h3>${t}</h3><p>${p}</p></a></li>`;
    return `<section class="palco preto">${COROA}<div class="largo"><div class="ingresso"><div><div class="cima">
      <div class="linha1"><span class="marca">Puro &amp; Simples</span><span class="carimbo">Vaga confirmada</span></div>
      <h1>${S.nome ? `Oi, ${e(S.nome)}!` : 'Oi!'}</h1>
      <dl><div><dt>Quando</dt><dd>${+D.inicio.slice(8)} a ${diaMes(D.fim)}</dd></div><div><dt>Onde</dt><dd>${e(l.nome)}</dd></div><div><dt>Ônibus</dt><dd>${o ? 'Número ' + o.n : 'A definir'}</dd></div><div><dt>Saída</dt><dd>${semana(D.inicio).split('-')[0]}, ${e(D.saida)}</dd></div></dl></div>
      <div class="canhoto"><div class="relogio" id="relogio" role="timer" aria-label="Tempo até a saída"></div></div></div></div></div></section>
    ${faixa(FAIXA)}
    ${S.saldo ? `<section class="sec creme"><div class="largo"><h2>Seu pagamento</h2>${conta(D.pagamento)}</div></section>` : ''}
    <section class="sec ${S.saldo ? 'ciano' : 'creme'}"><div class="largo"><h2>Antes de viajar</h2><ul class="atalhos">
      ${atalho('horarios', 'Datas e horários', `Check-in às ${e(D.chegada)}, saída às ${e(D.saida)}`, true)}${atalho('guia', 'Orientações', 'Leia antes de viajar')}${atalho('mala', 'O que levar e não levar', feitos ? `${feitos} de ${itens().length} itens prontos` : 'Marque o que já separou')}${atalho('menor', 'Menor de 18?', 'Leve a autorização assinada')}${atalho('onibus', 'Embarque', o ? `Ônibus ${o.n}, às ${e(D.saida)}` : 'Locais, horários e regras')}</ul></div></section>
    <section class="sec ${S.saldo ? 'creme' : 'ciano'}" id="horarios" tabindex="-1"><div class="largo"><h2>Datas e horários</h2>${agenda(o)}</div></section>
    <section class="sec vermelho"><div class="largo"><h2>O sítio</h2>${l.endereco ? `<p><b>${e(l.nome)}</b><br>${e(l.endereco)}<br>${e(l.cidade)}</p><a class="botao branco" style="margin-top:18px" href="${e(mapa(l.nome, l.endereco, l.cidade))}">Ver no mapa</a>` : `<p><b>${e(l.nome)}</b>, ${e(l.cidade)}. O endereço completo aparece aqui assim que for confirmado.</p>`}</div>
      <div class="fotos" tabindex="0" role="group" aria-label="Fotos do sítio">${[['aerea', 'Visto de cima'], ['toboagua', 'Toboágua'], ['noite', 'Noites no sítio'], ['salao', 'Salão das festas']].map(([k, t]) => `<figure><img src="${IMAGENS[k]}" width="600" height="450" alt=""><figcaption>${t}</figcaption></figure>`).join('')}</div></section>
    <section class="sec preto"><div class="largo"><h2>Para imprimir</h2><div class="pdfs"><button class="botao" data-pdf="guia">${ico('baixar')}Orientações em PDF</button><button class="botao branco" data-pdf="branco">${ico('baixar')}Autorização em branco</button></div><p class="msg" role="status"></p></div></section>
    <section class="sec creme" data-fale tabindex="-1"><div class="largo"><h2>Fale com a gente</h2>${grupo()}${contatos()}</div></section>`;
  }],
  onibus: ['Ônibus', () => {
    const o = meuOnibus();
    return `${topo('ciano', 'Embarque', `${umDia(D.inicio)}, a partir das ${e(D.chegada)}.`)}
    <section class="sec creme"><div class="largo">${embarque(o)}
    ${D.onibus.length ? '<h2 style="margin-top:46px">Todos os ônibus</h2>' : ''}${D.onibus.map(b => { const m = D.embarques[b.embarque]; return `<div class="cartao linhaonibus"><b class="placa">${b.n}</b><div><b>${e(m.nome)}</b><br>${e(m.rua)}</div></div>`; }).join('')}</div></section>
    <section class="sec preto"><div class="largo"><h2>Regras</h2><ul class="regras">${D.regrasOnibus.map(t => `<li>${ico('certo')}<span>${e(t)}</span></li>`).join('')}</ul></div></section>
    <section class="sec vermelho"><div class="largo"><h2>A volta</h2><p>${umDia(D.fim)}, com saída do sítio prevista para as ${e(D.volta)}${o ? `. O ônibus ${o.n} volta para a ${e(D.embarques[o.embarque].nome)}` : ''}.</p></div></section>`;
  }],
  mala: ['<span>O que levar</span><span>e não levar</span>', () => `${topo('vermelho', 'O que levar e não levar', 'Leve somente o necessário. As marcas ficam salvas neste aparelho.', '<div class="progresso"><i></i></div><p class="feitos" role="status"></p>')}
    <div class="escolha" role="group" aria-label="Ir para a lista"><div><button data-ir="levar">${ico('certo')}Levar</button><button data-ir="naolevar">${ico('x')}Não levar</button></div></div>
    <div class="listas"><section class="sec creme" id="levar" tabindex="-1"><div class="largo mala"><h2>O que levar</h2>${D.levar.map(g => `<div class="cartao"><h3>${e(g.grupo)}</h3>${g.itens.map(i => `<label><input type="checkbox" data-item="${e(i.id)}"${S.mala[i.id] ? ' checked' : ''}><span>${e(i.t)}${i.obs ? `<small>${e(i.obs)}</small>` : ''}</span></label>`).join('')}</div>`).join('')}</div></section>
    <section class="sec preto" id="naolevar" tabindex="-1"><div class="largo"><h2>O que não levar</h2><ul class="regras nao">${D.naoLevar.map(t => `<li>${ico('x')}<span>${e(t)}</span></li>`).join('')}</ul></div></section></div>`],
  guia: ['Guia', () => `${topo('preto', 'Orientações', 'Leia tudo antes de viajar. Vale para todos, do embarque à volta.')}
    <section class="sec creme"><div class="largo guia">${D.guia.map(g => `<div class="cartao"><h2>${e(g.titulo)}</h2><ul>${g.itens.map(t => `<li>${e(t)}</li>`).join('')}</ul></div>`).join('')}</div></section>
    <section class="sec vermelho"><div class="largo"><h2>Leve no papel</h2><p style="margin-bottom:20px">O sinal no sítio pode falhar. Salve ou imprima todas as orientações.</p><button class="botao branco" data-pdf="guia">${ico('baixar')}Orientações em PDF</button><p class="msg" role="status"></p></div></section>
    <section class="sec ciano" data-fale tabindex="-1"><div class="largo"><h2>Fale com a gente</h2>${grupo()}${contatos()}</div></section>`],
  menor: ['Menor', () => {
    const c = (id, rotulo, extra = '') => `<div><label for="a-${id}">${rotulo}</label><input id="a-${id}" name="${id}" autocomplete="off" ${extra}></div>`;
    return `${topo('ciano', 'Menor de 18?', 'A autorização assinada é obrigatória para viajar.')}
    <section class="sec creme"><div class="largo"><ol class="passos"><li><div>Preencha os dados abaixo, ou baixe em branco e escreva à mão.</div></li><li><div>Imprima. O pai, a mãe ou o responsável legal assina.</div></li><li><div>Leve no embarque, junto com um documento com foto do responsável e outro do menor.</div></li></ol>
    <form id="aut" class="cartao" style="margin-top:30px" novalidate><fieldset><legend>Responsável</legend>${c('responsavel', 'Nome completo', 'maxlength="80"')}<div class="par">${c('parentesco', 'Parentesco', 'placeholder="Pai, mãe…" maxlength="30"')}${c('nacionalidade', 'Nacionalidade', 'maxlength="30"')}${c('rg', 'RG', 'maxlength="20"')}${c('orgao', 'Órgão expedidor', 'maxlength="20"')}${c('cpf', 'CPF', 'inputmode="numeric" maxlength="14"')}${c('telefone', 'Telefone', 'inputmode="tel" maxlength="20"')}</div></fieldset>
    <fieldset><legend>Menor</legend>${c('menor', 'Nome completo', 'maxlength="80"')}${c('nascimento', 'Data de nascimento', 'inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa"')}</fieldset>
    <p class="dica">Esses dados não são enviados nem guardados: servem só para montar o PDF neste aparelho. O que ficar vazio sai com linha para escrever à mão.</p>
    <div class="pdfs"><button class="botao" data-pdf="autorizacao">${ico('baixar')}Gerar autorização</button><button type="button" class="botao branco" data-pdf="branco">${ico('baixar')}Baixar em branco</button></div><p class="msg" role="status"></p></form></div></section>`;
  }]
};
// Ida e retorno na pagina inicial.
function agenda(o) {
  const igreja = o && D.embarques[o.embarque].nome;
  const dia = (titulo, data, linhas) => `<div class="cartao dia"><h3>${titulo}</h3><p>${umDia(data)}</p><dl>${linhas.map(([h, t, obs]) => `<div><dt>${t}<small>${e(obs)}</small></dt><dd>${e(h)}</dd></div>`).join('')}</dl></div>`;
  return `<div class="dias">${dia('Ida', D.inicio, [[D.chegada, 'Check-in na igreja', igreja || 'Chegue a partir desse horário'], [D.saida, 'Saída do ônibus', 'Pontual, sem espera']])}${dia('Retorno', D.fim, [[D.volta, 'Saída do sítio', igreja ? `De volta para: ${igreja}` : 'De volta para a igreja do embarque']])}</div>`;
}
const contatos = (c = D.contatos) => `<div class="contatos">${c.map(c => `<div class="cartao" style="margin:0"><h3>${e(c.nome)}</h3><a class="botao branco" href="https://wa.me/55${c.tel.replace(/\D/g, '')}" aria-label="WhatsApp de ${e(c.nome)}, ${e(c.tel)}">WhatsApp ${e(c.tel)}</a></div>`).join('')}</div>`;
const ZAP = '<svg class="zap" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
// Com o convite em grupoLink, entra direto; sem ele, pede o convite ao primeiro responsavel.
function grupo() {
  const pedir = `https://wa.me/55${D.contatos[0].tel.replace(/\D/g, '')}?text=${encodeURIComponent(`Oi! Quero entrar no grupo do ${D.nome}.`)}`;
  return `<a class="grupo" href="${e(D.grupoLink || pedir)}">${ZAP}<span><b>Entrar no grupo</b>${D.grupoLink ? 'Avisos do retiro no WhatsApp' : 'Peça o convite pelo WhatsApp'}</span></a>`;
}
const aba = () => { const h = location.hash.slice(1); return Object.hasOwn(TELAS, h) ? h : 'inicio'; };
let atual = null;
function desenhar(foco) {
  if (!D || $('#app').hidden) return;
  atual = aba();
  $('#tela').innerHTML = TELAS[atual][1]();
  $('#abas').innerHTML = Object.entries(TELAS).map(([k, [n]]) => `<a href="#${k}"${k === atual ? ' aria-current="page"' : ''}>${ico(k)}${n}</a>`).join('');
  if (atual === 'inicio') relogio();
  if (atual === 'mala') { contar(); marcarLista(); }
  if (atual === 'menor') { mascara($('#a-cpf'), CPF); mascara($('#a-nascimento'), DATA); }
  if (foco) { scrollTo(0, 0); $('#tela').focus({ preventScroll: true }); }
}
function irPara(s) { s.focus({ preventScroll: true }); s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }
// Acende o botao da lista que esta na tela.
function marcarLista() {
  const n = atual === 'mala' && $('#naolevar'); if (!n) return;
  const nao = n.getBoundingClientRect().top < innerHeight * .45;
  for (const b of R.querySelectorAll('[data-ir]')) b.toggleAttribute('aria-current', (b.dataset.ir === 'naolevar') === nao);
}
addEventListener('scroll', marcarLista, { passive: true, signal: CONFIG.sinal });
function contar() {
  const t = itens(), n = t.filter(i => S.mala[i.id]).length;
  $('.progresso i').style.width = n / t.length * 100 + '%';
  $('.feitos').textContent = n === t.length ? 'Tudo pronto!' : `${n} de ${t.length} itens prontos`;
}
function abrir() {
  $('#entrada').hidden = $('#situacao').hidden = true; $('#situacao').innerHTML = ''; $('#app').hidden = false; barra('Sair'); desenhar(true);
}

/* PDF */
let logos;
async function carregarLogos() {
  if (logos) return logos;
  const img = $('#logo'); await img.decode();
  const pintar = cor => { const c = document.createElement('canvas'); c.width = 640; c.height = 154; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 640, 154); g.globalCompositeOperation = 'source-in'; g.fillStyle = cor; g.fillRect(0, 0, 640, 154); return c.toDataURL('image/png'); };
  // A arte da capa perde a borda no papel da pagina; para o branco, o papel vira branco por divisao.
  const capa = $('#capa'); await capa.decode();
  const arte = papel => {
    const c = document.createElement('canvas'), w = c.width = 1000, h = c.height = 714, g = c.getContext('2d'); g.drawImage(capa, 0, 0, w, h);
    const q = g.getImageData(0, 0, w, h), p = q.data, M = 70;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const k = Math.min(1, x / M, y / M, (w - 1 - x) / M, (h - 1 - y) / M);
      for (let j = 0; j < 3; j++) { const v = Math.min(255, p[i + j] / PAPEL[j] * 255 * 1.02); p[i + j] = (v * k + 255 * (1 - k)) * papel[j] / 255; }
    }
    g.putImageData(q, 0, 0); return c.toDataURL('image/jpeg', .88);
  };
  return logos = { escuro: pintar('#111'), arte: arte(PAPEL), arteBranca: arte(BRANCO) };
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
  const b = ev.target.closest('button,[data-ir]'); if (!b) return;
  if (b.dataset.pdf) { ev.preventDefault(); gerarPdf(b.dataset.pdf, b); }
  else if (b.dataset.ir) { ev.preventDefault(); irPara($('#' + b.dataset.ir)); }
  else if (b.id === 'falar') {
    // As abas sem "Fale com a gente" voltam para o inicio, que tem.
    if (!$('[data-fale]')) { history.pushState(null, '', location.pathname + location.search + '#inicio'); desenhar(true); }
    irPara($('[data-fale]'));
  }
  else if (b.id === 'copiar') copiarPix();
  else if (b.id === 'verificar') { b.disabled = true; b.textContent = 'Verificando…'; conferir(true); }
  else if (b.id === 'sair') { esquecer(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); mostrarEntrada(); scrollTo(0, 0); }
}, { signal: CONFIG.sinal });
R.addEventListener('submit', ev => ev.preventDefault(), { signal: CONFIG.sinal });
R.addEventListener('change', ev => { const i = ev.target.dataset.item; if (i) { S.mala[i] = ev.target.checked; guardar(); contar(); } }, { signal: CONFIG.sinal });
addEventListener('hashchange', () => desenhar(true), { signal: CONFIG.sinal });

const tique = setInterval(relogio, 1e3); CONFIG.sinal?.addEventListener('abort', () => clearInterval(tique));
async function copiarPix() {
  let ok = false;
  try { await navigator.clipboard.writeText((S.pagamento || D.pagamento).pix); ok = true; } catch { const s = getSelection(), f = document.createRange(); f.selectNodeContents($('.pix')); s.removeAllRanges(); s.addRange(f); }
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
    else if (JSON.stringify(S) !== antes && atual !== 'menor') desenhar();
  } else if (r.status === 401) { esquecer(); mostrarEntrada('Entre de novo com o seu CPF.'); }
  else if (pedido) situacao('Não deu para verificar agora. Tente de novo em alguns minutos.');
}
if (S.chave && S.status) { S.mala = S.mala || {}; mostrar(); conferir(); }
else { S = {}; D = null; mostrarEntrada(); }
