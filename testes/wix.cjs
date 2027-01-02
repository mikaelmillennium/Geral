// Testa wix/public/avanco-app.js dentro de uma pagina parecida com a do Wix. node testes/wix.cjs [pasta das fotos]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const TAG=process.argv[3]||'avanco-app';
const JS=fs.readFileSync(path.join(__dirname,`../wix/public/${TAG}.js`)),F=process.argv[2];
const HTML='<!DOCTYPE html><meta charset=utf-8><meta name=viewport id=wixMobileViewport content="width=320, user-scalable=yes"><base href="/"><link rel="shortcut icon" href="/v.jpg" type="image/jpeg"><link rel="apple-touch-icon" href="/v.jpg" type="image/jpeg"><style>html{font-size:10px}*{color:red}div{background:transparent;font-size:40px;border:9px solid red}header{position:fixed;z-index:99999;background:#ccc;width:100%}</style><header>Menu do site</header><div style="height:3000px;transform:translateZ(0)"><'+TAG+'></'+TAG+'></div><script type=module src=/app.js></script><script>addEventListener("load",()=>setTimeout(()=>{wixMobileViewport.content="width=320, user-scalable=yes";document.querySelector("link[rel=apple-touch-icon]").href="/v.jpg"},50))</script>';
const s=http.createServer((q,r)=>{const u=q.url;if(u==='/app.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end(JS)}
 if(u.startsWith('/_functions/biblia/')){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify({copyright:'Teste',blocos:[['p',[['v','1'],['t','Texto simulado '+u]]]]}))}
 if(u==='/avanco-app'){r.writeHead(200,{'content-type':'text/html'});return r.end(HTML)}r.writeHead(404);r.end()});
(async()=>{await new Promise(k=>s.listen(0,k));const b=await chromium.launch(),erros=[],falhas=[];
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,locale:'pt-BR',timezoneId:'America/Sao_Paulo',reducedMotion:'reduce'});
 const p=await c.newPage();await p.clock.install({time:new Date('2027-03-04T12:00:00-03:00')});p.on('pageerror',e=>erros.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))falhas.push(r.url())});
 await p.route('https://fums.api.bible/**',r=>r.fulfill({body:''}));
 await p.goto(`http://localhost:${s.address().port}/avanco-app`);let f=p.locator('#avanco-2027');const foto=n=>F&&p.screenshot({path:`${F}/wix-${n}.png`});
 await f.locator('#tela h1').waitFor({state:'attached'});await p.waitForLoadState('load');await p.clock.runFor(200);await p.waitForFunction(()=>innerWidth===390);assert.equal(await f.evaluate(e=>getComputedStyle(e).backgroundColor+getComputedStyle(e.shadowRoot.querySelector('.corpo')).fontSize),'rgb(244, 241, 234)16px');assert.deepEqual(await f.evaluate(e=>[e.getBoundingClientRect().width,e.getBoundingClientRect().height,document.elementFromPoint(20,10).id]),[390,844,'avanco-2027']);assert.equal(await p.locator('iframe').count(),0);await foto('abertura');
 await f.locator('#comecar').click();await p.clock.runFor(900);await foto('hoje');
 // quem rola e a pagina inteira (no iPhone, o toque na barra do relogio depende disso), sem nada do site embaixo nem rolagem lateral
 assert.deepEqual(await p.evaluate(()=>{const c=document.querySelector('#avanco-2027'),d=document.scrollingElement;scrollTo(0,300);const r=[scrollY,c.scrollTop,d.scrollHeight===c.offsetHeight,d.scrollWidth];scrollTo(0,0);return r}),[300,0,true,390]);
 const h=await f.locator('#tela h1').textContent();
 await f.locator('#ler').click();await f.locator('#corpo sup').waitFor();assert.match(await f.locator('#corpo').textContent(),/NAA/);
 await p.evaluate(()=>history.back());await f.locator('#lido').waitFor();assert.equal(await f.locator('#tela h1').textContent(),h);
 await f.locator('#lido').click();await f.getByRole('link',{name:'Plano',exact:true}).click();assert.match(await f.locator('#total').textContent(),/^1 de/);
 await f.getByRole('link',{name:'Bíblia',exact:true}).click();await f.getByText('Judas').click();await f.locator('#corpo sup').waitFor();
 assert(p.url().includes('/avanco-app'));
 // atalho da tela do celular: icone e nome do Avanco, mesmo se o Wix refizer o cabecalho
 assert.deepEqual(await p.evaluate(()=>[[...document.querySelectorAll('link[rel~=icon],link[rel=apple-touch-icon]')].every(l=>/e80db9_d8bf585a/.test(l.href)),document.querySelector('link[rel=apple-touch-icon]')!==null,document.querySelector('meta[name=apple-mobile-web-app-title]').content]),[true,true,'Avanço 2027']);
 await p.reload();await f.locator('#comecar').waitFor();await p.clock.runFor(4500);assert.match(await f.locator('#corpo').textContent(),/JUD/);await f.getByRole('link',{name:'Hoje',exact:true}).click();assert.match(await f.locator('#conta').textContent(),/^1 de/);
 assert.equal(await p.evaluate(tag=>{document.querySelector(tag).remove();return document.querySelectorAll('#avanco-2027').length+document.documentElement.style.overflow+document.querySelector('meta#wixMobileViewport').content},TAG),'0width=320, user-scalable=yes');
 assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('link[rel~=icon],link[rel=apple-touch-icon],meta[name=application-name]')].map(l=>l.getAttribute('href')+l.type)),['/v.jpgimage/jpeg','/v.jpgimage/jpeg']);
 assert.deepEqual([erros,falhas],[[],[]]);console.log('ok wix',TAG);await b.close();s.close()})().catch(e=>{console.error(e);process.exit(1)});
