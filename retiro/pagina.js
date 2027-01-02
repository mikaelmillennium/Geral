// Página do retiro. O conteúdo vem do CMS do Wix (coleções "Retiro 1" a "Retiro 4").
// Aqui fica só o desenho. ferramentas/empacotar-retiro.py junta tudo em wix/public/retiro-2027.js.
const API = '/_functions/retiro', ENVIO = '/_functions/comprovante', PARTICIPANTE = '/retiro-2027-participante';
// Script do Google que guarda o comprovante na pasta e na planilha do Drive.
const DRIVE = 'https://script.google.com/macros/s/AKfycbwNe_MtFdgqGptmcDrBa7qXT1BLwGjAzCqiWplFP7_ow6ZIXP2qNAPlUeBtUKX4JGJFNg/exec';
const MIDIA = 'https://static.wixstatic.com/media/e80db9_';
const COROA = MIDIA + '334f5b6e86144920988fc5ef070029a5~mv2.webp';
const BANDEIRAS = [['Mastercard', '2e192c14a5df4467a4f3b9fb163b5afa'], ['Visa', '116abe5cbe554d189ede52ccc7f46c4f'], ['Elo', '6126fdaa0bfe490aa709c1f79468ee0c']];
const LIMITE = 3.5 * 1024 * 1024; // o Wix recusa pedido acima de uns 5 MB, e o arquivo cresce um terço no caminho
const TRACO = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const RECIBO = `<svg viewBox="0 0 24 24" ${TRACO}><path d="M6 2.5h12v19l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/></svg>`;
const SIMBOLOS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><symbol id="sp" viewBox="0 0 24 24"><path d="M12 0c.8 6.6 4.9 10.8 12 12-7.1 1.2-11.2 5.4-12 12-.8-6.6-4.9-10.8-12-12C7.1 10.8 11.2 6.6 12 0z"/></symbol><symbol id="snow" viewBox="0 0 24 24"><path d="M2 12h20M12 2v20M20 16l-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></symbol></svg>';
const ICONES = {
  cama: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
  onibus: '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
  talheres: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  microfone: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/>',
  trofeu: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-1.21 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98 1.21 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  estrela: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1-5.4-3-5.4 3 1.1-6.1L3.2 9.4l6.1-.8z"/>'
};

const e = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const paragrafos = v => String(v ?? '').split(/\n\s*\n/).filter(p => p.trim()).map(p => `<p>${e(p.trim())}</p>`).join('');
const lista = n => n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1];
const semAcento = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

function avisoLotes(esgotados) {
  if (!esgotados.length) return '';
  const nums = esgotados.map(l => (/^lote\s+(\d+)$/i.exec(l.nome.trim()) || [])[1]);
  const um = esgotados.length === 1;
  if (nums.every(Boolean)) return um ? `O lote ${nums[0]} já esgotou.` : `Os lotes ${lista(nums)} já esgotaram.`;
  return lista(esgotados.map(l => l.nome)) + (um ? ' já esgotou.' : ' já esgotaram.');
}

function faixa(itens, classe) {
  const grupo = itens.filter(Boolean).map((t, i) => `<span class="${i ? 'it' : 'bl'}">${e(t)}</span><svg class="sp" aria-hidden="true"><use href="#sp"/></svg>`).join('');
  const parte = `<div class="marq-set">${grupo.repeat(3)}</div>`;
  return `<div class="marq${classe ? ' alt' : ''}" aria-hidden="true"><div class="marq-track${classe ? ' rev' : ''}">${parte}${parte}</div></div>`;
}

