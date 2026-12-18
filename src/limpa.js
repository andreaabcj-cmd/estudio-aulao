/* Limpeza do que vem de um arquivo .aulao de outra pessoa: o material pode trazer código escondido dentro de um texto ou
   desenho. Só mexe no que é perigoso ou malformado; material normal passa sem nenhuma mudança. */
(function () {
  var EA = window.EA;
  var RUINS = { script: 1, iframe: 1, frame: 1, frameset: 1, object: 1, embed: 1, meta: 1, link: 1, base: 1, form: 1, handler: 1, portal: 1 };
  function ruim(no) {
    var els = no.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var e = els[i], n = e.localName.toLowerCase();
      if (RUINS[n]) return true;
      for (var k = 0; k < e.attributes.length; k++) {
        var a = e.attributes[k], nome = a.name.toLowerCase(), v = String(a.value).replace(/[\u0000- ]/g, '').toLowerCase();
        if (nome.indexOf('on') === 0 || nome === 'srcdoc' || /^(javascript|vbscript|data:text)/.test(v)) return true;
        if (nome === 'attributename' && /^(on|href|xlink:href)/.test(v)) return true;
      }
      if (e.content && ruim(e.content)) return true;
    }
    return false;
  }
  function perigoso(s) {
    if (!/<[a-z!\/?]/i.test(s)) return false;
    var P = new DOMParser();   /* documento parado: nada dele roda */
    return [s, '<svg>' + s + '</svg>'].some(function (t) { var d = P.parseFromString(t, 'text/html'); return ruim(d) });
  }
  function textoPuro(s) { return EA.esc(new DOMParser().parseFromString(s, 'text/html').body.textContent || '') }
  var ID = /^[\w-]{1,80}$/, NUM = { x: 1, y: 1, w: 1, h: 1, rot: 1, op: 1, passo: 1, dur: 1, atraso: 1, kfPasso: 1, borda: 1, raio: 1, tam: 1 };
  function anda(x, emMarcacao) {
    Object.keys(x).forEach(function (k) {
      var v = x[k], marc = emMarcacao || /^(html|svg|quadros|campos)$/.test(k);
      if (v && typeof v === 'object') { anda(v, marc); return }
      if (typeof v !== 'string') return;
      if (NUM[k] && v !== '' && !isNaN(parseFloat(v))) { x[k] = parseFloat(v); return }
      if (marc) { if (perigoso(v)) x[k] = k === 'svg' || emMarcacao && /<svg/i.test(v) ? '' : textoPuro(v); return }
      if (/^(id|liga)$/.test(k)) { if (v && !ID.test(v)) x[k] = EA.uid(); return }
      if (/^(src\d*|midia\d*)$/.test(k)) { if (/["'<>]|^\s*(javascript|vbscript):/i.test(v)) x[k] = ''; return }
      /* cores, medidas e nomes entram em atributos: sem aspas duplas nem sinais de marcação */
      if (/^(cor\w*|\w*Cor|nome|fonte|peso|alinha|lado|tipo|forma|masc|filtro|estilo|formato|modelo|efeito|som|alvo|por|ang)$/.test(k) && /["<>]/.test(v)) x[k] = v.replace(/["<>]/g, '');
      else if (perigoso(v)) x[k] = v.replace(/</g, '‹');
    });
  }
  EA.limpaProjeto = function (p) {
    if (p.id && !ID.test(p.id)) p.id = EA.uid();
    p.titulo = String(p.titulo == null ? '' : p.titulo).replace(/[<>]/g, '');
    var m = p.midia && typeof p.midia === 'object' ? p.midia : {}, limpo = {};
    Object.keys(m).forEach(function (k) {
      var q = m[k]; if (!ID.test(k) || !q || typeof q.dados !== 'string' || !/^data:/i.test(q.dados) || /["<>]/.test(q.dados) || /^data:text\/html/i.test(q.dados)) return;
      var n = limpo[k] = { tipo: /^(imagem|video|audio)$/.test(q.tipo) ? q.tipo : 'imagem', nome: String(q.nome || '').replace(/["<>]/g, ''), dados: q.dados };
      if (+q.w && +q.h) { n.w = +q.w; n.h = +q.h }
    });
    p.midia = limpo;
    p.slides.forEach(function (s) { anda(s, false) });
    if (p.mestre) anda(p.mestre, false);
    return p;
  };
})();
