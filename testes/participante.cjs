// Testa o app do retiro numa pagina parecida com a do Wix. node testes/participante.cjs [pasta das fotos]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const W=path.join(__dirname,'../wix/'),F=process.argv[2],JS=fs.readFileSync(W+'public/retiro-participante.js');
const DADOS=JSON.parse(fs.readFileSync(W+'participante-dados.js','utf8').replace(/^[\s\S]*?RETIRO = /,'').replace(/;\s*$/,''));
const HTML='<!DOCTYPE html><meta charset=utf-8><meta name=viewport id=wixMobileViewport content="width=320, user-scalable=yes"><base href="/"><style>html{font-size:10px}*{color:red}div{font-size:40px;border:9px solid red}</style><header>Menu do site</header><div style="height:3000px;transform:translateZ(0)"><retiro-participante></retiro-participante></div><script type=module src=/app.js></script>';
const innerAltura=844;let status='pendente',cai=false,saldo={pago:0,falta:779};
const s=http.createServer(async(q,r)=>{if(q.url==='/app.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end(JS)}
 if(q.url==='/_functions/participante'){let t='';for await(const c of q)t+=c;const p=JSON.parse(t),ok=p.chave==='chave-de-teste'||p.cpf==='111.444.777-35',b={status,chave:'chave-de-teste',nome:'Ana',igreja:'INV TIJUCA'};
  r.writeHead(cai?500:ok?200:401,{'content-type':'application/json'});return r.end(JSON.stringify(cai||!ok?{}:status==='confirmado'?{...b,onibus:3,saldo,dados:DADOS}:{...b,saldo,pagamento:DADOS.pagamento,contatos:DADOS.contatos}))}
 if(q.url==='/retiro'){r.writeHead(200,{'content-type':'text/html'});return r.end(HTML)}r.writeHead(404);r.end()});
(async()=>{await new Promise(k=>s.listen(0,k));const b=await chromium.launch(),erros=[];
 const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'pt-BR',timezoneId:'America/Sao_Paulo',reducedMotion:'reduce',acceptDownloads:true,permissions:['clipboard-read','clipboard-write']});
 const p=await c.newPage();p.on('pageerror',e=>erros.push(e.message));await p.clock.install({time:new Date('2027-01-10T12:00:00-03:00')});
 await p.goto(`http://localhost:${s.address().port}/retiro`);const f=p.locator('#retiro-app'),foto=async n=>{if(F)await p.screenshot({path:`${F}/r-${n}.png`,fullPage:true})};
 const lado=async()=>assert.equal(await p.evaluate(()=>document.scrollingElement.scrollWidth),390);
 await f.locator('#login').waitFor();await p.waitForFunction(()=>innerWidth===390);await foto('1entrada');await lado();
 const entrar=async cpf=>{await f.locator('#cpf').fill('');await f.locator('#cpf').pressSequentially(cpf);await f.locator('#entrar').click()};
 await entrar('11144477734');assert.match(await f.locator('#erro').textContent(),/não está certo/);
 await entrar('52998224725');await f.getByText('Não encontramos').waitFor();
 // pendente: so a situacao, sem nada do conteudo na pagina nem guardado
 await entrar('11144477735');await f.getByText('risco de ser cancelada').waitFor();await foto('2pendente');await lado();
 const nada=async()=>{assert.equal(await f.locator('#tela').innerHTML(),'');assert(await f.locator('#app').isHidden());assert(!(await p.evaluate(()=>localStorage.retiro2027)).includes('Conde de Bonfim'))};await nada();
 await f.locator('#copiar').click();await f.getByText('Chave Pix copiada').waitFor();assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),DADOS.pagamento.pix);
 await p.evaluate(()=>{location.hash='mala'});await nada();
 await f.locator('#verificar').click();await f.getByText('Ainda não há pagamento registrado').waitFor();
 cai=true;await f.locator('#verificar').click();await f.getByText('Não deu para verificar').waitFor();cai=false;await p.evaluate(()=>{location.hash=''});
 // pagou: libera
 assert.match(await f.locator('.conta .valor').textContent(),/779,00/);status='confirmado';saldo={pago:250,falta:529};await f.locator('#verificar').click();await f.getByText('Oi, Ana!').waitFor();assert.deepEqual((await f.locator('#tela h2').allTextContents()).slice(0,4),['Seu pagamento','Antes de viajar','Datas e horários','O sítio']);await f.locator('[data-ir=horarios]').click();await p.waitForTimeout(200);assert(Math.abs((await f.locator('#horarios').boundingBox()).y)<3);assert.match(await f.locator('.conta .valor').textContent(),/529,00/);assert.equal(await f.locator('#rodape img').isVisible(),true);assert.match(await f.locator('.grupo').getAttribute('href'),/^https:\/\/(wa\.me\/55\d{11}\?text=|chat\.whatsapp\.com\/)/);await f.locator('#copiar').click();await f.getByText('Chave Pix copiada').waitFor();await foto('3inicio');await lado();
 for(const [k,n] of [['onibus','Ônibus'],['mala','O que levar'],['guia','Guia'],['menor','Menor']]){await f.locator('#abas').getByText(n,{exact:true}).click();await f.locator(`#abas a[href="#${k}"][aria-current]`).waitFor();await foto('4'+k);await lado()}
 const pdf=async(sel,n)=>{const [d]=await Promise.all([p.waitForEvent('download'),f.locator(sel).first().click()]);const x=await d.path();assert.equal(fs.readFileSync(x).subarray(0,4).toString(),'%PDF');if(F)fs.copyFileSync(x,`${F}/${n}.pdf`);assert.match(d.suggestedFilename(),/^retiro-2027-.*\.pdf$/)};
 await pdf('[data-pdf=branco]','branco');await f.locator('#a-responsavel').fill('Maria Aparecida Souza de Oliveira');await f.locator('#a-menor').fill('Ana Maria Souza de Oliveira');await f.locator('#a-cpf').pressSequentially('11144477735');await f.locator('#a-nascimento').pressSequentially('05032010');await pdf('[data-pdf=autorizacao]','preenchida');
 assert(!(await p.evaluate(()=>localStorage.retiro2027)).includes('Aparecida'));
 await f.locator('#falar').click();await f.locator('#abas a[href="#inicio"][aria-current]').waitFor();await p.waitForTimeout(200);assert((await f.locator('[data-fale]').boundingBox()).y<500);
 await f.locator('#abas').getByText('Guia',{exact:true}).click();await pdf('[data-pdf=guia]','guia');
 await f.locator('#abas').getByText('O que levar',{exact:true}).click();await f.locator('[data-item=biblia]').check();
 await f.locator('[data-ir=naolevar]').click();await f.locator('[data-ir=naolevar][aria-current]').waitFor();assert((await f.locator('#naolevar').boundingBox()).y<innerAltura/2);assert((await f.locator('.escolha').boundingBox()).y<1);
 await f.locator('[data-ir=levar]').click();await f.locator('[data-ir=levar][aria-current]').waitFor();
 // sem internet vale o guardado; se voltar a pendente, o conteudo guardado some
 cai=true;await p.reload();await f.getByText('1 de ').first().waitFor();cai=false;
 status='pendente';await p.reload();await f.getByText('risco de ser cancelada').waitFor();await nada();
 status='cancelada';await p.reload();await f.getByText('sua inscrição está cancelada').first().waitFor();await nada();await foto('5cancelada');
 await f.locator('#sair').click();await f.locator('#login').waitFor();assert.equal(await p.evaluate(()=>localStorage.retiro2027),undefined);
 assert.deepEqual(erros,[]);console.log('ok retiro');await b.close();s.close()})().catch(e=>{console.error(e);process.exit(1)});