function desenhar({ textos: t, lotes, fotos, incluso }) {
  const tema = e(t.tema), esgotados = lotes.filter(l => l.esgotado), aberto = lotes.find(l => !l.esgotado);
  const link = t.inscricoesAbertas && aberto && /^https:\/\//.test(t.linkInscricao || '') ? t.linkInscricao : '';
  const inscreva = classe => link ? `<a class="btn ${classe}" href="${e(link)}" target="_blank" rel="noopener">Inscreva-se</a>` : '';
  const resumoLote = aberto
    ? `<p class="lab">${e(aberto.nome)}${link ? ' aberto' : ''}</p><p class="val">${e(aberto.parcelado)}</p><p class="small">ou ${e(aberto.pix)} à vista no Pix</p>${inscreva('')}`
    : '<p class="lab">inscrições</p><p class="val">Lotes esgotados</p>';
  const cartao = l => {
    if (l === aberto) return `<li class="tk open"><div class="tk-top"><span class="tk-name">${e(l.nome)}</span></div><div class="tk-mid"><p class="tk-inst">${e(l.parcelado)}</p><p class="tk-pix">ou ${e(l.pix)} à vista no Pix</p></div>${link ? `<div class="tk-bot">${inscreva('paper')}</div>` : ''}</li>`;
    return `<li class="tk${l.esgotado ? ' sold' : ''}"><div class="tk-top"><span class="tk-name">${e(l.nome)}</span><span class="stamp">${l.esgotado ? 'Esgotado' : 'Em breve'}</span></div><div class="tk-mid"><p class="tk-inst">${e(l.parcelado)}</p></div><div class="tk-bot"><p class="tk-pix">${e(l.pix)} à vista no Pix</p></div></li>`;
  };
  const aviso = avisoLotes(esgotados);
  const seta = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  return `${SIMBOLOS}
<header class="top"><div class="in">
  <a class="mark" href="#topo" aria-label="${tema}, início">${tema}</a>
  <nav class="nav" aria-label="Seções">
    <a class="lk" href="#sitio">sítio</a><a class="lk" href="#incluso">incluso</a><a class="lk" href="#lotes">lotes</a><a class="lk" href="#pagamento">pagamento</a><a class="lk" href="${PARTICIPANTE}">participante</a>
    <a class="cbtn" id="ircomp" href="#comprovante">${RECIBO}<span>Enviar comprovante</span></a>${inscreva('sm')}
  </nav>
</div></header>
<main id="inicio">
  <section class="hero" aria-label="${e(t.subtitulo)}">${t.capa ? `<img src="${e(t.capa.url)}" width="${t.capa.w || 2000}" height="${t.capa.h || 1125}" alt="${e(t.capaDescricao)}">` : ''}</section>
  ${faixa([t.tema, t.subtitulo, t.datasCurtas, t.cidade])}
  <section class="acesso" aria-label="Participantes"><div class="in"><p>Já fez sua inscrição?</p><a class="btn" id="acesso" href="${PARTICIPANTE}">Acesso do participante</a></div></section>
  <section class="facts" aria-label="Resumo do retiro"><div class="in">
    <div class="fact"><p class="lab">quando</p><p class="val">${e(t.quando)}</p></div>
    <div class="fact"><p class="lab">onde</p><p class="val">${e(t.onde)}</p></div>
    <div class="fact cd" id="contagem"><p class="lab" id="clab">faltam</p><div class="clock" id="clock"><div><b id="cd-d">00</b><span>dias</span></div><div><b id="cd-h">00</b><span>horas</span></div><div><b id="cd-m">00</b><span>min</span></div><div><b id="cd-s">00</b><span>seg</span></div></div></div>
    <div class="fact">${resumoLote}</div>
  </div></section>
  <section class="intro sec cream"><div class="wrap">
    <h1><span class="kick">${e(t.selo)}</span> <span class="hl">${e(t.titulo)}</span></h1>
    <div class="cols"><p class="lede">${e(t.chamada)}</p><div class="rest">${paragrafos(t.texto)}</div></div>
  </div></section>
  <section class="night sec" aria-label="O convite"><img class="crown" src="${COROA}" alt="" width="940" height="547"><div class="wrap"><div class="txt">
    <p class="q">${e(t.convite1)}</p><p class="q b">${e(t.convite2)}</p><p class="q3">${e(t.convite3)}</p>${t.frase ? `<p class="go">${e(t.frase)}</p>` : ''}
  </div></div></section>
  ${faixa(link ? ['Inscrições abertas', aberto.nome, aberto.parcelado, t.sitio] : [t.tema, t.datasCurtas, t.sitio, t.cidade], true)}
  <section id="sitio" class="sec red">
    <div class="wrap"><h2 class="h2">O sítio</h2><p class="lead">${e(t.sitioTexto)}</p>${fotos.length ? '<p class="hint">Arraste para o lado ou use as setas. Toque em uma foto para ampliar.</p>' : ''}</div>
    ${fotos.length ? `<div class="car" role="region" aria-roledescription="carrossel" aria-label="Fotos do sítio">
      <div class="track" id="track" tabindex="0">${fotos.map((f, i) => `<figure class="slide"><button type="button" class="ph" data-cap="${e(f.legenda)}" aria-label="Ampliar foto: ${e(f.legenda)}"><img src="${e(f.foto.url)}" alt="${e(f.legenda)}"${f.foto.w ? ` width="${f.foto.w}" height="${f.foto.h}"` : ''} decoding="async"${i > 2 ? ' loading="lazy"' : ''}></button></figure>`).join('')}</div>
      <div class="wrap"><div class="car-ui"><div class="car-cap" aria-live="polite"><p class="count" id="count"></p><p class="cap" id="carcap"></p></div>
        <div class="car-btns"><button type="button" class="cb" id="cprev" aria-label="Foto anterior">${seta('M15 5l-7 7 7 7')}</button><button type="button" class="cb" id="cnext" aria-label="Próxima foto">${seta('M9 5l7 7-7 7')}</button></div></div>
        <div class="bar" aria-hidden="true"><i id="bar"></i></div></div>
    </div>` : ''}
  </section>
  <section id="incluso" class="sec cream"><div class="wrap"><h2 class="h2">Incluso na inscrição</h2><ul class="inc">${incluso.map(i => `<li><span class="ico"><svg class="m" viewBox="0 0 24 24" aria-hidden="true">${ICONES[semAcento(i.icone)] || ICONES.estrela}</svg>${i.arCondicionado ? '<span class="ac"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#snow"/></svg></span>' : ''}</span><p class="t">${e(i.texto)}</p></li>`).join('')}</ul></div></section>
  <section id="lotes" class="sec dark"><div class="wrap"><h2 class="h2">Lotes</h2>${aviso ? `<p class="lead">${e(aviso)}</p>` : ''}<ol class="tix">${lotes.map(cartao).join('')}</ol></div></section>
  <section id="pagamento" class="sec cream"><div class="wrap"><h2 class="h2">Formas de pagamento</h2><div class="pay">
    <div><h3>Pix</h3><p class="lab">chave pix</p><div class="keybox"><p class="key" id="pixkey">${e(t.chavePix)}</p><button type="button" class="btn line sm" id="copy">Copiar chave</button></div>
      <p class="copied" id="copied" role="status" aria-live="polite"></p><a class="cbtn" href="#comprovante">${RECIBO}<span>Enviar comprovante de pagamento</span></a></div>
    <div><h3>Cartão</h3>${paragrafos(t.cartaoTexto)}<p class="lab">bandeiras aceitas</p><ul class="brands">${BANDEIRAS.map(([n, id]) => `<li><img src="${MIDIA}${id}~mv2.png" alt="${n}" width="160" height="81"></li>`).join('')}</ul></div>
  </div></div></section>
</main>
<main id="envio" hidden><section class="sec dark"><div class="wrap">
  <h1 class="h2" id="tcomp" tabindex="-1">Enviar comprovante</h1><p class="lead">Já pagou? Envie o comprovante aqui. Não precisa de login.</p>
  <form class="rf" id="rf" novalidate>
    <p class="hp" aria-hidden="true"><label>Não preencha: <input id="f-mel" tabindex="-1" autocomplete="off"></label></p>
    <div class="fld"><label for="f-nome">Nome de quem o comprovante pertence</label><input id="f-nome" type="text" maxlength="120" autocomplete="name" required placeholder="Nome completo do inscrito"><p class="err" data-for="f-nome"></p></div>
    <div class="fld"><label for="f-igreja">Nome da igreja</label><input id="f-igreja" type="text" maxlength="120" required placeholder="Ex.: INV Tijuca"><p class="err" data-for="f-igreja"></p></div>
    <div class="fld two"><div><label for="f-valor">Valor pago (R$)</label><input id="f-valor" type="text" maxlength="20" inputmode="decimal" autocomplete="off" required placeholder="Ex.: 250,00"><p class="err" data-for="f-valor"></p></div>
      <div><label for="f-data">Data do pagamento</label><input id="f-data" type="date" required><p class="err" data-for="f-data"></p></div></div>
    <div class="fld"><label for="f-arq">Comprovante</label><label class="drop" for="f-arq" id="drop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg><span class="dt" id="dtxt">Toque para escolher a foto ou o PDF</span><span class="ds">Imagem ou PDF</span></label>
      <input id="f-arq" type="file" accept="image/*,application/pdf" required class="vh"><p class="err" data-for="f-arq"></p></div>
    <div class="rf-act"><button type="submit" class="btn" id="rsend">Enviar comprovante</button><p class="rf-msg" id="rmsg" role="status" aria-live="polite"></p></div>
    <div class="ok" id="rok" role="status" aria-live="polite" hidden><svg class="okc" viewBox="0 0 120 120" aria-hidden="true"><circle class="okc-bg" cx="60" cy="60" r="56"/><path class="okc-tick" d="M34 62l17 17 36-38"/></svg>
      <h3 class="ok-t">Comprovante enviado!</h3><p class="ok-s">Recebemos o comprovante de <strong id="ok-nome"></strong> (<span id="ok-igreja"></span>), no valor de <strong id="ok-valor"></strong>.</p><p class="ok-p">Vamos conferir o pagamento e confirmar com você.</p>
      <div class="ok-b"><button type="button" class="btn" id="rnew">Enviar outro comprovante</button><a class="cbtn" href="#topo"><span>Voltar ao início</span></a></div></div>
  </form>
</div></section></main>
<footer class="foot"><div class="in"><div><p class="big">${tema}</p><p>${e(t.subtitulo)}</p></div><div class="r"><p>Igreja de Nova Vida da Tijuca</p><p>${e([t.datasCurtas, t.cidade].filter(Boolean).join(', '))}</p><p><a href="https://www.novavida.org.br">novavida.org.br</a></p></div></div></footer>
<dialog class="lb" id="lb" aria-label="Foto ampliada"><div class="lb-in"><button type="button" class="x" id="lbx">Fechar</button><button type="button" class="prev" id="lbp" aria-label="Foto anterior">Anterior</button><img id="lbimg" alt=""><p class="lb-cap" id="lbcap"></p><button type="button" class="next" id="lbn" aria-label="Próxima foto">Próxima</button></div></dialog>`;
}

