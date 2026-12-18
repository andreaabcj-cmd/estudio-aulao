/* 23/11 (item 8 do lab de 22/11): "Mapa da aula" — o slide vira um mapa; a câmera passeia de peça em peça.
   s.mapa = { trilha (padrão sim), corTrilha, volta (padrão sim: no fim volta à visão geral) }; cada peça com o.parada = N
   é a N-ésima parada: no clique N (fila do slide, junto com o que entra nesse clique) a câmera voa até ela.
   A trilha pontilhada liga as paradas na ordem e acompanha quando as peças mudam de lugar. */
(function () {
  var EA = window.EA;
  function paradas(s) { return (s.objs || []).filter(function (o) { return o.parada > 0 }).sort(function (a, b) { return a.parada - b.parada }) }
  /* trilha pontilhada (SVG) por baixo das peças */
  function trilha(el, s) {
    if (!el) return;
    [].forEach.call(el.querySelectorAll(':scope > .ma-trilha'), function (x) { x.remove() });
    if (!s || !s.mapa || s.mapa.trilha === false) return;
    var ps = paradas(s); if (ps.length < 2) return;
    var d = EA.dimSlide(s), pts = ps.map(function (o) { return [o.x + o.w / 2, o.y + o.h / 2] }), cam = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2; cam += ' C ' + mx + ' ' + a[1] + ',' + mx + ' ' + b[1] + ',' + b[0] + ' ' + b[1] }
    var sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    sv.setAttribute('class', 'ma-trilha'); sv.setAttribute('viewBox', '0 0 ' + d.w + ' ' + d.h);
    sv.style.cssText = 'position:absolute;left:0;top:0;width:' + d.w + 'px;height:' + d.h + 'px;pointer-events:none;overflow:visible';
    sv.innerHTML = '<path d="' + cam + '" fill="none" stroke="' + EA.esc(s.mapa.corTrilha || '#94a3b8') + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 16" opacity=".9"/>';
    var ref = el.querySelector(':scope > canvas.fv-part') || el.querySelector(':scope > .fv-img');
    el.insertBefore(sv, ref ? ref.nextSibling : el.firstChild);
  }
  /* para onde a câmera olha: a peça ocupando uns 72% da tela, no meio (null = visão geral) */
  function alvo(s, o) {
    if (!o) return 'none';
    var d = EA.dimSlide(s), k = Math.max(1, Math.min(d.w * .72 / o.w, d.h * .72 / o.h, 4)), cx = o.x + o.w / 2, cy = o.y + o.h / 2;
    return 'translate(' + Math.round(d.w / 2 - cx * k) + 'px,' + Math.round(d.h / 2 - cy * k) + 'px) scale(' + k.toFixed(3) + ')';
  }
  function voa(cam, s, o) {
    if (!cam || !cam.animate) return;
    var de = getComputedStyle(cam).transform, para = alvo(s, o);
    /* a transição de slide deixa uma animação parada no fim; sai para não brigar com a câmera */
    cam.getAnimations().forEach(function (a) { if (a.playState === 'finished' && !a._camera) a.cancel() });
    cam.style.transformOrigin = '0 0';
    var an = cam.animate([{ transform: de === 'none' ? 'none' : de }, { transform: para }], { duration: 1300, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards' });
    an._camera = true; cam.style.transform = para;
    /* no fim a animação sai e fica só o estilo: o navegador desenha de novo nítido na escala nova */
    an.finished.then(function () { an.cancel() }, function () { });
  }
  EA.MapaAula = { paradas: paradas, trilha: trilha, voa: voa };
})();
