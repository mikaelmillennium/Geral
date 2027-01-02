'use strict';
// No Wix o app vive dentro de um elemento: CONFIG.raiz é onde procurar e CONFIG.rolo é quem rola.
const RAIZ=CONFIG.raiz||document,ROLO=CONFIG.rolo||document.documentElement,OUVE={signal:CONFIG.sinal};
const $=(s,p=RAIZ)=>p.querySelector(s),$$=(s,p=RAIZ)=>[...p.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const SEM=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const tela=$('#tela'),CHAVE=CONFIG.chave||'avanco2027';
const arq=n=>CONFIG.arquivos?.[n]||n;
let P,IMG,LUG,MAPA,NOME={},CAPS={},mesVisto=null,vez=0;

/* ---------- dados do leitor, só neste aparelho ---------- */
const VAZIO={lidos:{},notas:{},versao:'NAA',letra:18,abriu:false};
let E={...VAZIO};
function limpar(o){
  const r={...VAZIO,lidos:{},notas:{}},dia=/^2027-\d\d-\d\d$/;
  for(const k of Object.keys(o?.lidos||{}))if(dia.test(k)&&o.lidos[k])r.lidos[k]=1;
  for(const k of Object.keys(o?.notas||{}))if(dia.test(k)&&typeof o.notas[k]==='string')r.notas[k]=o.notas[k];
  // A NAA é a principal; a NVT só fica guardada se a pessoa tocou nela.
  if(o?.versao==='NVT'&&o.escolheu===true){r.versao='NVT';r.escolheu=true}
  if(o?.letra>=15&&o.letra<=30)r.letra=+o.letra;
  if(o?.copia>0)r.copia=Math.min(365,+o.copia);
  r.abriu=!!o?.abriu;return r;
}
try{E=limpar(JSON.parse(localStorage.getItem(CHAVE)))}catch{}
function salvar(){try{localStorage.setItem(CHAVE,JSON.stringify(E));return true}catch{return false}}

/* ---------- datas ---------- */
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const hoje=()=>iso(new Date());
const data=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d)};
const porExtenso=s=>{const d=data(s);return`${SEM[d.getDay()]}, ${d.getDate()===1?'1º':d.getDate()} de ${MES[d.getMonth()]}`};
const indice=s=>P.dias.findIndex(d=>d[0]===s);
const trecho=([b,a,z])=>`${NOME[b]}${CAPS[b]===1?'':' '+(a===z?a:a+(z===a+1?' e ':' a ')+z)}`;
const leitura=d=>d[1].map(trecho).join(', ')||d[2];
// Quantos dias têm leitura: o último dia do plano da Bruna não tem.
const total=()=>P.dias.filter(d=>d[1].length).length;
// Ícones: Lucide (licença ISC); mãos em oração: Material Design Icons (Apache 2.0).
const TRACO={frente:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',nuvem:'<path d="M12 13v8"/><path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/><path d="m8 17 4-4 4 4"/>',anterior:'<path d="m15 4-8 8 8 8"/>',proximo:'<path d="m9 4 8 8-8 8"/>',seta:'<path d="m12 19-7-7 7-7" /><path d="M19 12H5" />',livro:'<path d="M12 5v16" /><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />',ideia:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" /><path d="M9 18h6" /><path d="M10 22h4" />',lugar:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" />',lapis:'<path d="M13 21h8" /><path d="m15 5 4 4" /><path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />',aspas:'<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" /><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" />'};
const icone=n=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${TRACO[n]}</svg>`,seta=icone('seta');
const MAOS='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M11.43 9.67C11.47 9.78 11.5 9.88 11.5 10V15.22C11.5 15.72 11.31 16.2 10.97 16.57L8.18 19.62L4.78 16.22L6 15L8.8 2.86C8.92 2.36 9.37 2 9.89 2C10.5 2 11 2.5 11 3.11V8.07C10.84 8.03 10.67 8 10.5 8C9.4 8 8.5 8.9 8.5 10V13C8.5 13.28 8.72 13.5 9 13.5S9.5 13.28 9.5 13V10C9.5 9.45 9.95 9 10.5 9C10.69 9 10.85 9.07 11 9.16C11.12 9.23 11.21 9.32 11.3 9.42C11.33 9.46 11.36 9.5 11.38 9.55C11.4 9.59 11.42 9.63 11.43 9.67M2 19L6 22L7.17 20.73L3.72 17.28L2 19M18 15L15.2 2.86C15.08 2.36 14.63 2 14.11 2C13.5 2 13 2.5 13 3.11V8.07C13.16 8.03 13.33 8 13.5 8C14.6 8 15.5 8.9 15.5 10V13C15.5 13.28 15.28 13.5 15 13.5S14.5 13.28 14.5 13V10C14.5 9.45 14.05 9 13.5 9C13.31 9 13.15 9.07 13 9.16C12.88 9.23 12.79 9.32 12.71 9.42C12.68 9.46 12.64 9.5 12.62 9.55C12.6 9.59 12.58 9.63 12.57 9.67C12.53 9.78 12.5 9.88 12.5 10V15.22C12.5 15.72 12.69 16.2 13.03 16.57L15.82 19.62L19.22 16.22L18 15M20.28 17.28L16.83 20.73L18 22L22 19L20.28 17.28Z"/></svg>';
const maiusc=s=>s[0].toUpperCase()+s.slice(1);
const secao=(n,x)=>`<h2 class="com-ico">${icone(n)}<span>${x}</span></h2>`;
const capitulos=d=>d[1].flatMap(([b,a,z])=>Array.from({length:z-a+1},(_,i)=>[b,a+i]));
const lista=v=>v.length<2?v.join(''):v.slice(0,-1).join(', ')+' e '+v.at(-1);

/* ---------- alvo da abertura e do topo ---------- */
function disco(feitos,agora){
  let s='';
  for(let i=0;i<365;i++){
    const a=(i/365*360-90)*Math.PI/180,g=i===agora,r1=g?168:178,c=Math.cos(a),n=Math.sin(a);
    s+=`<path class="t" style="--i:${Math.floor(i/6)}" d="M${(c*r1).toFixed(1)} ${(n*r1).toFixed(1)}L${(c*194).toFixed(1)} ${(n*194).toFixed(1)}" stroke="${feitos.has(i)?'#E64A19':g?'#F4F1EA':'#4E6880'}" stroke-width="${g?3:1.7}"/>`;
  }
  return s;
}
const aneis='<g fill="none" stroke="#294A66" stroke-width="1.5"><path d="M-128 -74A148 148 0 0 1 128 -74"/><path d="M128 74A148 148 0 0 1 -128 74"/></g>';
const feitos=()=>new Set(P.dias.flatMap((d,i)=>E.lidos[d[0]]&&d[1].length?[i]:[]));

/* ---------- mapa do dia ---------- */
function mapa(ks){
  let L=ks.map(k=>LUG.lugares[k]);
  if(L.length<2)return'';
  const area=l=>[Math.min(...l.map(p=>p[2])),Math.min(...l.map(p=>p[3])),Math.max(...l.map(p=>p[2])),Math.max(...l.map(p=>p[3]))];
  const B=area(L),perto=B[0]>34&&B[2]<37&&B[1]>29.8&&B[3]<34;
  const K=Math.cos((B[1]+B[3])/2*Math.PI/180),W=640;
  let cx=(B[0]+B[2])/2,cy=(B[1]+B[3])/2;
  const meio=Math.max((B[2]-B[0])*K*.5*1.45,(B[3]-B[1])*.5*1.3/.75,perto?.55:2.4);
  const esc_=W/2/meio,H=480,X=x=>+((x-cx)*K*esc_+W/2).toFixed(1),Y=y=>+((cy-y)*esc_+H/2).toFixed(1);
  const m=MAPA[perto?'perto':'longe'];
  const cam=(ls,z)=>ls.map(c=>{let s='M';for(let i=0;i<c.length;i+=2)s+=(i?'L':'')+X(c[i])+' '+Y(c[i+1]);return s+(z?'Z':'')}).join('');
  const caixas=[],usados=new Set();let pontos='',rotulos='';
  const ordem={c:0,m:1,r:2,a:3},folga=8;
  L=L.filter(p=>{const c=p[0];if(usados.has(c))return false;usados.add(c);return true}).sort((a,b)=>ordem[a[1]]-ordem[b[1]]);
  const bate=(c)=>c[0]<4||c[2]>W-4||c[1]<4||c[3]>H-4||caixas.some(o=>c[0]<o[2]&&c[2]>o[0]&&c[1]<o[3]&&c[3]>o[1]);
  for(const p of L)if(p[1]==='c'||p[1]==='m')caixas.push([X(p[2])-6,Y(p[3])-6,X(p[2])+6,Y(p[3])+6]);
  for(const[n,t,x,y,inc]of L){
    const px=X(x),py=Y(y),w=n.length*11.4+(inc?12:0),h=22,reg=t==='r'||t==='a';
    const ponto=t==='c'?`<circle cx="${px}" cy="${py}" r="6" fill="#E64A19" stroke="#0E1E2C" stroke-width="2"/>`:t==='m'?`<path d="M${px-8} ${py+6}L${px} ${py-8}L${px+8} ${py+6}Z" fill="#0E1E2C"/>`:'';
    const op=reg?[[-w/2,7],[-w/2,-14],[-w/2,28],[10,7],[-w-10,7],[-w/2,48],[-w/2,-36]]:[[12,7],[-w-12,7],[-w/2,-13],[-w/2,29],[12,-12],[12,26],[-w-12,-12],[-w-12,26],[-w+6,-13],[-6,-13],[-w+6,29],[-6,29]];
    const o=op.find(([a,b])=>!bate([px+a-2,py+b-18,px+a+w+2,py+b+5]));
    if(!o)continue;
    pontos+=ponto;
    caixas.push([px+o[0]-2,py+o[1]-18,px+o[0]+w+2,py+o[1]+5]);
    rotulos+=`<text x="${(px+o[0]).toFixed(1)}" y="${(py+o[1]).toFixed(1)}" style="font-size:18px" class="${t==='r'?'reg':t==='a'?'agua':''}">${esc(n)}${inc?'*':''}</text>`;
  }
  const incerto=L.some(p=>p[4]);
  return`<div class="mapa"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Mapa com ${esc(lista(L.map(p=>p[0])))}"><path d="${cam(m.t,1)}" fill="#E6DCC6" stroke="#9AA9A6" stroke-width="1" fill-rule="evenodd"/><path d="${cam(m.r,0)}" fill="none" stroke="#7FA5B5" stroke-width="2"/><path d="${cam(m.l,1)}" fill="#C5D5DC" stroke="#7FA5B5"/>${pontos}${rotulos}</svg></div>${incerto?'<small class="credito">* Localização provável.</small>':''}`;
}