function ligar(raiz, dados, sinal) {
  const $ = id => raiz.getElementById(id), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ouvir = (alvo, tipo, f) => alvo.addEventListener(tipo, f, { signal: sinal });

  // Telas: a página e o formulário de comprovante. O endereço guarda em qual se está.
  function rota(deClique) {
    const h = location.hash.slice(1), comp = h === 'comprovante' || (!h && new URLSearchParams(location.search).has('comprovante'));
    $('inicio').hidden = comp; $('envio').hidden = !comp;
    if (comp) $('ircomp').setAttribute('aria-current', 'page'); else $('ircomp').removeAttribute('aria-current');
    const alvo = !comp && /^(sitio|incluso|lotes|pagamento)$/.test(h) && $(h);
    if (alvo) alvo.scrollIntoView({ behavior: deClique && !calmo ? 'smooth' : 'auto' });
    else raiz.host.scrollTo({ top: 0, behavior: 'auto' });
    if (comp && deClique) $('tcomp').focus({ preventScroll: true });
  }
  ouvir(raiz, 'click', ev => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    ev.preventDefault(); ev.stopPropagation();
    if (location.hash === a.getAttribute('href')) rota(true); else location.hash = a.getAttribute('href');
  });
  ouvir(window, 'hashchange', () => rota(true));

  if (dados.fotos.length) {
    const track = $('track'), slides = [...track.querySelectorAll('.slide')], btns = slides.map(s => s.querySelector('.ph'));
    let idx = 0, espera = false, cur = 0;
    const borda = () => parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    // Medido pela posição na tela: offsetLeft não serve, porque depende do elemento de fora.
    const ate = s => s.getBoundingClientRect().left - track.getBoundingClientRect().left - borda();
    const perto = () => {
      if (track.scrollLeft <= 2) return 0;
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return slides.length - 1;
      return slides.reduce((m, s, i) => Math.abs(ate(s)) < Math.abs(ate(slides[m])) ? i : m, 0);
    };
    const pintar = () => {
      $('count').textContent = `${idx + 1} de ${slides.length}`; $('carcap').textContent = btns[idx].dataset.cap;
      $('cprev').disabled = idx === 0; $('cnext').disabled = idx === slides.length - 1;
      $('bar').style.width = (idx + 1) / slides.length * 100 + '%';
    };
    const ir = i => track.scrollTo({ left: track.scrollLeft + ate(slides[Math.max(0, Math.min(slides.length - 1, i))]), behavior: calmo ? 'auto' : 'smooth' });
    ouvir(track, 'scroll', () => { if (!espera) { espera = true; requestAnimationFrame(() => { idx = perto(); pintar(); espera = false; }); } });
    ouvir($('cprev'), 'click', () => ir(idx - 1)); ouvir($('cnext'), 'click', () => ir(idx + 1));
    ouvir(track, 'keydown', ev => {
      if (ev.target !== track || !/^Arrow(Left|Right)$/.test(ev.key)) return;
      ev.preventDefault(); ir(idx + (ev.key === 'ArrowLeft' ? -1 : 1));
    });
    ouvir(window, 'resize', () => { if (!$('inicio').hidden) { idx = perto(); pintar(); } });
    pintar();
    const lb = $('lb'), mostrar = i => {
      cur = (i + btns.length) % btns.length; const f = btns[cur].querySelector('img');
      $('lbimg').src = f.src; $('lbimg').alt = f.alt; $('lbcap').textContent = btns[cur].dataset.cap;
    };
    btns.forEach((b, i) => ouvir(b, 'click', () => { mostrar(i); lb.showModal(); }));
    ouvir($('lbx'), 'click', () => lb.close()); ouvir($('lbp'), 'click', () => mostrar(cur - 1)); ouvir($('lbn'), 'click', () => mostrar(cur + 1));
    ouvir(lb, 'click', ev => { if (ev.target === lb || ev.target.classList.contains('lb-in')) lb.close(); });
    ouvir(document, 'keydown', ev => { if (lb.open && ev.key === 'ArrowLeft') mostrar(cur - 1); if (lb.open && ev.key === 'ArrowRight') mostrar(cur + 1); });
  }

  // Contagem regressiva, sempre no horário do Rio.
  const inicio = Date.parse(dados.textos.inicio + 'T00:00:00-03:00'), fim = Date.parse((dados.textos.fim || dados.textos.inicio) + 'T00:00:00-03:00') + 864e5, dois = n => String(n).padStart(2, '0');
  (function contar() {
    if (sinal.aborted) return;
    const agora = Date.now(), t = Math.floor((inicio - agora) / 1000);
    if (!(t > 0)) {
      if (agora < fim) { $('clab').textContent = 'o retiro'; $('clock').innerHTML = '<div class="now">Está acontecendo</div>'; } else $('contagem').hidden = true;
      return;
    }
    $('cd-d').textContent = Math.floor(t / 86400); $('cd-h').textContent = dois(Math.floor(t % 86400 / 3600)); $('cd-m').textContent = dois(Math.floor(t % 3600 / 60)); $('cd-s').textContent = dois(t % 60);
    setTimeout(contar, 1000 - Date.now() % 1000);
  })();

  ouvir($('copy'), 'click', async () => {
    const chave = $('pixkey').textContent.trim(); let msg = 'Chave copiada.';
    try { await navigator.clipboard.writeText(chave); } catch {
      const r = document.createRange(), s = getSelection(); r.selectNodeContents($('pixkey')); s.removeAllRanges(); s.addRange(r);
      msg = 'Chave selecionada. Use copiar do seu aparelho.';
    }
    $('copied').textContent = msg; setTimeout(() => { $('copied').textContent = ''; }, 3500);
  });

  // Envio do comprovante.
  const f = $('rf'), arq = $('f-arq'), msg = $('rmsg'), VAZIO = 'Toque para escolher a foto ou o PDF'; let escolhido = null;
  const erro = (id, t) => { f.querySelector(`.err[data-for="${id}"]`).textContent = t || ''; return !t; };
  const limpar = () => { escolhido = null; arq.value = ''; $('drop').classList.remove('has'); $('dtxt').textContent = VAZIO; };
  // Foto grande vira JPEG de até 2000 px antes de subir.
  const encolher = file => new Promise(ok => {
    if (!/^image\//.test(file.type) || file.size < 1.2 * 1024 * 1024) return ok(file);
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const r = Math.min(1, 2000 / Math.max(im.width, im.height)), cv = document.createElement('canvas');
      cv.width = Math.round(im.width * r); cv.height = Math.round(im.height * r); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
      cv.toBlob(bl => { URL.revokeObjectURL(url); ok(!bl || bl.size >= file.size ? file : new File([bl], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.85);
    };
    im.onerror = () => { URL.revokeObjectURL(url); ok(file); };
    im.src = url;
  });
  const base64 = file => new Promise((ok, nao) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = nao; r.readAsDataURL(file); });
  ouvir(arq, 'change', async () => {
    erro('f-arq'); const file = arq.files[0];
    if (!file) return limpar();
    if (!/^image\//.test(file.type) && file.type !== 'application/pdf') { limpar(); return erro('f-arq', 'Envie uma imagem ou um PDF.'); }
    escolhido = await encolher(file); $('drop').classList.add('has'); $('dtxt').textContent = escolhido.name;
    if (escolhido.size > LIMITE) erro('f-arq', 'Arquivo grande demais. Envie um arquivo de até 3,5 MB.');
  });
  ouvir($('rnew'), 'click', () => { f.reset(); limpar(); $('rok').hidden = true; f.classList.remove('done'); msg.textContent = ''; $('f-nome').focus(); });
  ouvir(f, 'submit', async ev => {
    ev.preventDefault();
    const v = id => $(id).value.trim(), num = parseFloat(v('f-valor').replace(/[^0-9,.]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
    const certo = [
      erro('f-valor', num > 0 ? '' : 'Informe o valor pago, por exemplo 250,00.'), erro('f-data', v('f-data') ? '' : 'Informe a data do pagamento.'),
      erro('f-nome', v('f-nome') ? '' : 'Preencha este campo.'), erro('f-igreja', v('f-igreja') ? '' : 'Preencha este campo.'),
      erro('f-arq', !escolhido ? 'Anexe o comprovante.' : escolhido.size > LIMITE ? 'Arquivo grande demais. Envie um arquivo de até 3,5 MB.' : '')
    ].every(Boolean);
    if (!certo) { msg.className = 'rf-msg bad'; msg.textContent = 'Confira os campos acima.'; return; }
    $('rsend').disabled = true; msg.className = 'rf-msg'; msg.textContent = 'Enviando...';
    try {
      const pacote = { nome: v('f-nome'), igreja: v('f-igreja'), valor: v('f-valor'), data_pagamento: v('f-data'), arquivo_nome: escolhido.name, arquivo_tipo: escolhido.type, arquivo_base64: await base64(escolhido) };
      // Primeiro o Wix, que confirma o recebimento; depois o Drive, que não devolve resposta.
      const r = await fetch(ENVIO, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...pacote, mel: $('f-mel').value }) });
      if (r.status === 400) { $('rsend').disabled = false; erro('f-arq', 'Não deu para ler este arquivo. Envie uma foto JPG ou PNG, ou um PDF.'); msg.className = 'rf-msg bad'; msg.textContent = 'Confira os campos acima.'; return; }
      if (!r.ok) throw new Error('http ' + r.status);
      if (!$('f-mel').value) await fetch(DRIVE, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(pacote) }).catch(() => {});
      $('ok-nome').textContent = pacote.nome; $('ok-igreja').textContent = pacote.igreja;
      $('ok-valor').textContent = 'R$ ' + num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      msg.textContent = ''; f.classList.add('done'); $('rok').hidden = false; $('rok').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'center' });
    } catch {
      msg.className = 'rf-msg bad'; msg.textContent = 'Não foi possível enviar agora. Tente de novo em instantes ou fale com a liderança da sua igreja.';
    }
    $('rsend').disabled = false;
  });
  rota(false);
}

