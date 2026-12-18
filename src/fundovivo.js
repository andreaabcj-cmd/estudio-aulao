/* 23/11 (item 7 do lab de 22/11): "Fundo vivo" na aba Slide. s.vivo = { mov, vel, part, pCor, pQtd, pVel }.
   - mov 'gradiente': o degradê (ou a cor) passeia devagar; mov 'zoom': a imagem de fundo aproxima e anda devagar (Ken Burns).
   - part: partículas por cima do fundo e por baixo das peças (bolinhas, estrelas, neve, confete, vagalumes, luzes,
     constelação, corações; as bolhas saíram em 23/11 e viram bolinhas). Desenhadas na resolução da tela (até 2×). Uma tela de desenho por slide; para sozinha quando o slide sai.
   No editor fica parado (as partículas congeladas num quadro), para ver como fica sem pesar; anda no Apresentar. */
(function () {
  var EA = window.EA;
  var TIPOS = {
    bolinhas: { nome: 'Bolinhas subindo', cor: '#ffffff', n: 70 },
    estrelas: { nome: 'Estrelas piscando', cor: '#ffffff', n: 90 },
    neve: { nome: 'Neve', cor: '#ffffff', n: 110 },
    confete: { nome: 'Confete caindo devagar', cor: '', n: 60 },
    vagalumes: { nome: 'Vagalumes', cor: '#fde047', n: 36 },
    luzes: { nome: 'Luzes desfocadas', cor: '#ffffff', n: 18 },
    constelacao: { nome: 'Constelação (pontos ligados)', cor: '#ffffff', n: 55 },
    coracoes: { nome: 'Corações subindo', cor: '#f43f5e', n: 26 }
  };
  var QTD = { pouco: .5, medio: 1, muito: 1.8 }, VEL = { devagar: .5, normal: 1, rapido: 1.8 };
  var CONF = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#fde047'];
  function sorte(seed) { var x = seed || 7; return function () { x = (x * 16807) % 2147483647; return x / 2147483647 } }
  /* brilho redondo pronto (desenhado uma vez por cor) */
  var BRILHOS = {};
  function brilho(cor) {
    if (BRILHOS[cor]) return BRILHOS[cor];
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64;
    /* o brilho some na própria cor (sumir para preto deixava um anel escuro em volta) */
    var h = /^#([0-9a-f]{6})$/i.exec(cor), fim = h ? 'rgba(' + parseInt(h[1].slice(0, 2), 16) + ',' + parseInt(h[1].slice(2, 4), 16) + ',' + parseInt(h[1].slice(4, 6), 16) + ',0)' : 'rgba(255,255,255,0)';
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, cor); gr.addColorStop(.3, cor); gr.addColorStop(1, fim);
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return (BRILHOS[cor] = c);
  }
  function cria(tipo, W, H, n, r, cor) {
    var ps = [];
    for (var i = 0; i < n; i++) ps.push({ x: r() * W, y: r() * H, r: r(), f: r() * 6.28, v: .4 + r() * .8, a: r() * 6.28, c: tipo === 'confete' ? CONF[i % CONF.length] : cor, vx: (r() - .5), vy: (r() - .5) });
    return ps;
  }
  /* um quadro; t em ms */
  function quadro(g, tipo, ps, W, H, t, dt, vel, cor, Q) {
    var k = H / 720; Q = Q || 1;
    g.setTransform(Q, 0, 0, Q, 0, 0); g.clearRect(0, 0, W, H);
    if (tipo === 'constelacao') {
      g.strokeStyle = cor; g.lineWidth = 1 * k;
      ps.forEach(function (p) { p.x += p.vx * .25 * vel * dt * .06 * k; p.y += p.vy * .25 * vel * dt * .06 * k; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1 });
      var lim = 150 * k;
      for (var i = 0; i < ps.length; i++) for (var j = i + 1; j < ps.length; j++) {
        var dx = ps[i].x - ps[j].x, dy = ps[i].y - ps[j].y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < lim) { g.globalAlpha = (1 - d / lim) * .45; g.beginPath(); g.moveTo(ps[i].x, ps[i].y); g.lineTo(ps[j].x, ps[j].y); g.stroke() }
      }
      g.globalAlpha = .85; g.fillStyle = cor;
      ps.forEach(function (p) { g.beginPath(); g.arc(p.x, p.y, (1.5 + p.r * 2) * k, 0, 7); g.fill() });
      g.globalAlpha = 1; return;
    }
    ps.forEach(function (p) {
      var s = vel * dt * .06 * k;   /* passo deste quadro, em px */
      if (tipo === 'bolinhas') {
        p.y -= p.v * s; p.x += Math.sin(t / 1500 + p.f) * .35 * s; if (p.y < -10 * k) { p.y = H + 10 * k; p.x = Math.random() * W }
        g.globalAlpha = .25 + .45 * Math.pow(Math.sin(t / 900 + p.f), 2); g.drawImage(brilho(p.c), p.x - (3 + p.r * 5) * k, p.y - (3 + p.r * 5) * k, (6 + p.r * 10) * k, (6 + p.r * 10) * k);
      } else if (tipo === 'estrelas') {
        /* 23/11: pisca de verdade — apaga quase toda, acende cresce (sem o clarão redondo, a) */
        var luz = Math.pow(Math.max(0, Math.sin(t / (450 + p.r * 650) * vel + p.f)), 2.2), rr = (1.1 + p.r * 2.4) * k * (.45 + .85 * luz);
        g.globalAlpha = .06 + .94 * luz; g.fillStyle = p.c; g.beginPath(); g.moveTo(p.x, p.y - rr * 2.2); g.lineTo(p.x + rr * .5, p.y - rr * .5); g.lineTo(p.x + rr * 2.2, p.y); g.lineTo(p.x + rr * .5, p.y + rr * .5); g.lineTo(p.x, p.y + rr * 2.2); g.lineTo(p.x - rr * .5, p.y + rr * .5); g.lineTo(p.x - rr * 2.2, p.y); g.lineTo(p.x - rr * .5, p.y - rr * .5); g.fill();
      } else if (tipo === 'neve') {
        p.y += (.5 + p.v) * s; p.x += Math.sin(t / 1200 + p.f) * .5 * s; if (p.y > H + 6 * k) { p.y = -6 * k; p.x = Math.random() * W }
        g.globalAlpha = .55 + p.r * .4; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, (1.2 + p.r * 3) * k, 0, 7); g.fill();
      } else if (tipo === 'confete') {
        p.y += (.4 + p.v * .6) * s; p.a += .03 * vel * dt * .06; if (p.y > H + 10 * k) { p.y = -10 * k; p.x = Math.random() * W }
        g.globalAlpha = .9; g.fillStyle = p.c; var cw = (6 + p.r * 5) * k, ch = cw * .6 * Math.abs(Math.cos(p.a * 2));
        g.setTransform(Q * Math.cos(p.a), Q * Math.sin(p.a), -Q * Math.sin(p.a), Q * Math.cos(p.a), Q * (p.x + Math.sin(t / 1000 + p.f) * 12 * k), Q * p.y); g.fillRect(-cw / 2, -ch / 2, cw, ch); g.setTransform(Q, 0, 0, Q, 0, 0);
      } else if (tipo === 'vagalumes') {
        p.a += (Math.random() - .5) * .3; p.x += Math.cos(p.a) * .5 * s; p.y += Math.sin(p.a) * .5 * s;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        g.globalAlpha = .2 + .8 * Math.pow(Math.max(0, Math.sin(t / (500 + p.r * 700) + p.f)), 2); var vs = (10 + p.r * 10) * k; g.drawImage(brilho(p.c), p.x - vs, p.y - vs, vs * 2, vs * 2);
      } else if (tipo === 'luzes') {
        p.x += p.vx * .3 * s; p.y += p.vy * .3 * s; if (p.x < -100 * k) p.x = W + 100 * k; if (p.x > W + 100 * k) p.x = -100 * k; if (p.y < -100 * k) p.y = H + 100 * k; if (p.y > H + 100 * k) p.y = -100 * k;
        g.globalAlpha = .1 + .12 * Math.sin(t / 2000 + p.f); var ls = (40 + p.r * 70) * k; g.drawImage(brilho(p.c), p.x - ls, p.y - ls, ls * 2, ls * 2);
      } else if (tipo === 'coracoes') {
        p.y -= (.3 + p.v * .5) * s; if (p.y < -30 * k) { p.y = H + 30 * k; p.x = Math.random() * W }
        g.globalAlpha = .35 + p.r * .4; g.fillStyle = p.c; g.font = ((14 + p.r * 22) * k) + 'px serif'; g.fillText('♥', p.x + Math.sin(t / 1100 + p.f) * 14 * k, p.y);
      }
    });
    g.globalAlpha = 1;
  }
  function corGradiente(el, f) {
    if (f && f.tipo === 'gradiente') return [f.cor || '#f7fbff', f.cor2 || '#dcebff', f.ang || 135];
    var c = (f && f.tipo === 'cor' && f.cor) || getComputedStyle(el).backgroundColor || '#f4f7fa';
    return [c, 'color-mix(in srgb,' + c + ' 70%,#fff)', 135, 'color-mix(in srgb,' + c + ' 80%,#000)'];
  }
  /* põe o fundo vivo num palco/camada. anda = false: parado (editor) */
  function aplica(el, s, projeto, anda) {
    var v = s && s.vivo; if (!v || !el) return;
    var d = EA.dimSlide(s), W = d.w, H = d.h, f = s.fundo || {}, vel = VEL[v.vel] || 1;
    [].forEach.call(el.querySelectorAll(':scope > .fv-img, :scope > canvas.fv-part'), function (x) { x.remove() });
    if (v.mov === 'gradiente' && f.tipo !== 'imagem') {
      var gc = corGradiente(el, f);
      el.style.background = 'linear-gradient(' + gc[2] + 'deg,' + gc[0] + ',' + gc[1] + ',' + (gc[3] || gc[0]) + ',' + gc[1] + ')';
      el.style.backgroundSize = '300% 300%';
      if (anda && el.animate) el.animate([{ backgroundPosition: '0% 50%' }, { backgroundPosition: '100% 50%' }], { duration: 14000 / vel, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
    }
    if (v.mov === 'zoom' && f.tipo === 'imagem' && f.midia && !f.giro) {
      var im = document.createElement('div'); im.className = 'fv-img';
      im.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:center/cover no-repeat url("' + EA.urlMidia(projeto, f.midia) + '")';
      el.style.background = ''; el.insertBefore(im, el.firstChild);
      if (anda && im.animate) im.animate([{ transform: 'scale(1) translate(0,0)' }, { transform: 'scale(1.15) translate(-3%,-2%)' }], { duration: 18000 / vel, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
      else im.style.transform = 'scale(1.06) translate(-1%,-1%)';
    }
    var parte = v.part === 'bolhas' ? 'bolinhas' : v.part, tp = TIPOS[parte]; if (!tp) return;
    var cv = document.createElement('canvas'); cv.className = 'fv-part'; cv.width = W; cv.height = H;
    cv.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none';
    var ref = el.querySelector(':scope > .fv-img'); el.insertBefore(cv, ref ? ref.nextSibling : el.firstChild);
    var g = cv.getContext('2d'), r = sorte(11), cor = v.pCor || tp.cor || '#ffffff', ps = cria(parte, W, H, Math.round(tp.n * (QTD[v.pQtd] || 1)), r, cor), pv = VEL[v.pVel] || 1;
    /* 23/11: desenha na resolução em que aparece na tela (até 2×), e não no tamanho do slide esticado */
    var Q = 1, nq = 0;
    function mede() { var b = cv.getBoundingClientRect(); if (!b.width) return; var x = Math.min(2, Math.max(1, Math.round(b.width / W * (window.devicePixelRatio || 1) * 4) / 4)); if (x !== Q) { Q = x; cv.width = Math.round(W * Q); cv.height = Math.round(H * Q) } }
    if (!anda) { if (cv.isConnected) mede(); quadro(g, parte, ps, W, H, 2600, 0, pv, cor, Q); return }
    var t0 = performance.now(), ult = t0, entrou = false, espera = 0;
    (function q() {
      /* o slide é montado antes de entrar na tela: espera entrar; depois para quando ele sai */
      if (!cv.isConnected) { if (!entrou && espera++ < 600) requestAnimationFrame(q); return }
      entrou = true;
      if (cv.closest('[data-saiu]')) return;
      if (nq++ % 120 === 0) mede();
      var agora = performance.now(); quadro(g, parte, ps, W, H, agora - t0, Math.min(64, agora - ult), pv, cor, Q); ult = agora;
      requestAnimationFrame(q);
    })();
  }
  EA.FundoVivo = { TIPOS: TIPOS, aplica: aplica };
})();