/* ---------- figuras ---------- */
const figura=f=>`<figure class="fig${f.f?'':' so'}">${f.f?`<button data-zoom="${esc(f.f)}" aria-label="Ampliar imagem: ${esc(f.t)}"><img src="${esc(arq('img/dia/'+f.f))}" width="${f.w}" height="${f.h}" loading="lazy" alt="${esc(f.t)}"></button>`:''}<figcaption><h3>${esc(f.t)}</h3><p>${esc(f.x)} <a class="vers" href="#biblia/${f.b}/${f.c}/${f.v}">${esc(NOME[f.b])} ${f.c}.${f.v}</a></p></figcaption></figure>`;
const figurasDe=(b,c)=>IMG.filter(f=>f.b===b&&f.c===c);
// Com mais de uma curiosidade vira carrossel: setas, contador e deslizar com o dedo.
const carrossel=(titulo,fs)=>fs.length<2?`<section class="secao">${secao('ideia',titulo)}${fs.map(figura).join('')}</section>`
  :`<section class="secao carrossel" role="group" aria-label="${titulo}">${secao('ideia',titulo)}<div class="palco"><div class="faixa">${fs.map(figura).join('')}</div><button data-passo="-1" aria-label="Curiosidade anterior">${seta}</button><button data-passo="1" aria-label="Próxima curiosidade">${icone('frente')}</button></div><p class="car-conta" aria-live="polite">1 de ${fs.length}</p></section>`;
