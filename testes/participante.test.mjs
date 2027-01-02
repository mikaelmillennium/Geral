import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {createHmac} from 'node:crypto';
const le=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const mod=n=>import('data:text/javascript;base64,'+Buffer.from(le('wix/'+n)).toString('base64'));
const {entrar,cpfValido}=await mod("participante.js"),{RETIRO}=await mod('participante-dados.js'),PAG=le('wix/public/retiro-participante.js');
const {montar,achar}=new Function(le('participante/planilha.gs')+';return{montar,achar}')();
// Pessoas inventadas, no formato das planilhas.
const FORM=[['Carimbo de data/hora','Nome Completo','Sexo','CPF','Data de nascimento','Idade','Celular (precisa ser WhatsApp)'],
 ['','Ana Maria  Souza ','F','111.444.777-35','05/03/2009','17','(21) 99999-0001'],['','Beto Lima','M','52998224725','01/01/2000','26','21999990002'],
 ['','Zélia','F','1234567890','02/02/2000','26','21 99999-0003'],['','Caio Reis','M','98765432100','','20','21999990004'],['','Fora da Geral','M','39053344705','','20','21999990009']];
const g=(n,c,s,r='',falta='',cantina='',pessoa='')=>['','','',n,'','',c,'LOTE 3 (12x R$77 ou à vista no PIX R$779)',s,falta,r,cantina,pessoa];
const GERAL=()=>[[''],['','INV TIJUCA'],['','Liderança','WPP','Nome','Sexo','Idade','Celular','Lote','Situação do pagamento','Falta pagar','Recebido'],g('ana maria souza','21999990001','PARCIAL','R$ 250,00'),g('Beto Lima','21999990002','NÃO PAGO'),['','INV Andaraí'],['','Liderança','','Nome'],g('Zelia Prado','21999990003','PAGO CAN'),g('Caio Reis','21999990004','PAGO','R$ 1.779,00')];
const ONI=[['ÔNIBUS'],['#','Nome','','','','','Ônibus'],['1','Ana Maria Souza','','','','','2']],WPP=[['Nome','Celular','Lote','Status'],['Caio Reis','','','Cancelado'],['Fora da Geral','','','Cancelado']];
const assinar=t=>createHmac('sha256','segredo').update(t).digest('base64url');
const planilha=(geral=GERAL())=>async p=>achar(p,montar(FORM,geral,ONI,WPP),assinar);
function banco(){const m=new Map();return{get:async(n,i)=>m.get(i)||null,save:async(n,x)=>{m.set(x._id,x)}}}
const ANA='111.444.777-35',BETO='529.982.247-25',ir=(p,o={})=>entrar(p,o.ip||'1',o.b||banco(),o.d||RETIRO,o.pl||planilha(),o.t);
test('CPF',()=>{assert(cpfValido('11144477735'));for(const c of ['11144477734','11111111111','123',''])assert(!cpfValido(c))});
test('quem pagou alguma coisa recebe o conteudo, e so sai o primeiro nome',async()=>{const r=await ir({cpf:ANA});assert.equal(r.status,200);const {chave,dados,...x}=r.body;assert.deepEqual(x,{status:'confirmado',nome:'Ana',igreja:'INV TIJUCA',onibus:2,saldo:{pago:250,falta:529}});assert.equal(dados,RETIRO);assert(!/444|souza|99999/i.test(JSON.stringify(x)+chave))});
test('CPF sem o zero da frente, nome diferente e PAGO CAN',async()=>{const r=await ir({cpf:'012.345.678-90'});assert.equal(r.body.status,'confirmado');assert.equal(r.body.igreja,'INV Andaraí')});
test('quem nao pagou nada ve so a situacao',async()=>{const r=await ir({cpf:BETO});assert.equal(r.status,200);assert.deepEqual(Object.keys(r.body).sort(),['chave','contatos','igreja','nome','pagamento','saldo','status']);assert.equal(r.body.status,'pendente');assert(!/Conde de Bonfim|levar|Sítio/.test(JSON.stringify(r.body)))});
test('cancelada e fora da GERAL nao entra; quem cancelou e voltou para a GERAL vale pelo pagamento',async()=>{const r=await ir({cpf:'39053344705'});assert.equal(r.body.status,'cancelada');assert(!r.body.dados);assert.equal((await ir({cpf:'98765432100'})).body.status,'confirmado')});
test('o que a cantina pagou conta',async()=>{const G=GERAL();G[4][11]='R$ 349,00';assert.equal((await ir({cpf:BETO},{pl:planilha(G)})).body.status,'confirmado');G[4][11]='R$ 0,00';assert.equal((await ir({cpf:BETO},{pl:planilha(G)})).body.status,'pendente')});
test('quem nao esta na lista nao entra',async()=>{for(const p of [{cpf:'16899535009'},{cpf:{}},{},null,{chave:'nao-existe-aqui-nao-existe'},{chave:{$ne:1}},[]]){const x=await ir(p,{ip:'2'});assert.equal(x.status,401);assert(!x.body.dados)}});
test('a chave acompanha a situacao: paga, volta a pendente, sai da lista',async()=>{const {chave}=(await ir({cpf:BETO})).body;assert.equal((await ir({chave})).body.status,'pendente');
  const pago=GERAL();pago[4]=g('Beto Lima','21999990002','PARCIAL','R$ 100,00');assert.equal((await ir({chave},{pl:planilha(pago)})).body.status,'confirmado');
  assert.equal((await ir({chave},{pl:planilha(GERAL().filter((_,i)=>i!==4))})).status,401)});
