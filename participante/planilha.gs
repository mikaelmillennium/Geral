// Retiro 2027: responde ao site se um CPF esta inscrito e se ja pagou alguma coisa.
// Cole em script.google.com (projeto novo) e siga o participante/LEIA-ME.md.
// Os IDs reais ficam fora do git. So le as planilhas. Devolve o primeiro nome, a igreja, a situacao, o que foi pago, o que falta e o onibus; nunca CPF ou telefone.
var INSCRICOES = { id: 'ID_DA_PLANILHA', aba: 'Respostas ao formulário 1' };
var GERAL = { id: 'ID_DA_PLANILHA', aba: 'GERAL', onibus: 'Ônibus' };
var WHATSAPP = { id: 'ID_DA_PLANILHA', aba: 'Página1' };

// Rode uma vez: cria o segredo e mostra no registro de execucao. Copie para o Secrets Manager do Wix.
function preparar() {
  var p = PropertiesService.getScriptProperties();
  if (!p.getProperty('SEGREDO')) p.setProperty('SEGREDO', Utilities.getUuid() + Utilities.getUuid());
  console.log('RETIRO_SEGREDO = ' + p.getProperty('SEGREDO'));
}

// Rode quando quiser: lista quem esta na GERAL e nao consegue entrar, por falta de um CPF valido no formulario.
function conferir() {
  var base = ler(), pode = {}, n = { confirmado: 0, pendente: 0 };
  base.pessoas.forEach(function (x) { if (cpfValido(x.cpf)) pode[x.p.nome] = 1; });
  base.gente.forEach(function (p) { n[p.status]++; if (!pode[p.nome]) console.log('Sem CPF valido: ' + p.mostra + ' (' + p.igreja + ')'); });
  console.log('Confirmados: ' + n.confirmado + '. Pendentes: ' + n.pendente + '.');
}
function cpfValido(c) {
  var dv = function (n) { for (var s = 0, i = 0; i < n; i++) s += c[i] * (n + 1 - i); return (s * 10) % 11 % 10; };
  return !/^(\d)\1+$/.test(c) && dv(9) === +c[9] && dv(10) === +c[10];
}

function doPost(e) {
  var segredo = PropertiesService.getScriptProperties().getProperty('SEGREDO'), pedido = {};
  try { pedido = JSON.parse(e.postData.contents); } catch (erro) { /* pedido vazio */ }
  var r = { erro: 'segredo' };
  if (segredo && pedido.segredo === segredo) {
    r = achar(pedido, ler(), function (t) {
      return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(t, segredo)).replace(/=+$/, '');
    });
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

function ler() {
  var aba = function (id, nome) { return SpreadsheetApp.openById(id).getSheetByName(nome).getDataRange().getDisplayValues(); };
  return montar(aba(INSCRICOES.id, INSCRICOES.aba), aba(GERAL.id, GERAL.aba), aba(GERAL.id, GERAL.onibus), aba(WHATSAPP.id, WHATSAPP.aba));
}

function liso(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); }
// "R$ 1.779,00" -> 1779. Texto, #ERROR! ou vazio -> null (ha anotacoes na coluna da cantina).
function reais(t) { var m = /^\s*(?:R\$)?\s*([\d.]+(?:,\d{1,2})?)\s*$/.exec(String(t || '')); return m ? +m[1].replace(/\./g, '').replace(',', '.') : null; }
function centavos(n) { return Math.max(0, Math.round(n * 100) / 100); }
// Falta o que a planilha diz ("Falta a pessoa pagar", ou "Falta pagar" menos a cantina); sem isso, o preco a vista do lote menos o que entrou.
function saldo(l, pago) {
  var preco = /PIX\s*R\$\s*([\d.,]+)/i.exec(l[7] || ''), cantina = reais(l[11]) || 0, falta;
  preco = preco ? reais(preco[1]) : null;
  if (/^pago/.test(liso(l[8]))) return { pago: centavos(pago || preco || 0), falta: 0 };
  if (reais(l[12]) !== null) falta = reais(l[12]);
  else if (reais(l[9]) !== null) falta = reais(l[9]) - cantina;
  else if (preco !== null) falta = preco - pago;
  else return null;
  return { pago: centavos(pago), falta: centavos(falta) };
}
function numeros(t) { return String(t || '').replace(/\D/g, ''); }