function ligarCarrossel(){
  const c=$('.carrossel');if(!c)return;
  const faixa=$('.faixa',c),itens=$$('.fig',faixa),bts=$$('[data-passo]',c),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let i=0,t;
  const passo=()=>itens[1].offsetLeft-itens[0].offsetLeft;
  const altura=()=>{const x=itens[i],meio=($('img',x)||x).offsetHeight/2;faixa.style.height=x.offsetHeight+'px';faixa.parentNode.style.setProperty('--meio',meio+'px')};
  const marcar=()=>{$('[aria-live]',c).textContent=`${i+1} de ${itens.length}`;bts[0].setAttribute('aria-disabled',i===0);bts[1].setAttribute('aria-disabled',i===itens.length-1);altura()};
  bts.forEach(b=>b.onclick=()=>{const n=Math.min(itens.length-1,Math.max(0,i+ +b.dataset.passo));if(n===i)return;i=n;marcar();faixa.scrollTo({left:n*passo(),behavior:calmo?'auto':'smooth'})});
  // Ao deslizar com o dedo, espera a rolagem parar para trocar o contador e a altura.
  faixa.onscroll=()=>{clearTimeout(t);t=setTimeout(()=>{const n=Math.round(faixa.scrollLeft/passo());if(n!==i&&itens[n]){i=n;marcar()}},120)};
  const o=new ResizeObserver(()=>faixa.isConnected?altura():o.disconnect());itens.forEach(x=>o.observe(x));
  marcar();
}
function figurasDoDia(d){
  const l=capitulos(d).flatMap(([b,c])=>figurasDe(b,c)),m={};
  return l.filter(f=>m[f.f||f.t]?false:m[f.f||f.t]=1);
}

/* ---------- telas ---------- */
const topo=(dentro,i=-1)=>`<header class="topo"><svg class="disco" viewBox="-200 -200 400 400" aria-hidden="true">${aneis}${disco(feitos(),i)}</svg><div class="largo"><img class="marca" src="${arq('img/avanco.webp')}" width="560" height="121" alt="Avanço">${dentro}</div></header>`;

const NUVENS=`<ul class="nuvens"><li><button class="botao" data-nuvem="icloud">Salvar no iCloud</button><p>Toque em "Salvar em Arquivos" e escolha "iCloud Drive".</p></li><li><button class="botao" data-nuvem="drive">Salvar no Google Drive</button><p>Toque em "Drive" na lista de aplicativos.</p></li></ul>`;
const ligarNuvens=()=>$$('[data-nuvem]').forEach(b=>b.onclick=()=>guardarCopia(b.dataset.nuvem));

// Setas ao lado da leitura. Na ponta do plano o lugar fica vazio, para o título não sair do lugar.
const passoDia=(i,nome,rotulo)=>{const d=P.dias[i];return d?`<a class="passo-dia" href="#dia/${d[0]}" aria-label="${rotulo}: ${porExtenso(d[0])}, ${esc(leitura(d))}">${icone(nome)}</a>`:'<span class="passo-dia"></span>'};

