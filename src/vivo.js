/* 23/11 (item 5 do lab de 22/11): "Personagem vivo" — só nos personagens desenhados (imagem com pers).
   Caixinha na aba Animação, desmarcada por padrão. Ligada (o.props.vivo = { fala, lado, som, poses: [...] }):
   - respira de leve enquanto está na tela e dá um pulinho quando aparece;
   - fala num balão que vai sendo digitado (fala de quando aparece);
   - poses que trocam a cada clique (opcional): cada clique da fila do slide (Anda no clique) ou em cima dele troca para a
     próxima pose da lista, com pulinho e a fala dela. As poses guardam o próprio arquivo (src) para o HTML exportado. */
(function () {
  var EA = window.EA, esc = EA.esc;
  function poses(p) { return (p && p.vivo && p.vivo.poses || []).filter(function (q) { return q && q.src }) }
  /* 16/12: ponto fixo de cada pose (as pernas), em fração da imagem; vem do catálogo dos desenhados */
  EA.ancora = function (src) {
    var l = window.EA_DESENHADOS || [];
    for (var i = 0; i < l.length; i++) for (var j = 0; j < l[i].poses.length; j++) { var q = l[i].poses[j]; if (q.src === src) return q.ax == null ? null : { x: q.ax, y: q.ay } }
    return null;
  };
  /* quanto empurrar o desenho (em % da peça) para as pernas da pose ficarem onde estavam as da primeira */
  function ajuste(base, src) { var a = EA.ancora(base), b = EA.ancora(src); return a && b ? ((a.x - b.x) * 100).toFixed(2) + '% ' + ((a.y - b.y) * 100).toFixed(2) + '%' : '' }
  function temPassos(o) { return !!(o && o.tipo === 'imagem' && o.props && o.props.vivo && poses(o.props).length) }
  /* o desenho do personagem com o balão e o que a vida precisa (só quando ligado) */
  function embrulha(img, p) {
    var v = p.vivo; if (!v) return img;
    var dados = { fala: v.fala || '', som: !!v.som, poses: poses(p).map(function (q) { return { src: EA.url(q.src), fala: q.fala || '', tr: ajuste(p.src, q.src) } }) };
    return '<div class="ob-preenche pv-vivo lado-' + esc(v.lado || 'cima') + '" data-hf="pvivo" data-vivo="' + esc(JSON.stringify(dados)) + '">' +
      img.replace('class="ob-preenche"', 'class="ob-preenche pv-img"').replace('object-fit:' + (p.ajuste || 'contain') + ';', 'object-fit:contain;object-position:50% 100%;') +
      '<div class="pv-balao">' + esc(v.fala || '') + '</div></div>';
  }
  function vivo(el) { return el.isConnected && !el.closest('[data-saiu]') }
  if (EA.HF) EA.HF.vidas.pvivo = function (el) {
    var d = {}; try { d = JSON.parse(el.dataset.vivo || '{}') } catch (e) { }
    var img = el.querySelector('.pv-img'), bal = el.querySelector('.pv-balao'), ps = d.poses || [], at = 0, tDig = null, src0 = img && img.getAttribute('src');
    var ind = ps.length ? EA.HF.passos(el) : null;
    if (!ps.length) el._hfFim = true;
    bal.textContent = '';
    function pulo() { if (!img) return; img.classList.remove('pv-pulo'); void img.offsetWidth; img.classList.add('pv-pulo') }
    function diga(t) {
      clearInterval(tDig); bal.textContent = ''; bal.classList.toggle('on', !!t); if (!t) return;
      var k = 0;
      tDig = setInterval(function () {
        if (!vivo(el)) { clearInterval(tDig); return }
        bal.textContent = t.slice(0, ++k);
        if (d.som && k % 3 === 0 && EA.Som) EA.Som.tocar('digitar');
        if (k >= t.length) clearInterval(tDig);
      }, 34);
    }
    function inicio() { at = 0; if (img && src0) { img.setAttribute('src', src0); img.style.translate = '' } if (ind) ind(0, ps.length) }
    inicio();
    /* quando aparece (quem entra no clique nasce escondido): pulinho e a fala */
    var apareceu = false;
    (function olha() {
      if (!vivo(el)) return;
      var w = el.closest('.ob') || el;
      if (getComputedStyle(w).visibility === 'hidden') return setTimeout(olha, 120);
      if (!apareceu) { apareceu = true; setTimeout(function () { if (vivo(el)) { pulo(); diga(d.fala) } }, 200) }
    })();
    if (!ps.length) return;
    el.addEventListener('click', function (ev) {
      EA.HF.para(ev);
      if (at >= ps.length) { inicio(); pulo(); diga(d.fala); return }
      var q = ps[at++]; img.setAttribute('src', q.src); img.style.translate = q.tr || ''; pulo(); diga(q.fala); ind(at, ps.length);
    });
  };
  EA.PersVivo = { embrulha: embrulha, temPassos: temPassos, poses: poses };
  var css = '.pv-vivo{overflow:visible}.pv-img{transform-origin:50% 100%}' +
    '.apresenta .pv-img{animation:pvRespira 3.2s ease-in-out infinite}@keyframes pvRespira{50%{transform:scale(1.014,.986)}}' +
    '.apresenta .pv-img.pv-pulo{animation:pvPulo .5s cubic-bezier(.3,1.5,.5,1),pvRespira 3.2s .5s ease-in-out infinite}' +
    '@keyframes pvPulo{0%{transform:none}30%{transform:scale(1.08,.9)}60%{transform:translateY(-7%) scale(.96,1.05)}100%{transform:none}}' +
    '.pv-balao{position:absolute;z-index:5;max-width:min(420px,160%);width:max-content;background:#fff;color:#1c2b33;border-radius:18px;padding:.6em .85em;font:500 20px/1.4 "Segoe UI",sans-serif;box-shadow:0 6px 18px rgba(15,23,42,.16);pointer-events:none}' +
    '.pv-balao:empty{display:none}.pv-balao::after{content:"";position:absolute;border:11px solid transparent}' +
    '.lado-cima .pv-balao{left:50%;bottom:calc(100% + 16px);transform:translateX(-50%)}.lado-cima .pv-balao::after{left:50%;margin-left:-11px;top:100%;border-top:14px solid #fff;border-bottom:0}' +
    '.lado-esquerda .pv-balao{right:72%;top:2%}.lado-esquerda .pv-balao::after{right:18px;top:100%;border-top:14px solid #fff;border-bottom:0}' +
    '.lado-direita .pv-balao{left:72%;top:2%}.lado-direita .pv-balao::after{left:18px;top:100%;border-top:14px solid #fff;border-bottom:0}' +
    '.apresenta .pv-vivo{cursor:pointer}';
  if (EA.HF && EA.HF.css) EA.HF.css(css); else { var s = document.createElement('style'); s.textContent = css; document.head.appendChild(s) }
})();
