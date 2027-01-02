// Cole este arquivo no editor do Wix em: Backend > retiro.js
// Lê o conteúdo da página do retiro no CMS e guarda os comprovantes.
import { response } from 'wix-http-functions';
import wixData from 'wix-data';
import { mediaManager } from 'wix-media-backend';

const TUDO = { suppressAuth: true, suppressHooks: true };
const LIMITE = 3.5 * 1024 * 1024; // o Wix recusa pedido acima de uns 5 MB, e o arquivo cresce um terço no caminho

function responder(status, body, segundos) {
  return response({
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': segundos ? `public, max-age=${segundos}` : 'no-store' },
    body: JSON.stringify(body)
  });
}

// "wix:image://v1/ID/nome#originWidth=..&originHeight=.." -> endereço da foto já em tamanho de tela
export function imagem(valor, maior) {
  if (typeof valor !== 'string') return null;
  if (/^https:\/\//.test(valor)) return { url: valor };
  const m = /^wix:image:\/\/v1\/([^/]+)\//.exec(valor);
  if (!m) return null;
  const base = 'https://static.wixstatic.com/media/' + m[1];
  const w = Number((/originWidth=(\d+)/.exec(valor) || [])[1]), h = Number((/originHeight=(\d+)/.exec(valor) || [])[1]);
  if (!w || !h) return { url: base };
  const r = Math.min(1, maior / Math.max(w, h));
  if (r === 1) return { url: base, w, h };
  const lw = Math.round(w * r), lh = Math.round(h * r);
  return { url: `${base}/v1/fit/w_${lw},h_${lh},q_85/${m[1]}`, w: lw, h: lh };
}

// O CMS pode devolver a data como texto ou como Date.
export function dia(valor) {
  const m = /^\d{4}-\d{2}-\d{2}/.exec(valor instanceof Date ? valor.toISOString() : String(valor || ''));
  return m ? m[0] : '';
}

const itens = async colecao => (await wixData.query(colecao).ascending('ordem').limit(100).find(TUDO)).items.filter(i => i.mostrar);

export async function lerRetiro() {
  try {
    const [textos, lotes, fotos, incluso] = await Promise.all([
      wixData.query('RetiroTextos').ascending('_createdDate').limit(1).find(TUDO), itens('RetiroLotes'), itens('RetiroFotos'), itens('RetiroIncluso')
    ]);
    const t = textos.items[0];
    if (!t) throw new Error('RetiroTextos está vazia');
    const campos = {};
    for (const [k, v] of Object.entries(t)) if (k[0] !== '_') campos[k] = v;
    return responder(200, {
      textos: { ...campos, inicio: dia(t.inicio), fim: dia(t.fim), capa: imagem(t.capa, 2000) },
      lotes: lotes.map(l => ({ nome: l.nome || '', parcelado: l.parcelado || '', pix: l.pix || '', esgotado: !!l.esgotado })),
      fotos: fotos.map(f => ({ legenda: f.legenda || '', foto: imagem(f.foto, 1280) })).filter(f => f.foto),
      incluso: incluso.map(i => ({ texto: i.texto || '', icone: i.icone || '', arCondicionado: !!i.arCondicionado }))
    }, 60);
  } catch (e) {
    console.error('retiro ler', e.message);
    return responder(502, { erro: 'O conteúdo não está disponível agora.' });
  }
}

// O tipo vem do começo do arquivo, não do que o navegador disse.
export function tipoDoArquivo(b) {
  const t = b.toString('latin1', 0, 12);
  if (t.startsWith('%PDF-')) return ['application/pdf', 'pdf'];
  if (t.startsWith('\xff\xd8\xff')) return ['image/jpeg', 'jpg'];
  if (t.startsWith('\x89PNG')) return ['image/png', 'png'];
  if (t.startsWith('RIFF') && t.endsWith('WEBP')) return ['image/webp', 'webp'];
  if (/^ftyp(heic|heix|mif1|msf1)$/.test(t.slice(4))) return ['image/heic', 'heic'];
  return null;
}

export async function guardarComprovante(request) {
  try {
    let d;
    try { d = JSON.parse(await request.body.text()); } catch (e) { return responder(400, { erro: 'Pedido inválido.' }); }
    if (!d || typeof d !== 'object') return responder(400, { erro: 'Pedido inválido.' });
    if (d.mel) return responder(200, { ok: true }); // campo invisível: só robô preenche
    const texto = (v, n) => String(v || '').replace(/\s+/g, ' ').trim().slice(0, n);
    const nome = texto(d.nome, 120), igreja = texto(d.igreja, 120), valor = texto(d.valor, 20), dataPagamento = dia(d.data_pagamento);
    const arquivo = Buffer.from(String(d.arquivo_base64 || ''), 'base64'), tipo = tipoDoArquivo(arquivo);
    if (!nome || !igreja || !/\d/.test(valor) || !dataPagamento || !tipo) return responder(400, { erro: 'Confira os campos.' });
    if (arquivo.length > LIMITE) return responder(413, { erro: 'Arquivo grande demais.' });
    const limpo = nome.normalize('NFD').replace(/[^a-zA-Z0-9 ]/g, '').trim().replace(/ +/g, '-') || 'comprovante';
    // isPrivate: comprovante tem dado bancário, então não ganha endereço público.
    const salvo = await mediaManager.upload('/Retiro 2027/Comprovantes', arquivo, `${dataPagamento}-${limpo}.${tipo[1]}`, {
      mediaOptions: { mimeType: tipo[0], mediaType: tipo[1] === 'pdf' ? 'document' : 'image' },
      metadataOptions: { isPrivate: true, isVisitorUpload: true }
    });
    await wixData.insert('RetiroComprovantes', { nome, igreja, valor, dataPagamento, arquivo: salvo.fileUrl, conferido: false }, TUDO);
    return responder(200, { ok: true });
  } catch (e) {
    console.error('retiro comprovante', e.message);
    return responder(502, { erro: 'Não foi possível guardar agora.' });
  }
}