function telaDia(s,ehHoje){
  const i=indice(s),d=P.dias[i],lido=!!E.lidos[s],n=feitos().size,titulo=leitura(d);
  const figs=figurasDoDia(d),m=mapa(LUG.dias[i]||[]);
  const h=hoje(),atras=ehHoje?P.dias.filter(x=>x[0]<s&&x[1].length&&!E.lidos[x[0]]):[];
  tela.innerHTML=topo(`<p class="data meio">${ehHoje?'Hoje, '+porExtenso(s):maiusc(porExtenso(s))}</p>
    <div class="dias-nav">${passoDia(i-1,'anterior','Dia anterior')}<h1${titulo.length>24?' class="curto"':''}>${esc(titulo)}</h1>${passoDia(i+1,'proximo','Próximo dia')}</div>
    ${d[1].length?`<div class="acoes"><a class="botao${lido?' linha':''}" id="ler" href="#ler/${s}/0">${lido?'Ler de novo':'Ler'}</a><button class="botao linha" id="lido" aria-pressed="${lido}">${lido?'Lido ✓':'Marcar como lido'}</button></div>`:''}
    <p class="conta meio" id="conta">${n} de ${total()} dias lidos</p>`,i)+
  `<div class="largo">
    ${atras.length&&n?`<section class="secao"><div class="aviso"><p>${atras.length===1?'Ficou 1 dia':`Ficaram ${atras.length} dias`} para trás. Leia hoje normalmente e recupere quando puder.</p><a href="#dia/${atras[0][0]}">Abrir ${esc(leitura(atras[0]))}</a></div></section>`:''}
    ${blocoVersiculo()}
    ${ehHoje&&n-(E.copia||0)>=7?`<section class="secao"><div class="aviso"><p>Salve uma cópia da sua evolução no iCloud ou no Google Drive.</p><a href="#plano/copia">Salvar agora</a></div></section>`:''}
    ${figs.length?carrossel(`${figs.length>1?'Curiosidades':'Curiosidade'} do dia`,figs):''}
    ${m?`<section class="secao">${secao('lugar','Onde aconteceu')}${m}</section>`:''}
    <section class="secao"><div class="ora"><svg class="ora-anel" viewBox="-200 -200 400 400" aria-hidden="true">${aneis}${disco(new Set(),-1)}</svg><div class="ora-ico">${MAOS}</div><div><h2>Ore em ${MES[+s.slice(5,7)-1]}</h2><p>${esc(P.oracao[+s.slice(5,7)-1])}</p></div></div></section>
    <section class="secao">${secao('lapis','<label for="nota">O que Deus falou com você?</label>')}<textarea id="nota" placeholder="Escreva aqui. Fica só neste aparelho.">${esc(E.notas[s]||'')}</textarea><div class="salvar"><button class="botao linha" id="salvar">Salvar</button><p class="salvo" id="salvo" role="status"></p></div>
    <div id="copias" hidden><p>Quer guardar uma cópia fora do aparelho? Ela leva seus dias lidos e todas as anotações.</p>${NUVENS}<p class="salvo" id="msg" role="status"></p></div></section>
  </div>`;
  if($('#lido'))$('#lido').onclick=()=>{if(E.lidos[s])delete E.lidos[s];else E.lidos[s]=1;salvar();const y=ROLO.scrollTop;telaDia(s,ehHoje);ROLO.scrollTo(0,y);$('#lido').focus({preventScroll:true})};
  versiculo(s);ligarCarrossel();
  // A nota já se salva enquanto a pessoa escreve; o botão confirma e oferece a cópia fora do aparelho.
  let t;const guardaNota=()=>{const v=$('#nota').value;if(v.trim())E.notas[s]=v;else delete E.notas[s];return salvar()},diz=ok=>{const p=$('#salvo');if(p)p.textContent=ok?'Salvo neste aparelho.':'Não foi possível salvar neste aparelho.'};
  $('#nota').oninput=()=>{const ok=guardaNota();clearTimeout(t);t=setTimeout(()=>diz(ok),400)};
  $('#salvar').onclick=()=>{clearTimeout(t);diz(guardaNota());$('#copias').hidden=false};ligarNuvens();
}
function telaHoje(){
  const h=hoje();
  if(indice(h)>=0)return telaDia(h,true);
  const antes=h<P.dias[0][0],n=feitos().size;
  if(antes){
    const f=Math.round((data(P.dias[0][0])-data(h))/864e5);
    tela.innerHTML=topo(`<p class="data">${f===1?'Começa amanhã':`Faltam ${f} dias`}</p><h1>1º de janeiro de 2027</h1><p class="quando">São ${total()} leituras${CONFIG.chave?', com a Bíblia inteira no ano':', de Gênesis a Apocalipse, na ordem em que tudo aconteceu'}.</p><div class="acoes"><a class="botao" href="#dia/${P.dias[0][0]}">Ver o primeiro dia</a></div>`)+
    `<div class="largo"><section class="secao"><h2>Como usar</h2><p>Separe 15 minutos por dia. Leia em espírito de oração, marque o dia como lido e ore pelo motivo do mês.</p></section></div>`;
  }else tela.innerHTML=topo(`<p class="data">O plano de 2027 terminou</p><h1>${n===total()?'Você leu a Bíblia inteira':'Siga avançando'}</h1><p class="quando">${n===total()?`Foram ${total()} dias. "Prossigo para o alvo." Filipenses 3.14`:`Você leu ${n} de ${total()} dias. As leituras continuam aqui para você terminar.`}</p><div class="acoes"><a class="botao" href="#plano">Abrir o plano</a></div>`);
}

