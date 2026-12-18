/* 23/11: "Efeitos de texto" — qualquer texto da aba Texto ganha efeitos (sem limite), no painel Design, logo
   depois do tamanho. Substituem os elementos que eram só texto animado (Palavras explicadas, Frase com palavra
   trocando, Texto decifrado; e a palavra circulada da Lista de checagem), e trazem os novos do lab de 22/11.
   Guardado em o.props.efeitos = [{ tipo, palavra?, cor?, ... }]. O texto do material (props.html) nunca é mexido:
   os enfeites entram só no desenho (EA.TextoFx.html), e saem quando a pessoa vai editar o texto.
   - No editor e nas miniaturas: o enfeite aparece pronto (marca-texto, círculo, palavra esticada, sublinhado).
   - Na apresentação: cada efeito toca quando o texto aparece (EA.tocaEntrada chama EA.TextoFx.toca).
     "Palavra trocando" e "Texto decifrado" andam por clique: entram na fila do slide (Anda no clique), como os
     interativos, pela vida EA.HF.vidas.tfx. */
(function () {
  var EA = window.EA, esc = EA.esc;
  var CIRCULO = 'M10 24 C 6 9, 40 3, 64 5 C 90 7, 99 16, 94 27 C 88 37, 48 39, 24 35 C 6 31, 1 20, 16 11';
  var SINAIS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&$@*+?';

  /* cada tipo: nome, palavra (precisa escolher uma palavra do texto: true / 'opcional'), cor padrão, passos (anda por clique) */
  var TIPOS = {
    marca: { nome: 'Marca-texto', palavra: true, cor: '#fde047', nota: 'Um marca-texto amarelo passa por trás da palavra.' },
    circula: { nome: 'Palavra circulada', palavra: true, cor: '#e11d48', nota: 'Um círculo desenhado à mão aparece em volta da palavra.' },
    estica: { nome: 'Palavra que estica', palavra: true, cor: '#16a34a', nota: 'As letras da palavra se afastam e ela muda de cor.' },
    explica: { nome: 'Palavras explicadas', itens: true, cor: '#2563eb', nota: 'As palavras ficam sublinhadas; clicar numa delas abre a explicação num balãozinho.' },
    troca: { nome: 'Palavra trocando', palavra: true, outras: true, cor: '#7c3aed', passos: true, nota: 'Cada clique troca a palavra pela próxima da lista, com as letras pulando. Depois da última, volta à primeira.' },
    decifra: { nome: 'Texto decifrado', palavra: 'opcional', cor: '#0f766e', passos: true, nota: 'O texto (ou só a palavra) fica embaralhado, com letras trocando. Um clique decifra, letra por letra.' },
    onda: { nome: 'Letras em onda', nota: 'As letras sobem e descem, como uma onda, sem parar.' },
    cai: { nome: 'Letras caindo', nota: 'As letras caem uma por uma e quicam no lugar quando o texto aparece.' },
    contorno: { nome: 'Escrever o contorno', cor: '', nota: 'O contorno das letras se desenha da esquerda para a direita e depois o texto se pinta.' }
  };
  var ORDEM = ['marca', 'circula', 'estica', 'explica', 'troca', 'decifra', 'onda', 'cai', 'contorno'];

  function lista(p) { return (p && p.efeitos || []).filter(function (f) { return f && TIPOS[f.tipo] }) }
  function temPassos(o) { return o && o.tipo === 'texto' && lista(o.props).some(function (f) { return TIPOS[f.tipo].passos }) }
  function semTag(s) { return String(s || '').replace(/<[^>]+>/g, '') }

  /* embrulha a 1ª vez que a palavra aparece no texto (só fora das marcas de HTML; maiúscula/minúscula tanto faz) */
  function embrulha(html, palavra, abre, fecha) {
    var alvo = esc(String(palavra || '').trim()); if (!alvo) return { html: html, achou: false };
    var partes = String(html).split(/(<[^>]*>)/), achou = false, re = new RegExp(alvo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    for (var i = 0; i < partes.length && !achou; i++) {
      if (!partes[i] || partes[i].charAt(0) === '<') continue;
      var m = re.exec(partes[i]); if (!m) continue;
      partes[i] = partes[i].slice(0, m.index) + abre + m[0] + fecha + partes[i].slice(m.index + m[0].length);
      achou = true;
    }
    return { html: partes.join(''), achou: achou };
  }

  /* o desenho do texto com os enfeites (editor, miniatura, apresentação e HTML exportado) */
  function html(p) {
    var h = p.html == null ? '' : String(p.html), fx = lista(p);
    if (!fx.length) return h;
    fx.forEach(function (f, i) {
      var t = TIPOS[f.tipo], cor = esc(f.cor || t.cor || ''), r;
      if (f.tipo === 'marca') r = embrulha(h, f.palavra, '<span class="tfx-marca" data-fx="' + i + '" style="--tc:' + cor + '">', '</span>');
      else if (f.tipo === 'circula') r = embrulha(h, f.palavra, '<span class="tfx-circ" data-fx="' + i + '" style="--tc:' + cor + '">', '<svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="' + CIRCULO + '"/></svg></span>');
      else if (f.tipo === 'estica') r = embrulha(h, f.palavra, '<span class="tfx-estica" data-fx="' + i + '" style="--tc:' + cor + '">', '</span>');
      else if (f.tipo === 'troca') r = embrulha(h, f.palavra, '<span class="tfx-troca" data-fx="' + i + '" style="--tc:' + cor + '">', '</span>');
      else if (f.tipo === 'decifra' && String(f.palavra || '').trim()) r = embrulha(h, f.palavra, '<span class="tfx-dec" data-fx="' + i + '" style="--tc:' + cor + '">', '</span>');
      else if (f.tipo === 'explica') {
        (f.itens || []).forEach(function (q) {
          if (!q || !String(q.p || '').trim()) return;
          var rr = embrulha(h, q.p, '<span class="tfx-exp" data-fx="' + i + '" data-d="' + esc(q.d || '') + '" style="--tc:' + cor + '">', '</span>');
          h = rr.html;
        });
      }
      if (r) h = r.html;
    });
    return h;
  }
  /* classes e atributos do texto inteiro (onda, contorno, decifrar tudo, passos) */
  function atributos(o) {
    var fx = lista(o.props); if (!fx.length) return '';
    var cls = fx.map(function (f) { return ' tfx-t-' + f.tipo }).join('');
    return ' data-tfx="' + esc(cls.trim()) + '"' + (temPassos(o) ? ' data-hf="tfx"' : '');
  }

  /* ---------- na apresentação ---------- */
  /* troca cada letra de um nó por <i>; guarda para não repetir */
  function letras(raiz) {
    if (raiz._tfxLetras) return raiz._tfxLetras;
    var ls = [];
    (function anda(n) {
      [].slice.call(n.childNodes).forEach(function (f) {
        if (f.nodeType === 3) {
          if (!f.nodeValue) return;
          var fr = document.createDocumentFragment();
          /* cada palavra fica inteira numa caixa: a linha só quebra nos espaços, como no editor */
          f.nodeValue.split(/(\s+)/).forEach(function (pal) {
            if (!pal) return;
            if (/^\s+$/.test(pal)) { fr.appendChild(document.createTextNode(pal)); return }
            var cx = document.createElement('span'); cx.style.cssText = 'display:inline-block;white-space:nowrap';
            pal.split('').forEach(function (ch) { var s = document.createElement('i'); s.className = 'tfx-l'; s.textContent = ch; cx.appendChild(s); ls.push(s) });
            fr.appendChild(cx);
          });
          n.replaceChild(fr, f);
        } else if (f.nodeType === 1 && f.tagName !== 'svg' && !f.classList.contains('tfx-troca') && !f.classList.contains('hf-passos')) anda(f);
      });
    })(raiz);
    raiz._tfxLetras = ls;
    return ls;
  }
  function vivo(el) { return el.isConnected && !el.closest('[data-saiu]') }
  function balao(span) {
    var b = document.querySelector('.tfx-balao');
    if (b && b._de === span) { b.remove(); return }
    if (b) b.remove();
    b = document.createElement('div'); b.className = 'tfx-balao'; b.textContent = span.dataset.d || ''; b._de = span;
    var raiz = span.closest('.apresenta') || document.body; raiz.appendChild(b);
    var r = span.getBoundingClientRect(), rr = raiz.getBoundingClientRect();
    b.style.left = Math.max(8, Math.min(rr.width - b.offsetWidth - 8, r.left - rr.left + r.width / 2 - b.offsetWidth / 2)) + 'px';
    b.style.top = (r.bottom - rr.top + 10) + 'px';
    b.style.setProperty('--tc', getComputedStyle(span).getPropertyValue('--tc'));
    /* o balão some junto quando o slide troca */
    var vigia = setInterval(function () { if (!b.isConnected || !span.isConnected || span.closest('[data-saiu]')) { clearInterval(vigia); b.remove() } }, 300);
    setTimeout(function () { document.addEventListener('pointerdown', function fora(ev) { if (!b.contains(ev.target)) { b.remove(); document.removeEventListener('pointerdown', fora, true) } }, true) }, 0);
  }
  function toca(e, o, atraso) {
    var fx = lista(o.props); if (!fx.length) return;
    var t = e.querySelector('.ob-texto'); if (!t) return;
    var ms = Math.max(0, (atraso || 0) * 1000) + 250;
    /* palavras explicadas: liga uma vez */
    if (!t._tfxExp) { t._tfxExp = true; [].forEach.call(t.querySelectorAll('.tfx-exp'), function (s) { s.addEventListener('click', function (ev) { ev.stopPropagation(); balao(s) }) }) }
    [].forEach.call(t.querySelectorAll('.tfx-marca,.tfx-circ,.tfx-estica'), function (s) { s.classList.remove('vai'); setTimeout(function () { if (vivo(t)) s.classList.add('vai') }, ms + 150) });
    fx.forEach(function (f) {
      if (f.tipo === 'onda') { letras(t).forEach(function (l, k) { l.style.animationDelay = (k * .06) + 's' }); t.classList.add('tfx-onda-vai') }
      else if (f.tipo === 'cai') {
        letras(t).forEach(function (l, k) { if (l.animate) l.animate([{ transform: 'translateY(-1.6em) rotate(-12deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 600, delay: ms + k * 40, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' }) });
      }
      else if (f.tipo === 'contorno' && t.animate) {
        var cor = getComputedStyle(t).color, tr = f.cor || cor;
        t.animate([{ color: 'transparent', webkitTextStroke: '1.5px ' + tr, clipPath: 'inset(0 100% 0 0)' }, { color: 'transparent', webkitTextStroke: '1.5px ' + tr, clipPath: 'inset(0 0 0 0)', offset: .65 }, { color: cor, webkitTextStroke: '0px ' + tr, clipPath: 'inset(0 0 0 0)' }], { duration: 2200, delay: ms, easing: 'ease-in-out', fill: 'backwards' });
      }
    });
  }

  /* vida dos efeitos que andam por clique (palavra trocando, texto decifrado): fila do slide + clique no texto */
  if (EA.HF) EA.HF.vidas.tfx = function (t) {
    var w = t.closest('.ob'), o = null, P = EA.projetoAtual;
    (P && P.slides || []).some(function (s) { return (s.objs || []).some(function (x) { if (w && x.id === w.dataset.id) { o = x; return true } }) });
    if (!o) return;
    var fx = lista(o.props), passos = [], ind = EA.HF.passos(t), at = 0;
    fx.forEach(function (f, i) {
      if (f.tipo === 'decifra') {
        var alvo = t.querySelector('.tfx-dec[data-fx="' + i + '"]') || t, ls = letras(alvo).filter(function (l) { return /\S/.test(l.textContent) && l.textContent !== ' ' }), rel = null, fase = 0, t0 = 0;
        ls.forEach(function (l) { l.dataset.c = l.textContent; l.classList.add('tfx-dc') });
        function sorteia(l) { l.textContent = SINAIS[Math.floor(Math.random() * SINAIS.length)] }
        function roda() {
          clearInterval(rel);
          rel = setInterval(function () {
            if (!vivo(t)) { clearInterval(rel); rel = null; return }
            var agora = performance.now(), falta = 0;
            ls.forEach(function (l, k) {
              if (l.classList.contains('ok')) return;
              if (fase && agora - t0 > 260 + k * 60) { l.textContent = l.dataset.c; l.classList.add('ok'); return }
              falta++; if (Math.random() < (fase ? .9 : .3)) sorteia(l);
            });
            if (fase && !falta) { clearInterval(rel); rel = null }
          }, 55);
        }
        var d = { ini: function () { fase = 0; ls.forEach(function (l) { l.classList.remove('ok'); sorteia(l) }); roda() }, anda: function () { fase = 1; t0 = performance.now(); roda() }, n: 1 };
        passos.push(d);
      } else if (f.tipo === 'troca') {
        var sp = t.querySelector('.tfx-troca[data-fx="' + i + '"]'); if (!sp) return;
        var ws = [sp.textContent].concat(String(f.outras || '').split('\n').map(function (x) { return x.trim() }).filter(Boolean)); if (ws.length < 2) return;
        var g = document.createElement('span'); g.className = 'tfx-tg';
        g.innerHTML = ws.map(function (x, k) { return '<span class="tfx-tw' + (k ? '' : ' on') + '">' + x.split('').map(function (ch, l) { return '<b style="--l:' + l + '">' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</b>' }).join('') + '</span>' }).join('');
        sp.textContent = ''; sp.appendChild(g); sp.classList.add('vivo');
        var cur = 0, ns = g.children;
        function mostra(k) { [].forEach.call(ns, function (n, j) { n.classList.toggle('sai', j === cur && j !== k); n.classList.toggle('on', j === k) }); cur = k }
        passos.push({ ini: function () { [].forEach.call(ns, function (n) { n.classList.remove('sai') }); mostra(0) }, anda: function (k) { mostra(k) }, n: ws.length - 1 });
      }
    });
    var total = passos.reduce(function (s, p) { return s + p.n }, 0); if (!total) return;
    function inicio() { at = 0; passos.forEach(function (p) { p.ini() }); ind(0, total) }
    inicio();
    t.addEventListener('click', function (ev) {
      if (ev.target.closest('.tfx-exp')) return;
      EA.HF.para(ev);
      if (at >= total) { inicio(); return }
      var k = at, j = 0; while (j < passos.length && k >= passos[j].n) { k -= passos[j].n; j++ }
      at++; passos[j].anda(k + 1); ind(at, total);
    });
  };

  EA.TextoFx = { TIPOS: TIPOS, ORDEM: ORDEM, html: html, atributos: atributos, toca: toca, temPassos: temPassos, lista: lista, embrulha: embrulha };

  /* ---------- aparência ---------- */
  var css = '.tfx-marca{background-image:linear-gradient(var(--tc),var(--tc));background-repeat:no-repeat;background-position:0 88%;background-size:100% 42%;padding:0 .08em;border-radius:.12em;-webkit-box-decoration-break:clone;box-decoration-break:clone}' +
    '.apresenta .tfx-marca{background-size:0% 42%;transition:background-size .8s cubic-bezier(.4,0,.2,1)}.apresenta .tfx-marca.vai{background-size:100% 42%}' +
    '.tfx-circ{position:relative;display:inline-block}.tfx-circ svg{position:absolute;left:-.4em;top:-.3em;width:calc(100% + .8em);height:calc(100% + .6em);overflow:visible;pointer-events:none}' +
    '.tfx-circ path{fill:none;stroke:var(--tc);stroke-width:3.2;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:0;vector-effect:non-scaling-stroke}' +
    '.apresenta .tfx-circ path{stroke-dashoffset:1;transition:stroke-dashoffset .9s cubic-bezier(.6,0,.3,1)}.apresenta .tfx-circ.vai path{stroke-dashoffset:0}' +
    '.tfx-estica{display:inline-block;letter-spacing:.18em;color:var(--tc)}' +
    '.apresenta .tfx-estica{letter-spacing:inherit;color:inherit;transition:letter-spacing .8s cubic-bezier(.2,.9,.3,1.3),color .5s}.apresenta .tfx-estica.vai{letter-spacing:.18em;color:var(--tc)}' +
    '.tfx-exp{text-decoration:underline dotted var(--tc);text-decoration-thickness:.12em;text-underline-offset:.18em;color:var(--tc);font-weight:600}.apresenta .tfx-exp{cursor:pointer}' +
    '.tfx-balao{position:absolute;z-index:70;max-width:340px;padding:.7em .9em;background:#fff;color:#0f172a;border-radius:12px;box-shadow:0 10px 30px rgba(15,23,42,.22);border-top:4px solid var(--tc,#2563eb);font:500 17px/1.45 "Segoe UI",sans-serif;animation:tfxBalao .25s cubic-bezier(.3,1.4,.5,1)}' +
    '@keyframes tfxBalao{from{opacity:0;transform:translateY(-6px) scale(.96)}to{opacity:1;transform:none}}' +
    '.tfx-troca{color:var(--tc);font-weight:700}.tfx-troca.vivo{display:inline-block}' +
    '.tfx-tg{display:inline-grid;vertical-align:bottom;overflow:hidden;line-height:1.25}.tfx-tw{grid-area:1/1;white-space:nowrap;visibility:hidden}.tfx-tw.on,.tfx-tw.sai{visibility:visible}' +
    '.tfx-tw b{display:inline-block;font-weight:inherit}.tfx-tw.on b{animation:tfxEn .5s cubic-bezier(.2,1.4,.4,1) both;animation-delay:calc(var(--l)*.035s + .1s)}.tfx-tw.sai b{animation:tfxSai .3s cubic-bezier(.6,0,.8,.4) both;animation-delay:calc(var(--l)*.02s)}' +
    '@keyframes tfxEn{from{transform:translateY(105%) rotate(10deg);opacity:0}to{transform:none;opacity:1}}@keyframes tfxSai{from{transform:none;opacity:1}to{transform:translateY(-105%) rotate(-8deg);opacity:0}}' +
    '.tfx-dec{color:var(--tc)}.tfx-l{font-style:normal;display:inline-block;white-space:pre}.tfx-dc{font-variant-numeric:tabular-nums}.tfx-dc:not(.ok){opacity:.75}' +
    '.tfx-onda-vai .tfx-l{animation:tfxOnda 1.4s ease-in-out infinite}@keyframes tfxOnda{0%,100%{transform:translateY(0)}50%{transform:translateY(-.25em)}}' +
    '.apresenta [data-hf=tfx]{cursor:pointer}';
  if (EA.HF && EA.HF.css) EA.HF.css(css);
  else { var s = document.createElement('style'); s.textContent = css; (document.head || document.documentElement).appendChild(s) }
})();
