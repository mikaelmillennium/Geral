// Testa wix/public/avanco-app.js dentro de uma pagina parecida com a do Wix. node testes/wix.cjs [pasta das fotos]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const JS=fs.readFileSync(path.join(__dirname,'../wix/public/avanco-app.js')),F=process.argv[2];
const HTML='<!DOCTYPE html><meta charset=utf-8><meta name=viewport content="width=device-width"><base href="/"><style>*{color:red}header{position:fixed;z-index:99999;background:#ccc;width:100%}</style><header>Menu do site</header><div style="height:3000px;transform:translateZ(0)"><avanco-app></avanco-app></div><script type=module src=/app.js></script>';
const s=http.createServer((q,r)=>{const u=q.url;if(u==='/app.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end(JS)}
 if(u.startsWith('/_functions/biblia/')){r.writeHead(200,{'content-type':'application/json'});return r.end(JSON.stringify({copyright:'Teste',blocos:[['p',[['v','1'],['t','Texto simulado '+u]]]]}))}
 if(u==='/avanco-app'){r.writeHead(200,{'content-type':'text/html'});return r.end(HTML)}r.writeHead(404);r.end()});
(async()=>{await new Promise(k=>s.listen(0,k));const b=await chromium.launch(),erros=[],falhas=[];
 const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'pt-BR',timezoneId:'America/Sao_Paulo',reducedMotion:'reduce'});
 const p=await c.newPage();await p.clock.install({time:new Date('2027-03-04T12:00:00-03:00')});p.on('pageerror',e=>erros.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))falhas.push(r.url())});
 await p.route('https://fums.api.bible/**',r=>r.fulfill({body:''}));
 await p.goto(`http://localhost:${s.address().port}/avanco-app`);let f=p.frameLocator('iframe');const foto=n=>F&&p.screenshot({path:`${F}/wix-${n}.png`});
 await f.locator('#tela h1').waitFor({state:'attached'});await foto('abertura');
 await f.locator('#comecar').click();await p.clock.runFor(900);await foto('hoje');
 const h=await f.locator('#tela h1').textContent();
 await f.getByText('Ler agora').click();await f.locator('#corpo sup').waitFor();assert.match(await f.locator('#corpo').textContent(),/NVT/);
 await p.evaluate(()=>history.back());await f.locator('#lido').waitFor();assert.equal(await f.locator('#tela h1').textContent(),h);
 await f.locator('#lido').click();await f.getByRole('link',{name:'Plano',exact:true}).click();assert.match(await f.locator('#total').textContent(),/^1 de/);
 await f.getByRole('link',{name:'Bíblia',exact:true}).click();await f.getByText('Judas').click();await f.locator('#corpo sup').waitFor();
 assert(p.url().includes('/avanco-app'));
 await p.reload();f=p.frameLocator('iframe');await f.locator('#comecar').waitFor();await p.clock.runFor(4500);assert.match(await f.locator('#conta').textContent(),/^1 de/);
 assert.equal(await p.evaluate(()=>{document.querySelector('avanco-app').remove();return document.querySelectorAll('iframe').length+document.documentElement.style.overflow}),'0');
 assert.deepEqual([erros,falhas],[[],[]]);console.log('ok wix');await b.close();s.close()})().catch(e=>{console.error(e);process.exit(1)});
