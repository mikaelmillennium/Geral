// node gerar.cjs telao|hd saida.mp4 [escala]      gera o vídeo
// node gerar.cjs telao|hd quadro.png escala 7.5   gera só um quadro, no segundo indicado
const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path'),fs=require('fs');
const [modo,saida,escala='1',seg]=process.argv.slice(2),e=+escala,[W,H]=modo==='hd'?[1920,1080]:[3850,1050],FPS=30,P=4;
const abre=async()=>{const b=await chromium.launch(),g=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:e});
  await g.goto('file://'+path.join(__dirname,'agenda.html')+'#'+modo);await g.evaluate(()=>pronto);return[b,g]};
const roda=a=>new Promise((ok,er)=>{const f=spawn('ffmpeg',a,{stdio:['pipe','inherit','inherit']});f.on('close',c=>c?er(Error('ffmpeg '+c)):ok());roda.f=f});
(async()=>{
  if(seg){const[b,g]=await abre();await g.evaluate(t=>seek(t),+seg);await g.screenshot({path:saida});return b.close()}
  const grande=W*e>4096,cod=grande?['-c:v','libx265','-tag:v','hvc1','-preset','veryfast','-crf','17','-x265-params','log-level=error']:['-c:v','libx264','-preset','medium','-crf','15'];
  const cor=['-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv'];
  const partes=[];
  await Promise.all([...Array(P)].map(async(_,k)=>{
    const[b,g]=await abre(),n=Math.round(await g.evaluate(()=>DUR)*FPS),de=Math.floor(n*k/P),ate=Math.floor(n*(k+1)/P),arq=partes[k]=`${saida}.p${k}.mp4`;
    const fim=roda(['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',''+FPS,'-i','-',...cor,...cod,'-g','30',arq]),f=roda.f;
    for(let i=de;i<ate;i++){await g.evaluate(t=>seek(t),i/FPS);const q=await g.screenshot({type:'jpeg',quality:98});
      if(!f.stdin.write(q))await new Promise(r=>f.stdin.once('drain',r));if(i%50===0)console.log(k,i-de,'/',ate-de)}
    f.stdin.end();await fim;await b.close()}));
  fs.writeFileSync(saida+'.txt',partes.map(p=>`file '${path.resolve(p)}'`).join('\n'));
  await roda(['-v','error','-y','-f','concat','-safe','0','-i',saida+'.txt','-c','copy',...(grande?['-tag:v','hvc1']:[]),'-movflags','+faststart',saida]);
  [...partes,saida+'.txt'].forEach(p=>fs.unlinkSync(p));console.log('pronto',saida)})();