// No celular abre a tela de compartilhar do aparelho; no computador baixa o arquivo.
// É .txt porque o Chrome não deixa compartilhar .json.
async function guardarCopia(onde){
  const nome=`${CONFIG.copia||'avanco-2027'}-${hoje()}.txt`,texto=JSON.stringify({...E,copia:undefined,plano:CHAVE}),n=feitos().size;
  const diz=x=>{const m=$('#msg');if(m)m.textContent=x},feito=x=>{E.copia=Math.max(1,n);salvar();diz(x)};
  const f=new File([texto],nome,{type:'text/plain'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){
    try{await navigator.share({files:[f]});return feito('Pronto. Confira se a cópia está no lugar que você escolheu.')}
    catch(e){if(e.name==='AbortError')return diz('A cópia não foi salva.')}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nome;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);
  feito(`O arquivo ${nome} foi baixado. Agora guarde no ${onde==='icloud'?'iCloud Drive':'Google Drive'}.`);
}

function telaPlano(){
  const h=hoje(),n=feitos().size;
  if(mesVisto===null)mesVisto=h.startsWith('2027')?+h.slice(5,7)-1:0;
  const dias=P.dias.filter(d=>+d[0].slice(5,7)-1===mesVisto),notas=P.dias.filter(d=>E.notas[d[0]]);
  tela.innerHTML=`<div class="largo"><header class="titulo"><h1>Plano</h1><p id="total">${n} de ${total()} dias lidos</p></header>
  <div class="meses-fixo"><div class="meses" role="group" aria-label="Mês">${MES.map((m,i)=>`<button data-mes="${i}" aria-pressed="${i===mesVisto}">${maiusc(m)}</button>`).join('')}</div></div>
  <ul class="dias">${dias.map(d=>`<li><a href="#dia/${d[0]}"><span${d[0]===h?' class="agora"':''}>${d[0]===h?'Hoje':SEM[data(d[0]).getDay()].slice(0,3)+' '+ +d[0].slice(8)}</span><b>${esc(leitura(d))}</b></a>${d[1].length?`<button class="marca-dia" data-dia="${d[0]}" aria-pressed="${!!E.lidos[d[0]]}" aria-label="Lido: ${esc(leitura(d))}"><i></i></button>`:''}</li>`).join('')}</ul>
  <section class="secao"><h2>Minhas anotações</h2>${notas.length?notas.map(d=>`<div class="nota"><a href="#dia/${d[0]}">${+d[0].slice(8)} de ${MES[+d[0].slice(5,7)-1]}, ${esc(leitura(d))}</a>${esc(E.notas[d[0]])}</div>`).join(''):'<p>O que você escrever em cada dia aparece aqui.</p>'}</section>
  <section class="secao" id="guardar">${secao('nuvem','Salvar minha evolução')}<p>Seus dias lidos e anotações ficam só neste aparelho. Salve uma cópia para não perder nada se trocar de celular.</p>
  ${NUVENS}
  <p>Para recuperar, toque abaixo e escolha o arquivo que você salvou.</p><div class="ajustes"><button class="botao linha" id="abrir">Recuperar cópia</button><input type="file" id="arquivo" accept="text/plain,application/json,.txt,.json" hidden></div><p class="salvo" id="msg" role="status"></p></section>
  <section class="secao"><a class="vers" href="#sobre">Créditos do app</a></section></div>`;
  const faixa=$('.meses'),at=$('[aria-pressed=true]',faixa);faixa.scrollLeft=at.offsetLeft-faixa.offsetLeft-20;
  $$('[data-mes]').forEach(b=>b.onclick=()=>{mesVisto=+b.dataset.mes;telaPlano();ROLO.scrollTo(0,0);$(`[data-mes="${mesVisto}"]`).focus({preventScroll:true})});
  $$('[data-dia]').forEach(b=>b.onclick=()=>{const s=b.dataset.dia;if(E.lidos[s])delete E.lidos[s];else E.lidos[s]=1;salvar();b.setAttribute('aria-pressed',!!E.lidos[s]);$('#total').textContent=`${feitos().size} de ${total()} dias lidos`});
  ligarNuvens();
  $('#abrir').onclick=()=>$('#arquivo').click();
  $('#arquivo').onchange=async e=>{
    try{const o=JSON.parse(await e.target.files[0].text());if(!o||typeof o.lidos!=='object'||typeof o.notas!=='object'||(o.plano||'avanco2027')!==CHAVE)throw 0;
      const n=limpar(o);Object.assign(E.lidos,n.lidos);
      for(const k in n.notas)E.notas[k]=E.notas[k]&&E.notas[k]!==n.notas[k]&&!E.notas[k].includes(n.notas[k])?E.notas[k]+'\n\n'+n.notas[k]:E.notas[k]?.includes(n.notas[k])?E.notas[k]:n.notas[k];
      E.copia=Math.max(1,feitos().size);salvar();telaPlano();$('#msg').textContent='Pronto. A cópia foi somada ao que já estava aqui.';
    }catch{$('#msg').textContent='Este arquivo não é uma cópia deste app.'}
  };
}

function telaLivros(b){
  if(b){tela.innerHTML=`<div class="largo"><header class="titulo"><a class="vers voltar" href="#biblia">${seta}Todos os livros</a><h1>${esc(NOME[b])}</h1></header><section class="secao"><ol class="caps">${Array.from({length:CAPS[b]},(_,i)=>`<li><a href="#biblia/${b}/${i+1}" aria-label="Capítulo ${i+1}">${i+1}</a></li>`).join('')}</ol></section></div>`;return}
  const l=x=>`<ul class="livros">${x.map(([c,n,q])=>`<li><a href="#biblia/${c}${q===1?'/1':''}">${esc(n)}</a></li>`).join('')}</ul>`;
  tela.innerHTML=`<div class="largo"><header class="titulo"><h1>Bíblia</h1></header><section class="secao"><h2>Antigo Testamento</h2>${l(P.livros.slice(0,39))}</section><section class="secao"><h2>Novo Testamento</h2>${l(P.livros.slice(39))}</section></div>`;
}
function telaSobre(){
  const u={};for(const f of IMG)if(f.f&&!u[f.f])u[f.f]=f;
  tela.innerHTML=`<div class="largo"><header class="titulo"><a class="vers voltar" href="#plano">${seta}Voltar ao plano</a><h1>Créditos</h1></header><section class="secao"><h2>Idealização e criação</h2><p><strong>Israel Danon</strong>, para a Igreja de Nova Vida da Tijuca.</p>${CONFIG.credito||''}</section><section class="secao"><h2>Textos, ícones e mapas</h2><p>Textos NAA e NVT fornecidos por <a class="vers" href="https://api.bible" rel="noopener">API.Bible</a>.${CONFIG.semReserva?'':' Quando não há conexão com eles, o app usa a Bíblia Livre, de Diego Santos, Mario Sérgio e Marco Teles, 2018, licença <a class="vers" href="https://creativecommons.org/licenses/by/3.0/br/">CC BY 3.0 BR</a>.'}</p><p>Ícones: Lucide (ISC) e Material Design Icons (Apache 2.0).</p><p>Mapas: lugares por <a class="vers" href="https://www.openbible.info/geo/">OpenBible.info</a> (CC BY 4.0), contornos por Natural Earth.</p></section><section class="secao"><h2>Imagens</h2>${Object.values(u).map(f=>`<p class="credito"><a class="vers" href="${esc(f.p)}" rel="noopener">${esc(f.t)}</a>: ${esc(f.a||'autor não informado')}, ${esc(f.l)}. Reduzida.</p>`).join('')}</section></div>`;
}

/* ---------- versículo do dia ---------- */
const blocoVersiculo=()=>`<section class="secao" id="versiculo" aria-live="polite">${icone('aspas')}<h2>Versículo do dia</h2><blockquote><p>Abrindo…</p></blockquote></section>`;
const FORA=/^(mt|ms|s\d?$|sp|qa|cl|cp|cd|h\d?$|r$|mr$|sr$|d$)/;
function versos(blocos,a,z){
  let o='',on=false;
  for(const[e,ps]of blocos){
    if(FORA.test(e))continue;
    for(const[k,x]of ps){if(k==='v'){const n=x.match(/\d+/g).map(Number);on=n[0]<=z&&n.at(-1)>=a}else if(on)o+=x}
    if(on)o+=' ';
  }
  // O trecho pode abrir ou fechar aspas que estão em outro versículo: tira as que ficaram sem par.
  const p=[...o.replace(/\s+/g,' ').trim()],abertas=[];
  p.forEach((x,i)=>{
    if(x==='“'||x==='‘')abertas.push(i);
    else if(x==='”'||x==='’'&&!/\p{L}/u.test(p[i+1]||'')){const u=abertas.at(-1);if(u!==undefined&&p[u]===(x==='”'?'“':'‘'))abertas.pop();else p[i]=''}
  });
  abertas.forEach(i=>p[i]='');
  return p.join('').replace(/^[—–\s]+/,'').replace(/([.!?])\.$/,'$1').trim();
}
// Escolhido pelo dia e mês, de dentro da leitura daquele dia no plano.
async function versiculo(s){
  const alvo=$('#versiculo');if(!alvo)return;
  const x=P.versos[s.slice(5)]||P.versos['02-28'],[b,c,a,z=a]=x,v=E.versao;
  const ref=`${NOME[b]} ${c}.${a}${z===a?'':(z===a+1?',':'-')+z}`,link=`<a class="vers" href="#biblia/${b}/${c}/${a}">${esc(ref)}</a>`;
  let txt='';
  try{const j=await buscarCapitulo(b,c,v);txt=versos(j.blocos,a,z);if(alvo.isConnected&&txt)fums(j.token)}catch{}
  if(!alvo.isConnected)return;
  $('blockquote',alvo).innerHTML=txt?`<p>${esc(txt)}</p><footer>${link} (${v})</footer>`:`<footer>${link}</footer>`;
}

/* ---------- texto ---------- */
const memoria=new Map();
async function buscarCapitulo(b,c,v){
  const k=`${v}/${b}.${c}`;
  if(memoria.has(k))return memoria.get(k);
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),15000);
  try{
    const r=await fetch(`${CONFIG.biblia}/${k}`,{signal:ctl.signal});
    if(!r.ok)throw new Error(r.status);
    const j=await r.json();if(!Array.isArray(j.blocos))throw new Error('formato');
    memoria.set(k,j);return j;
  }finally{clearTimeout(t)}
}
async function reserva(b,c){
  if(CONFIG.semReserva)throw new Error('sem reserva');
  const r=await fetch(`biblia/${b}.json`);if(!r.ok)throw new Error(r.status);
  const x=(await r.json())[c-1];
  return{copyright:'Bíblia Livre, 2018, CC BY 3.0 BR',blocos:[...(x.t?[['d',[['t',x.t]]]]:[]),...x.v.map(([n,t])=>['p',[['v',n],...t.split('*').map((p,i)=>[i%2?'add':'t',p])]])]};
}
const TITULOS=/^(mt|ms|s\d?$|sp|qa)/,IGNORA=/^(cl|cp|cd|mte?\d?|h\d?)$/;
function corpo(blocos,b,c){
  return blocos.filter(([e])=>!IGNORA.test(e)).map(([e,ps])=>{
    const dentro=ps.map(([k,t])=>k==='v'?`<sup id="v${esc(t).split('-')[0]}">${esc(t)}</sup>`:k==='t'?esc(t):`<span class="${esc(k).replace(/[^\w-]/g,'')}">${esc(t)}</span>`).join('');
    if(e==='b'||!dentro.trim())return'<p class="vao"></p>';
    if(e==='r'||e==='mr'||e==='sr')return`<p class="ref">${dentro}</p>`;
    if(TITULOS.test(e))return`<h2>${dentro}</h2>`;
    if(e==='d')return`<p class="d">${dentro}</p>`;
    if(/^q/.test(e))return`<p class="q ${/[2-4]/.test(e)?'q2':''}">${dentro}</p>`;
    return`<p>${dentro}</p>`;
  }).join('');
}
function id(onde,k){try{let v=onde.getItem(k);if(!v)onde.setItem(k,v=crypto.randomUUID());return v}catch{return'anonimo'}}
function fums(t){if(!t)return;new Image().src=`https://fums.api.bible/f3?t=${encodeURIComponent(t)}&dId=${id(localStorage,'fums-aparelho')}&sId=${id(sessionStorage,'fums-visita')}`}

