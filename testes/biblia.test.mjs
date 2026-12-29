import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../wix/biblia.js',import.meta.url),'utf8');
const {montar,capituloValido}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const V=n=>({name:'verse',type:'tag',attrs:{number:n,style:'v'},items:[{text:n,type:'text'}]}),T=t=>({text:t,type:'text',attrs:{verseId:'X'}});
test('capítulos',()=>{for(const c of ['GEN.1','GEN.50','1CO.13','REV.22'])assert(capituloValido(c),c);for(const c of ['GEN.51','GEN.0','XXX.1','constructor.1','GEN.1/../x','',undefined])assert(!capituloValido(c),String(c))});
test('monta sem repetir número nem perder palavras',()=>{
  const r=montar({data:{reference:'Salmos 23',copyright:'© SBB',content:[
    {name:'para',type:'tag',attrs:{style:'s1'},items:[{type:'text',text:'Título'}]},
    {name:'para',type:'tag',attrs:{style:'q1'},items:[V('1'),T('O '),{name:'char',type:'tag',attrs:{style:'nd'},items:[T('Senhor')]},T(' é o meu pastor'),{name:'note',type:'tag',items:[T('nota')]}]},
    {name:'para',type:'tag',attrs:{style:'b'},items:[]}]},meta:{fumsToken:'tk'}});
  assert.deepEqual(r.blocos,[['s1',[['t','Título']]],['q1',[['v','1'],['t','O '],['nd','Senhor'],['t',' é o meu pastor']]],['b',[]]]);assert.equal(r.token,'tk')});
test('recusa resposta vazia',()=>{assert.throws(()=>montar({}));assert.throws(()=>montar({data:{content:[]}}))});
