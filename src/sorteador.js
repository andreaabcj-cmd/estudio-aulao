/* Sorteador de design (16/12): o mesmo texto em vários desenhos. Cada layout devolve objetos comuns (texto, forma, imagem),
   então tudo continua editável. Ao sortear, o que a pessoa escreveu (e a foto que trocou) vai junto para o desenho novo. */
(function () {
  var EA = window.EA;
  var FOTO = 'assets/sorteador/foto.svg';
  /* "Padrão" é o visual do Estúdio (cores do tema e fonte de sempre) e é o inicial; os outros são opção de quem quiser mudar.
     sb = texto sobre a cor b; tri/triTx = três cores seguidas e o texto sobre cada uma; escuro = destaque sobre fundo escuro */
  var CORES = {
    tema: { nome: 'Padrão', padrao: true, bg: 'var(--fundo)', ink: 'var(--tinta)', a: 'var(--azul)', b: 'var(--azul2)', c: 'var(--palido)', card: 'var(--cartao)', sc: 'var(--tinta)', sb: '#fff', escuro: 'var(--palido)', tri: ['var(--azul)', 'var(--azul2)', 'var(--tinta)'], triTx: ['#fff', '#fff', '#fff'], notas: ['var(--palido)', 'var(--cartao)', 'var(--palido)'] },
    claro: { nome: 'Claro', bg: '#f6f3ee', ink: '#16181d', a: '#2f5bea', b: '#ff6b4a', c: '#ffd166', card: '#ffffff', sc: '#16181d', sb: '#16181d' },
    noite: { nome: 'Noite', bg: '#101218', ink: '#f4f6fb', a: '#7c5cff', b: '#22d3a6', c: '#ff8fb1', card: '#1c1f29', sc: '#16181d', sb: '#16181d' },
    vivo: { nome: 'Vivo', bg: '#c8f25a', ink: '#101010', a: '#ff4d8d', b: '#2b2bff', c: '#ff8a1f', card: '#ffffff', sc: '#101010', sb: '#ffffff' }
  };
  var TIPOS = [['capa', 'Capa'], ['intro', 'Introdução'], ['indice', 'Índice'], ['conteudo', 'Conteúdo'], ['recap', 'Recap'], ['final', 'Final']];
  /* textos de exemplo por tipo: t título, s apoio, p1..p4 pontos, d1..d3 detalhes */
  var EXEMPLO = {
    capa: { t: 'Título da aula', s: 'Uma frase sobre o que a pessoa vai aprender' },
    intro: { t: 'O que faz alguém parar para olhar?', s: 'Antes de começar, pense numa resposta.', p1: 'Entender o problema', p2: 'Ver um exemplo real', p3: 'Fazer o seu' },
    indice: { t: 'Nesta aula', p1: 'Primeiro assunto', p2: 'Segundo assunto', p3: 'Terceiro assunto', p4: 'Quarto assunto' },
    conteudo: { t: 'O ponto principal desta parte', s: 'Explique em poucas linhas o que a pessoa precisa entender, com um exemplo do dia a dia.', p1: 'Primeiro ponto', p2: 'Segundo ponto', p3: 'Terceiro ponto', d1: 'Uma frase que explica.', d2: 'Uma frase que explica.', d3: 'Uma frase que explica.' },
    recap: { t: 'Para levar de hoje', p1: 'Primeira ideia', p2: 'Segunda ideia', p3: 'Terceira ideia' },
    final: { t: 'Obrigado!', s: 'Agora é com você. Qualquer dúvida, é só chamar.', p1: 'Praticar hoje', p2: 'Revisar na semana', p3: 'Chamar se travar' }
  };

  /* ---------- peças ---------- */
  var P, D, L; /* cores, textos e lista do layout que está sendo montado */
  function poe(o, papel) { if (papel) o.papel = papel; L.push(o); return o }
  function B(x, y, w, h, cor, e) {
    e = e || {};
    return poe(EA.novoObjeto('forma', { forma: e.forma || 'ret', cor: cor, raio: e.raio || 0, borda: e.borda, corBorda: e.corBorda, sombra: e.sombra }, { x: x, y: y, w: w, h: h, rot: e.rot, op: e.op, entra: e.entra || 'aparecer', atraso: e.atraso }));
  }
  function O(x, y, d, cor, e) { return B(x, y, d, d, cor, Object.assign({ forma: 'circulo', entra: 'pop' }, e || {})) }
  /* texto; `papel` diz qual texto da pessoa mora nesta caixa (sem papel = enfeite) */
  function X(papel, x, y, w, h, tam, cor, e) {
    e = e || {};
    var texto = D[papel] != null ? D[papel] : papel;
    /* no Padrão a fonte é a do Estúdio; o cartaz encolhe um pouco porque ela é mais larga */
    if (P.padrao && e.fonte) { if (e.fonte === 'cartaz') { tam = Math.round(tam * .78); e = Object.assign({}, e, { peso: 800 }) } e = Object.assign({}, e, { fonte: null }) }
    var props = { html: texto, tam: tam, peso: e.peso || 400, cor: cor || P.ink, altura: e.altura || 1.12, alinha: e.alinha, espaco: e.espaco, fonte: e.fonte, vert: e.vert, caixa: e.caixa, italico: e.italico };
    return poe(EA.novoObjeto('texto', props, { x: x, y: y, w: w, h: h, rot: e.rot, entra: e.entra || 'subir', atraso: e.atraso, quando: e.quando }), D[papel] != null ? papel : '');
  }
  /* enfeite escrito: número, símbolo, rótulo fixo */
  function R(texto, x, y, w, h, tam, cor, e) { var o = X('', x, y, w, h, tam, cor, e); o.props.html = texto; return o }
  function foto(x, y, w, h, raio, e) {
    e = e || {};
    var props = Object.assign({ src: FOTO, nomeFoto: 'Sua foto', ajuste: 'cover', raio: raio || 0, masc: e.masc }, D.foto || {});
    return poe(EA.novoObjeto('imagem', props, { x: x, y: y, w: w, h: h, rot: e.rot, entra: e.entra || 'aparecer', atraso: e.atraso }), 'foto');
  }
  function G(peso, extra) { return Object.assign({ peso: peso || 700, espaco: -.02 }, extra || {}) }
  var SERIF = { fonte: 'serif', altura: 1.1 }, CARTAZ = { fonte: 'cartaz', caixa: true, altura: 1 };
  function com(a, b) { return Object.assign({}, a, b) }
  var TRES = [0, 1, 2], QUATRO = [0, 1, 2, 3];
  function n2(i) { return '0' + (i + 1) }
  function cor3(i) { return P.tri ? P.tri[i % 3] : [P.a, P.b, P.c][i % 3] }
  /* cor do texto sobre a cor i de cor3 */
  function sobre(i) { return P.triTx ? P.triTx[i % 3] : i % 3 === 2 ? P.sc : '#fff' }
  function linha(x1, y1, x2, y2, esp, cor) {
    var dx = x2 - x1, dy = y2 - y1, n = Math.round(Math.hypot(dx, dy));
    B(Math.round((x1 + x2) / 2 - n / 2), Math.round((y1 + y2) / 2 - esp / 2), n, esp, cor, { raio: esp / 2, rot: Math.round(Math.atan2(dy, dx) * 180 / Math.PI * 10) / 10 });
  }

  /* ---------- layouts ---------- */
  var LAYOUTS = {
    capa: [
      ['C1', 'Metade e foto', function () { B(0, 0, 14, 720, P.a); X('t', 80, 210, 560, 200, 80, P.ink, G(800, { vert: 'fim' })); B(84, 440, 90, 8, P.b); X('s', 84, 478, 520, 90, 28); foto(700, 0, 580, 720, 0, { entra: 'direita' }) }],
      ['C2', 'Revista', function () { R('EDIÇÃO 01', 80, 52, 400, 30, 18, P.ink, { espaco: .3 }); B(80, 96, 1120, 2, P.ink); X('t', 80, 150, 790, 390, 104, P.ink, SERIF); B(80, 580, 1120, 2, P.ink); X('s', 80, 600, 700, 80, 26, P.ink, com(SERIF, { italico: true })); foto(900, 130, 300, 420, 150) }],
      ['C4', 'Arco e círculo', function () { O(760, -160, 700, P.a); O(660, 430, 220, P.c); foto(850, 110, 360, 640, 180, { entra: 'subir' }); X('t', 90, 180, 620, 300, 84, P.ink, G(800, { vert: 'meio' })); B(90, 520, 520, 84, 'transparent', { raio: 42, borda: 2, corBorda: P.ink }); X('s', 112, 524, 476, 76, 22, P.ink, { alinha: 'center', vert: 'meio' }) }],
      ['C5', 'Letra gigante', function () { B(0, 0, 1280, 720, P.ink); X('t', 40, 30, 1220, 540, 200, P.bg, CARTAZ); B(0, 590, 1280, 130, P.b, { entra: 'esquerda' }); X('s', 60, 602, 1020, 106, 36, P.sb, com(CARTAZ, { vert: 'meio', altura: 1.1 })); R('✶', 1120, 600, 120, 100, 90, P.sb, { entra: 'pop' }) }],
      ['C7', 'Foto inteira com faixa', function () { foto(0, 0, 1280, 720, 0, { entra: 'zoom' }); B(0, 430, 1280, 290, P.ink, { op: .92, entra: 'subir' }); B(80, 430, 180, 12, P.b); X('t', 80, 470, 1120, 140, 72, P.bg, G(800, { vert: 'meio' })); X('s', 80, 626, 1120, 50, 26, P.bg) }],
      ['C8', 'Número gigante', function () { R('01', 640, 10, 640, 520, 440, P.a, { peso: 800, alinha: 'right', altura: 1, espaco: -.06, entra: 'direita' }); B(80, 110, 70, 70, P.b); X('t', 80, 250, 720, 300, 88, P.ink, G(800, { vert: 'fim' })); B(80, 586, 1120, 2, P.ink); X('s', 80, 606, 900, 70, 26) }]
    ],
    intro: [
      ['N1', 'Pergunta de abertura', function () { B(0, 0, 1280, 720, P.a); R('?', 850, 40, 360, 560, 520, 'rgba(255,255,255,.18)', { peso: 800, alinha: 'center', altura: 1, entra: 'pop' }); X('t', 90, 150, 880, 340, 80, '#fff', G(800, { vert: 'meio' })); B(90, 530, 90, 8, P.c); X('s', 90, 566, 800, 70, 28, '#fff') }],
      ['N2', 'Quem fala', function () { O(70, 110, 500, P.c); foto(100, 140, 440, 440, 220); X('t', 640, 90, 560, 170, 52, P.ink, G(800, { vert: 'fim' })); X('s', 640, 280, 560, 70, 22); TRES.forEach(function (i) { var y = 380 + i * 96; B(640, y, 56, 56, cor3(i), { raio: 14, entra: 'pop', atraso: .2 + i * .1 }); R(String(i + 1), 640, y + 10, 56, 36, 26, sobre(i), { peso: 700, alinha: 'center' }); X('p' + (i + 1), 720, y + 10, 480, 44, 28, P.ink, { peso: 600, atraso: .25 + i * .1 }) }) }],
      ['N3', 'Hoje você vai', function () { X('t', 80, 70, 1120, 150, 58, P.ink, G(800, { alinha: 'center', vert: 'meio' })); TRES.forEach(function (i) { var x = 80 + i * 384; B(x, 260, 352, 370, P.card, { raio: 28, sombra: true, entra: 'subir', atraso: .15 + i * .12 }); O(x + 36, 296, 96, cor3(i)); R('✓', x + 36, 316, 96, 60, 46, sobre(i), { peso: 800, alinha: 'center' }); X('p' + (i + 1), x + 36, 430, 280, 170, 40, P.ink, G(700, { atraso: .25 + i * .12 })) }) }],
      ['N4', 'Antes de começar', function () { B(0, 0, 480, 720, P.ink, { entra: 'esquerda' }); R('1', 0, 120, 480, 440, 400, P.escuro || P.b, { peso: 800, alinha: 'center', altura: 1, entra: 'pop' }); R('minuto', 0, 560, 480, 60, 40, P.bg, { alinha: 'center', espaco: .3, caixa: true }); X('t', 560, 140, 640, 340, 66, P.ink, G(800, { vert: 'fim' })); B(560, 512, 90, 8, P.a); X('s', 560, 548, 640, 90, 28) }],
      ['N5', 'Conversa', function () { foto(80, 430, 130, 130, 65); B(240, 110, 800, 260, P.card, { raio: 40, sombra: true, entra: 'pop' }); X('t', 290, 140, 700, 200, 50, P.ink, G(700, { vert: 'meio' })); B(240, 450, 640, 130, P.a, { raio: 40, entra: 'pop', atraso: .4 }); X('s', 284, 462, 560, 106, 28, '#fff', { vert: 'meio', atraso: .5 }) }],
      ['N6', 'Cartaz de cinema', function () { B(0, 0, 1280, 720, P.ink); B(40, 40, 1200, 640, 'transparent', { borda: 4, corBorda: P.c }); R('★  ESTREIA  ★', 80, 76, 1120, 44, 26, P.c, { alinha: 'center', espaco: .4 }); X('t', 100, 150, 1080, 370, 140, P.bg, com(CARTAZ, { alinha: 'center', vert: 'meio' })); X('s', 190, 540, 900, 90, 28, P.c, { alinha: 'center', vert: 'meio' }) }]
    ],
    indice: [
      ['I1', 'Coluna colorida', function () { B(0, 0, 430, 720, P.a, { entra: 'esquerda' }); X('t', 70, 200, 320, 320, 66, '#fff', G(800, { vert: 'meio' })); QUATRO.forEach(function (i) { var y = 96 + i * 140; R(n2(i), 500, y, 110, 70, 56, P.a, { peso: 800 }); X('p' + (i + 1), 630, y + 6, 580, 80, 34, P.ink, { vert: 'meio', atraso: .1 * i }); if (i < 3) B(500, y + 108, 700, 2, P.ink, { op: .15 }) }) }],
      ['I2', 'Quatro cartões', function () { X('t', 80, 54, 1120, 90, 60, P.ink, G(800)); QUATRO.forEach(function (i) { var x = 80 + (i % 2) * 570, y = 180 + Math.floor(i / 2) * 250, c = i === 0; B(x, y, 550, 230, c ? P.a : P.card, { raio: 24, entra: 'pop', atraso: .1 * i }); R(n2(i), x + 36, y + 26, 200, 60, 44, c ? '#fff' : P.b, { peso: 800 }); X('p' + (i + 1), x + 36, y + 110, 480, 90, 34, c ? '#fff' : P.ink, { peso: 600, vert: 'fim', atraso: .1 * i }) }) }],
      ['I3', 'Linha do tempo', function () { X('t', 80, 90, 1120, 100, 64, P.ink, G(800, { alinha: 'center' })); B(120, 396, 1040, 8, P.a, { raio: 4, entra: 'esquerda' }); QUATRO.forEach(function (i) { var x = 200 + i * 293; O(x - 36, 364, 72, P.bg, { borda: 8, corBorda: P.a, atraso: .15 * i }); R(String(i + 1), x - 36, 383, 72, 40, 30, P.ink, { peso: 800, alinha: 'center' }); X('p' + (i + 1), x - 125, 470, 250, 140, 30, P.ink, { alinha: 'center', atraso: .15 * i }) }) }],
      ['I4', 'Sumário de revista', function () { X('t', 80, 70, 440, 170, 76, P.ink, com(SERIF, { italico: true, vert: 'fim' })); foto(80, 260, 380, 380, 0); QUATRO.forEach(function (i) { var y = 100 + i * 140; B(560, y, 640, 2, P.ink); X('p' + (i + 1), 560, y + 22, 530, 100, 34, P.ink, com(SERIF, { atraso: .1 * i })); R(n2(i), 1100, y + 18, 100, 70, 52, P.b, { fonte: 'serif', alinha: 'right' }) }) }],
      ['I5', 'Mapa de metrô', function () { var pos = [[190, 520], [470, 300], [790, 470], [1070, 240]]; X('t', 80, 60, 900, 120, 64, P.ink, CARTAZ); TRES.forEach(function (i) { linha(pos[i][0], pos[i][1], pos[i + 1][0], pos[i + 1][1], 26, cor3(i)) }); QUATRO.forEach(function (i) { var p = pos[i]; O(p[0] - 34, p[1] - 34, 68, P.card, { borda: 10, corBorda: P.ink, atraso: .2 * i }); X('p' + (i + 1), p[0] - 135, i % 2 ? p[1] - 140 : p[1] + 56, 270, 84, 28, P.ink, { peso: 700, alinha: 'center', vert: i % 2 ? 'fim' : null, atraso: .2 * i }) }) }],
      ['I6', 'Pastas de arquivo', function () { var cs = [P.a, P.b, P.c, P.card], tx = ['#fff', '#fff', P.sc, P.ink]; X('t', 80, 46, 900, 90, 54, P.ink, G(800)); QUATRO.forEach(function (i) { var y = 170 + i * 128, x = 80 + i * 250; B(x, y, 250, 80, cs[i], { raio: 18, entra: 'subir', atraso: .12 * i }); R('pasta ' + n2(i), x, y + 16, 250, 34, 24, tx[i], { fonte: 'mono', alinha: 'center', atraso: .12 * i }); B(60, y + 54, 1160, 738 - y, cs[i], { raio: 20, sombra: true, entra: 'subir', atraso: .12 * i }); X('p' + (i + 1), 110, y + 66, 1050, 52, 32, tx[i], { peso: 700, vert: 'meio', atraso: .12 * i }) }) }]
    ],
    conteudo: [
      ['E1', 'Texto e imagem', function () { X('t', 80, 80, 560, 200, 54, P.ink, G(800, { vert: 'fim' })); B(84, 312, 90, 8, P.b); X('s', 80, 352, 540, 280, 28, P.ink, { altura: 1.45 }); B(720, 110, 500, 550, P.c, { raio: 28 }); foto(690, 70, 500, 550, 28, { entra: 'direita' }) }],
      ['E2', 'Três pontos', function () { X('t', 80, 70, 1120, 130, 52, P.ink, G(800, { vert: 'meio' })); TRES.forEach(function (i) { var x = 80 + i * 384; B(x, 240, 352, 400, P.card, { raio: 24, sombra: true, atraso: .12 * i }); B(x + 32, 280, 70, 10, cor3(i), { raio: 5 }); X('p' + (i + 1), x + 32, 318, 290, 110, 36, P.ink, G(700, { atraso: .15 + .12 * i })); X('d' + (i + 1), x + 32, 450, 290, 170, 24, P.ink, { altura: 1.45, atraso: .2 + .12 * i }) }) }],
      ['E3', 'Passo a passo', function () { X('t', 80, 70, 1120, 130, 52, P.ink, G(800, { vert: 'meio' })); TRES.forEach(function (i) { var x = 80 + i * 400; B(x, 250, 320, 130, cor3(i), { raio: 20, entra: 'esquerda', atraso: .25 * i }); R('Passo ' + (i + 1), x, 292, 320, 50, 36, sobre(i), { peso: 800, alinha: 'center', atraso: .25 * i }); if (i < 2) R('→', x + 320, 280, 80, 70, 52, P.ink, { alinha: 'center' }); X('p' + (i + 1), x, 412, 320, 90, 32, P.ink, G(700, { alinha: 'center', atraso: .25 * i })); X('d' + (i + 1), x, 516, 320, 130, 22, P.ink, { alinha: 'center', altura: 1.45, atraso: .25 * i }) }) }],
      ['E4', 'Lado a lado', function () { X('t', 80, 60, 1120, 130, 50, P.ink, G(800, { alinha: 'center', vert: 'meio' })); [0, 1].forEach(function (i) { var x = 80 + i * 570, c = i ? P.b : P.a; B(x, 220, 550, 430, P.card, { raio: 24, sombra: true, entra: i ? 'direita' : 'esquerda' }); B(x, 220, 550, 16, c, { raio: 8 }); O(x + 40, 268, 72, c); R(i ? '✓' : '✕', x + 40, 282, 72, 50, 36, '#fff', { peso: 800, alinha: 'center' }); X('p' + (i + 1), x + 40, 370, 470, 100, 36, P.ink, G(700, { quando: i ? 'clique' : 'auto' })); X('d' + (i + 1), x + 40, 490, 470, 140, 26, P.ink, { altura: 1.45 }) }) }],
      ['E5', 'Conceito em destaque', function () { B(0, 0, 1280, 440, P.a, { entra: 'aparecer' }); X('t', 100, 60, 1080, 180, 66, '#fff', G(800, { vert: 'fim' })); X('s', 100, 264, 940, 140, 28, '#fff', { altura: 1.45 }); TRES.forEach(function (i) { var x = 80 + i * 384; B(x, 480, 352, 180, P.card, { raio: 20, sombra: true, entra: 'subir', atraso: .15 * i }); R('exemplo ' + (i + 1), x + 28, 502, 290, 30, 16, P.b, { peso: 700, caixa: true, espaco: .2 }); X('p' + (i + 1), x + 28, 540, 296, 100, 28, P.ink, { peso: 600, atraso: .15 * i }) }) }],
      ['E6', 'Lista com foto', function () { foto(0, 0, 460, 720, 0, { entra: 'esquerda' }); X('t', 540, 60, 660, 160, 48, P.ink, G(800, { vert: 'fim' })); TRES.forEach(function (i) { var y = 262 + i * 142; R(n2(i), 540, y, 100, 70, 48, cor3(i) === P.c ? P.a : cor3(i), { peso: 800 }); X('p' + (i + 1), 660, y, 540, 46, 32, P.ink, G(700, { atraso: .15 * i })); X('d' + (i + 1), 660, y + 50, 540, 70, 22, P.ink, { atraso: .2 + .15 * i }); if (i < 2) B(540, y + 126, 660, 2, P.ink, { op: .15 }) }) }],
      ['E7', 'Janela de computador', function () { B(0, 0, 1280, 720, P.a); B(110, 70, 1060, 590, P.card, { raio: 24, sombra: true, entra: 'pop' }); B(110, 70, 1060, 68, P.ink, { raio: 24 }); B(110, 114, 1060, 24, P.ink); [0, 1, 2].forEach(function (i) { O(144 + i * 34, 94, 20, [P.b, P.c, '#8a8f98'][i]) }); X('t', 180, 170, 920, 130, 48, P.ink, G(800, { vert: 'meio' })); X('s', 180, 312, 920, 110, 26, P.ink, { altura: 1.45 }); TRES.forEach(function (i) { var y = 446 + i * 66; R('▸', 180, y + 6, 40, 40, 30, P.a); X('p' + (i + 1), 228, y + 6, 870, 46, 28, P.ink, { peso: 600, quando: 'clique' }) }) }],
      ['E8', 'Centro e satélites', function () { var pos = [[230, 250], [1050, 250], [640, 590]]; pos.forEach(function (p) { linha(640, 340, p[0], p[1], 8, P.ink) }); O(420, 120, 440, P.a); X('t', 470, 200, 340, 280, 44, '#fff', G(800, { alinha: 'center', vert: 'meio' })); TRES.forEach(function (i) { var p = pos[i]; B(p[0] - 180, p[1] - 75, 360, 150, P.card, { raio: 28, borda: 5, corBorda: cor3(i), entra: 'pop', atraso: .2 + .2 * i }); X('p' + (i + 1), p[0] - 160, p[1] - 60, 320, 120, 30, P.ink, { peso: 700, alinha: 'center', vert: 'meio', atraso: .25 + .2 * i }) }) }]
    ],
    recap: [
      ['R1', 'Três colunas', function () { X('t', 80, 70, 1120, 110, 64, P.ink, G(800)); TRES.forEach(function (i) { var x = 80 + i * 384; B(x, 230, 352, 8, cor3(i), { entra: 'esquerda', atraso: .15 * i }); R(n2(i), x, 270, 240, 130, 110, cor3(i), { peso: 800, atraso: .15 * i }); X('p' + (i + 1), x, 430, 330, 220, 38, P.ink, { peso: 600, atraso: .2 + .15 * i }) }) }],
      ['R2', 'Mosaico com destaque', function () { B(40, 40, 700, 640, P.a, { raio: 28 }); X('t', 90, 100, 600, 60, 30, '#fff', { espaco: .12, caixa: true }); X('p1', 90, 220, 600, 410, 72, '#fff', G(800, { vert: 'meio' })); B(760, 40, 480, 310, P.card, { raio: 28, entra: 'direita' }); X('p2', 800, 80, 400, 230, 44, P.ink, G(800, { vert: 'meio' })); B(760, 370, 480, 310, P.c, { raio: 28, entra: 'direita', atraso: .15 }); X('p3', 800, 410, 400, 230, 44, P.sc, G(800, { vert: 'meio' })) }],
      ['R3', 'Lista marcada', function () { X('t', 80, 180, 420, 240, 68, P.ink, G(800, { vert: 'fim' })); B(84, 450, 90, 8, P.b); TRES.forEach(function (i) { var y = 110 + i * 180; B(560, y, 640, 150, P.card, { raio: 20, sombra: true, entra: 'direita', atraso: .15 * i }); O(590, y + 40, 70, P.a, { atraso: .2 + .15 * i }); R('✓', 590, y + 52, 70, 50, 40, '#fff', { peso: 800, alinha: 'center', atraso: .2 + .15 * i }); X('p' + (i + 1), 690, y + 20, 480, 110, 34, P.ink, { peso: 600, vert: 'meio', atraso: .15 * i }) }) }],
      ['R4', 'Frase grande', function () { R('“', 70, 20, 220, 260, 260, P.b, { fonte: 'serif', altura: 1 }); X('p1', 140, 170, 1000, 320, 80, P.ink, com(SERIF, { italico: true, vert: 'meio' })); [0, 1].forEach(function (i) { var x = 140 + i * 520; B(x, 540, 490, 100, 'transparent', { raio: 50, borda: 3, corBorda: P.a, atraso: .3 + .2 * i }); X('p' + (i + 2), x + 20, 546, 450, 88, 26, P.ink, { peso: 600, alinha: 'center', vert: 'meio', atraso: .3 + .2 * i }) }) }],
      ['R6', 'Post-its no quadro', function () { var cs = P.notas || ['#ffe566', '#ff9ec4', '#8fe3ff'], r = [-6, 3, -3], ys = [260, 300, 245]; X('t', 80, 60, 1120, 150, 90, P.ink, { fonte: 'caligrafia', alinha: 'center', vert: 'meio' }); TRES.forEach(function (i) { var x = 110 + i * 370, y = ys[i]; B(x, y, 320, 320, cs[i], { rot: r[i], sombra: true, entra: 'pop', atraso: .2 * i }); B(x + 100, y - 22, 120, 44, 'rgba(255,255,255,.6)', { rot: r[i] + 4, sombra: true }); X('p' + (i + 1), x + 28, y + 40, 264, 240, 44, P.notas ? P.ink : '#161616', { fonte: 'caligrafia', alinha: 'center', vert: 'meio', rot: r[i], atraso: .2 * i }) }) }],
      ['R7', 'Três selos', function () { B(0, 0, 1280, 720, P.ink); X('t', 80, 80, 1120, 110, 64, P.bg, G(800, { alinha: 'center' })); TRES.forEach(function (i) { var x = 110 + i * 390; O(x, 240, 280, cor3(i), { atraso: .2 * i }); O(x + 18, 258, 244, 'transparent', { borda: 4, corBorda: sobre(i), atraso: .2 * i }); R(String(i + 1), x, 310, 280, 140, 120, sobre(i), { peso: 800, alinha: 'center', altura: 1, atraso: .2 * i }); X('p' + (i + 1), x - 20, 550, 320, 130, 32, P.bg, { peso: 700, alinha: 'center', atraso: .2 * i }) }) }]
    ],
    final: [
      ['F1', 'Obrigado com foto', function () { B(830, 0, 560, 720, P.a, { forma: 'diagonal', entra: 'direita' }); X('t', 80, 150, 660, 220, 110, P.ink, G(800, { vert: 'fim' })); B(84, 400, 90, 8, P.b); X('s', 80, 440, 600, 130, 28, P.ink, { altura: 1.45 }); foto(820, 150, 380, 420, 190) }],
      ['F2', 'Próximos passos', function () { X('t', 80, 60, 1120, 120, 72, P.ink, G(800, { alinha: 'center' })); X('s', 190, 190, 900, 70, 26, P.ink, { alinha: 'center' }); TRES.forEach(function (i) { var x = 80 + i * 384; B(x, 310, 352, 330, cor3(i), { raio: 28, entra: 'subir', atraso: .15 * i }); R(n2(i), x + 32, 340, 200, 70, 52, sobre(i), { peso: 800, atraso: .15 * i }); X('p' + (i + 1), x + 32, 440, 290, 170, 40, sobre(i), G(700, { vert: 'fim', atraso: .2 + .15 * i })) }) }],
      ['F3', 'Perguntas', function () { B(0, 0, 1280, 720, P.a); B(190, 100, 900, 420, P.card, { raio: 60, sombra: true, entra: 'pop' }); B(300, 470, 140, 130, P.card, { forma: 'triangulo', rot: 180 }); X('t', 250, 150, 780, 210, 90, P.ink, G(800, { alinha: 'center', vert: 'fim' })); X('s', 290, 385, 700, 100, 28, P.ink, { alinha: 'center' }); O(980, 530, 150, P.c); R('?', 980, 552, 150, 110, 90, P.sc, { peso: 800, alinha: 'center', altura: 1 }) }],
      ['F4', 'Letra gigante', function () { B(0, 0, 1280, 720, P.b); X('t', 40, 60, 1200, 440, 230, '#fff', com(CARTAZ, { alinha: 'center', vert: 'meio' })); B(0, 540, 1280, 180, P.ink, { entra: 'subir' }); X('s', 90, 560, 1100, 140, 34, P.bg, { alinha: 'center', vert: 'meio' }) }],
      ['F5', 'Cartão de contato', function () { O(-200, 360, 700, P.c, { op: .8 }); O(900, -220, 620, P.a); B(240, 150, 800, 420, P.card, { raio: 32, sombra: true, entra: 'pop' }); foto(290, 220, 190, 190, 95); X('t', 520, 210, 470, 210, 60, P.ink, G(800, { vert: 'meio' })); B(290, 446, 700, 2, P.ink, { op: .2 }); X('s', 290, 468, 700, 80, 26, P.ink, { altura: 1.4 }) }]
    ]
  };

  /* ---------- montar e sortear ---------- */
  function achaLayout(tipo, id) { return (LAYOUTS[tipo] || []).find(function (l) { return l[0] === id }) }
  /* o que a pessoa escreveu ou trocou no slide volta para `dados` antes de redesenhar */
  function recolhe(s) {
    var m = s.sorteio; if (!m) return;
    s.objs.forEach(function (o) {
      if (o.sorteado !== m.marca || !o.papel) return;
      if (o.papel === 'foto') { if (o.props.src !== FOTO || o.props.midia) m.dados.foto = { src: o.props.src, midia: o.props.midia, nomeFoto: o.props.nomeFoto, fx: o.props.fx, fy: o.props.fy, zoom: o.props.zoom }; return }
      if (o.props.html !== m.usado[o.papel]) m.dados[o.papel] = o.props.html;
    });
  }
  /* monta o layout `id` no slide `s`; o que a pessoa acrescentou por conta própria fica por cima */
  function monta(s, tipo, id, cores) {
    var lay = achaLayout(tipo, id), m = s.sorteio || { marca: EA.uid(), dados: {}, usado: {}, hist: [] };
    var extras = s.objs.filter(function (o) { return o.sorteado !== m.marca });
    P = CORES[cores] || CORES.tema; D = Object.assign({}, EXEMPLO[tipo], m.dados); L = [];
    lay[2]();
    m.usado = {};
    L.forEach(function (o) { o.sorteado = m.marca; if (o.papel && o.papel !== 'foto') m.usado[o.papel] = o.props.html });
    m.tipo = tipo; m.layout = id; m.cores = cores; s.sorteio = m;
    s.objs = L.concat(extras); s.fundo = P.padrao ? { tipo: 'tema', cor: '' } : { tipo: 'cor', cor: P.bg };
    return s;
  }
  function outro(tipo, atual) {
    var l = LAYOUTS[tipo].filter(function (x) { return x[0] !== atual });
    return l[Math.floor(Math.random() * l.length)][0];
  }
  EA.Sorteador = {
    TIPOS: TIPOS, CORES: CORES, LAYOUTS: LAYOUTS,
    novo: function (tipo, id, cores) { var s = EA.novoSlide([]); s.nome = ''; return monta(s, tipo, id || outro(tipo), cores) },
    /* aplica no slide que já veio do sorteador; devolve false se não for um deles */
    aplica: function (s, tipo, id, cores, voltando) {
      var m = s && s.sorteio; if (!m) return false;
      recolhe(s);
      if (!voltando) { m.hist.push([m.tipo, m.layout, m.cores]); if (m.hist.length > 30) m.hist.shift() }
      monta(s, tipo || m.tipo, id || outro(tipo || m.tipo, m.layout), cores || m.cores);
      return true;
    },
    volta: function (s) {
      var m = s && s.sorteio; if (!m || !m.hist.length) return false;
      var h = m.hist.pop();
      return EA.Sorteador.aplica(s, h[0], h[1], h[2], true);
    }
  };

  /* ---------- aba "Sorteador" dentro de Modelos de slide ---------- */
  EA.Sorteador.painel = function (g) {
    var S = EA.Sorteador, atual = EA.slideAtual(), meu = atual && atual.sorteio;
    var tipo = S.abaTipo || (meu ? meu.tipo : 'capa'), cores = S.abaCores || (meu ? meu.cores : 'tema');
    g.innerHTML = '';
    function botoes(lista, marcado, aoClicar) {
      var d = EA.el('div', 'pn-sorteio-ops');
      lista.forEach(function (it) { var b = EA.el('button', it[0] === marcado ? 'on' : '', it[1]); b.type = 'button'; b.onclick = function () { aoClicar(it[0]) }; d.appendChild(b) });
      g.appendChild(d); return d;
    }
    function redesenha() { S.painel(g) }
    /* slide do sorteador aberto: muda nele; senão, cria um slide novo */
    function usa(t, id) {
      var s = EA.slideAtual();
      if (s && s.sorteio) { S.aplica(s, t, id, cores); EA.mudou(); EA.tudo() }
      else EA.novoDeModelo({ f: function () { return S.novo(t, id, cores) } });
      redesenha();
    }
    botoes(TIPOS, tipo, function (t) { S.abaTipo = t; redesenha() });
    botoes(Object.keys(CORES).map(function (k) { return [k, CORES[k].nome] }), cores, function (c) {
      S.abaCores = c; var s = EA.slideAtual();
      if (s && s.sorteio) { S.aplica(s, s.sorteio.tipo, s.sorteio.layout, c); EA.mudou(); EA.tudo() }
      redesenha();
    });
    var dado = EA.el('button', 'pn-sortear', '🎲 Sortear'); dado.type = 'button';
    dado.onclick = function () { usa(tipo) }; g.appendChild(dado);
    var acoes = EA.el('div', 'pn-sorteio-ops');
    var v = EA.el('button', '', '◀ Voltar'); v.type = 'button'; v.disabled = !(meu && meu.hist.length);
    v.onclick = function () { var s = EA.slideAtual(); if (S.volta(s)) { S.abaTipo = s.sorteio.tipo; S.abaCores = s.sorteio.cores; EA.mudou(); EA.tudo(); redesenha() } };
    var n = EA.el('button', '', '+ Slide novo'); n.type = 'button';
    n.onclick = function () { EA.novoDeModelo({ f: function () { return S.novo(tipo, null, cores) } }); redesenha() };
    acoes.appendChild(v); acoes.appendChild(n); g.appendChild(acoes);
    g.appendChild(EA.el('p', 'pn-nada', meu ? 'Sortear muda o desenho deste slide e mantém o seu texto e a sua foto.' : 'Sortear cria um slide novo. Depois, sortear de novo mantém o que você escreveu.'));
  };
})();