async function telaTexto(b,c,o){
  const minha=++vez,titulo=`${NOME[b]}${CAPS[b]===1?'':' '+c}`;
  tela.innerHTML=`<div class="barra"><div class="largo"><a class="volta voltar" href="${o.volta}">${seta}Voltar</a><button data-v="NAA" aria-pressed="${E.versao==='NAA'}">NAA</button><button data-v="NVT" aria-pressed="${E.versao==='NVT'}">NVT</button><button data-l="-2" aria-label="Diminuir letra">A−</button><button data-l="2" aria-label="Aumentar letra">A+</button></div></div>
  <article class="largo texto" style="--letra:${E.letra}px">${o.parte?`<p class="parte">${o.parte}</p>`:''}<h1>${esc(titulo)}</h1><div id="corpo" aria-live="polite"><p>Abrindo…</p></div></article>
  <div class="largo"><div id="figs"></div><div class="passos">${o.antes?`<a class="botao linha" href="${o.antes}">Anterior</a>`:''}${o.fim?`<button class="botao" id="fim">Concluir leitura</button>`:o.depois?`<a class="botao" href="${o.depois}">${esc(o.rotulo||'Próximo')}</a>`:''}</div><p class="credito" id="direitos" style="padding-bottom:40px"></p></div>`;
  $$('[data-v]').forEach(x=>x.onclick=()=>{if(E.versao===x.dataset.v)return;E.versao=x.dataset.v;E.escolheu=true;salvar();telaTexto(b,c,{...o,verso:0}).then(()=>$(`[data-v="${E.versao}"]`)?.focus({preventScroll:true}))});
  $$('[data-l]').forEach(x=>x.onclick=()=>{E.letra=Math.min(30,Math.max(16,E.letra+ +x.dataset.l));salvar();$('.texto').style.setProperty('--letra',E.letra+'px')});
  if(o.fim)$('#fim').onclick=()=>{E.lidos[o.fim]=1;salvar();location.hash=o.fim===hoje()?'#hoje':`#dia/${o.fim}`};
  let j,outra=false;
  try{j=await buscarCapitulo(b,c,E.versao)}catch{outra=true;try{j=await reserva(b,c)}catch{}}
  if(minha!==vez)return;
  if(!j){$('#corpo').innerHTML='<p>Não foi possível abrir o texto. Verifique sua internet.</p><button class="botao" id="denovo">Tentar de novo</button>';$('#denovo').onclick=()=>telaTexto(b,c,o);return}
  $('#corpo').innerHTML=(outra?`<p class="aviso" style="font-size:1rem">A ${E.versao} não abriu agora. Este é o texto da Bíblia Livre.</p>`:'')+corpo(j.blocos,b,c);
  $('#direitos').innerHTML=esc((j.copyright||'').trim().replace(/([^.])$/,'$1.'))+(outra?'':' Texto fornecido por <a href="https://api.bible" rel="noopener">API.Bible</a>.');
  if(!outra)fums(j.token);
  const fs=figurasDe(b,c);
  if(fs.length){$('#figs').innerHTML=carrossel('Neste capítulo',fs);ligarCarrossel()}
  if(o.verso){const s=RAIZ.getElementById('v'+o.verso);if(s){s.classList.add('alvo-v');s.scrollIntoView({block:'center'})}}
}