// Junta o formulario (CPF) com a GERAL (pagamento) pelo nome; se o nome mudou, pelo celular e primeiro nome.
function montar(inscricoes, geral, onibus, whats) {
  var gente = [], igreja = '', porNome = {}, c;
  geral.forEach(function (l) {
    if (l[1] && !l[3] && l[1] !== 'Liderança') { igreja = l[1]; return; }
    if (!igreja || !l[3] || l[3] === 'Nome' || !/LOTE/i.test(l[7] || '')) return;
    // Vale o que a pessoa pagou (Recebido) e o que a cantina pagou por ela (Cantina paga).
    var valor = (reais(l[10]) || 0) + (reais(l[11]) || 0);
    var p = { nome: liso(l[3]), mostra: String(l[3]).trim(), igreja: String(igreja).trim(), cel: numeros(l[6]).slice(-9), status: valor > 0 || /^(pago|parcial)/.test(liso(l[8])) ? 'confirmado' : 'pendente', onibus: null, saldo: saldo(l, valor) };
    gente.push(p); porNome[p.nome] = p;
  });
  onibus.slice(2).forEach(function (l) { var p = porNome[liso(l[1])], n = +l[6]; if (p && n >= 1 && n <= 9) p.onibus = n; });
  c = (whats[0] || []).map(liso).indexOf('status');
  // So vale o cancelamento de quem tambem saiu da GERAL: ha quem cancelou, voltou e pagou.
  whats.slice(1).forEach(function (l) { var n = liso(l[0]); if (!porNome[n] && c >= 0 && /cancel/.test(liso(l[c]))) porNome[n] = { nome: n, mostra: String(l[0]).trim(), igreja: '', status: 'cancelada', onibus: null }; });

  var t = inscricoes[0].map(liso), col = function (r) { for (var i = 0; i < t.length; i++) if (r.test(t[i])) return i; throw new Error('Coluna nao encontrada: ' + r); };
  var nome = col(/^nome/), cpf = col(/^cpf/), nasc = col(/^data de nascimento/), cel = col(/^celular/), pessoas = [];
  inscricoes.slice(1).forEach(function (l) {
    var d = numeros(l[cpf]), n = liso(l[nome]), f = numeros(l[cel]).slice(-9);
    if (d.length < 9 || d.length > 11) return;
    var p = porNome[n];
    if (!p && f.length === 9) {
      var iguais = gente.filter(function (g) { return g.cel === f && g.nome.split(' ')[0] === n.split(' ')[0]; });
      if (iguais.length === 1) p = iguais[0];
    }
    if (p) pessoas.push({ cpf: ('00' + d).slice(-11), nasc: dia(l[nasc]), p: p });
  });
  pessoas.sort(function (a, b) { return (a.p.status === 'cancelada') - (b.p.status === 'cancelada'); });
  return { pessoas: pessoas, gente: gente };
}

function primeiro(n) { n = n.split(/\s+/)[0]; return n.charAt(0).toUpperCase() + n.slice(1).toLowerCase(); }
function dia(v) { var m = /^\s*(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(v || ''); return m ? +m[1] + '/' + +m[2] + '/' + m[3] : ''; }

// pedido: { cpf } ou { cpf, nascimento, exigirNascimento } para entrar; { chave } para voltar.
function achar(pedido, base, assinar) {
  var chave = function (x) { return assinar(x.cpf + '|' + x.p.nome); };
  var x = base.pessoas.filter(function (i) {
    if (typeof pedido.chave === 'string') return chave(i) === pedido.chave;
    return typeof pedido.cpf === 'string' && i.cpf === pedido.cpf && (!pedido.exigirNascimento || (i.nasc && i.nasc === dia(pedido.nascimento)));
  })[0];
  if (!x) return { achado: false };
  return { achado: true, chave: chave(x), nome: primeiro(x.p.mostra), igreja: x.p.igreja, status: x.p.status, onibus: x.p.onibus, saldo: x.p.saldo || null };
}
