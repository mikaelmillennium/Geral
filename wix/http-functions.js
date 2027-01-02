// Cole este arquivo no editor do Wix em: Backend > http-functions.js
// Endereço que ele cria: https://www.novavida.org.br/_functions/biblia/NAA/GEN.1
//
// A chave do API.Bible fica no Secrets Manager do Wix, com o nome API_BIBLE.
// A coleção "BibliaCache" guarda cada capítulo por até 25 dias. Assim o app
// inteiro cabe no plano gratuito (5.000 consultas por mês): são no máximo
// 1.189 capítulos x 2 versões. Os termos do API.Bible pedem que nada
// guardado passe de 30 dias.
import { response } from 'wix-http-functions';
import { getSecret } from 'wix-secrets-backend';
import { fetch } from 'wix-fetch';
import wixData from 'wix-data';
import { VERSOES, capituloValido, montar } from 'backend/biblia.js';
import { entrar } from 'backend/participante.js';
import { RETIRO } from 'backend/participante-dados.js';

const VALE_MS = 25 * 24 * 60 * 60 * 1000;
const LIMITE_MS = 30 * 24 * 60 * 60 * 1000;
const COLECAO = 'BibliaCache';
const TUDO = { suppressAuth: true, suppressHooks: true };

function responder(status, body, segundos) {
  return response({
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': segundos ? `public, max-age=${segundos}` : 'no-store'
    },
    body: JSON.stringify(body)
  });
}

async function lerCache(id) {
  try { return await wixData.get(COLECAO, id, TUDO); } catch (e) { console.error('cache ler', e.message); return null; }
}
async function gravarCache(id, capitulo) {
  try { await wixData.save(COLECAO, { _id: id, dados: JSON.stringify(capitulo), em: Date.now() }, TUDO); } catch (e) { console.error('cache gravar', e.message); }
}

async function buscar(versao, cap) {
  const chave = await getSecret('API_BIBLE');
  const url = `https://rest.api.bible/v1/bibles/${VERSOES[versao]}/chapters/${cap}` +
    '?content-type=json&include-notes=false&include-titles=true&include-chapter-numbers=false&include-verse-numbers=true';
  const r = await fetch(url, { method: 'get', headers: { 'api-key': chave } });
  if (!r.ok) throw new Error(`API.Bible respondeu ${r.status}`);
  return montar(await r.json());
}

export async function get_biblia(request) {
  const [versao, cap] = request.path || [];
  if (!Object.prototype.hasOwnProperty.call(VERSOES, versao || '') || !capituloValido(cap)) {
    return responder(404, { erro: 'Capítulo ou versão não existe.' });
  }
  const id = `${versao}-${cap}`;
  const guardado = await lerCache(id);
  const idade = guardado ? Date.now() - guardado.em : Infinity;
  if (idade < VALE_MS) return responder(200, JSON.parse(guardado.dados), 3600);
  try {
    const capitulo = await buscar(versao, cap);
    await gravarCache(id, capitulo);
    return responder(200, capitulo, 3600);
  } catch (e) {
    console.error('biblia', id, e.message);
    if (idade < LIMITE_MS) return responder(200, JSON.parse(guardado.dados), 3600);
    return responder(502, { erro: 'O texto não está disponível agora.' });
  }
}

// Retiro 2027: a planilha responde por um Apps Script (participante/planilha.gs).
// Segredos no Secrets Manager: RETIRO_URL (endereco do Apps Script) e RETIRO_SEGREDO.
async function perguntarPlanilha(pergunta) {
  const [url, segredo] = await Promise.all([getSecret('RETIRO_URL'), getSecret('RETIRO_SEGREDO')]);
  const r = await fetch(url, { method: 'post', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...pergunta, segredo }) });
  if (!r.ok) throw new Error(`a planilha respondeu ${r.status}`);
  return r.json();
}

// https://www.novavida.org.br/_functions/participante (POST)
// Sem Access-Control-Allow-Origin de proposito: so a pagina do proprio site pode ler a resposta.
export async function post_participante(request) {
  const cabecalho = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
  try {
    const pedido = await request.body.json().catch(() => ({}));
    const r = await entrar(pedido, request.ip, wixData, RETIRO, perguntarPlanilha);
    return response({ status: r.status, headers: cabecalho, body: JSON.stringify(r.body) });
  } catch (e) {
    console.error('retiro', e.message);
    return response({ status: 500, headers: cabecalho, body: JSON.stringify({ erro: 'servidor' }) });
  }
}

// Página do retiro (Backend > retiro.js).
import { lerRetiro, guardarComprovante } from 'backend/retiro.js';
export function get_retiro() { return lerRetiro(); }
export function post_comprovante(request) { return guardarComprovante(request); }
