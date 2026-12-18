/* hf_d.js (23/11, lab de ideias de 22/11 aprovado): Votação, Comemoração e Cronômetro de atividade.
   Votação — a sala participa.
   Dois formatos: nuvem de palavras (quem apresenta digita o que a turma fala; palavra repetida cresce) e ranking (clicar
   numa opção soma um voto; as barras se reorganizam sozinhas). Ganha vida só na apresentação; no Design fica parada,
   com palavras e barras de exemplo quando ainda não há nada. Não entra na fila de cliques do slide: votar é clicando nela. */
(function () {
  var EA = window.EA, HF = EA.HF, esc = HF.esc;
  var CORES = ['#2563eb', '#db2777', '#16a34a', '#ea580c', '#7c3aed', '#0891b2', '#ca8a04', '#dc2626'];
  var OPC_PAD = [{ t: 'Instagram', v: '' }, { t: 'WhatsApp', v: '' }, { t: 'Facebook', v: '' }, { t: 'TikTok', v: '' }];
  var EXEMPLO = ['preço', 'tempo', 'confiança', 'frete', 'preço', 'divulgação', 'tempo', 'preço', 'concorrência'];
  function tamPadrao(o, F, v) { if (o.props.tamTexto == null) { o.props.tamTexto = v; setTimeout(F.mostra, 0) } }
  function conta(lista) { var c = {}; lista.forEach(function (w) { w = String(w || '').trim().toLowerCase(); if (w) c[w] = (c[w] || 0) + 1 }); return c }
  function palavrasIniciais(p) { return String(p.inicio || '').split('\n') }
  function votosIniciais(p) { return (p.opcoes || OPC_PAD).filter(function (q) { return q && String(q.t || '').trim() }).map(function (q) { return { t: String(q.t).trim(), v: Math.max(0, parseInt(q.v, 10) || 0) } }) }

  /* nuvem: espiral a partir do meio; a maior palavra no centro. W/H = tamanho da área das palavras; fs0 = letra base */
  function arruma(cont, W, H, fs0) {
    var ps = Object.keys(cont).sort(function (a, b) { return cont[b] - cont[a] || a.localeCompare(b) }), mx = 1, ocup = [], out = [];
    ps.forEach(function (w) { mx = Math.max(mx, cont[w]) });
    ps.forEach(function (w, i) {
      var fs = fs0 * (0.9 + 1.9 * (cont[w] - 1) / Math.max(1, mx - 1 || 1)), wd, ht, pos = null;
      if (mx === 1) fs = fs0 * 1.2;
      for (var tenta = 0; tenta < 3 && !pos; tenta++) {
        wd = w.length * fs * .58 + fs * .5; ht = fs * 1.25;
        for (var t = 0; t < 900 && !pos; t++) {
          var ang = t * .45, raio = t * 1.1, x = W / 2 + Math.cos(ang) * raio * 1.45, y = H / 2 + Math.sin(ang) * raio * .85;
          var c = { l: x - wd / 2, r: x + wd / 2, t: y - ht / 2, b: y + ht / 2 };
          if (c.l < 4 || c.r > W - 4 || c.t < 4 || c.b > H - 4) continue;
          if (!ocup.some(function (o) { return !(c.r < o.l || c.l > o.r || c.b < o.t || c.t > o.b) })) pos = c;
        }
        if (!pos) fs *= .75;
      }
      if (!pos) return;
      ocup.push(pos); out.push({ w: w, x: (pos.l + pos.r) / 2, y: (pos.t + pos.b) / 2, fs: fs, cor: CORES[i % CORES.length], n: cont[w] });
    });
    return out;
  }
  function palavrasHtml(lista, exemplo) {
    return lista.map(function (q) { return '<span class="hfd-w' + (exemplo ? ' ex' : '') + '" data-w="' + esc(q.w) + '" title="' + q.n + (q.n > 1 ? ' vezes' : ' vez') + '" style="left:' + Math.round(q.x) + 'px;top:' + Math.round(q.y) + 'px;font-size:' + Math.round(q.fs) + 'px;color:' + q.cor + '">' + esc(q.w) + '</span>' }).join('');
  }
  function rankHtml(ops, pct, exemplo) {
    var tot = ops.reduce(function (s, q) { return s + q.v }, 0), mx = Math.max.apply(null, ops.map(function (q) { return q.v }).concat([1]));
    return ops.map(function (q, i) {
      var f = exemplo ? [.85, .62, .4, .3, .2, .15, .1, .08][i % 8] : q.v / mx;
      return '<div class="hfd-it' + (exemplo ? ' ex' : '') + '" data-i="' + i + '"><i style="width:' + Math.round(f * 100) + '%"></i><span><b>' + esc(q.t) + '</b><em>' + (exemplo ? '' : (pct ? (tot ? Math.round(q.v / tot * 100) : 0) + '%' : q.v)) + '</em></span></div>';
    }).join('');
  }

  HF.css('.hfd-vt{position:absolute;inset:0;display:flex;flex-direction:column;gap:.6em;box-sizing:border-box;padding:4% 5%;border-radius:18px;font-family:"Segoe UI",Arial,sans-serif;background:var(--vf);box-shadow:0 12px 30px rgba(15,23,42,.12),0 0 0 1px rgba(15,23,42,.06);overflow:hidden}' +
    '.hfd-q{font-weight:800;font-size:1.25em;line-height:1.2;flex:none}' +
    '.hfd-nv{position:relative;flex:1;min-height:0;border-radius:12px;background:rgba(148,163,184,.1)}' +
    '.hfd-w{position:absolute;transform:translate(-50%,-50%);font-weight:800;white-space:nowrap;line-height:1;transition:left .7s cubic-bezier(.2,.9,.3,1.2),top .7s cubic-bezier(.2,.9,.3,1.2),font-size .7s cubic-bezier(.2,.9,.3,1.2),opacity .4s}' +
    '.hfd-w.ex{opacity:.35}.apresenta .hfd-w{cursor:pointer}.hfd-w.nova{animation:hfdPop .5s cubic-bezier(.3,1.6,.5,1)}' +
    '@keyframes hfdPop{from{transform:translate(-50%,-50%) scale(.2);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}' +
    '.hfd-in{display:flex;gap:.4em;flex:none}.hfd-in input{flex:1;min-width:0;font:inherit;font-size:.8em;padding:.45em .7em;border-radius:.5em;border:1px solid rgba(100,116,139,.45);background:#fff;color:#0f172a}' +
    '.hfd-in button{font:700 .8em "Segoe UI",sans-serif;border:0;border-radius:.5em;padding:.45em .9em;background:var(--vc);color:#fff;cursor:pointer}' +
    '.hfd-vt:not(.vivo) .hfd-in{opacity:.55;pointer-events:none}' +
    '.hfd-rk{position:relative;flex:1;min-height:0}' +
    '.hfd-it{position:absolute;left:0;right:0;border-radius:.6em;background:rgba(148,163,184,.16);overflow:hidden;transition:top .6s cubic-bezier(.2,.9,.3,1.1)}' +
    '.hfd-it i{position:absolute;left:0;top:0;bottom:0;border-radius:.6em;background:linear-gradient(90deg,color-mix(in srgb,var(--vc) 55%,#fff),var(--vc));transition:width .6s cubic-bezier(.2,.9,.3,1.1)}' +
    '.hfd-it span{position:relative;display:flex;justify-content:space-between;align-items:center;height:100%;padding:0 .8em;font-weight:700;gap:.6em}' +
    '.hfd-it span b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.hfd-it em{font-style:normal;font-variant-numeric:tabular-nums}' +
    '.hfd-it.ex i{opacity:.35}.apresenta .hfd-it{cursor:pointer}.hfd-it.pop i{animation:hfdBate .4s}' +
    '@keyframes hfdBate{50%{filter:brightness(1.25)}}' +
    '.hfd-dica{flex:none;font-size:.62em;opacity:.6;text-align:center}');

  /* posição das barras do ranking (cada uma no seu lugar da ordem) */
  function poeBarras(rk, ordem) {
    var its = rk.querySelectorAll('.hfd-it'), n = its.length || 1, gap = 8, h = Math.max(24, (rk.clientHeight - gap * (n - 1)) / n);
    ordem.forEach(function (i, pos) { var it = its[i]; if (it) { it.style.top = (pos * (h + gap)) + 'px'; it.style.height = h + 'px' } });
  }

  HF.elemento('hf_votacao', { nome: 'Votação', w: 640, h: 420, corRot: 'Cor de destaque', corPad: '#2563eb', cores: [['fundoUi', 'Fundo do cartão', '#ffffff'], ['corTexto', 'Cor do texto', '#0f172a']], tamTexto: 1,
    campos: { t: 'Numa palavra: o que trava sua venda?' }, rotulos: { t: 'Pergunta (pode deixar vazio)' },
    html: function (p, o) {
      var W = (o && o.w) || 640, H = (o && o.h) || 420, fs = p.tamTexto || 22, rk = p.formato === 'ranking';
      var topo = HF.semTag(p.campos && p.campos.t).trim() ? '<div class="hfd-q">' + HF.c(p.campos, 't') + '</div>' : '';
      var est = ' style="--vc:' + esc(p.cor || '#2563eb') + ';--vf:' + esc(p.fundoUi || '#ffffff') + ';color:' + esc(p.corTexto || '#0f172a') + ';font-size:' + fs + 'px"';
      if (rk) {
        var ops = votosIniciais(p), vazio = !ops.some(function (q) { return q.v }), n = Math.max(1, ops.length), altura = H * .92 - (topo ? fs * 2.2 : 0) - fs * 1.6 - H * .08, hh = Math.max(24, (altura - 8 * (n - 1)) / n);
        var barras = rankHtml(ops, p.pct !== false, vazio).replace(/<div class="hfd-it( ex)?" data-i="(\d+)">/g, function (m, ex, i) { return '<div class="hfd-it' + (ex || '') + '" data-i="' + i + '" style="top:' + Math.round(i * (hh + 8)) + 'px;height:' + Math.round(hh) + 'px">' });
        return '<div class="hfd-vt hfd-rank" data-hf="hf_votacao" data-pct="' + (p.pct !== false ? 1 : 0) + '" data-ops="' + esc(JSON.stringify(ops)) + '"' + est + '>' + topo + '<div class="hfd-rk">' + barras + '</div><div class="hfd-dica">Clique numa opção para somar um voto · botão direito tira um</div></div>';
      }
      var cont = conta(palavrasIniciais(p)), ex = !Object.keys(cont).length;
      var aw = W * .9 - 8, ah = H * .92 - (topo ? fs * 2.2 : 0) - fs * 2.4 - H * .08;
      var ps = arruma(ex ? conta(EXEMPLO) : cont, Math.max(80, aw), Math.max(60, ah), fs * 1.1);
      return '<div class="hfd-vt hfd-nuvem" data-hf="hf_votacao" data-ini="' + esc(JSON.stringify(cont)) + '"' + est + '>' + topo + '<div class="hfd-nv">' + palavrasHtml(ps, ex) + '</div>' +
        '<form class="hfd-in"><input placeholder="Digite o que a turma falou e aperte Enter" aria-label="Nova palavra"><button type="submit">Pôr</button></form></div>';
    },
    painel: function (c, o, F) {
      var pr = o.props; tamPadrao(o, F, 22);
      c.appendChild(F.campo('Formato', F.sel(pr.formato || 'nuvem', [['nuvem', 'Nuvem de palavras'], ['ranking', 'Ranking de opções']], function (v) { pr.formato = v; F.muda(); F.mostra() })));
      if (pr.formato === 'ranking') {
        if (!pr.opcoes) pr.opcoes = EA.clona(OPC_PAD);
        c.appendChild(F.ck('Mostrar em porcentagem', pr.pct !== false, function (v) { pr.pct = v; F.muda() }));
        F.listaItens(c, o, pr.opcoes, 'Opções', [{ k: 't', tipo: 'linha', ph: 'opção' }, { k: 'v', tipo: 'linha', ph: 'votos (0)' }], function () { return { t: '', v: '' } }, 'Nova opção');
        F.nota('Na apresentação: clique numa opção para somar um voto (botão direito tira um). As barras crescem e se reorganizam sozinhas, a mais votada sobe. Cada apresentação começa com os votos daqui (vazio = zero).');
      } else {
        c.appendChild(F.grupo('Palavras que já começam'));
        c.appendChild(F.area(pr.inicio || '', function (v) { pr.inicio = v; F.refaz() }, 'uma por linha; repetir a palavra faz ela crescer (vazio = começa vazia)', 4));
        F.nota('Na apresentação: digite o que a turma fala e aperte Enter. Palavra repetida cresce; clicar numa palavra também soma (botão direito tira). No Design, sem palavras, aparecem palavras de exemplo apagadinhas.');
      }
    }
  }, function (el) {
    /* votar é clicando nela: não entra na fila de cliques do slide */
    el._hfFim = true; el.classList.add('vivo');
    el.addEventListener('click', function (ev) { HF.para(ev) });
    el.addEventListener('pointerdown', function (ev) { ev.stopPropagation() });
    if (el.classList.contains('hfd-rank')) {
      var ops = JSON.parse(el.dataset.ops || '[]'), rk = el.querySelector('.hfd-rk'), pct = el.dataset.pct === '1';
      function desenha(pop) {
        var tot = ops.reduce(function (s, q) { return s + q.v }, 0), mx = Math.max.apply(null, ops.map(function (q) { return q.v }).concat([1]));
        var its = rk.querySelectorAll('.hfd-it');
        ops.forEach(function (q, i) {
          var it = its[i]; if (!it) return; it.classList.remove('ex');
          it.querySelector('i').style.width = (q.v / mx * 100) + '%';
          it.querySelector('em').textContent = pct ? (tot ? Math.round(q.v / tot * 100) : 0) + '%' : q.v;
          if (pop === i) { it.classList.remove('pop'); void it.offsetWidth; it.classList.add('pop') }
        });
        var ordem = ops.map(function (q, i) { return i }).sort(function (a, b) { return ops[b].v - ops[a].v || a - b });
        poeBarras(rk, ordem);
      }
      desenha();
      rk.addEventListener('click', function (ev) { var it = ev.target.closest('.hfd-it'); if (!it) return; ops[+it.dataset.i].v++; desenha(+it.dataset.i); HF.som(el, 'pop') });
      rk.addEventListener('contextmenu', function (ev) { var it = ev.target.closest('.hfd-it'); if (!it) return; ev.preventDefault(); var q = ops[+it.dataset.i]; if (q.v > 0) { q.v--; desenha(); HF.som(el, 'toque') } });
      return;
    }
    var nv = el.querySelector('.hfd-nv'), inp = el.querySelector('.hfd-in input'), form = el.querySelector('.hfd-in'), cont = JSON.parse(el.dataset.ini || '{}');
    function desenhaNuvem(nova) {
      var fs = parseFloat(getComputedStyle(el).fontSize) || 22, ps = arruma(cont, nv.clientWidth, nv.clientHeight, fs * 1.1), vistos = {};
      ps.forEach(function (q) {
        vistos[q.w] = 1;
        var s = nv.querySelector('.hfd-w[data-w="' + CSS.escape(q.w) + '"]');
        if (!s) { s = document.createElement('span'); s.className = 'hfd-w'; s.dataset.w = q.w; s.textContent = q.w; s.style.left = q.x + 'px'; s.style.top = q.y + 'px'; s.style.fontSize = q.fs + 'px'; nv.appendChild(s) }
        s.classList.remove('ex'); s.style.left = q.x + 'px'; s.style.top = q.y + 'px'; s.style.fontSize = q.fs + 'px'; s.style.color = q.cor; s.title = q.n + (q.n > 1 ? ' vezes' : ' vez');
        if (q.w === nova) { s.classList.remove('nova'); void s.offsetWidth; s.classList.add('nova') }
      });
      [].forEach.call(nv.querySelectorAll('.hfd-w'), function (s) { if (!vistos[s.dataset.w]) s.remove() });
    }
    function poe(w) { w = String(w || '').trim().toLowerCase(); if (!w) return; cont[w] = (cont[w] || 0) + 1; desenhaNuvem(w); HF.som(el, 'pop') }
    nv.innerHTML = ''; desenhaNuvem();
    form.addEventListener('submit', function (ev) { ev.preventDefault(); poe(inp.value); inp.value = ''; inp.focus() });
    inp.addEventListener('keydown', function (ev) { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); poe(inp.value); inp.value = '' } });
    nv.addEventListener('click', function (ev) { var s = ev.target.closest('.hfd-w'); if (s) poe(s.dataset.w) });
    nv.addEventListener('contextmenu', function (ev) { var s = ev.target.closest('.hfd-w'); if (!s) return; ev.preventDefault(); var w = s.dataset.w; if (cont[w] > 1) cont[w]--; else delete cont[w]; desenhaNuvem(); HF.som(el, 'toque') });
  });

  /* ================= Comemoração (23/11): selo carimbado + confete com física, personalizável =================
     Toca quando aparece no slide; clicar nela toca de novo. O confete cai por cima do slide inteiro. */
  var FORMAS = { selo: 'Selo carimbado', trofeu: 'Troféu', estrela: 'Estrela', nenhum: 'Só o confete' };
  /* 23/11: cada pedacinho é desenhado uma vez só (folhinha pronta por cor e formato) e o
     quadro só copia; uma tela de confete por slide, reaproveitada quando a festa repete; no máximo 260 pedacinhos vivos */
  var FOLHAS = {};
  function folha(forma, cor) {
    var k = forma + cor; if (FOLHAS[k]) return FOLHAS[k];
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 32; g.fillStyle = cor;
    if (forma === 'estrelas' || forma === 'coracoes') { g.font = '30px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(forma === 'estrelas' ? '★' : '♥', 16, 17) }
    else g.fillRect(4, 10, 24, 12);
    return (FOLHAS[k] = c);
  }
  function confete(alvo, op) {
    var palco = alvo.closest('.palco-camada') || alvo.closest('.palco') || alvo.parentNode; if (!palco) return;
    var W = palco.clientWidth || 1280, H = palco.clientHeight || 720, cv = palco.querySelector(':scope > canvas.hfd-confete');
    if (!cv) { cv = document.createElement('canvas'); cv.className = 'hfd-confete'; cv.width = W; cv.height = H; cv._ps = []; palco.appendChild(cv) }
    var g = cv.getContext('2d'), r = alvo.getBoundingClientRect(), rp = palco.getBoundingClientRect(), k = W / (rp.width || W), esc = H / 720;
    var ox = ((r.left + r.width / 2) - rp.left) * k, oy = ((r.top + r.height * .6) - rp.top) * k, cores = op.cores || ['#f59e0b'], ps = cv._ps, n = Math.min(op.n || 140, 260 - ps.length);
    for (var i = 0; i < n; i++) {
      var a = -Math.PI / 2 + (Math.random() - .5) * 2.1, v = (9 + Math.random() * 14) * esc;
      ps.push({ x: ox + (Math.random() - .5) * r.width * k * .4, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6.3, vr: (Math.random() - .5) * .4, s: (.45 + Math.random() * .4) * esc, f: folha(op.forma, cores[i % cores.length]), t: 0 });
    }
    if (cv._anda) return;
    cv._anda = true;
    var g0 = .32 * esc;
    (function q() {
      if (!cv.isConnected) { cv._anda = false; return }
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
      for (var i = ps.length - 1; i >= 0; i--) {
        var p = ps[i]; p.vy += g0; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.t++;
        if (p.y > H + 40 || p.t > 300) { ps.splice(i, 1); continue }
        var co = Math.cos(p.r) * p.s, si = Math.sin(p.r) * p.s, vira = op.forma === 'papel' || !op.forma ? Math.cos(p.t * .15) : 1;
        g.setTransform(co, si, -si * vira, co * vira, p.x, p.y); g.drawImage(p.f, -16, -16);
      }
      if (ps.length) requestAnimationFrame(q); else { cv._anda = false; cv.remove() }
    })();
  }
  var CONF_CORES = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#fde047'];
  HF.css('.hfd-cm{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.5em;font-family:"Segoe UI",Arial,sans-serif;text-align:center}' +
    '.hfd-cm-s{position:relative;width:var(--sz);height:var(--sz);flex:none;display:grid;place-items:center;transform:rotate(-8deg)}' +
    '.hfd-cm-s.selo{border-radius:50%;background:repeating-conic-gradient(from 0deg,var(--cc) 0 15deg,color-mix(in srgb,var(--cc) 70%,#fff) 15deg 30deg);box-shadow:0 .4em 1.4em color-mix(in srgb,var(--cc) 45%,transparent)}' +
    '.hfd-cm-s.selo>div{width:82%;height:82%;border-radius:50%;background:color-mix(in srgb,var(--cc) 10%,#fff);border:.22em dashed var(--cc);display:grid;place-items:center;font-weight:900;line-height:1.05;color:color-mix(in srgb,var(--cc) 70%,#000);padding:.4em;box-sizing:border-box}' +
    '.hfd-cm-s.estrela{clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);background:linear-gradient(160deg,color-mix(in srgb,var(--cc) 60%,#fff),var(--cc))}' +
    '.hfd-cm-s.estrela>div{font-weight:900;color:#fff;line-height:1.05;margin-top:12%;text-shadow:0 .08em .2em rgba(0,0,0,.25)}' +
    '.hfd-cm-s.trofeu{transform:none}.hfd-cm-s.trofeu>div{font-size:calc(var(--sz)*.62);line-height:1;filter:drop-shadow(0 .06em .12em rgba(0,0,0,.25))}.hfd-cm-s.trofeu>b{position:absolute;bottom:-.3em;left:50%;transform:translateX(-50%);white-space:nowrap;font-weight:900;color:var(--cc)}' +
    '.hfd-cm-t{font-weight:800;line-height:1.2}' +
    '.apresenta .hfd-cm{cursor:pointer}.apresenta .hfd-cm .hfd-cm-s,.apresenta .hfd-cm .hfd-cm-t{opacity:0}' +
    '.hfd-cm.vai .hfd-cm-s{animation:hfdCarimba .55s cubic-bezier(.3,1.4,.5,1) forwards}.hfd-cm.vai .hfd-cm-s.trofeu{animation:hfdTrofeu .7s cubic-bezier(.3,1.6,.5,1) forwards}' +
    '.hfd-cm.vai .hfd-cm-t{animation:hfdSobe .6s .35s cubic-bezier(.2,.9,.3,1.2) forwards}' +
    '@keyframes hfdCarimba{0%{opacity:0;transform:scale(2.6) rotate(-25deg)}60%{opacity:1;transform:scale(.92) rotate(-8deg)}100%{opacity:1;transform:scale(1) rotate(-8deg)}}' +
    '@keyframes hfdTrofeu{0%{opacity:0;transform:translateY(40%) scale(.3)}100%{opacity:1;transform:none}}' +
    '@keyframes hfdSobe{from{opacity:0;transform:translateY(.6em)}to{opacity:1;transform:none}}' +
    '.hfd-cm.treme{animation:hfdTreme .35s}@keyframes hfdTreme{20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,2px)}80%{transform:translate(3px,-1px)}}' +
    '.hfd-confete{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:50}');
  HF.elemento('hf_comemora', { nome: 'Comemoração', w: 520, h: 420, corRot: 'Cor do selo', corPad: '#f59e0b', cores: [['corTexto', 'Cor da frase', '#1c2b33']], tamTexto: 1,
    campos: { s: 'META<br>BATIDA!', t: 'Primeira venda pelo anúncio 🎯' }, rotulos: { s: 'Texto do selo', t: 'Frase embaixo (pode deixar vazio)' },
    html: function (p, o) {
      var W = (o && o.w) || 520, H = (o && o.h) || 420, fs = p.tamTexto || 30, forma = p.forma || 'selo', temT = HF.semTag(p.campos && p.campos.t).trim();
      var sz = Math.max(60, Math.min(W * .62, (H - (temT ? fs * 3 : 0)) * .82));
      var dentro = forma === 'trofeu' ? '<div>🏆</div>' + (HF.semTag(p.campos && p.campos.s).trim() ? '<b style="font-size:' + Math.round(sz * .11) + 'px">' + HF.c(p.campos, 's') + '</b>' : '') : '<div style="font-size:' + Math.round(sz * (forma === 'estrela' ? .1 : .12)) + 'px">' + HF.c(p.campos, 's') + '</div>';
      return '<div class="hfd-cm" data-hf="hf_comemora" data-conf="' + esc(JSON.stringify({ n: { pouco: 60, medio: 130, muito: 230 }[p.qtd || 'medio'], forma: p.confete || 'papel', cores: p.coresConfete === 'selo' ? [p.cor || '#f59e0b', '#fde047', '#ffffff'] : CONF_CORES, treme: p.treme !== false })) + '" style="--cc:' + esc(p.cor || '#f59e0b') + ';--sz:' + Math.round(sz) + 'px;color:' + esc(p.corTexto || '#1c2b33') + ';font-size:' + fs + 'px">' +
        (forma === 'nenhum' ? '' : '<div class="hfd-cm-s ' + esc(forma) + '">' + dentro + '</div>') + (temT ? '<div class="hfd-cm-t">' + HF.c(p.campos, 't') + '</div>' : '') + '</div>';
    },
    painel: function (c, o, F) {
      var pr = o.props; tamPadrao(o, F, 30);
      c.appendChild(F.campo('Destaque', F.sel(pr.forma || 'selo', Object.keys(FORMAS).map(function (k) { return [k, FORMAS[k]] }), function (v) { pr.forma = v; F.muda() })));
      c.appendChild(F.grupo('Confete'));
      c.appendChild(F.campo('Quantidade', F.sel(pr.qtd || 'medio', [['pouco', 'Pouco'], ['medio', 'Médio'], ['muito', 'Muito']], function (v) { pr.qtd = v; F.muda() })));
      c.appendChild(F.campo('Formato', F.sel(pr.confete || 'papel', [['papel', 'Papelzinho'], ['estrelas', 'Estrelas'], ['coracoes', 'Corações']], function (v) { pr.confete = v; F.muda() })));
      c.appendChild(F.campo('Cores do confete', F.sel(pr.coresConfete || 'festa', [['festa', 'Coloridas'], ['selo', 'Da cor do selo']], function (v) { pr.coresConfete = v; F.muda() })));
      c.appendChild(F.ck('Tremidinha quando carimba', pr.treme !== false, function (v) { pr.treme = v; F.muda() }));
      F.nota('Na apresentação: toca sozinha quando aparece no slide (use "Entra no clique" na aba Animação para ela aparecer na hora certa). Clicar nela comemora de novo. O confete cai por cima do slide inteiro.');
    }
  }, function (el) {
    el._hfFim = true;
    var op = JSON.parse(el.dataset.conf || '{}'), tocou = false;
    function festa() {
      el.classList.remove('vai', 'treme'); void el.offsetWidth; el.classList.add('vai');
      setTimeout(function () {
        if (!HF.vivo(el)) return;
        if (op.treme) { el.classList.remove('treme'); void el.offsetWidth; el.classList.add('treme') }
        confete(el, op); HF.som(el, 'vitoria');
      }, el.querySelector('.hfd-cm-s') ? 330 : 0);
    }
    (function olha() {
      if (!HF.vivo(el)) return;
      var w = el.closest('.ob') || el;
      if (getComputedStyle(w).visibility === 'hidden' || getComputedStyle(el).visibility === 'hidden') return setTimeout(olha, 120);
      if (!tocou) { tocou = true; setTimeout(festa, 250) }
    })();
    el.addEventListener('click', function (ev) { HF.para(ev); festa() });
  });

  /* ================= Cronômetro de atividade (23/11): só anda quando clica nele =================
     Clique: começa; clique de novo: pausa; acabou: o próximo clique recomeça. O anel muda de verde para amarelo e
     vermelho; nos últimos 5 segundos o número pulsa (e faz tique-taque, com "Com som"). */
  function mmss(s) { s = Math.max(0, Math.ceil(s)); var m = Math.floor(s / 60), r = s % 60; return m ? m + ':' + (r < 10 ? '0' : '') + r : String(r) }
  HF.css('.hfd-cr{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.4em;font-family:"Segoe UI",Arial,sans-serif}' +
    '.hfd-cr-a{position:relative;width:var(--sz);height:var(--sz);flex:none}.hfd-cr-a svg{width:100%;height:100%;transform:rotate(-90deg)}' +
    '.hfd-cr-a circle{fill:none;stroke-width:13}.hfd-cr-a .f{stroke:var(--cf)}.hfd-cr-a .v{stroke:var(--c1);stroke-linecap:round;transition:stroke .4s}' +
    '.hfd-cr-n{position:absolute;inset:0;display:grid;place-items:center;font-weight:800;font-variant-numeric:tabular-nums;line-height:1}' +
    '.hfd-cr-n small{position:absolute;bottom:22%;font-size:.16em;font-weight:600;opacity:.6;letter-spacing:.04em}' +
    '.hfd-cr.urgente .hfd-cr-n b{color:#dc2626;animation:hfdBateN .5s ease-in-out infinite}@keyframes hfdBateN{50%{transform:scale(1.08)}}' +
    '.hfd-cr.fim .hfd-cr-n b{color:#dc2626}.hfd-cr-t{font-weight:700;text-align:center;line-height:1.25}' +
    '.apresenta .hfd-cr{cursor:pointer}');
  HF.elemento('hf_cronometro', { nome: 'Cronômetro de atividade', w: 360, h: 420, corRot: 'Cor do anel', corPad: '#22c55e', cores: [['corFundoAnel', 'Cor do anel vazio', '#e2e8f0'], ['corTexto', 'Cor do texto', '#1c2b33']], tamTexto: 1,
    campos: { t: 'Hora de pensar 🤔' }, rotulos: { t: 'Texto embaixo (pode deixar vazio)' },
    html: function (p, o) {
      var W = (o && o.w) || 360, H = (o && o.h) || 420, fs = p.tamTexto || 26, temT = HF.semTag(p.campos && p.campos.t).trim(), seg = Math.max(1, p.seg || 60);
      var sz = Math.max(60, Math.min(W * .9, (H - (temT ? fs * 2.6 : 0)) * .92));
      return '<div class="hfd-cr" data-hf="hf_cronometro" data-seg="' + seg + '" data-cores="' + (p.mudaCor === false ? 0 : 1) + '" style="--c1:' + esc(p.cor || '#22c55e') + ';--cf:' + esc(p.corFundoAnel || '#e2e8f0') + ';--sz:' + Math.round(sz) + 'px;color:' + esc(p.corTexto || '#1c2b33') + ';font-size:' + fs + 'px">' +
        '<div class="hfd-cr-a"><svg viewBox="0 0 200 200"><circle class="f" cx="100" cy="100" r="86"/><circle class="v" cx="100" cy="100" r="86" stroke-dasharray="540.4" stroke-dashoffset="0"/></svg>' +
        '<div class="hfd-cr-n" style="font-size:' + Math.round(sz * (seg >= 600 ? .24 : seg >= 60 ? .28 : .34)) + 'px"><b>' + mmss(seg) + '</b><small>clique para começar</small></div></div>' +
        (temT ? '<div class="hfd-cr-t">' + HF.c(p.campos, 't') + '</div>' : '') + '</div>';
    },
    painel: function (c, o, F) {
      var pr = o.props, seg = Math.max(1, pr.seg || 60); tamPadrao(o, F, 26);
      var mi = F.txt(String(Math.floor(seg / 60)), function (v) { pr.seg = Math.max(1, (parseInt(v, 10) || 0) * 60 + (seg % 60)); seg = pr.seg; F.refaz() }, 'min');
      var se = F.txt(String(seg % 60), function (v) { pr.seg = Math.max(1, Math.floor(seg / 60) * 60 + Math.min(59, parseInt(v, 10) || 0)); seg = pr.seg; F.refaz() }, 'seg');
      mi.type = se.type = 'number'; mi.min = 0; se.min = 0; se.max = 59;
      var lin = document.createElement('div'); lin.style.cssText = 'display:flex;gap:8px';
      lin.appendChild(F.campo('Minutos', mi)); lin.appendChild(F.campo('Segundos', se)); c.appendChild(lin);
      c.appendChild(F.ck('Mudar para amarelo e vermelho no fim', pr.mudaCor !== false, function (v) { pr.mudaCor = v; F.muda() }));
      F.nota('Na apresentação ele fica parado mostrando o tempo. Clique nele para começar; clique de novo para pausar. Quando acaba, o próximo clique recomeça. Com "Com som" ligado, faz tique-taque nos últimos 5 segundos e toca um aviso no fim.');
    }
  }, function (el) {
    el._hfFim = true;
    var tot = +el.dataset.seg || 60, cores = el.dataset.cores === '1', v = el.querySelector('.hfd-cr-a .v'), nb = el.querySelector('.hfd-cr-n b'), dica = el.querySelector('.hfd-cr-n small');
    var c1 = getComputedStyle(el).getPropertyValue('--c1').trim() || '#22c55e', resta = tot, rodando = false, ult = -1, t0 = 0, base = tot;
    function pinta() {
      var f = resta / tot, s = Math.ceil(resta);
      v.setAttribute('stroke-dashoffset', String(540.4 * (1 - f)));
      v.style.stroke = !cores ? c1 : f > .5 ? c1 : f > .25 ? '#f59e0b' : '#ef4444';
      nb.textContent = mmss(resta);
      el.classList.toggle('urgente', rodando && s <= 5 && s > 0); el.classList.toggle('fim', resta <= 0);
      if (rodando && s !== ult) { if (s <= 5 && s > 0) HF.som(el, 'tictac'); ult = s }
    }
    function anda() {
      if (!rodando || !HF.vivo(el)) return;
      resta = Math.max(0, base - (performance.now() - t0) / 1000);
      if (resta <= 0) { rodando = false; dica.textContent = 'acabou! clique para recomeçar'; pinta(); HF.som(el, 'notifica'); return }
      pinta(); requestAnimationFrame(anda);
    }
    el.addEventListener('click', function (ev) {
      HF.para(ev);
      if (resta <= 0) { resta = tot; ult = -1; el.classList.remove('fim'); dica.textContent = 'clique para começar'; pinta(); return }
      rodando = !rodando;
      if (rodando) { base = resta; t0 = performance.now(); dica.textContent = 'clique para pausar'; HF.som(el, 'toque'); anda() }
      else { dica.textContent = 'pausado · clique para continuar'; pinta() }
    });
    pinta();
  });

  /* ================= Cartão 3D (23/11, item 6 do lab): imagem ou personagem posicionável + título, verso que vira =================
     A imagem fica no lugar de foto do elemento (midia/src/corte), então "Ajustar a foto" / dois cliques posicionam igual ao
     corte de imagem. Na apresentação: inclina com o mouse, brilho que segue, imagem com profundidade; clique vira o cartão. */
  HF.css('.hfd-c3{position:absolute;inset:0;perspective:1100px;font-family:"Segoe UI",Arial,sans-serif}' +
    '.hfd-c3-in{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.3,.5,1)}' +
    '.hfd-c3-face{position:absolute;inset:0;border-radius:var(--cr);backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;box-shadow:0 14px 34px rgba(15,23,42,.22)}' +
    '.hfd-c3-fr{background:linear-gradient(160deg,var(--c1),var(--c2));color:var(--ct)}' +
    '.hfd-c3 .ui-foto{position:absolute;inset:0;background:none;border:0;border-radius:0;transition:transform .25s ease-out}.hfd-c3 .ui-foto>img{position:absolute;inset:0;width:100%;height:100%}' +
    '.hfd-c3-vazio{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:15%;font-size:.7em;opacity:.75}' +
    '.hfd-c3-txt{position:absolute;left:0;right:0;bottom:0;padding:22% 8% 8%;background:linear-gradient(transparent,color-mix(in srgb,var(--c2) 88%,transparent) 55%);transition:transform .25s ease-out}' +
    '.hfd-c3-txt b{display:block;font-size:1.25em;font-weight:800;line-height:1.15;margin-bottom:.2em}.hfd-c3-txt p{margin:0;font-size:.8em;line-height:1.35;opacity:.92}' +
    '.hfd-c3-vs{transform:rotateY(180deg);background:var(--cv);color:var(--ctv);display:flex;align-items:center;justify-content:center;text-align:center;padding:10%;font-size:.9em;line-height:1.45}' +
    '.hfd-c3-br{position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at var(--bx,50%) var(--by,30%),rgba(255,255,255,.38),transparent 55%);opacity:0;transition:opacity .3s}' +
    '.apresenta .hfd-c3{cursor:pointer}.hfd-c3.mexe .hfd-c3-br{opacity:1}.hfd-c3.virada .hfd-c3-br{opacity:0}' +
    /* 23/11: na apresentação o cartão é montado no dobro do tamanho e reduzido pela metade — o Chrome desenha
       a camada 3D com o dobro de detalhe (inclinado ficava borrado) e só este cartão paga o custo */
    '.hfd-c3.hd .hfd-c3-in{width:200%;height:200%;transform-origin:0 0;font-size:200%}.hfd-c3.hd .hfd-c3-face{border-radius:calc(var(--cr) * 2);box-shadow:0 28px 68px rgba(15,23,42,.22)}');
  HF.elemento('hf_cartao3d', { nome: 'Cartão 3D', w: 300, h: 400, raio: 0, fotos: [['', 'Imagem do cartão']], corRot: 'Cor de cima do degradê', corPad: '#2563eb',
    cores: [['cor2', 'Cor de baixo do degradê', '#1e3a8a'], ['corTexto', 'Cor do texto da frente', '#ffffff'], ['corVerso', 'Fundo do verso', '#ffffff'], ['corTextoVerso', 'Cor do texto do verso', '#1c2b33']], tamTexto: 1,
    campos: { t: 'Anunciar', d: 'Foto boa + texto curto.', v: 'Mostre o produto sendo usado. Uma frase, um preço, um botão.' },
    rotulos: { t: 'Título', d: 'Texto da frente (pode deixar vazio)', v: 'Texto do verso (vazio = não vira)' },
    html: function (p, o, ctx) {
      var u = EA.urlFoto(p, '', ctx), temV = HF.semTag(p.campos && p.campos.v).trim();
      var img = u ? (p.corte ? EA.corteHtml(p.corte, '<img class="ob-preenche" draggable="false" alt="" src="' + esc(u) + '" style="object-fit:fill">') : '<img draggable="false" alt="" src="' + esc(u) + '" style="' + EA.posFoto(p).css + '">') : '<span class="hfd-c3-vazio">Escolha uma imagem ou um personagem no painel Design</span>';
      var temTxt = HF.semTag(p.campos && p.campos.t).trim() || HF.semTag(p.campos && p.campos.d).trim();
      return '<div class="hfd-c3" data-hf="hf_cartao3d" data-vira="' + (temV ? 1 : 0) + '" data-mexe="' + (p.inclina === false ? 0 : 1) + '" style="--c1:' + esc(p.cor || '#2563eb') + ';--c2:' + esc(p.cor2 || '#1e3a8a') + ';--ct:' + esc(p.corTexto || '#ffffff') + ';--cv:' + esc(p.corVerso || '#ffffff') + ';--ctv:' + esc(p.corTextoVerso || '#1c2b33') + ';--cr:' + (p.raioCartao == null ? 24 : p.raioCartao) + 'px;font-size:' + (p.tamTexto || 22) + 'px">' +
        '<div class="hfd-c3-in"><div class="hfd-c3-face hfd-c3-fr"><div class="ui-foto">' + img + '</div>' +
        (temTxt ? '<div class="hfd-c3-txt"><b>' + HF.c(p.campos, 't') + '</b><p>' + HF.c(p.campos, 'd') + '</p></div>' : '') + '<div class="hfd-c3-br"></div></div>' +
        (temV ? '<div class="hfd-c3-face hfd-c3-vs"><div>' + HF.c(p.campos, 'v') + '</div></div>' : '') + '</div></div>';
    },
    painel: function (c, o, F) {
      var pr = o.props; tamPadrao(o, F, 22);
      c.appendChild(F.ck('Inclinar com o mouse (na apresentação)', pr.inclina !== false, function (v) { pr.inclina = v; F.muda() }));
      c.appendChild(F.faixa('Cantos arredondados', pr.raioCartao == null ? 24 : pr.raioCartao, function (v) { pr.raioCartao = v; F.refaz() }, 0, 60, ' px'));
      /* personagem desenhado: escolhe e ele já entra em pé, inteiro, na parte de cima do cartão (depois dá para ajustar) */
      var ds = window.EA_DESENHADOS || [];
      if (ds.length) {
        c.appendChild(F.grupo('Personagem desenhado'));
        var atual = pr.persCartao || ds[0].id;
        c.appendChild(F.campo('Personagem', F.sel(atual, ds.map(function (d) { return [d.id, d.nome || d.id] }), function (v) { pr.persCartao = v; F.mostra() })));
        var dz = EA.desenhado ? EA.desenhado(atual) : null, gp = document.createElement('div'); gp.className = 'in-poses';
        (dz && dz.poses || []).forEach(function (ps) {
          var b = document.createElement('button'); b.type = 'button'; b.title = ps.nome; b.className = pr.src === ps.src ? 'on' : '';
          b.innerHTML = '<img loading="lazy" alt="" src="' + EA.url(ps.src) + '">';
          b.onclick = function () {
            var fw = o.w || 300, fh = o.h || 400, h = .78, w = h * (ps.w / ps.h) * (fh / fw);
            if (w > .95) { w = .95; h = w / ((ps.w / ps.h) * (fh / fw)) }
            delete pr.midia; pr.src = ps.src; pr.corte = { x: (1 - w) / 2, y: .03, w: w, h: h }; pr.persCartao = atual;
            F.muda(); F.mostra();
          };
          gp.appendChild(b);
        });
        c.appendChild(gp);
      }
      F.nota('Dois cliques na imagem (ou "Ajustar a foto") para arrastar e aproximar, como no corte de imagem. Na apresentação: o cartão inclina seguindo o mouse e, se tiver texto no verso, vira com um clique.');
    }
  }, function (el) {
    el._hfFim = true;
    var inn = el.querySelector('.hfd-c3-in'), foto = el.querySelector('.ui-foto'), txt = el.querySelector('.hfd-c3-txt'), br = el.querySelector('.hfd-c3-br');
    var vira = el.dataset.vira === '1', mexe = el.dataset.mexe === '1', virada = false, rx = 0, ry = 0;
    el.classList.add('hd');
    function poe() { inn.style.transform = 'scale(.5) translate(50%,50%) rotateY(' + ((virada ? 180 : 0) + ry) + 'deg) rotateX(' + rx + 'deg)' + (rx || ry ? ' scale(1.03)' : '') + ' translate(-50%,-50%)' }
    poe();
    if (mexe) {
      el.addEventListener('pointermove', function (ev) {
        var b = el.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width, y = (ev.clientY - b.top) / b.height;
        ry = (x - .5) * 24 * (virada ? -1 : 1); rx = (.5 - y) * 20; el.classList.add('mexe');
        if (br) { br.style.setProperty('--bx', x * 100 + '%'); br.style.setProperty('--by', y * 100 + '%') }
        if (foto) foto.style.transform = 'translate(' + ((x - .5) * -28) + 'px,' + ((y - .5) * -20) + 'px) scale(1.04)';
        if (txt) txt.style.transform = 'translate(' + ((x - .5) * 16) + 'px,' + ((y - .5) * 12) + 'px)';
        poe();
      });
      el.addEventListener('pointerleave', function () { rx = ry = 0; el.classList.remove('mexe'); if (foto) foto.style.transform = ''; if (txt) txt.style.transform = ''; poe() });
    }
    el.addEventListener('click', function (ev) {
      if (!vira) return;
      HF.para(ev); virada = !virada; el.classList.toggle('virada', virada); ry = -ry; poe(); HF.som(el, 'pagina');
    });
  });

  /* ================= Mapa da aula (elemento, 23/11): cartões ligados por uma trilha; a câmera do slide voa até cada um =================
     Cartões na lista do Design; no slide, arrasta cada cartão dentro da caixa. Na apresentação cada clique (fila do slide,
     "Anda no clique", ou clique nele) leva a câmera do slide inteiro ao próximo cartão; no fim, volta para ver tudo. */
  var MAPA_PAD = [{ t: 'Por que anunciar?', d: 'Quem não aparece não é lembrado.', x: 4, y: 8 }, { t: 'Quem é o cliente?', d: 'Idade, cidade, interesses.', x: 37, y: 2 },
    { t: 'Quanto investir?', d: 'Comece com pouco e aprenda.', x: 69, y: 22 }, { t: 'Medir o resultado', d: 'Cliques, mensagens e vendas.', x: 56, y: 62 }, { t: 'Ajustar e repetir', d: 'Uma mudança de cada vez.', x: 17, y: 58 }];
  function mapaMedidas(p, o) {
    var W = (o && o.w) || 1100, H = (o && o.h) || 560, cw = Math.max(10, Math.min(60, p.tamCartao || 27));
    return { W: W, H: H, cw: cw, ch: Math.min(80, cw * W / H * .62) };   /* altura do cartão em % da caixa (proporção 1 : 0,62) */
  }
  function mapaTrilha(cs, m) {
    var pts = cs.map(function (q) { return [lim(+q.x || 0, 0, 100 - m.cw) + m.cw / 2, lim(+q.y || 0, 0, 100 - m.ch) + m.ch / 2] });
    if (pts.length < 2) return '';
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 1; i < pts.length; i++) { var a = pts[i - 1], b = pts[i], mx = (a[0] + b[0]) / 2; d += ' C ' + mx + ' ' + a[1] + ',' + mx + ' ' + b[1] + ',' + b[0] + ' ' + b[1] }
    return d;
  }
  function lim(v, a, b) { return Math.max(a, Math.min(b, v)) }
  HF.css('.hm{position:absolute;inset:0;font-family:"Segoe UI",Arial,sans-serif}' +
    '.hm-tr{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}' +
    '.hm-tr path{fill:none;stroke:var(--tc);stroke-width:5;stroke-linecap:round;stroke-dasharray:2 16;vector-effect:non-scaling-stroke}' +
    '.hm-c{position:absolute;box-sizing:border-box;background:var(--cf);color:var(--ct);border-radius:.9em;padding:.8em 1em;box-shadow:0 .5em 1.4em rgba(15,23,42,.12),0 0 0 1px rgba(15,23,42,.05);overflow:hidden;display:flex;flex-direction:column;gap:.25em}' +
    '.hm-n{width:2em;height:2em;border-radius:.6em;display:grid;place-items:center;font-weight:800;background:color-mix(in srgb,var(--hc) 14%,#fff);color:var(--hc);flex:none;margin-bottom:.3em}' +
    '.hm-c b{font-size:1.15em;line-height:1.2}.hm-c p{margin:0;font-size:.85em;line-height:1.35;opacity:.75}' +
    '#palco .hm-c{cursor:grab}#palco .hm-c.arrasta{cursor:grabbing;box-shadow:0 0 0 2px var(--hc),0 .8em 2em rgba(15,23,42,.2)}' +
    '.apresenta .hm{cursor:pointer}');
  HF.elemento('hf_mapa', { nome: 'Mapa da aula', w: 1100, h: 560, corRot: 'Cor dos números', corPad: '#0064e0',
    cores: [['corTrilha', 'Cor da trilha', '#94a3b8'], ['fundoUi', 'Fundo dos cartões', '#ffffff'], ['corTexto', 'Cor do texto', '#1c2b33']], tamTexto: 1, campos: {},
    html: function (p, o) {
      var cs = (p.cartoes || MAPA_PAD).filter(function (q) { return q }), m = mapaMedidas(p, o);
      return '<div class="hm" data-hf="hf_mapa" data-volta="' + (p.volta === false ? 0 : 1) + '" style="--hc:' + esc(p.cor || '#0064e0') + ';--tc:' + esc(p.corTrilha || '#94a3b8') + ';--cf:' + esc(p.fundoUi || '#ffffff') + ';--ct:' + esc(p.corTexto || '#1c2b33') + ';font-size:' + (p.tamTexto || 16) + 'px">' +
        (p.trilha === false ? '' : '<svg class="hm-tr" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="' + mapaTrilha(cs, m) + '"/></svg>') +
        cs.map(function (q, i) {
          return '<div class="hm-c" data-i="' + i + '" style="left:' + lim(+q.x || 0, 0, 100 - m.cw) + '%;top:' + lim(+q.y || 0, 0, 100 - m.ch) + '%;width:' + m.cw + '%;height:' + m.ch + '%' + (q.cor ? ';--hc:' + esc(q.cor) : '') + '">' +
            '<span class="hm-n">' + (i + 1) + '</span><b>' + HF.txt(q.t || '') + '</b><p>' + HF.txt(q.d || '') + '</p></div>';
        }).join('') + '</div>';
    },
    painel: function (c, o, F) {
      var pr = o.props; if (!pr.cartoes) pr.cartoes = EA.clona(MAPA_PAD); tamPadrao(o, F, 16);
      c.appendChild(F.faixa('Tamanho dos cartões', pr.tamCartao || 27, function (v) { pr.tamCartao = v; F.refaz() }, 12, 50, '%'));
      c.appendChild(F.ck('Trilha pontilhada ligando os cartões', pr.trilha !== false, function (v) { pr.trilha = v; F.muda() }));
      c.appendChild(F.ck('No fim, a câmera volta para ver o mapa inteiro', pr.volta !== false, function (v) { pr.volta = v; F.muda() }));
      F.listaItens(c, o, pr.cartoes, 'Cartões (na ordem da câmera)', [{ k: 't', tipo: 'linha', ph: 'título' }, { k: 'd', tipo: 'area', ph: 'texto curto' }], function () {
        var n = pr.cartoes.length; return { t: 'Novo cartão', d: '', x: 4 + (n % 3) * 33, y: 6 + Math.floor(n / 3) * 46 % 80 };
      }, 'Novo cartão', function (q, i) { return 'Parada ' + (i + 1) });
      F.nota('Arraste os cartões dentro do elemento, no slide. Na apresentação, cada clique (nele ou na fila do slide, a partir do "Anda no clique" da aba Animação) leva a câmera do slide inteiro até o próximo cartão; no fim ela volta para mostrar tudo.');
    }
  }, function (el) {
    var cs = [].slice.call(el.querySelectorAll('.hm-c')), volta = el.dataset.volta === '1', total = cs.length + (volta && cs.length ? 1 : 0), at = 0, ind = HF.passos(el);
    var w = el.closest('.ob'), P = EA.projetoAtual, s = null, o = null;
    (P && P.slides || []).some(function (sl) { return (sl.objs || []).some(function (x) { if (w && x.id === w.dataset.id) { o = x; s = sl; return true } }) });
    function cam() { return el.closest('.palco-camada') }
    function vai(k) {
      if (!o || !EA.MapaAula) return;
      if (k >= cs.length) { EA.MapaAula.voa(cam(), s, null); return }
      var c = cs[k]; EA.MapaAula.voa(cam(), s, { x: o.x + c.offsetLeft, y: o.y + c.offsetTop, w: c.offsetWidth, h: c.offsetHeight });
    }
    ind(0, total);
    el.addEventListener('click', function (ev) {
      HF.para(ev);
      if (at >= total) { at = 0; ind(0, total); EA.MapaAula && EA.MapaAula.voa(cam(), s, null); return }
      vai(at); at++; ind(at, total); HF.som(el, 'transicao');
    });
  });
  /* no slide do editor: arrastar um cartão muda o lugar dele dentro do mapa (Ctrl+Z desfaz) */
  document.addEventListener('pointerdown', function (ev) {
    var c = ev.target.closest && ev.target.closest('#palco .hm-c'); if (!c || ev.button || !EA.objDoPalco) return;
    var r = EA.objDoPalco(c); if (!r || r.o.travado) return;
    ev.preventDefault(); ev.stopPropagation();
    var root = c.closest('.hm'), i = +c.dataset.i, p = r.o.props, b0 = root.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY, l0 = parseFloat(c.style.left), t0 = parseFloat(c.style.top), m = mapaMedidas(p, r.o), mexeu = false, path = root.querySelector('.hm-tr path');
    c.setPointerCapture(ev.pointerId); c.classList.add('arrasta');
    function pos(e) { return [lim(l0 + (e.clientX - x0) / b0.width * 100, 0, 100 - m.cw), lim(t0 + (e.clientY - y0) / b0.height * 100, 0, 100 - m.ch)] }
    c.onpointermove = function (e) {
      var q = pos(e); c.style.left = q[0] + '%'; c.style.top = q[1] + '%'; mexeu = true;
      if (path) { var cs = (p.cartoes || MAPA_PAD).map(function (z, k) { return k === i ? { x: q[0], y: q[1] } : z }); path.setAttribute('d', mapaTrilha(cs, m)) }
    };
    c.onpointerup = c.onpointercancel = function (e) {
      c.onpointermove = c.onpointerup = c.onpointercancel = null; c.classList.remove('arrasta');
      if (!mexeu) return;
      if (!p.cartoes) p.cartoes = EA.clona(MAPA_PAD);
      var q = pos(e); p.cartoes[i].x = Math.round(q[0] * 10) / 10; p.cartoes[i].y = Math.round(q[1] * 10) / 10; EA.mudou(); EA.redesenha();
    };
  }, true);
})();