/* ---------- navegação ---------- */
// O Plano abre no dia que a pessoa estava vendo; sem isso, no dia de hoje.
let diaVisto=null,alvoPlano=null;
function irAoDia(){
  const a=alvoPlano&&$(`.dias a[href="#dia/${alvoPlano}"]`);if(!a)return;
  const r=a.getBoundingClientRect();if(r.height)ROLO.scrollTop+=r.top+r.height/2-innerHeight/2;
}

function rota(){
  vez++;
  const[r='hoje',a,b,c]=location.hash.slice(1).split('/');let aba='hoje';
  const doDia=(r==='dia'||r==='ler')&&indice(a)>=0;
  alvoPlano=r==='plano'&&a!=='copia'?diaVisto||hoje():null;diaVisto=doDia?a:null;
  if(doDia&&a!==hoje())aba='plano';
  if($('#zoom').open)$('#zoom').close();
  ROLO.scrollTo(0,0);
  if(r==='dia'&&indice(a)>=0)telaDia(a,a===hoje());
  else if(r==='plano'||r==='sobre'){aba='plano';if(r==='sobre')telaSobre();else{if(alvoPlano&&indice(alvoPlano)>=0)mesVisto=+alvoPlano.slice(5,7)-1;telaPlano();irAoDia();if(a==='copia')$('#guardar').scrollIntoView()}}
  else if(r==='biblia'){
    aba='biblia';
    if(!Object.hasOwn(CAPS,a||''))telaLivros();
    else{
      const n=+b;
      if(!(Number.isInteger(n)&&n>=1&&n<=CAPS[a]))telaLivros(a);
      else{
        const i=P.livros.findIndex(x=>x[0]===a),A=P.livros[i-1],D=P.livros[i+1];
        telaTexto(a,n,{volta:CAPS[a]===1?'#biblia':`#biblia/${a}`,verso:/^\d+$/.test(c||'')?c:0,antes:n>1?`#biblia/${a}/${n-1}`:A&&`#biblia/${A[0]}/${A[2]}`,depois:n<CAPS[a]?`#biblia/${a}/${n+1}`:D&&`#biblia/${D[0]}/1`});
      }
    }
  }
  else if(r==='ler'&&P.dias[indice(a)]?.[1].length){
    const l=capitulos(P.dias[indice(a)]),i=Math.min(l.length-1,Math.max(0,parseInt(b)||0)),d=l[i+1];
    telaTexto(...l[i],{volta:a===hoje()?'#hoje':`#dia/${a}`,antes:i&&`#ler/${a}/${i-1}`,depois:d&&`#ler/${a}/${i+1}`,rotulo:d&&`Ler ${NOME[d[0]]}${CAPS[d[0]]===1?'':' '+d[1]}`,fim:d?null:a,parte:l.length>1&&`Capítulo ${i+1} de ${l.length}`});
  }
  else telaHoje();
  $$('#abas a').forEach(x=>x.getAttribute('href')==='#'+aba?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
}
tela.addEventListener('click',e=>{
  const b=e.target.closest('[data-zoom]');if(!b)return;
  const f=IMG.find(x=>x.f===b.dataset.zoom),z=$('#zoom');
  z.innerHTML=`<div class="rolar"><div class="q-img"><img src="${esc(arq('img/dia/'+f.f))}" alt="${esc(f.t)}"></div><div class="pe"><span>${esc(f.t)}<br><small>${esc(f.a||'')} ${esc(f.l)}</small></span><button class="botao">Fechar</button></div></div>`;
  $('button',z).onclick=()=>z.close();z.showModal();
});

/* ---------- abertura ---------- */
function entrar(){
  const i=$('#intro');if(i.classList.contains('sai'))return;
  $('#app').hidden=false;irAoDia();i.classList.add('sai');E.abriu=true;salvar();
  setTimeout(()=>i.hidden=true,650);tela.focus({preventScroll:true});
}
(async()=>{
  $('#alvo').innerHTML=aneis+disco(new Set(),-1);
  const j=async n=>CONFIG.dados?.[n]||fetch(n+'.json').then(r=>{if(!r.ok)throw new Error(n);return r.json()});
  const pronto=Promise.all(['plano','imagens','lugares','mapa'].map(j)).then(r=>{
    [P,IMG,LUG,MAPA]=r;for(const[c,n,q]of P.livros){NOME[c]=n;CAPS[c]=q}
    addEventListener('hashchange',()=>{rota();tela.focus({preventScroll:true})},OUVE);rota();
    $('#alvo').innerHTML=aneis+disco(feitos(),indice(hoje()));
  });
  pronto.catch(()=>{$('.lema').textContent='Não foi possível abrir. Verifique sua internet.';$('#comecar').textContent='Tentar de novo';$('#comecar').onclick=()=>location.reload()});
  $('#comecar').onclick=()=>pronto.then(entrar,()=>{});
  if(E.abriu){$('#comecar').textContent='Continuar';const t=setTimeout(()=>pronto.then(entrar,()=>{}),3200);$('#intro').addEventListener('click',()=>clearTimeout(t),{once:true})}
  let dia=hoje();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&hoje()!==dia){dia=hoje();if(P&&/^(#hoje)?$/.test(location.hash))rota()}},OUVE);
  if(!CONFIG.dados&&'serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
