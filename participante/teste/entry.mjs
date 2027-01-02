// Servidor da versao de teste (site separado no Wix). Usa a mesma entrada do app, com pessoas inventadas e sem planilha.
import { entrar } from './participante.mjs';
import { RETIRO } from './dados.mjs';

const PESSOAS = {
  '11144477735': { nome: 'Ana', igreja: 'INV TIJUCA', status: 'confirmado', onibus: 1 },
  '98765432100': { nome: 'Caio', igreja: 'INV VILA ISABEL', status: 'confirmado', onibus: null },
  '52998224725': { nome: 'Beto', igreja: 'INV ANDARAÍ', status: 'pendente' },
  '39053344705': { nome: 'Lia', igreja: 'INV USINA', status: 'cancelada' }
};
const chave = cpf => 'teste-' + cpf.split('').reverse().join('') + '-retiro';
const planilha = async ({ cpf, chave: k }) => {
  const c = cpf || Object.keys(PESSOAS).find(x => chave(x) === k), p = PESSOAS[c];
  return p ? { achado: true, chave: chave(c), ...p } : { achado: false };
};
const memoria = new Map(), banco = { get: async (c, id) => memoria.get(id) || null, save: async (c, x) => { memoria.set(x._id, x); } };
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);
    if (pathname !== '/_functions/participante' && pathname !== '/entrar') return new Response('Página não encontrada', { status: 404 });
    if (request.method !== 'POST') return json(405, { erro: 'metodo' });
    const r = await entrar(await request.json().catch(() => ({})), request.headers.get('x-forwarded-for'), banco, RETIRO, planilha);
    return json(r.status, r.body);
  }
};
