// Cole este arquivo no editor do Wix em: Backend > biblia.js
export const VERSOES = {
  NAA: '1368c5774fbd64c0-01',
  NVT: '41a6caa722a21d88-01'
};

const CAPITULOS = { 'GEN':50,'EXO':40,'LEV':27,'NUM':36,'DEU':34,'JOS':24,'JDG':21,'RUT':4,'1SA':31,'2SA':24,'1KI':22,'2KI':25,'1CH':29,'2CH':36,'EZR':10,'NEH':13,'EST':10,'JOB':42,'PSA':150,'PRO':31,'ECC':12,'SNG':8,'ISA':66,'JER':52,'LAM':5,'EZK':48,'DAN':12,'HOS':14,'JOL':3,'AMO':9,'OBA':1,'JON':4,'MIC':7,'NAM':3,'HAB':3,'ZEP':3,'HAG':2,'ZEC':14,'MAL':4,'MAT':28,'MRK':16,'LUK':24,'JHN':21,'ACT':28,'ROM':16,'1CO':16,'2CO':13,'GAL':6,'EPH':6,'PHP':4,'COL':4,'1TH':5,'2TH':3,'1TI':6,'2TI':4,'TIT':3,'PHM':1,'HEB':13,'JAS':5,'1PE':5,'2PE':3,'1JN':5,'2JN':1,'3JN':1,'JUD':1,'REV':22 };

export function capituloValido(cap) {
  const m = /^([1-3A-Z]{3})\.([1-9]\d{0,2})$/.exec(cap || '');
  return !!m && Object.prototype.hasOwnProperty.call(CAPITULOS, m[1]) && Number(m[2]) <= CAPITULOS[m[1]];
}

// Resposta do API.Bible -> { ref, copyright, token, blocos }
// blocos: [estilo, [["v","1"], ["t","texto"], ["nd","SENHOR"], ...]]. As palavras não mudam.
export function montar(json) {
  const d = json && json.data;
  if (!d || !Array.isArray(d.content)) throw new Error('Resposta sem texto');
  const blocos = [];
  function andar(itens, estilo, saida) {
    for (const i of itens || []) {
      if (i.type === 'text') {
        if (i.text) saida.push([estilo, i.text]);
      } else if (i.name === 'verse') {
        const n = i.attrs && i.attrs.number;
        if (n) saida.push(['v', String(n)]);
      } else if (i.name === 'note' || i.name === 'chapter') {
        continue;
      } else if (i.name === 'para') {
        bloco(i);
      } else {
        const s = i.name === 'char' && i.attrs && i.attrs.style;
        andar(i.items, s || estilo, saida);
      }
    }
  }
  function bloco(p) {
    const partes = [];
    andar(p.items, 't', partes);
    blocos.push([(p.attrs && p.attrs.style) || 'p', partes]);
  }
  for (const p of d.content) bloco(p);
  if (!blocos.some(b => b[1].some(x => x[0] === 'v'))) throw new Error('Resposta sem versículos');
  return { ref: d.reference || '', copyright: d.copyright || '', token: (json.meta && json.meta.fumsToken) || '', blocos };
}
