// node testes/telas.cjs fluxo|dias|dias1|dias2|dias3 [pasta das fotos]  (dias1 a dias3: um terço do ano cada, para rodar juntos)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const R=path.join(__dirname,'../site'),PARTE=process.argv[2],F=process.argv[3];
const T={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const s=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(b)})});
(async()=>{
  await new Promise(k=>s.listen(0,k));const U=`http://localhost:${s.address().port}/`,b=await chromium.launch();const erros=[];let foto=0;
  async function abrir({data,w=390,h=844,estado,api=true,rota='',calma=true}){
    const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,locale:'pt-BR',timezoneId:'America/Sao_Paulo',reducedMotion:calma?'reduce':'no-preference',serviceWorkers:'block'});
    const p=await c.newPage();p.fums=[];await p.clock.install({time:new Date(data)});
    p.on('pageerror',e=>erros.push(e.message));
    await p.route('**/_functions/biblia/**',r=>{const m=r.request().url().split('/');return api?r.fulfill({headers:{'access-control-allow-origin':'*'},json:{copyright:'Direitos de teste '+m.at(-2),token:'tok',blocos:[['s1',[['t','Título de teste']]],['p',[['v','1'],['t',`Texto simulado ${m.at(-2)} ${m.at(-1)}. `],['v','2'],['t','Palavras do '],['nd','Senhor'],['t',' <b>seguras</b>.']]],['q1',[['v','3'],['t','Linha de poesia simulada']]]]}}):r.fulfill({status:502,headers:{'access-control-allow-origin':'*'},json:{}})});
    await p.route('https://fums.api.bible/**',r=>{p.fums.push(r.request().url());r.fulfill({body:''})});
    if(estado)await p.addInitScript(e=>{if(!localStorage.avanco2027)localStorage.avanco2027=JSON.stringify(e)},estado);
    await p.goto(U+rota);await p.waitForFunction(()=>document.querySelector('#tela').innerHTML);await p.clock.runFor(2500);return p}
  const tirar=async(p,n,full)=>{if(F)await p.screenshot({path:`${F}/${String(++foto).padStart(2,'0')}-${n}.png`,fullPage:!!full})};
  const entra=async p=>{await p.click('#comecar');await p.clock.runFor(900)};
  const semRolagem=async(p,n)=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'rolagem lateral: '+n);
  const H1=p=>p.textContent('#tela h1');
  let p;const dias=JSON.parse(fs.readFileSync(R+'/plano.json')).dias;
  const TERCO=/^dias([123])$/.exec(PARTE||'')?.[1];
  if(!/^dias/.test(PARTE||'')){
  p=await abrir({data:'2027-03-04T12:00:00-03:00'});await tirar(p,'abertura');
  assert.equal(await p.textContent('#comecar'),'Começar');await p.clock.runFor(9000);assert(await p.isVisible('#intro'));
  await entra(p);assert(await p.isHidden('#intro'));await tirar(p,'hoje');await tirar(p,'hoje-inteira',1);await semRolagem(p,'hoje');
  const t0=await H1(p);await p.click('text=Ler agora');await p.waitForSelector('#corpo sup');await tirar(p,'leitura');
  assert.match(await p.textContent('#corpo'),/NAA/);assert.match(await p.textContent('#direitos'),/Direitos de teste NAA.*API\.Bible/);assert.equal(await p.locator('#corpo b').count(),0);assert.equal(p.fums.length,1);
  await p.click('[data-v=NVT]');await p.waitForFunction(()=>/simulado NVT/.test(document.querySelector('#corpo').textContent));assert.equal(p.fums.length,2);
  while(!(await p.locator('#fim').count())){const h=await H1(p);await p.locator('.passos a').last().click();await p.waitForFunction(h=>document.querySelector('#tela h1').textContent!==h&&document.querySelector('#corpo sup'),h)}
  await p.click('#fim');await p.waitForSelector('#conta');assert.equal(await H1(p),t0);assert.match(await p.textContent('#conta'),/^1 de/);
  await p.fill('#nota','Nota <img src=x onerror=alert(1)>');assert(await p.isHidden('#copias'));await p.click('#salvar');assert.equal(await p.textContent('#salvo'),'Salvo neste aparelho.');{const[d]=await Promise.all([p.waitForEvent('download'),p.click('#copias [data-nuvem=icloud]')]);assert.match(fs.readFileSync(await d.path(),'utf8'),/onerror/);assert.match(await p.textContent('#msg'),/iCloud Drive/)}await p.reload();await p.waitForSelector('#nota',{state:'attached'});assert.equal(await p.textContent('#comecar'),'Continuar');await p.clock.runFor(4500);assert(await p.isHidden('#intro'));
  assert.match(await p.inputValue('#nota'),/onerror/);
  await p.click('#abas >> text=Plano');assert.equal(await p.locator('.nota img').count(),0);await tirar(p,'plano');await semRolagem(p,'plano');
  await p.locator('[data-dia]').first().click();assert.match(await p.textContent('#total'),/^2 de/);
  await p.setInputFiles('#arquivo',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{"lidos":{"2027-01-09":1,"<b>":1},"notas":{}}')});await p.waitForFunction(()=>/Pronto/.test(document.querySelector('#msg').textContent));assert.match(await p.textContent('#total'),/^3 de/);
  await p.setInputFiles('#arquivo',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('lixo')});await p.waitForFunction(()=>/não é uma cópia/.test(document.querySelector('#msg').textContent));
  await p.click('#abas >> text=Bíblia');await tirar(p,'biblia');await p.click('text=Judas');await p.waitForSelector('#corpo sup');assert.equal(await H1(p),'Judas');
  p=await abrir({data:'2027-03-04T12:00:00-03:00',api:false,rota:'#biblia/PSA/23',estado:{abriu:true}});await entra(p);await p.waitForSelector('#corpo sup');assert.match(await p.textContent('#corpo'),/NAA não abriu agora.*Bíblia Livre/);assert.equal(p.fums.length,0);await tirar(p,'reserva');
  p=await abrir({data:'2027-01-01T12:00:00-03:00'});await entra(p);
  {const conta=()=>p.textContent('.car-conta'),vista=()=>p.evaluate(()=>{const r=document.querySelector('.faixa').getBoundingClientRect();return[...document.querySelectorAll('.faixa .fig')].filter(x=>{const q=x.getBoundingClientRect();return Math.abs(q.left-r.left)<2&&q.height<=r.height+1}).map(x=>x.querySelector('h3').textContent).join()});
  assert.equal(await p.locator('.faixa .fig').count(),3);assert.equal(await conta(),'1 de 3');assert.equal(await vista(),'Rio Eufrates');
  await p.click('[data-passo="1"]');await p.clock.runFor(500);assert.equal(await conta(),'2 de 3');assert.equal(await vista(),'Onde ficava o Éden?');
  await p.click('[data-passo="1"]');await p.clock.runFor(500);assert.equal(await conta(),'3 de 3');assert.equal(await vista(),'Varão e varoa');await semRolagem(p,'carrossel');
  // seta de cada lado do card, contador embaixo, e nenhuma seta em cima do texto
  assert(await p.evaluate(()=>{const c=s=>document.querySelector(s).getBoundingClientRect(),f=c('.faixa'),e=c('[data-passo="-1"]'),d=c('[data-passo="1"]'),n=c('.car-conta'),x=document.querySelectorAll('.faixa .fig')[2],g=document.createRange();g.selectNodeContents(x.querySelector('figcaption'));const t=g.getBoundingClientRect();return e.left>=0&&e.left<f.left&&d.right>f.right&&d.right<=innerWidth&&n.top>=f.bottom&&e.right<=t.left&&d.left>=t.right}));
  await p.click('[data-passo="-1"]');await p.clock.runFor(500);assert.equal(await conta(),'2 de 3')}
  {const lidos=Object.fromEntries(dias.slice(0,7).map(d=>[d[0],1]));p=await abrir({data:'2027-01-08T12:00:00-03:00',estado:{abriu:true,lidos,notas:{'2027-01-02':'Minha nota'}}});await entra(p);
  await p.click('text=Salvar agora');await p.waitForSelector('#guardar');const[d]=await Promise.all([p.waitForEvent('download'),p.click('[data-nuvem=drive]')]);assert.equal(d.suggestedFilename(),'avanco-2027-2027-01-08.txt');const copia=fs.readFileSync(await d.path());
  assert.match(await p.textContent('#msg'),/Google Drive/);await p.click('#abas >> text=Hoje');assert.equal(await p.locator('text=Salvar agora').count(),0);
  // celular com tela de compartilhar: cancelar não conta como salvo; aceitar conta
  await p.evaluate(()=>{const m=matchMedia;window.matchMedia=q=>q.includes('coarse')?{matches:true}:m(q);navigator.canShare=()=>true;navigator.share=async x=>{window.enviado=x.files[0].name;if(window.cancela)throw new DOMException('x','AbortError')};window.cancela=true});
  await p.click('#abas >> text=Plano');await p.click('[data-nuvem=icloud]');await p.waitForFunction(()=>/não foi salva/.test(document.querySelector('#msg').textContent));
  await p.evaluate(()=>{window.cancela=false});await p.click('[data-nuvem=icloud]');await p.waitForFunction(()=>/Pronto/.test(document.querySelector('#msg').textContent)&&/\.txt$/.test(window.enviado));
  // outro aparelho recupera tudo
  p=await abrir({data:'2027-01-08T12:00:00-03:00'});await entra(p);await p.click('#abas >> text=Plano');await p.setInputFiles('#arquivo',{name:'c.txt',mimeType:'text/plain',buffer:copia});await p.waitForFunction(()=>/Pronto/.test(document.querySelector('#msg').textContent));assert.match(await p.textContent('#total'),/^7 de/);assert.match(await p.textContent('.nota'),/Minha nota/)}
  p=await abrir({data:'2027-04-10T12:00:00-03:00'});await entra(p);await p.waitForSelector('#versiculo footer');assert.equal(await p.textContent('#versiculo p'),'Linha de poesia simulada');assert.equal(await p.textContent('#versiculo footer'),'Salmos 1.3 (NAA)');assert(await p.evaluate(()=>document.querySelector('.ora-ico path').getBBox().width>15));
  await p.click('#versiculo footer a');await p.waitForSelector('.alvo-v');assert(await p.isVisible('.volta .ico'));
  for(const[estado,certa]of[[{abriu:true,versao:'NVT'},'NAA'],[{abriu:true,versao:'NVT',escolheu:true},'NVT']]){p=await abrir({data:'2027-04-10T12:00:00-03:00',estado});await entra(p);await p.waitForSelector('#versiculo footer');assert.equal(await p.textContent('#versiculo footer'),`Salmos 1.3 (${certa})`)}
  p=await abrir({data:'2026-12-29T12:00:00-03:00'});await entra(p);assert.match(await p.textContent('.data'),/Faltam 3 dias/);await tirar(p,'antes');
  p=await abrir({data:'2028-01-02T12:00:00-03:00'});await entra(p);assert.match(await H1(p),/Siga/);
  }
  if(PARTE!=='fluxo'){
  p=await abrir({data:'2027-12-31T12:00:00-03:00',w:320,h:640});await tirar(p,'abertura-pequena');await entra(p);
  for(const[d]of TERCO?dias.filter((_,i)=>i%3===TERCO-1):dias){await p.evaluate(d=>{location.hash='dia/'+d},d);await p.waitForFunction(d=>location.hash==='#dia/'+d&&document.querySelector('#tela a.botao')?.getAttribute('href')===`#ler/${d}/0`,d);await semRolagem(p,d)}
  }
  if(F&&!/^dias/.test(PARTE||''))for(const[w,h,n]of[[1280,800,'desktop'],[844,390,'deitado']]){p=await abrir({data:'2027-03-04T12:00:00-03:00',w,h});await tirar(p,'abertura-'+n);await entra(p);await tirar(p,'hoje-'+n)}
  assert.deepEqual(erros,[]);console.log('ok',PARTE||'tudo');await b.close();s.close();
})().catch(e=>{console.error(e);process.exit(1)});
