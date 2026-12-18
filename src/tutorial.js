/* 16/12/2026: tutorial guiado do Estúdio (holofote + balão). Visão geral de todos os
   recursos: mostra que cada coisa existe e onde fica, com alguns passos de fazer de verdade. Só no editor (não vai no HTML exportado).
   Roda num material de treino próprio, para não mexer nos materiais da pessoa.
   Passo: { alvo: seletor | function () → elemento, tit, txt, dica?, clique?: true (avança ao clicar no destaque),
            cond?: function () → true quando pode seguir (segue sozinho), antes?: function () (arruma a tela) } */
(function () {
  var EA = window.EA, $ = function (s, r) { return (r || document).querySelector(s) };
  function botao(txt) { return function () { return [].find.call(document.querySelectorAll('button'), function (b) { return b.offsetParent && b.textContent.trim() === txt }) } }
  function aba(k) { return function () { return $('#insp [data-aba="' + k + '"]') } }
  function abaInsp(k) { var b = aba(k)(); if (b && !b.classList.contains('on')) b.click() }
  function grupoInsp(nome, depois) {
    return function () {
      var g = [].find.call(document.querySelectorAll('#insp .in-corpo > *'), function (e) { return e.textContent.trim().toUpperCase() === nome.toUpperCase() });
      if (!g) return null;
      for (var k = 0, e = g; k < (depois || 1) && e; k++) e = e.nextElementSibling;
      return e || g;
    };
  }
  var nObjs = 0, nSlides = 0;
  function objDoTutorial() { var s = EA.slideAtual(); return s && s.objs.filter(function (o) { return o.tipo === 'texto' }).pop() }
  function selecionaTexto() {
    var o = objDoTutorial();
    if (!o) {
      /* apagou o texto no meio do passeio: põe um de novo para os passos de Design e Animação terem o que mostrar */
      var s = EA.slideAtual(), m = EA.MODELOS.find(function (x) { return x.id === 'capa' }).f().objs.filter(function (x) { return x.tipo === 'texto' })[0];
      if (!s || !m || s.quiz) return;
      o = EA.clona(m); o.id = EA.uid(); delete o.liga; o.props.html = 'Título'; o.x = 190; o.y = 300; o.w = 900;
      s.objs.push(o); EA.mudou(); EA.redesenha();
    }
    if (EA.Ed.sel.length !== 1 || EA.Ed.sel[0] !== o.id) { EA.Ed.sel = [o.id]; EA.redesenha(); EA.Inspetor.mostra() }
  }

  var PASSOS = [
    { tit: 'Bem-vindo ao Estúdio Aulão! 👋', txt: 'Em uns 4 minutos eu te mostro onde fica cada recurso. Você vai fazer algumas coisas de verdade pelo caminho.',
      dica: 'Para não mexer nos seus materiais, abri um material só de treino: <b>Treino do tutorial</b>. Pode apagar depois em Materiais.' },
    { alvo: '#lista', tit: 'Seus slides', txt: 'Aqui ficam os slides do material. Clique para abrir um; arraste para mudar a ordem. Passando o mouse aparecem <b>Duplicar</b> e <b>Apagar</b>.' },
    { alvo: '#bNovo', tit: 'Criar um slide', txt: 'Clique em <b>Novo slide</b>.', clique: true, antes: function () { EA.Paineis.fecha(); nSlides = EA.projetoAtual.slides.length } },
    { alvo: '#painel', tit: 'Modelos prontos', txt: 'Todo slide pode começar de um modelo: capa, lista, comparação, com pessoas, quiz e até jogos (na abinha <b>Dinâmica</b>). Clique em qualquer modelo para criar o slide.',
      cond: function () { return EA.projetoAtual.slides.length > nSlides },
      antes: function () { if (EA.projetoAtual.slides.length > nSlides) return; var p = $('#painel'); if (!p || p.hidden) EA.Paineis.abre('modelos') }, reabre: 'modelos' },
    { alvo: '[data-painel="texto"]', tit: 'Pôr um texto', txt: 'Agora clique em <b>Texto</b>.', clique: true, antes: function () { EA.Paineis.fecha() } },
    { alvo: '#painel', tit: 'Escolha um estilo', txt: 'Clique em <b>Título grande</b>. Ele entra no meio do slide.',
      antes: function () { nObjs = EA.slideAtual().objs.length; var p = $('#painel'); if (!p || p.hidden) EA.Paineis.abre('texto') },
      cond: function () { return EA.slideAtual().objs.length > nObjs }, reabre: 'texto' },
    { alvo: '#host', tit: 'Mexendo numa peça', txt: '<b>Arraste</b> para mudar de lugar. As <b>bolinhas</b> mudam o tamanho e a de cima <b>gira</b>. <b>Dois cliques</b> num texto para escrever. Botão direito abre o menu (copiar, trazer para frente, virar…).',
      dica: 'Ctrl + Z desfaz. Ctrl + rodinha do mouse aproxima o slide.', antes: function () { EA.Paineis.fecha(); selecionaTexto() } },
    { alvo: '#insp', tit: 'Painel da direita: Design', txt: 'Com uma peça escolhida, a aba <b>Design</b> muda cor, fonte, tamanho, borda, sombra, transparência… Em fotos também tem recorte, máscara e <b>tirar o fundo</b>.',
      antes: function () { selecionaTexto(); abaInsp('design') } },
    { alvo: aba('anim'), tit: 'Animação', txt: 'Clique na aba <b>Animação</b>.', clique: true, antes: selecionaTexto },
    { alvo: grupoInsp('Como ele entra'), tit: 'Como ele entra', txt: 'Escolha como a peça aparece. O número <b>Entra no clique</b> diz em qual clique da apresentação ela surge (0 = já está lá quando o slide abre).',
      antes: function () { selecionaTexto(); abaInsp('anim') } },
    { alvo: grupoInsp('Como ele sai'), tit: 'Como ele sai', txt: 'Toda animação de entrada também serve para <b>sair</b>: é a mesma, tocada ao contrário. Escolha uma, por exemplo <b>Sair pela esquerda</b>.',
      antes: function () { selecionaTexto(); abaInsp('anim'); var e = grupoInsp('Como ele sai')(); if (e) e.scrollIntoView({ block: 'center' }) },
      cond: function () { var o = objDoTutorial(); return !!(o && o.saida) } },
    { alvo: function () { var i = $('.in-sai-n'); return i && i.closest('.in-campo, label, div') }, tit: 'Em que clique ele sai', txt: 'Aqui você diz em qual clique ele vai embora. No slide, a peça ganha um selo com <b>↗</b> e o número da saída.',
      antes: function () { selecionaTexto(); abaInsp('anim'); var i = $('.in-sai-n'); if (i) i.scrollIntoView({ block: 'center' }) } },
    { alvo: function () { var e = grupoInsp('Caminho (keyframes)', 0)(); return e }, tit: 'Mais movimento', txt: 'Mais abaixo nesta aba: movimento que repete (flutuar, pulsar…), <b>caminho</b> pela linha do tempo, <b>troca de objeto</b> no clique e o que acontece <b>ao clicar</b> na peça (ir para um slide, abrir link…).',
      antes: function () { selecionaTexto(); abaInsp('anim'); var e = grupoInsp('Caminho (keyframes)', 0)(); if (e) e.scrollIntoView({ block: 'center' }) } },
    { alvo: aba('slide'), tit: 'O slide inteiro', txt: 'Clique na aba <b>Slide</b>.', clique: true },
    { alvo: '#insp', tit: 'Aba Slide', txt: 'Aqui fica o que vale para o slide todo: <b>fundo</b> (cor, degradê, imagem, fundo vivo com partículas), <b>overlay</b> por cima (papel, TV antiga…), <b>transição</b>, som, <b>música</b> e as <b>notas</b> de quem apresenta.',
      antes: function () { abaInsp('slide') } },
    { alvo: '#bMestre', tit: 'Slide mestre', txt: 'O que você quer em <b>todos</b> os slides (logo, rodapé, número da página, fundo) vai no slide mestre. Clique em <b>Slide mestre</b>.', clique: true,
      antes: function () { if (EA.Ed.mestre) EA.Ed.fechaMestre() } },
    { alvo: '#host', tit: 'Mexendo no mestre', txt: 'Este palco agora é o mestre: ponha texto, forma ou imagem como num slide comum. Tudo aparece atrás das peças de cada slide. Num texto, <b>{n}</b> vira o número do slide.',
      dica: 'Num slide que não deve ter o mestre, desmarque <b>Mostrar o slide mestre</b> na aba Slide.', antes: function () { if (!EA.Ed.mestre) EA.Ed.abreMestre() } },
    { alvo: '#bMestre', tit: 'Voltar', txt: 'Clique em <b>Voltar aos slides</b>.', clique: true, antes: function () { if (!EA.Ed.mestre) EA.Ed.abreMestre() } },
    { alvo: '.ed-inserir', tit: 'Tudo o que dá para pôr no slide', txt: 'Esta barra tem tudo: <b>Formas</b>, <b>Ícones</b>, <b>Elementos</b> (gráficos, telas, interativos, mapas), <b>Personagens</b>, <b>Efeitos</b>, <b>Mídia</b> (suas imagens, vídeos e áudios), <b>Gravar</b> (tela e câmera) e <b>Sons</b>.',
      antes: function () { EA.Paineis.fecha(); if (EA.Ed.mestre) EA.Ed.fechaMestre() } },
    { alvo: '[data-painel="elementos"]', tit: 'Elementos', txt: 'Dá uma olhada: clique em <b>Elementos</b>.', clique: true, antes: function () { EA.Paineis.fecha() } },
    { alvo: '#painel', tit: 'Elementos prontos', txt: 'Separados por abinhas: cartões, telas de app e site, conversas, gráficos que obedecem ao número, mapas, interativos que andam a cada clique… Clique num para pôr no slide quando quiser.',
      antes: function () { var p = $('#painel'); if (!p || p.hidden) EA.Paineis.abre('elementos') }, reabre: 'elementos' },
    { alvo: '[data-painel="personagens"]', tit: 'Personagens', txt: 'Agora clique em <b>Personagens</b>.', clique: true, antes: function () { EA.Paineis.fecha() } },
    { alvo: '#painel', tit: 'Pessoas e turma', txt: 'Fotos de pessoas, a turma desenhada (com várias poses) e personagens de jogo. Cada abinha tem um tipo; não precisa conhecer todas agora.',
      antes: function () { var p = $('#painel'); if (!p || p.hidden) EA.Paineis.abre('personagens') }, reabre: 'personagens' },
    { alvo: '#bTempo', tit: 'Linha do tempo', txt: 'Para animações com caminho: marque instantes e a peça anda, cresce, gira ou some entre eles.', antes: function () { EA.Paineis.fecha() } },
    { alvo: '#bVideo', tit: 'Editar vídeo', txt: 'Com um vídeo escolhido no slide, corta o começo, o fim ou um trecho do meio, sem estragar o original.' },
    { alvo: function () { return [$('#bImagem'), $('#bExportar')] }, tit: 'Exportar', txt: '<b>Exportar imagem</b> = o slide em PNG bem grande. <b>Exportar animado</b> = GIF ou MP4 com as animações. <b>Exportar HTML</b> = um arquivo só, que abre em qualquer navegador, sem internet.' },
    { alvo: function () { return [$('#bMeus'), $('#bSalvar')] }, tit: 'Guardar e abrir', txt: 'Tudo se salva sozinho neste navegador (<b>Materiais</b>). <b>Salvar arquivo</b> faz uma cópia .aulao. <b>Abrir</b> aceita .aulao e também .pptx do PowerPoint ou Google Slides.' },
    { alvo: '#bApr', tit: 'Apresentar', txt: 'Por fim, <b>Apresentar</b> (ou F5). Setas ou clique avançam. Na apresentação: <b>L</b> laser, <b>C</b> caneta, <b>H</b> holofote, <b>N</b> notas, <b>F</b> tela cheia.',
      dica: 'Pronto! Para rever este passeio, é só clicar em <b>Tutorial</b> lá em cima.', fim: true }
  ];

  var css = '.tu-recorte{position:fixed;z-index:9000;border-radius:12px;box-shadow:0 0 0 9999px rgba(14,24,44,.55);pointer-events:none;transition:left .6s cubic-bezier(.16,1,.3,1),top .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1),height .6s cubic-bezier(.16,1,.3,1),opacity .4s}' +
    '.tu-recorte.ponto{left:50%!important;top:42%!important;width:0!important;height:0!important}' +
    '.tu-holo{position:fixed;z-index:9001;border-radius:10px;outline:3px solid #F2B632;outline-offset:3px;pointer-events:none;transition:left .6s cubic-bezier(.16,1,.3,1),top .6s cubic-bezier(.16,1,.3,1),width .6s cubic-bezier(.16,1,.3,1),height .6s cubic-bezier(.16,1,.3,1);animation:tuPulso 1.6s infinite}' +
    '@keyframes tuPulso{50%{outline-offset:7px}}' +
    '.tu-balao{position:fixed;z-index:9002;width:360px;max-width:calc(100vw - 24px);background:#fff;border:3px solid #16294A;border-radius:14px;box-shadow:5px 5px 0 #16294A;padding:22px 14px 12px 68px;font:14.5px/1.45 "Segoe UI",system-ui,Arial,sans-serif;color:#16294A;transition:top .7s cubic-bezier(.16,1,.3,1),left .7s cubic-bezier(.16,1,.3,1)}' +
    '.tu-masc{position:absolute;left:12px;top:14px;width:44px;height:44px;border-radius:12px;background:#0064e0;display:grid;place-items:center;animation:tuBoing 1.2s ease-in-out infinite}.tu-masc svg{width:26px;height:26px;color:#fff}@keyframes tuBoing{50%{transform:translateY(-5px)}}' +
    '.tu-balao b.tu-tit{display:block;font-size:15.5px;margin-bottom:3px}.tu-balao p{margin:0 0 8px;color:#3A4D6B}.tu-balao p b,.tu-dica b{color:#16294A}' +
    '.tu-dica{background:#FFF4D6;border-radius:8px;padding:6px 8px;font-size:13px;color:#5E4300}' +
    '.tu-ctrl{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px}.tu-ctrl small{color:#64748B}.tu-ctrl span{display:flex;gap:6px;align-items:center}' +
    '.tu-btn{padding:6px 11px;border-radius:9px;border:2px solid #16294A;background:#2F6FD6;color:#fff;font:800 13px "Segoe UI",system-ui,sans-serif;cursor:pointer;box-shadow:2px 2px 0 #16294A}.tu-btn.sec{background:#fff;color:#16294A}' +
    '.tu-clique{font-size:12.5px;font-weight:700;color:#9a6a00}' +
    '.tu-oculto{display:none!important}' +
    '.tu-sair{position:absolute;top:4px;right:8px;border:0;background:none;color:#64748B;cursor:pointer;font-size:12px}';
  var k = -1, el = {}, relogio = null, ouvindo = false, ativo = false, comecando = false, treinoId = null, sumiuDesde = 0, jaFeito = false;

  function monta() {
    if (!$('#tuCss')) { var st = document.createElement('style'); st.id = 'tuCss'; st.textContent = css; document.head.appendChild(st) }
    el.rec = EA.el('div', 'tu-recorte'); el.holo = EA.el('div', 'tu-holo'); el.bal = EA.el('div', 'tu-balao');
    document.body.appendChild(el.rec); document.body.appendChild(el.holo); document.body.appendChild(el.bal);
  }
  function alvoDe(p) {
    if (!p || !p.alvo) return null;
    var a = typeof p.alvo === 'function' ? p.alvo() : $(p.alvo);
    if (Array.isArray(a)) { a = a.filter(function (x) { return x && x.offsetParent }); return a.length ? a : null }
    return a && a.offsetParent !== null ? a : null;
  }
  function caixa(a) {
    var l = Array.isArray(a) ? a : [a], r = null;
    l.forEach(function (x) { var q = x.getBoundingClientRect(); r = r ? { left: Math.min(r.left, q.left), top: Math.min(r.top, q.top), right: Math.max(r.right, q.right), bottom: Math.max(r.bottom, q.bottom) } : { left: q.left, top: q.top, right: q.right, bottom: q.bottom } });
    return r;
  }
  function contem(a, t) { return (Array.isArray(a) ? a : [a]).some(function (x) { return x.contains(t) }) }
  function posiciona() {
    if (!ativo) return;
    var p = PASSOS[k], a = alvoDe(p), W = innerWidth, H = innerHeight, bw = Math.min(360, W - 24), bh = el.bal.offsetHeight;
    if (!a) {
      el.rec.classList.add('ponto'); el.holo.style.opacity = 0;
      el.bal.style.left = (W - bw) / 2 + 'px'; el.bal.style.top = Math.max(12, (H - bh) / 2) + 'px'; return;
    }
    var r = caixa(a), m = 6;
    el.rec.classList.remove('ponto'); el.holo.style.opacity = 1;
    [el.rec, el.holo].forEach(function (d) { d.style.left = r.left - m + 'px'; d.style.top = r.top - m + 'px'; d.style.width = r.right - r.left + 2 * m + 'px'; d.style.height = r.bottom - r.top + 2 * m + 'px' });
    /* balão: do lado com mais espaço (direita, esquerda, embaixo, em cima) */
    var x, y, g = 18;
    if (W - r.right - g >= bw) { x = r.right + g; y = r.top }
    else if (r.left - g >= bw) { x = r.left - g - bw; y = r.top }
    else if (H - r.bottom - g >= bh) { x = r.left; y = r.bottom + g }
    else { x = r.left; y = r.top - g - bh }
    x = Math.max(12, Math.min(W - bw - 12, x)); y = Math.max(12, Math.min(H - bh - 12, y));
    el.bal.style.left = x + 'px'; el.bal.style.top = y + 'px';
  }
  function desenha() {
    var p = PASSOS[k], espera = p.clique || (p.cond && !jaFeito);
    el.bal.innerHTML = '<button class="tu-sair" data-t="sair">Sair do tutorial ✕</button><div class="tu-masc">' + EA.ic('presentation') + '</div>' +
      '<b class="tu-tit">' + p.tit + '</b><p>' + p.txt + '</p>' + (p.dica ? '<div class="tu-dica">💡 ' + p.dica + '</div>' : '') +
      '<div class="tu-ctrl"><small>Passo ' + (k + 1) + ' de ' + PASSOS.length + '</small><span>' + (k > 0 ? '<button class="tu-btn sec" data-t="volta">◀</button>' : '') +
      (espera ? '<em class="tu-clique">' + (p.clique ? '👆 clique no destaque' : '👆 faça no destaque') + '</em><button class="tu-btn sec" data-t="vai" title="Pular este passo">Pular</button>' : '<button class="tu-btn" data-t="vai">' + (p.fim ? 'Concluir 🎉' : 'Próximo ▶') + '</button>') + '</span></div>';
  }
  function vai(n) {
    if (n >= PASSOS.length) return termina();
    k = Math.max(0, n);
    var p = PASSOS[k];
    try { if (p.antes) p.antes() } catch (e) { console.warn('tutorial', e) }
    /* voltando com ◀ para um passo já feito, ele não pula sozinho para a frente de novo */
    jaFeito = false; if (p.cond) try { jaFeito = !!p.cond() } catch (e) { }
    desenha();
    setTimeout(function () { var a = alvoDe(p); if (a && !Array.isArray(a) && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' }); posiciona() }, 60);
  }
  function clique(ev) {
    if (!ativo) return;
    var t = ev.target.closest && ev.target.closest('[data-t]');
    if (t && el.bal.contains(t)) {
      ev.preventDefault(); ev.stopPropagation();
      if (t.dataset.t === 'sair') return termina();
      if (t.dataset.t === 'volta') return vai(k - 1);
      if (t.dataset.t === 'vai') return vai(k + 1);
      return;
    }
    var p = PASSOS[k];
    if (p.clique) { var a = alvoDe(p); if (a && contem(a, ev.target)) { var eu = k; setTimeout(function () { if (k === eu) vai(k + 1) }, 350) } }
  }
  function tick() {
    if (!ativo) return;
    /* trocou de material (Materiais, Abrir…): o passeio acaba, para não mexer no material de verdade */
    if (!EA.projetoAtual || EA.projetoAtual.id !== treinoId) return termina();
    /* apresentação ou janela por cima (Materiais, exportar…): o passeio se esconde até ela fechar */
    var coberto = !!document.querySelector('.apresenta, .ed-modal');
    ['rec', 'holo', 'bal'].forEach(function (n) { if (el[n]) el[n].classList.toggle('tu-oculto', coberto) });
    if (coberto) return;
    var p = PASSOS[k];
    /* fechou o painel que o passo mostra: depois de um instante ele abre de novo */
    if (p.reabre) { if (alvoDe(p)) sumiuDesde = 0; else if (!sumiuDesde) sumiuDesde = Date.now(); else if (Date.now() - sumiuDesde > 1500) { sumiuDesde = 0; EA.Paineis.abre(p.reabre) } }
    if (p.cond && !jaFeito) { var ok = false; try { ok = p.cond() } catch (e) { } if (ok) { var eu = k; setTimeout(function () { if (k === eu) vai(k + 1) }, 500); p = null } }
    posiciona();
  }
  function termina() {
    ativo = false; comecando = false; clearInterval(relogio); removeEventListener('resize', posiciona);
    ['rec', 'holo', 'bal'].forEach(function (n) { if (el[n]) el[n].remove() }); el = {};
    document.removeEventListener('click', clique, true);
    ouvindo = false;
  }
  function inicia() {
    if (comecando) return;
    if (ativo) termina();
    comecando = true;
    var cap = EA.MODELOS.find(function (m) { return m.id === 'capa' });
    /* o mesmo material de treino serve a cada vez (recomeça do zero), para não juntar vários na lista de Materiais */
    var ant = (EA.Guardar.lista ? EA.Guardar.lista() : Promise.resolve([])).catch(function () { return [] });
    ant.then(function (l) {
      var velho = (l || []).find(function (m) { return m.titulo === 'Treino do tutorial' && m.slides.length <= 2 });   /* com mais slides virou trabalho de verdade: fica */
      var p = { id: velho ? velho.id : EA.uid(), titulo: 'Treino do tutorial', tema: (EA.projetoAtual && EA.projetoAtual.tema) || 'aulao', slides: [cap.f()], midia: {}, mudado: Date.now() };
      /* guarda já: o carrega sozinho só grava quando algo muda, e o treino velho ficaria no lugar */
      EA.Guardar.salva(p).catch(function () { }).then(function () { EA.carrega(p); treinoId = p.id; comecando = false; comeca() });
    });
  }
  function comeca() {
    ativo = true; monta();
    if (!ouvindo) { document.addEventListener('click', clique, true); ouvindo = true }
    relogio = setInterval(tick, 300);
    addEventListener('resize', posiciona);
    vai(0);
  }
  EA.Tutorial = { inicia: inicia, termina: termina, passos: PASSOS, ativo: function () { return ativo }, passo: function () { return k } };
})();