async function buscar(sinal) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(API, { signal: sinal });
      if (!r.ok) throw new Error('http ' + r.status);
      return await r.json();
    } catch (x) {
      if (sinal.aborted || i === 2) throw x;
      await new Promise(k => setTimeout(k, 800 * (i + 1)));
    }
  }
}

class Retiro2027 extends HTMLElement {
  connectedCallback() {
    if (this.caixa) return;
    const doc = document.documentElement, caixa = this.caixa = document.createElement('div'), fim = this.fim = new AbortController();
    caixa.id = 'retiro-2027'; caixa.lang = 'pt-BR';
    const raiz = caixa.attachShadow({ mode: 'open' });
    raiz.innerHTML = `<style>${ESTILO}</style><div class="corpo"></div>`;
    this.fontes = document.createElement('link'); this.fontes.rel = 'stylesheet';
    this.fontes.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@500..700&family=UnifrakturCook:wght@700&family=Anton&display=swap';
    document.head.appendChild(this.fontes); document.body.appendChild(caixa);
    // Camada do topo do navegador: cobre o menu do site da igreja.
    if (caixa.showPopover) { caixa.popover = 'manual'; caixa.showPopover(); }
    this.rolagem = doc.style.overflow; doc.style.overflow = 'hidden';
    // No celular o Wix fixa a página em 320 px e refaz esse valor depois de carregar.
    const meta = () => document.querySelector('meta#wixMobileViewport'), certo = 'width=device-width, initial-scale=1, viewport-fit=cover';
    if (meta()) {
      this.largura = meta().content; let vezes = 0;
      const acertar = () => { const m = meta(); if (m && m.content !== certo && vezes++ < 20) m.content = certo; };
      this.vigia = new MutationObserver(acertar);
      this.vigia.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ['content'] }); acertar();
    }
    const corpo = raiz.querySelector('.corpo');
    const abrir = async () => {
      corpo.innerHTML = '<div class="espera" role="status">Carregando...</div>';
      try {
        const dados = await buscar(fim.signal);
        if (fim.signal.aborted) return;
        corpo.innerHTML = desenhar(dados); ligar(raiz, dados, fim.signal);
      } catch (x) {
        if (fim.signal.aborted) return;
        console.error('retiro', x);
        corpo.innerHTML = '<div class="espera" role="alert"><p>A página não carregou. Confira sua conexão e tente de novo.</p><button type="button" class="btn">Tentar de novo</button></div>';
        corpo.querySelector('button').onclick = abrir;
      }
    };
    abrir();
  }
  disconnectedCallback() {
    if (!this.caixa) return;
    this.fim.abort(); this.caixa.remove(); this.fontes.remove(); this.caixa = null;
    document.documentElement.style.overflow = this.rolagem;
    if (this.vigia) { this.vigia.disconnect(); const m = document.querySelector('meta#wixMobileViewport'); if (m) m.content = this.largura; }
  }
}
if (!customElements.get('retiro-2027')) customElements.define('retiro-2027', Retiro2027);
