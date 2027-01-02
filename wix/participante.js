// Cole este arquivo no editor do Wix em: Backend > participante.js
// Pergunta a planilha (participante/planilha.gs) quem e o CPF. So quem ja pagou alguma coisa recebe as informacoes do retiro.
//
// Colecao do CMS, com permissao so para administradores:
//   RetiroTentativas: n (numero), ate (numero)
import { createHash } from 'crypto';

const TENTATIVAS = 'RetiroTentativas';
const TUDO = { suppressAuth: true, suppressHooks: true };
const MAXIMO = 20, JANELA_MS = 15 * 60 * 1000;

export function cpfValido(c) {
  if (!/^\d{11}$/.test(c) || /^(\d)\1+$/.test(c)) return false;
  const dv = n => { let s = 0; for (let i = 0; i < n; i++) s += c[i] * (n + 1 - i); return (s * 10) % 11 % 10; };
  return dv(9) === +c[9] && dv(10) === +c[10];
}

// pedido: { cpf, nascimento } para entrar, ou { chave } para voltar sem digitar de novo.
// planilha(pergunta) -> { achado, chave, nome, igreja, status, onibus, saldo }; falha (excecao) nao conta como erro da pessoa.
export async function entrar(pedido, ip, wixData, dados, planilha, agora = Date.now()) {
  const quem = ip ? 'ip-' + createHash('sha256').update(String(ip)).digest('hex').slice(0, 32) : null;
  const visto = quem ? await wixData.get(TENTATIVAS, quem, TUDO).catch(() => null) : null;
  const erros = visto && visto.ate > agora ? visto : { n: 0, ate: agora + JANELA_MS };
  if (erros.n >= MAXIMO) return { status: 429, body: { erro: 'muitas' } };

  const p = pedido && typeof pedido === 'object' ? pedido : {};
  let r = null;
  if (typeof p.chave === 'string') {
    if (/^[\w-]{20,64}$/.test(p.chave)) r = await planilha({ chave: p.chave });
  } else {
    const cpf = String(p.cpf || '').replace(/\D/g, '');
    if (cpfValido(cpf)) r = await planilha({ cpf, nascimento: String(p.nascimento || ''), exigirNascimento: dados.pedirNascimento });
  }
  if (r && typeof r.achado !== 'boolean') throw new Error('a planilha respondeu: ' + (r.erro || 'formato inesperado'));
  if (!r || !r.achado) {
    if (quem) await wixData.save(TENTATIVAS, { _id: quem, n: erros.n + 1, ate: erros.ate }, TUDO);
    return { status: 401, body: { erro: 'nao' } };
  }
  const { chave, nome, igreja } = r, v = r.saldo, saldo = v && v.pago >= 0 && v.falta >= 0 ? { pago: +v.pago, falta: +v.falta } : null;
  if (r.status === 'confirmado') return { status: 200, body: { status: 'confirmado', chave, nome, igreja, onibus: r.onibus || null, saldo, dados } };
  return { status: 200, body: { status: r.status === 'cancelada' ? 'cancelada' : 'pendente', chave, nome, igreja, ...(r.status === 'cancelada' ? {} : { saldo }), pagamento: dados.pagamento, contatos: dados.contatos } };
}