test('com data de nascimento ligada, o CPF sozinho nao basta',async()=>{const d={...RETIRO,pedirNascimento:true};assert.equal((await ir({cpf:ANA},{d})).status,401);assert.equal((await ir({cpf:ANA,nascimento:'06/03/2009'},{d})).status,401);assert.equal((await ir({cpf:ANA,nascimento:'05/03/2009'},{d})).status,200)});
test('planilha fora do ar ou segredo errado: erro do servidor, sem contar tentativa',async()=>{const b=banco();let salvou=0;b.save=async()=>{salvou++};await assert.rejects(ir({cpf:ANA},{b,pl:async()=>({erro:'segredo'})}));await assert.rejects(ir({cpf:ANA},{b,pl:async()=>{throw Error('x')}}));assert.equal(salvou,0)});
test('bloqueia depois de 20 erros e libera em 15 minutos',async()=>{const b=banco();for(let i=0;i<20;i++)assert.equal((await ir({cpf:'16899535009'},{b,t:1000})).status,401);assert.equal((await ir({cpf:ANA},{b,t:2000})).status,429);assert.equal((await ir({cpf:ANA},{b,ip:'8',t:2000})).status,200);assert.equal((await ir({cpf:ANA},{b,t:1000+15*60e3+1})).status,200)});
test('a pagina publica nao traz o conteudo',()=>{for(const t of ['Conde de Bonfim','Sítio JB','eventos@',...RETIRO.contatos.map(c=>c.tel)])assert(!PAG.includes(t),t);assert(!/require\("/.test(PAG))});

test('saldo: vale a planilha; com erro ou anotacao na celula, vale o preco do lote',()=>{const s=(...a)=>montar(FORM,[['','INV TIJUCA'],g('Beto Lima','21999990002',...a)],ONI,WPP).gente[0];
  assert.deepEqual(s('PARCIAL','R$ 250,00','R$ 529,00').saldo,{pago:250,falta:529});assert.deepEqual(s('PARCIAL','R$ 250,00','#ERROR!').saldo,{pago:250,falta:529});
  assert.deepEqual(s('NÃO PAGO','','R$ 779,00','R$ 515,00','R$ 264,00').saldo,{pago:515,falta:264});assert.deepEqual(s('PARCIAL','R$ 392,86','R$ 386,14').saldo,{pago:392.86,falta:386.14});
  assert.deepEqual(s('PAGO','R$ 779,00','R$ 0,00').saldo,{pago:779,falta:0});
  const nota=s('NÃO PAGO','','R$ 779,00','mesmo telefone 21999990009');assert.equal(nota.status,'pendente');assert.deepEqual(nota.saldo,{pago:0,falta:779})});
