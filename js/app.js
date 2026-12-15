/* =========================================================
   Mentoria Educacional Promover · app.js
   Home (SPA leve): entrada "Qual é a sua turma?" → animação de
   confirmação → painel só da turma do aluno (semanas 1–6, atividades,
   relatório pelo WhatsApp).
   Atividade: teoria recolhível, texto de apoio, quiz, resumo animado.
   Para incluir turmas/semanas: edite data/turmas.json.
   ========================================================= */
(function () {
  'use strict';

  /* ---------------- Configuração ---------------- */
  var PROG_KEY = 'promover_progresso_v1';     // progresso por id de atividade
  var MINHA_KEY = 'promover_minha_turma_v1';  // turma escolhida
  var ALUNO_KEY = 'promover_aluno_v1';        // nome do aluno (relatório)
  var CONFIG_URL = 'data/turmas.json';

  // Cópia de segurança caso data/turmas.json não carregue
  var CONFIG_PADRAO = {
    whatsapp: '5585992621003',
    total_semanas: 6,
    turmas: [
      { id: '6-7', prefixo: '6-7_', nome: '6º para o 7º Ano', selo: ['6º', '7º'], arquivo: 'data/turma-6-7.json', semanas_liberadas: [1] },
      { id: '7-8', prefixo: '7-8_', nome: '7º para o 8º Ano', selo: ['7º', '8º'], arquivo: 'data/turma-7-8.json', semanas_liberadas: [1] },
      { id: '8-9', prefixo: '8-9_', nome: '8º para o 9º Ano', selo: ['8º', '9º'], arquivo: 'data/turma-8-9.json', semanas_liberadas: [1] },
      { id: '9-1em', prefixo: '9-1em_', nome: '9º Ano para o 1º EM', selo: ['9º', 'EM'], arquivo: 'data/turma-9-1em.json', semanas_liberadas: [1] }
    ]
  };
  var CONFIG = CONFIG_PADRAO;

  var DISC = {
    'Matemática': { cls: 'mat' },
    'Português': { cls: 'por' },
    'Ciências': { cls: 'cie' },
    'Ciências da Natureza': { cls: 'cnat' }
  };
  function disc(d) { return DISC[d] || { cls: 'mat' }; }

  var REDUZ = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Ilustrações (SVG próprias) ---------------- */
  var INK = '#1D2742';
  var ILUS = {
    caderno:
      '<svg viewBox="0 0 240 170" class="ilu" aria-hidden="true">' +
        '<ellipse cx="120" cy="156" rx="88" ry="8" fill="' + INK + '" opacity=".08"/>' +
        '<g class="ilu-float">' +
          '<path d="M32 44 Q74 32 118 46 L118 140 Q74 126 32 138 Z" fill="#FFFDF8" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M118 46 Q162 32 206 44 L206 138 Q162 126 118 140 Z" fill="#FFFDF8" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M46 68 Q74 61 104 68 M46 86 Q74 79 104 86 M46 104 Q74 97 104 104" stroke="#2F6BDB" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".45"/>' +
          '<path class="ilu-draw" d="M136 78 l11 11 l24 -26" stroke="#22966A" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M136 110 h46" stroke="#F2B230" stroke-width="9" stroke-linecap="round" opacity=".75"/>' +
        '</g>' +
        '<g class="ilu-pencil"><g transform="rotate(-32 182 36)">' +
          '<rect x="150" y="28" width="58" height="13" rx="2" fill="#F2B230" stroke="' + INK + '" stroke-width="2.6"/>' +
          '<path d="M208 28 l15 6.5 l-15 6.5 z" fill="#FBE3C4" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
          '<rect x="140" y="28" width="12" height="13" rx="2" fill="#E2701F" stroke="' + INK + '" stroke-width="2.6"/>' +
        '</g></g>' +
        '<path class="ilu-twinkle" d="M28 18 l3.5 8 8 3.5 -8 3.5 -3.5 8 -3.5 -8 -8 -3.5 8 -3.5z" fill="#F2B230"/>' +
        '<path class="ilu-twinkle t2" d="M214 96 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5 -5.5 -5.5 -2.5 5.5 -2.5z" fill="#7A4FD6"/>' +
        '<circle class="ilu-twinkle t3" cx="20" cy="112" r="5" fill="#22966A"/>' +
      '</svg>',

    mat:
      '<svg viewBox="0 0 120 120" class="ilu" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="52" fill="#E3ECFC"/>' +
        '<g class="ilu-float">' +
          '<circle cx="46" cy="62" r="24" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
          '<path d="M46 62 L46 38 A24 24 0 1 1 22 62 Z" fill="#2F6BDB" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<rect x="70" y="30" width="34" height="46" rx="7" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
          '<text x="87" y="51" text-anchor="middle" font-family="Georgia,serif" font-size="17" font-weight="700" fill="' + INK + '">÷</text>' +
          '<text x="87" y="70" text-anchor="middle" font-family="Georgia,serif" font-size="16" font-weight="700" fill="#E2701F">×</text>' +
        '</g>' +
        '<path class="ilu-twinkle" d="M96 92 l2.5 5.5 5.5 2.5 -5.5 2.5 -2.5 5.5 -2.5 -5.5 -5.5 -2.5 5.5 -2.5z" fill="#F2B230"/>' +
      '</svg>',

    por:
      '<svg viewBox="0 0 120 120" class="ilu" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="52" fill="#DDF2E8"/>' +
        '<g class="ilu-float">' +
          '<path d="M18 50 Q38 42 60 52 L60 96 Q38 86 18 94 Z" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M60 52 Q82 42 102 50 L102 94 Q82 86 60 96 Z" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M26 62 Q40 57 52 62 M26 74 Q40 69 52 74 M68 62 Q80 57 94 62 M68 74 Q80 69 94 74" stroke="#22966A" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".6"/>' +
          '<path d="M66 14 h38 a8 8 0 0 1 8 8 v14 a8 8 0 0 1 -8 8 h-24 l-10 8 v-8 h-4 a8 8 0 0 1 -8 -8 v-14 a8 8 0 0 1 8 -8z" fill="#F2B230" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<text x="85" y="37" text-anchor="middle" font-family="Georgia,serif" font-size="20" font-weight="700" fill="' + INK + '">“ ”</text>' +
        '</g>' +
      '</svg>',

    cie:
      '<svg viewBox="0 0 120 120" class="ilu" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="52" fill="#FDE8D7"/>' +
        '<g class="ilu-float">' +
          '<path d="M48 24 h24 M52 24 v26 l-22 38 a8 8 0 0 0 7 12 h46 a8 8 0 0 0 7 -12 l-22 -38 v-26" fill="#fff" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
          '<path d="M38 76 h44 l9 15 a5 5 0 0 1 -4 7 h-54 a5 5 0 0 1 -4 -7z" fill="#E2701F" opacity=".85"/>' +
        '</g>' +
        '<circle class="ilu-bubble" cx="56" cy="66" r="4" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
        '<circle class="ilu-bubble b2" cx="66" cy="72" r="3" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
        '<circle class="ilu-bubble b3" cx="61" cy="58" r="2.5" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
      '</svg>',

    cnat:
      '<svg viewBox="0 0 120 120" class="ilu" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="52" fill="#EEE6FD"/>' +
        '<g class="ilu-spin" style="transform-origin:60px 60px">' +
          '<ellipse cx="60" cy="60" rx="40" ry="15" fill="none" stroke="' + INK + '" stroke-width="3"/>' +
          '<ellipse cx="60" cy="60" rx="40" ry="15" fill="none" stroke="#7A4FD6" stroke-width="3" transform="rotate(60 60 60)"/>' +
          '<ellipse cx="60" cy="60" rx="40" ry="15" fill="none" stroke="' + INK + '" stroke-width="3" transform="rotate(-60 60 60)"/>' +
          '<circle cx="100" cy="60" r="5" fill="#F2B230" stroke="' + INK + '" stroke-width="2"/>' +
        '</g>' +
        '<circle cx="60" cy="60" r="10" fill="#7A4FD6" stroke="' + INK + '" stroke-width="3"/>' +
      '</svg>',

    zap:
      '<svg viewBox="0 0 120 120" class="ilu" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="52" fill="#DDF2E8"/>' +
        '<g class="ilu-float">' +
          '<rect x="36" y="18" width="48" height="86" rx="10" fill="#fff" stroke="' + INK + '" stroke-width="3"/>' +
          '<rect x="42" y="30" width="36" height="62" rx="4" fill="#F4FBF7"/>' +
          '<rect x="46" y="38" width="24" height="9" rx="4.5" fill="#25D366"/>' +
          '<rect x="52" y="52" width="22" height="9" rx="4.5" fill="#E3ECFC"/>' +
          '<rect x="46" y="66" width="26" height="9" rx="4.5" fill="#25D366"/>' +
        '</g>' +
        '<g class="ilu-send"><path d="M84 40 l26 -10 -10 26 -4 -10z" fill="#F2B230" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/></g>' +
      '</svg>',

    cadeado:
      '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',

    check:
      '<svg viewBox="0 0 80 80" class="draw-check" aria-hidden="true"><circle cx="40" cy="40" r="34" fill="none" stroke="#22966A" stroke-width="6"/><path d="M25 41 l10 10 l21 -23" fill="none" stroke="#22966A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------------- Utilidades ---------------- */
  function $(id) { return document.getElementById(id); }
  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function hojeDDMM() {
    var d = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getDate()) + '/' + p(d.getMonth() + 1);
  }
  function numSemana(a) { var m = String(a.semana || '').match(/\d+/); return m ? +m[0] : 1; }
  function nQuestoes(a) { return a.questoes ? a.questoes.length : 5; }
  function tempoMin(a) { return a.tempo_estimado_min || 20; }
  function primeiroNome(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }

  function toast(msg) {
    var t = $('toast');
    if (!t) return;
    t.innerHTML = msg;
    t.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('is-on'); }, 2600);
  }

  function confete() {
    if (REDUZ) return;
    var cores = ['#F2B230', '#2F6BDB', '#22966A', '#E2701F', '#7A4FD6'];
    var box = document.createElement('div');
    box.className = 'confetti';
    var html = '';
    for (var i = 0; i < 34; i++) {
      html += '<i style="--x:' + (Math.random() * 100).toFixed(1) + 'vw;--dx:' + ((Math.random() - .5) * 30).toFixed(1) + 'vw;--r:' + Math.round(Math.random() * 360) + 'deg;--t:' + (1.6 + Math.random() * 1.4).toFixed(2) + 's;--c:' + cores[i % cores.length] + ';animation-delay:' + (Math.random() * .35).toFixed(2) + 's"></i>';
    }
    box.innerHTML = html;
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 3400);
  }

  /* ---------------- Armazenamento local ---------------- */
  function ler(key, padrao) { try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? padrao : v; } catch (e) { return padrao; } }
  function gravar(key, v) { try { if (v == null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* indisponível */ } }

  function lerProgresso() { return ler(PROG_KEY, {}) || {}; }
  function entrada(id) {
    var e = lerProgresso()[id];
    if (!e || !e.concluida) return null;
    if (!e.primeira) e.primeira = { acertos: e.acertos, total: e.total, em: e.em };   // registros antigos
    if (!e.melhor) e.melhor = { acertos: e.acertos, total: e.total };
    return e;
  }
  function salvarProgresso(id, acertos, total, duracaoSeg) {
    var p = lerProgresso();
    var e = p[id] || {};
    var agora = new Date().toISOString();
    if (!e.primeira) {
      e.primeira = e.concluida
        ? { acertos: e.acertos, total: e.total, em: e.em }
        : { acertos: acertos, total: total, em: agora, duracao: duracaoSeg };
    }
    e.tentativas = (e.tentativas || (e.concluida ? 1 : 0)) + 1;
    if (!e.melhor || acertos > e.melhor.acertos) e.melhor = { acertos: acertos, total: total };
    e.ultima = { acertos: acertos, total: total, em: agora, duracao: duracaoSeg };
    e.concluida = true;
    e.acertos = acertos; e.total = total; e.pontuacao = acertos + '/' + total; e.em = agora;
    p[id] = e;
    gravar(PROG_KEY, p);
  }
  function lerMinha() { var v = ler(MINHA_KEY, null); return turmaPorId(v) ? v : null; }
  function salvarMinha(id) { gravar(MINHA_KEY, id); }
  function lerAluno() { return ler(ALUNO_KEY, {}) || {}; }
  function salvarAluno(a) { gravar(ALUNO_KEY, a); }

  // localStorage gravado como string pura em versões anteriores
  (function migrar() {
    try {
      var v = localStorage.getItem(MINHA_KEY);
      if (v && v.charAt(0) !== '"') localStorage.setItem(MINHA_KEY, JSON.stringify(v));
    } catch (e) { /* ok */ }
  })();

  /* ---------------- Dados ---------------- */
  function carregarJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    }).then(function (txt) { return JSON.parse(txt); });
  }
  function carregarConfig() {
    return carregarJSON(CONFIG_URL).then(function (c) {
      if (c && c.turmas && c.turmas.length) CONFIG = c;
    }).catch(function () { CONFIG = CONFIG_PADRAO; });
  }
  function turmaPorId(id) {
    var ts = CONFIG.turmas;
    for (var i = 0; i < ts.length; i++) if (ts[i].id === id) return ts[i];
    return null;
  }
  function turmaDaAtividade(atId) {
    var ts = CONFIG.turmas;
    for (var i = 0; i < ts.length; i++) if (String(atId || '').indexOf(ts[i].prefixo) === 0) return ts[i];
    return null;
  }
  var _cache = {};
  function carregarTurma(t) {
    if (!_cache[t.id]) {
      _cache[t.id] = carregarJSON(t.arquivo).then(function (d) {
        var out = [];
        (d.semanas || []).forEach(function (s) { (s.atividades || []).forEach(function (a) { out.push(a); }); });
        return out;
      });
    }
    return _cache[t.id];
  }
  function semanasDa(t, lista) {
    var total = CONFIG.total_semanas || 6;
    var lib = t.semanas_liberadas || [1];
    var out = [];
    for (var n = 1; n <= total; n++) {
      var ats = lista.filter(function (a) { return numSemana(a) === n; });
      out.push({ n: n, atividades: ats, liberada: lib.indexOf(n) !== -1 && ats.length > 0 });
    }
    return out;
  }
  function faixa(ats) { return ats.length ? ats[0].data + ' a ' + ats[ats.length - 1].data : ''; }

  /* ---------------- Texto + matemática ---------------- */
  function fmt(s) {
    if (s == null) return '';
    var t = String(s).replace(/R\$/g, '\u0001');
    t = escapeHtml(t);
    t = t.replace(/\$([^$]+)\$/g, function (m, inner) { return '$' + inner.replace(/(\d),(\d)/g, '$1{,}$2') + '$'; });
    t = t.replace(/\n/g, '<br>');
    t = t.replace(/\u0001/g, 'R<span class="rs">$</span>');
    return t;
  }
  function texParaHtml(tex) {
    var h = escapeHtml(tex);
    h = h.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, function (m, corpo) {
      return '<span class="cases">' + corpo.split(/\\\\/).map(function (l) { return '<span>' + l.trim() + '</span>'; }).join('') + '</span>';
    });
    h = h.replace(/\\,/g, ' ');
    h = h.replace(/\\\{/g, '\u0002').replace(/\\\}/g, '\u0003');
    h = h.replace(/\\text\{([^}]*)\}/g, '$1');
    h = h.replace(/\\mathbb\{Z\}/g, 'ℤ');
    h = h.replace(/\{,\}/g, ',');
    h = h.replace(/\\leftrightarrow/g, '↔').replace(/\\rightarrow/g, '→').replace(/\\Rightarrow/g, '⇒')
         .replace(/\\uparrow/g, '↑').replace(/\\downarrow/g, '↓').replace(/\\Delta/g, 'Δ')
         .replace(/\\left/g, '').replace(/\\right/g, '');
    h = h.replace(/\^\\circ/g, '°');
    h = h.replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>').replace(/\^([0-9a-zA-Z])/g, '<sup>$1</sup>');
    h = h.replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>').replace(/_([0-9a-zA-Z])/g, '<sub>$1</sub>');
    for (var i = 0; i < 3; i++) {
      h = h.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '<span class="fx"><span class="fx-n">$1</span><span class="fx-d">$2</span></span>');
    }
    h = h.replace(/\\times/g, '×').replace(/\\div/g, '÷').replace(/\\cdot/g, '·')
         .replace(/\\dots/g, '…').replace(/\\ /g, ' ')
         .replace(/ - /g, ' − ').replace(/[{}]/g, '');
    h = h.replace(/\u0002/g, '{').replace(/\u0003/g, '}');
    return '<span class="m-fallback">' + h + '</span>';
  }
  function typeset(el) {
    if (!el) return;
    if (typeof window.renderMathInElement === 'function') {
      try {
        window.renderMathInElement(el, {
          delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
          ignoredClasses: ['rs'], throwOnError: false
        });
        return;
      } catch (e) { /* modo reserva */ }
    }
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    var nodes = [], n;
    while ((n = walker.nextNode())) {
      if (n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('rs')) continue;
      if (/\$[^$]+\$/.test(n.nodeValue)) nodes.push(n);
    }
    nodes.forEach(function (node) {
      var span = document.createElement('span');
      span.innerHTML = escapeHtml(node.nodeValue).replace(/\$([^$]+)\$/g, function (m, inner) {
        return texParaHtml(inner.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
      });
      node.parentNode.replaceChild(span, node);
    });
  }

  /* =========================================================
     HOME
     ========================================================= */
  var H = null; // estado da home: { t, lista, semanas, sel }

  function initHome() {
    carregarConfig().then(function () {
      var minha = lerMinha();
      if (minha) abrirPainel(minha, false);
      else mostrarEntrada(null);
    });
  }

  /* ---------- Entrada: "Qual é a sua turma?" ---------- */
  function mostrarEntrada(atual) {
    mostrarFab(false);
    var app = $('app');
    app.className = 'app';
    var opts = CONFIG.turmas.map(function (t, i) {
      return '<button type="button" class="ob-opt reveal' + (t.id === atual ? ' is-atual' : '') + '" data-turma="' + t.id + '" style="--d:' + (i + 4) + '">' +
        '<span class="ob-selo" aria-hidden="true">' + t.selo[0] + '<span class="arrow">→</span>' + t.selo[1] + '</span>' +
        '<span class="ob-nome">' + escapeHtml(t.nome) + '</span>' +
        '<span class="ob-meta">' + (t.id === atual ? 'Sua turma atual' : 'Semana ' + (t.semanas_liberadas || [1]).join(', ') + ' liberada') + '</span>' +
      '</button>';
    }).join('');

    app.innerHTML =
      (atual ? '<div class="ob-top"><button type="button" class="back-btn" data-action="voltar">← Voltar</button></div>' : '') +
      '<section class="ob">' +
        '<div class="ob-ilu reveal" style="--d:0">' + ILUS.caderno + '</div>' +
        '<p class="ob-kicker reveal" style="--d:1">Mentoria Educacional <em>Promover</em></p>' +
        '<h1 class="ob-title reveal" style="--d:2">Oi! Qual é a <span class="marca">sua turma</span>?</h1>' +
        '<p class="ob-sub reveal" style="--d:3">Escolha uma vez: o site lembra de você neste aparelho e mostra só as suas atividades.</p>' +
        '<div class="ob-grid" role="list">' + opts + '</div>' +
        '<p class="ob-foot reveal" style="--d:9">Atividades Diárias de Férias · Treino Rápido de 20 Minutos</p>' +
      '</section>';

    app.onclick = function (ev) {
      var op = ev.target.closest('.ob-opt');
      if (op) { escolherTurma(op.getAttribute('data-turma'), op); return; }
      if (ev.target.closest('[data-action="voltar"]') && atual) abrirPainel(atual, false);
    };
    window.scrollTo(0, 0);
  }

  function escolherTurma(id, btn) {
    var app = $('app');
    if (app.classList.contains('is-picking')) return;
    var t = turmaPorId(id);
    app.classList.add('is-picking');
    btn.classList.add('is-picked');

    var mostrar = function () {
      var ov = document.createElement('div');
      ov.className = 'pick-overlay';
      ov.innerHTML =
        '<div class="pick-card">' + ILUS.check +
          '<span class="micro micro--ok">Turma escolhida</span>' +
          '<h2>' + escapeHtml(t.nome) + '</h2>' +
          '<p>Preparando suas atividades…</p>' +
        '</div>';
      document.body.appendChild(ov);
      confete();
      setTimeout(function () {
        salvarMinha(id);
        abrirPainel(id, true).then(function () {
          ov.classList.add('is-out');
          setTimeout(function () { ov.remove(); }, 450);
        });
      }, REDUZ ? 300 : 1500);
    };
    setTimeout(mostrar, REDUZ ? 0 : 380);
  }

  /* ---------- Painel da turma ---------- */
  function abrirPainel(id, entrando) {
    var t = turmaPorId(id);
    return carregarTurma(t).then(function (lista) {
      var semanas = semanasDa(t, lista);
      var liberadas = semanas.filter(function (s) { return s.liberada; });
      // semana padrão: a primeira liberada com atividade pendente, senão a última liberada
      var prog = lerProgresso();
      var sel = liberadas.length ? liberadas[liberadas.length - 1].n : 1;
      for (var i = 0; i < liberadas.length; i++) {
        if (liberadas[i].atividades.some(function (a) { return !(prog[a.id] && prog[a.id].concluida); })) { sel = liberadas[i].n; break; }
      }
      H = { t: t, lista: lista, semanas: semanas, sel: sel };
      renderPainel(entrando);
      if (location.hash === '#relatorio') { history.replaceState(null, '', 'index.html'); setTimeout(abrirRelatorio, 700); }
    }).catch(function () {
      $('app').innerHTML = '<div class="erro"><h2>Não foi possível carregar as atividades</h2><p>Abra o site pelo link publicado (GitHub Pages) para que os arquivos de dados sejam lidos.</p></div>';
    });
  }

  function renderPainel(entrando) {
    var app = $('app');
    var t = H.t;
    var aluno = lerAluno();
    app.className = 'app app--painel' + (entrando ? ' is-entering' : '');

    app.innerHTML =
      '<header class="dash-top reveal" style="--d:0">' +
        '<button type="button" class="back-btn" data-action="trocar">← Trocar turma</button>' +
        '<span class="brand-mini">Mentoria <em>Promover</em></span>' +
      '</header>' +

      '<section class="dash-hero reveal" style="--d:1">' +
        '<div class="dash-hero-txt">' +
          '<span class="micro micro--accent">Minha turma</span>' +
          '<h1 class="dash-title">' + escapeHtml(t.nome) + '</h1>' +
          '<p class="dash-hi">' + (aluno.nome ? 'Olá, <strong>' + escapeHtml(primeiroNome(aluno.nome)) + '</strong>! ' : '') + 'Treino rápido de 20 minutos por dia.</p>' +
        '</div>' +
        '<div class="dash-hero-ilu">' + ILUS.caderno + '</div>' +
        '<div class="hero-stamp" aria-hidden="true"><span>Férias</span><strong>2026</strong></div>' +
      '</section>' +

      '<section class="reveal" style="--d:2">' +
        '<h2 class="section-kicker">Semanas</h2>' +
        '<div class="semanas" id="semanas" role="tablist" aria-label="Semanas"></div>' +
      '</section>' +

      '<section id="semanaBox" class="semana-box reveal" style="--d:3" role="tabpanel"></section>' +

      '<section class="rel-card reveal" style="--d:4" id="relatorio">' +
        '<div class="rel-head">' +
          '<div class="rel-ilu">' + ILUS.zap + '</div>' +
          '<div class="rel-txt">' +
            '<span class="micro micro--ok">WhatsApp do professor</span>' +
            '<h2>Envie o que você fez</h2>' +
            '<p>Preencha seu nome e sua turma e toque no botão verde. O WhatsApp abre com a mensagem pronta — é só enviar.</p>' +
          '</div>' +
        '</div>' +
        '<form class="rel-form" id="relForm" novalidate>' +
          '<label class="field"><span>Seu nome completo</span>' +
            '<input id="relNome" name="nome" type="text" autocomplete="name" required minlength="3" maxlength="80" placeholder="Ex.: Ana Beatriz Souza" value="' + escapeHtml(aluno.nome || '') + '"></label>' +
          '<p class="field-err" id="relErr" hidden>Digite seu nome completo para o professor saber quem enviou.</p>' +
          '<label class="field"><span>Sua turma</span>' +
            '<select id="relTurma" name="turma">' +
              CONFIG.turmas.map(function (x) { return '<option value="' + x.id + '"' + (x.id === t.id ? ' selected' : '') + '>' + escapeHtml(x.nome) + '</option>'; }).join('') +
            '</select></label>' +
          '<details class="preview"><summary>Ver a mensagem que será enviada</summary><pre id="relPrev"></pre></details>' +
          '<button type="submit" class="btn btn--zap btn--full btn--big">' + ICONE_ZAP + ' Enviar para o WhatsApp do professor</button>' +
          '<p class="form-hint">Seus dados ficam só neste aparelho e vão apenas para o professor da Mentoria.</p>' +
        '</form>' +
      '</section>' +

      '<footer class="foot reveal" style="--d:5"><p>Mentoria Educacional Promover · Atividades Diárias de Férias</p></footer>';

    renderSemanas();
    renderSemanaBox(false);
    ligarFormRelatorio();
    mostrarFab(true);

    app.onclick = function (ev) {
      var a = ev.target.closest('[data-action]');
      var s = ev.target.closest('.sem-btn');
      if (s) { selecionarSemana(+s.getAttribute('data-sem')); return; }
      if (!a) return;
      var acao = a.getAttribute('data-action');
      if (acao === 'trocar') mostrarEntrada(H.t.id);
      else if (acao === 'relatorio') abrirRelatorio();
    };
    if (!entrando) window.scrollTo(0, 0);
  }

  function renderSemanas() {
    var prog = lerProgresso();
    $('semanas').innerHTML = H.semanas.map(function (s) {
      var feitas = s.atividades.filter(function (a) { return prog[a.id] && prog[a.id].concluida; }).length;
      var completa = s.liberada && feitas === s.atividades.length;
      var cls = 'sem-btn' + (s.n === H.sel ? ' is-active' : '') + (!s.liberada ? ' is-locked' : '') + (completa ? ' is-done' : '');
      var st = !s.liberada ? ILUS.cadeado : (completa ? '✓' : feitas + '/' + s.atividades.length);
      return '<button type="button" class="' + cls + '" data-sem="' + s.n + '" role="tab" aria-selected="' + (s.n === H.sel) + '"' +
        (!s.liberada ? ' aria-disabled="true" aria-label="Semana ' + s.n + ', bloqueada"' : ' aria-label="Semana ' + s.n + ', ' + feitas + ' de ' + s.atividades.length + ' concluídas"') + '>' +
        '<span class="sem-lbl">Semana</span><span class="sem-n">' + s.n + '</span><span class="sem-st">' + st + '</span>' +
      '</button>';
    }).join('');
  }

  function selecionarSemana(n) {
    var s = H.semanas[n - 1];
    if (!s) return;
    if (!s.liberada) {
      toast(ILUS.cadeado + ' A Semana ' + n + ' será liberada em breve.');
      var b = document.querySelector('.sem-btn[data-sem="' + n + '"]');
      if (b) { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
      return;
    }
    if (n === H.sel) return;
    H.sel = n;
    renderSemanas();
    renderSemanaBox(true);
  }

  function renderSemanaBox(animar) {
    var box = $('semanaBox');
    var s = H.semanas[H.sel - 1];
    var prog = lerProgresso();
    var hoje = hojeDDMM();
    var ats = s.atividades;
    var feitas = ats.filter(function (a) { return prog[a.id] && prog[a.id].concluida; }).length;
    var pct = ats.length ? Math.round((feitas / ats.length) * 100) : 0;
    var proxima = ats.filter(function (a) { return !(prog[a.id] && prog[a.id].concluida); })[0];

    var etapas = ats.map(function (a, i) {
      var ok = prog[a.id] && prog[a.id].concluida;
      return '<li><a class="etapa' + (ok ? ' is-done' : '') + (a.data === hoje ? ' is-hoje' : '') + (proxima && proxima.id === a.id ? ' is-next' : '') + '"' +
        ' href="atividade.html?id=' + encodeURIComponent(a.id) + '" title="' + escapeHtml(a.data + ' · ' + a.titulo) + '">' +
        '<span class="etapa-dot">' + (ok ? '✓' : (i + 1)) + '</span><span class="etapa-data">' + escapeHtml(a.data) + '</span></a></li>';
    }).join('');

    var cta = proxima
      ? '<a class="cta" href="atividade.html?id=' + encodeURIComponent(proxima.id) + '">' +
          '<span class="cta-txt"><span class="cta-l">' + (feitas ? 'Continuar treino' : 'Começar treino') + ' →</span>' +
          '<span class="cta-s">' + escapeHtml(proxima.data) + ' · ' + escapeHtml(proxima.titulo) + '</span></span>' +
          '<span class="cta-ilu">' + (ILUS[disc(proxima.disciplina).cls] || '') + '</span>' +
        '</a>'
      : '<div class="parabens"><strong>Semana ' + s.n + ' completa!</strong> Você concluiu as ' + ats.length + ' atividades. Envie seu relatório para o professor logo abaixo.</div>';

    var dias = ats.map(function (a, i) {
      var e = entrada(a.id);
      var d = disc(a.disciplina);
      var ehHoje = a.data === hoje;
      var nq = nQuestoes(a);
      var status = e
        ? '<span class="done-badge">✓ Concluída · ' + e.primeira.acertos + '/' + (e.primeira.total || nq) + '</span>' +
          (e.melhor && e.melhor.acertos > e.primeira.acertos ? '<span class="dia-meta">melhor: ' + e.melhor.acertos + '/' + e.melhor.total + '</span>' : '')
        : '<span class="dia-meta">⏱ ' + tempoMin(a) + ' min · ' + nq + ' questões</span>';
      var p = a.data.split('/');
      return '<li style="--i:' + i + '">' +
        '<a class="dia dia--' + d.cls + (e ? ' is-done' : '') + (ehHoje ? ' is-hoje' : '') + '" href="atividade.html?id=' + encodeURIComponent(a.id) + '"' +
          ' aria-label="' + escapeHtml(a.data + ', ' + a.disciplina + ': ' + a.titulo + (e ? ', concluída' : '') + (ehHoje ? ', atividade de hoje' : '')) + '">' +
          '<span class="dia-data"><strong>' + escapeHtml(p[0]) + '</strong><small>/' + escapeHtml(p[1]) + '</small></span>' +
          '<span class="dia-body">' +
            '<span class="dia-tags"><span class="tag tag--' + d.cls + '">' + escapeHtml(a.disciplina) + '</span>' + (ehHoje ? '<span class="hoje-tag">Hoje</span>' : '') + '</span>' +
            '<span class="dia-titulo">' + escapeHtml(a.titulo) + '</span>' +
            '<span class="dia-status">' + status + '</span>' +
          '</span>' +
          '<span class="dia-go" aria-hidden="true">→</span>' +
        '</a></li>';
    }).join('');

    box.innerHTML =
      '<div class="minha">' +
        '<div class="minha-head">' +
          '<div><span class="micro">Semana ' + s.n + ' · ' + escapeHtml(faixa(ats)) + '</span>' +
          '<h2 class="minha-nome"><strong>' + feitas + '</strong> de ' + ats.length + ' atividades concluídas</h2></div>' +
          '<span class="pct-pill">' + pct + '%</span>' +
        '</div>' +
        '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><span style="width:0%" data-w="' + pct + '"></span></div>' +
        '<ol class="etapas">' + etapas + '</ol>' +
        cta +
      '</div>' +
      '<h3 class="list-title">Atividades da Semana ' + s.n + '</h3>' +
      '<ol class="dias">' + dias + '</ol>';

    if (animar) { box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap'); }
    // barra cresce suavemente
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var b = box.querySelector('.bar span');
        if (b) b.style.width = b.getAttribute('data-w') + '%';
      });
    });
  }

  /* ---------- Relatório pelo WhatsApp ---------- */
  function codigoVerificacao(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    var c = h.toString(36).toUpperCase();
    while (c.length < 6) c = '0' + c;
    return c.slice(0, 4) + '-' + c.slice(4, 6);
  }
  function fmtDuracao(seg) {
    if (!seg && seg !== 0) return '';
    var m = Math.max(1, Math.round(seg / 60));
    return m + ' min';
  }
  function montarRelatorio(nome, t, semanas) {
    t = t || H.t;
    semanas = semanas || H.semanas;
    var agora = new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    var linhas = [];
    var assinatura = [nome, t.id];
    linhas.push('📚 *Mentoria Promover — Relatório*');
    linhas.push('👤 Aluno: ' + nome);
    linhas.push('🏫 Turma: ' + t.nome);

    semanas.filter(function (s) { return s.liberada; }).forEach(function (s) {
      var feitas = 0, ac = 0, tot = 0;
      linhas.push('');
      linhas.push('*Semana ' + s.n + '* (' + faixa(s.atividades) + ')');
      s.atividades.forEach(function (a) {
        var e = entrada(a.id);
        if (e) {
          feitas++;
          ac += e.primeira.acertos; tot += e.primeira.total;
          var extra = [];
          if (e.primeira.duracao) extra.push('⏱ ' + fmtDuracao(e.primeira.duracao));
          if (e.tentativas > 1 && e.melhor.acertos > e.primeira.acertos) extra.push('refez: ' + e.melhor.acertos + '/' + e.melhor.total);
          linhas.push('✅ ' + a.data + ' ' + a.disciplina + ' — ' + e.primeira.acertos + '/' + e.primeira.total + (extra.length ? ' (' + extra.join(' · ') + ')' : ''));
          assinatura.push(a.id + ':' + e.primeira.acertos + '/' + e.primeira.total);
        } else {
          linhas.push('⬜ ' + a.data + ' ' + a.disciplina + ' — pendente');
        }
      });
      var pct = tot ? Math.round((ac / tot) * 100) : 0;
      linhas.push('Concluídas: ' + feitas + ' de ' + s.atividades.length + (tot ? ' · Acertos (1ª tentativa): ' + ac + ' de ' + tot + ' (' + pct + '%)' : ''));
    });

    linhas.push('');
    linhas.push('Enviado em ' + p(agora.getDate()) + '/' + p(agora.getMonth() + 1) + '/' + agora.getFullYear() + ' às ' + p(agora.getHours()) + ':' + p(agora.getMinutes()));
    linhas.push('Código: ' + codigoVerificacao(assinatura.join('|')));
    return linhas.join('\n');
  }

  var ICONE_ZAP = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.66 15l-1.3 4.76 4.88-1.28A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-2.9.76.78-2.83-.2-.31A8.2 8.2 0 1 1 12 20.2zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.55.12-.16.25-.63.8-.78.96-.14.16-.29.18-.53.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.55-1.33-.76-1.82-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.43.06-.65.31-.23.25-.86.84-.86 2.04s.88 2.37 1 2.53c.12.16 1.73 2.64 4.2 3.7.59.25 1.05.4 1.4.52.59.19 1.13.16 1.55.1.47-.07 1.46-.6 1.66-1.18.2-.58.2-1.08.14-1.18-.06-.1-.22-.16-.47-.29z"/></svg>';

  // Formulário fixo no painel: nome + turma + enviar para o WhatsApp
  function ligarFormRelatorio() {
    var form = $('relForm');
    if (!form) return;
    var input = $('relNome'), sel = $('relTurma'), prev = $('relPrev'), err = $('relErr');

    function dadosDaTurma(id) {
      var t = turmaPorId(id) || H.t;
      if (t.id === H.t.id) return Promise.resolve({ t: H.t, semanas: H.semanas });
      return carregarTurma(t).then(function (lista) { return { t: t, semanas: semanasDa(t, lista) }; });
    }
    function atualizar() {
      dadosDaTurma(sel.value).then(function (d) {
        prev.textContent = montarRelatorio(input.value.trim().replace(/\s+/g, ' ') || '(seu nome)', d.t, d.semanas);
      }).catch(function () { prev.textContent = 'Não foi possível carregar os dados dessa turma.'; });
    }
    atualizar();
    input.addEventListener('input', function () { err.hidden = true; input.classList.remove('is-err'); atualizar(); });
    sel.addEventListener('change', atualizar);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = input.value.trim().replace(/\s+/g, ' ');
      if (nome.length < 3 || nome.indexOf(' ') === -1) {
        err.hidden = false; input.classList.add('is-err'); input.focus();
        return;
      }
      salvarAluno({ nome: nome });
      dadosDaTurma(sel.value).then(function (d) {
        var url = 'https://wa.me/' + (CONFIG.whatsapp || CONFIG_PADRAO.whatsapp) + '?text=' + encodeURIComponent(montarRelatorio(nome, d.t, d.semanas));
        var w = window.open(url, '_blank');
        if (!w) location.href = url;
        toast('✓ WhatsApp aberto com a mensagem pronta. Toque em enviar!');
        var hi = document.querySelector('.dash-hi');
        if (hi) hi.innerHTML = 'Olá, <strong>' + escapeHtml(primeiroNome(nome)) + '</strong>! Treino rápido de 20 minutos por dia.';
      });
    });
  }

  // Leva o aluno até o formulário (usado pelo botão flutuante e por index.html#relatorio)
  function abrirRelatorio() {
    var box = $('relatorio');
    if (!box) return;
    box.scrollIntoView({ behavior: REDUZ ? 'auto' : 'smooth', block: 'center' });
    box.classList.remove('flash'); void box.offsetWidth; box.classList.add('flash');
    setTimeout(function () { var i = $('relNome'); if (i && !i.value) i.focus({ preventScroll: true }); }, 500);
  }

  // Botão verde flutuante "Enviar relatório"
  function mostrarFab(on) {
    var fab = $('fabZap');
    if (!on) { if (fab) fab.remove(); return; }
    if (!fab) {
      fab = document.createElement('button');
      fab.type = 'button';
      fab.id = 'fabZap';
      fab.className = 'fab-zap';
      fab.setAttribute('aria-label', 'Enviar relatório pelo WhatsApp');
      fab.innerHTML = ICONE_ZAP + '<span>Enviar relatório</span>';
      fab.addEventListener('click', abrirRelatorio);
      document.body.appendChild(fab);
    }
  }

  // (versão antiga em janela; mantida sem uso)
  function abrirRelatorioModalAntigo() {
    if (!H) return;
    var aluno = lerAluno();
    var modal = document.createElement('div');
    modal.className = 'modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'mTitulo');
    modal.innerHTML =
      '<div class="modal-card">' +
        '<button type="button" class="modal-x" aria-label="Fechar">×</button>' +
        '<div class="modal-ilu">' + ILUS.zap + '</div>' +
        '<h2 id="mTitulo">Relatório para o professor</h2>' +
        '<p class="modal-sub">Seus dados ficam só neste aparelho e são enviados apenas para o professor da Mentoria.</p>' +
        '<form id="relForm" novalidate>' +
          '<label class="field"><span>Seu nome completo</span>' +
            '<input id="relNome" name="nome" type="text" autocomplete="name" required minlength="3" maxlength="80" placeholder="Ex.: Ana Beatriz Souza" value="' + escapeHtml(aluno.nome || '') + '"></label>' +
          '<p class="field-err" id="relErr" hidden>Digite seu nome completo para o professor saber quem enviou.</p>' +
          '<div class="field-ro"><span>Turma</span><strong>' + escapeHtml(H.t.nome) + '</strong></div>' +
          '<details class="preview"><summary>Ver a mensagem que será enviada</summary><pre id="relPrev"></pre></details>' +
          '<button type="submit" class="btn btn--zap btn--full">Abrir WhatsApp e enviar</button>' +
          '<p class="form-hint">O WhatsApp vai abrir com a mensagem pronta. É só tocar em enviar.</p>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);
    document.body.classList.add('modal-open');

    var input = modal.querySelector('#relNome');
    var prev = modal.querySelector('#relPrev');
    function atualizar() { prev.textContent = montarRelatorio(input.value.trim() || '(seu nome)'); }
    atualizar();
    input.addEventListener('input', function () { modal.querySelector('#relErr').hidden = true; atualizar(); });
    setTimeout(function () { input.focus(); }, 250);

    function fechar() {
      modal.classList.add('is-out');
      document.body.classList.remove('modal-open');
      document.removeEventListener('keydown', esc);
      setTimeout(function () { modal.remove(); }, 260);
    }
    function esc(e) { if (e.key === 'Escape') fechar(); }
    document.addEventListener('keydown', esc);
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target.closest('.modal-x')) fechar(); });

    modal.querySelector('#relForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var nome = input.value.trim().replace(/\s+/g, ' ');
      if (nome.length < 3) { modal.querySelector('#relErr').hidden = false; input.focus(); return; }
      salvarAluno({ nome: nome });
      var url = 'https://wa.me/' + (CONFIG.whatsapp || CONFIG_PADRAO.whatsapp) + '?text=' + encodeURIComponent(montarRelatorio(nome));
      var w = window.open(url, '_blank');
      if (!w) location.href = url;
      fechar();
      toast('✓ Relatório pronto no WhatsApp. Toque em enviar!');
      var hi = document.querySelector('.dash-hi');
      if (hi) hi.innerHTML = 'Olá, <strong>' + escapeHtml(primeiroNome(nome)) + '</strong>! Treino rápido de 20 minutos por dia.';
    });
  }

  /* =========================================================
     ATIVIDADE
     ========================================================= */
  var estado = null;

  function initAtividade() {
    var id = new URLSearchParams(location.search).get('id');
    carregarConfig().then(function () {
      var turma = turmaDaAtividade(id);
      if (!turma) throw new Error('nao-encontrada');
      return carregarTurma(turma).then(function (lista) {
        var at = lista.filter(function (a) { return a.id === id; })[0];
        if (!at) throw new Error('nao-encontrada');
        var sem = numSemana(at);
        if ((turma.semanas_liberadas || [1]).indexOf(sem) === -1) throw new Error('bloqueada');
        estado = {
          at: at, turma: turma,
          semana: lista.filter(function (a) { return numSemana(a) === sem; })
        };
        montarAtividade(at);
      });
    }).catch(function (e) {
      $('loading').hidden = true;
      var box = $('erro');
      box.hidden = false;
      var m = e && e.message;
      box.innerHTML = m === 'nao-encontrada'
        ? '<h2>Atividade não encontrada</h2><p>Verifique o link ou escolha uma atividade na página inicial.</p><a class="btn btn--primary" href="index.html">← Voltar ao início</a>'
        : m === 'bloqueada'
        ? '<h2>' + ILUS.cadeado + ' Semana bloqueada</h2><p>Esta semana será liberada em breve.</p><a class="btn btn--primary" href="index.html">← Voltar ao início</a>'
        : '<h2>Não foi possível carregar a atividade</h2><p>Abra o site pelo link publicado (GitHub Pages) para que o arquivo de dados seja lido corretamente.</p><a class="btn btn--primary" href="index.html">← Voltar ao início</a>';
    });
  }

  function montarAtividade(at) {
    var d = disc(at.disciplina);
    var nq = at.questoes.length;
    document.title = at.titulo + ' | Mentoria Educacional Promover';
    document.body.classList.add('tema--' + d.cls);

    $('sbCtx').innerHTML = '<span class="tag tag--' + d.cls + '">' + escapeHtml(at.disciplina) + '</span><span class="micro">' + escapeHtml(at.data) + '</span>';

    $('atHead').innerHTML =
      '<div class="at-head-grid">' +
        '<div class="at-head-txt">' +
          '<div class="chips">' +
            '<span class="chip">' + escapeHtml(at.turma) + '</span>' +
            '<span class="chip chip--data">' + escapeHtml(at.data) + '</span>' +
            '<span class="chip chip--disc tag--' + d.cls + '">' + escapeHtml(at.disciplina) + '</span>' +
            '<span class="chip chip--micro">⏱ ' + escapeHtml(tempoMin(at)) + ' min</span>' +
          '</div>' +
          '<h1 class="at-title">' + fmt(at.titulo) + '</h1>' +
          '<p class="at-semana"><span class="micro">' + escapeHtml(at.semana) + '</span> · ' + nq + ' questões</p>' +
        '</div>' +
        '<div class="at-ilu">' + (ILUS[d.cls] || '') + '</div>' +
      '</div>';

    $('dica').innerHTML =
      '<aside class="dica"><span class="dica-badge">★ Dica de Ouro</span><p>' + fmt(at.teoria.dica_de_ouro) + '</p></aside>';
    $('topicos').innerHTML = at.teoria.topicos.map(function (t, i) {
      return '<div class="topico reveal" style="--d:' + i + '">' +
        '<span class="topico-n micro">Tópico ' + (i + 1) + '</span>' +
        '<h3>' + fmt(t.titulo) + '</h3>' +
        '<div class="topico-row"><span class="lbl">Regra prática</span><p>' + fmt(t.regra) + '</p></div>' +
        '<div class="topico-row topico-ex"><span class="lbl">Exemplo resolvido</span><p>' + fmt(t.exemplo) + '</p></div>' +
      '</div>';
    }).join('');

    var toggle = $('toggleTeoria'), corpo = $('teoriaCorpo');
    toggle.onclick = function () {
      var aberto = !corpo.classList.contains('is-open');
      corpo.classList.toggle('is-open', aberto);
      toggle.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      toggle.textContent = aberto ? 'Recolher teoria' : 'Mostrar teoria';
    };

    var blocoTexto = $('blocoTexto');
    if (at.texto_apoio) {
      blocoTexto.hidden = false;
      $('leitura').innerHTML =
        '<h3 class="leitura-titulo">' + fmt(at.texto_apoio.titulo) + '</h3>' +
        at.texto_apoio.paragrafos.map(function (p) { return '<p>' + fmt(p) + '</p>'; }).join('') +
        '<p class="leitura-fonte">Fonte: ' + fmt(at.texto_apoio.fonte) + '</p>';
    } else {
      blocoTexto.hidden = true;
      $('nQuestoes').textContent = '2';
    }

    montarQuestoes();

    $('loading').hidden = true;
    $('atividade').hidden = false;
    typeset($('atHead'));
    typeset($('blocoTeoria'));
    typeset(blocoTexto);
  }

  function montarQuestoes() {
    var at = estado.at;
    estado.respostas = at.questoes.map(function () { return { escolha: null, verificada: false, acertou: false }; });
    estado.inicio = Date.now();
    $('qSub').textContent = at.questoes.length + ' questões interativas';

    var cont = $('questoes');
    cont.innerHTML = at.questoes.map(function (q, qi) {
      var nivelCls = q.nivel === 'Fácil' ? 'facil' : (q.nivel === 'Médio' ? 'medio' : 'desafio');
      var alts = Object.entries(q.alternativas).map(function (par) {
        return '<button type="button" class="alt" data-q="' + qi + '" data-l="' + escapeHtml(par[0]) + '" aria-pressed="false">' +
          '<span class="alt-l">' + escapeHtml(par[0]) + '</span><span class="alt-t">' + fmt(par[1]) + '</span>' +
          '<span class="alt-mark" aria-hidden="true"></span></button>';
      }).join('');
      return '<div class="questao" id="q' + qi + '">' +
        '<div class="q-head"><span class="q-num">Questão ' + (qi + 1) + '<small> de ' + at.questoes.length + '</small></span><span class="nivel nivel--' + nivelCls + '">' + escapeHtml(q.nivel) + '</span></div>' +
        '<div class="q-enun">' + fmt(q.enunciado) + '</div>' +
        '<div class="alts" role="group" aria-label="Alternativas da questão ' + (qi + 1) + '">' + alts + '</div>' +
        '<div class="q-actions"><button type="button" class="btn btn--primary verificar" data-q="' + qi + '" disabled>Verificar resposta</button><span class="q-feedback" aria-live="polite"></span></div>' +
        '<div class="res-wrap" aria-hidden="true"><div class="res-inner"><div class="resolucao"><span class="res-badge">Resolução comentada</span><p>' + fmt(q.explicacao) + '</p></div></div></div>' +
      '</div>';
    }).join('');

    cont.onclick = function (ev) {
      var alt = ev.target.closest('.alt');
      if (alt) { escolher(+alt.getAttribute('data-q'), alt.getAttribute('data-l')); return; }
      var v = ev.target.closest('.verificar');
      if (v && !v.disabled) verificar(+v.getAttribute('data-q'));
    };

    $('resultado').hidden = true;
    atualizarProgressoQ();
    typeset(cont);
  }

  function escolher(qi, L) {
    var r = estado.respostas[qi];
    if (r.verificada) return;
    r.escolha = L;
    var card = $('q' + qi);
    Array.prototype.forEach.call(card.querySelectorAll('.alt'), function (b) {
      var sel = b.getAttribute('data-l') === L;
      b.classList.toggle('is-sel', sel);
      b.setAttribute('aria-pressed', sel ? 'true' : 'false');
    });
    card.querySelector('.verificar').disabled = false;
  }

  function verificar(qi) {
    var q = estado.at.questoes[qi];
    var r = estado.respostas[qi];
    if (r.verificada || !r.escolha) return;
    r.verificada = true;
    r.acertou = r.escolha === q.correta;

    var card = $('q' + qi);
    card.classList.add('is-locked', r.acertou ? 'is-right' : 'is-wrong');
    Array.prototype.forEach.call(card.querySelectorAll('.alt'), function (b) {
      b.disabled = true;
      var L = b.getAttribute('data-l');
      if (L === q.correta) b.classList.add('is-correct');
      else if (L === r.escolha) b.classList.add('is-incorrect');
    });
    var btn = card.querySelector('.verificar');
    btn.disabled = true; btn.hidden = true;
    card.querySelector('.q-feedback').innerHTML = r.acertou
      ? '<span class="fb fb--ok">✓ Acertou!</span>'
      : '<span class="fb fb--err">✕ Quase lá — resposta correta: ' + escapeHtml(q.correta) + '</span>';
    var res = card.querySelector('.res-wrap');
    res.classList.add('is-open');
    res.setAttribute('aria-hidden', 'false');

    atualizarProgressoQ();
    if (estado.respostas.every(function (x) { return x.verificada; })) finalizar();
  }

  function atualizarProgressoQ() {
    var resp = estado.respostas;
    var total = resp.length;
    var feitas = resp.filter(function (x) { return x.verificada; }).length;
    $('sbCount').textContent = 'Respondidas: ' + feitas + ' de ' + total;
    $('sbFill').style.width = (total ? (feitas / total) * 100 : 0) + '%';
    $('qDots').innerHTML = resp.map(function (x, i) {
      var c = x.verificada ? (x.acertou ? ' ok' : ' err') : '';
      return '<a href="#q' + i + '" class="qp-dot' + c + '" aria-label="Questão ' + (i + 1) + '">' + (i + 1) + '</a>';
    }).join('');
  }

  function finalizar() {
    var total = estado.respostas.length;
    var acertos = estado.respostas.filter(function (x) { return x.acertou; }).length;
    var pct = Math.round((acertos / total) * 100);
    var duracao = Math.round((Date.now() - (estado.inicio || Date.now())) / 1000);
    salvarProgresso(estado.at.id, acertos, total, duracao);

    var msg = pct === 100 ? 'Gabaritou. Excelente domínio do conteúdo de hoje.'
      : pct >= 75 ? 'Muito bom resultado. Revise a resolução do que errou para fixar.'
      : pct >= 50 ? 'Bom começo. Releia as resoluções comentadas das questões erradas.'
      : 'Vale revisar a teoria do dia e tentar de novo com calma.';

    var ids = estado.semana.map(function (a) { return a.id; });
    var idx = ids.indexOf(estado.at.id);
    var prox = idx >= 0 ? estado.semana[idx + 1] : null;
    var prog = lerProgresso();
    var semanaCompleta = estado.semana.every(function (a) { return prog[a.id] && prog[a.id].concluida; });

    var C = 2 * Math.PI * 52;
    var res = $('resultado');
    res.hidden = false;
    res.innerHTML =
      '<div class="res-ring">' +
        '<svg class="ring" viewBox="0 0 120 120" aria-hidden="true"><circle class="ring-bg" cx="60" cy="60" r="52"/>' +
        '<circle class="ring-fg" cx="60" cy="60" r="52" style="stroke-dasharray:' + C.toFixed(2) + ';stroke-dashoffset:' + C.toFixed(2) + '"/></svg>' +
        '<div class="res-ring-txt"><strong>' + acertos + '<small>/' + total + '</small></strong><span>' + pct + '%</span></div>' +
      '</div>' +
      '<div class="res-body">' +
        '<span class="res-saved">✓ Atividade salva como concluída</span>' +
        '<h2>' + acertos + ' de ' + total + ' acertos</h2>' +
        '<p>' + msg + (semanaCompleta ? ' <strong>Semana completa!</strong> Envie seu relatório ao professor.' : '') + '</p>' +
        '<div class="res-actions">' +
          (semanaCompleta ? '<a class="btn btn--zap" href="index.html#relatorio">Enviar relatório pelo WhatsApp</a>' : '') +
          (prox ? '<a class="btn btn--gold" href="atividade.html?id=' + encodeURIComponent(prox.id) + '">Próxima atividade → <small>' + escapeHtml(prox.data) + '</small></a>' : '') +
          '<button type="button" class="btn btn--ghost" id="refazer">↺ Refazer atividade</button>' +
          '<a class="btn btn--ghost" href="index.html">Voltar para o início</a>' +
        '</div>' +
      '</div>';
    $('refazer').onclick = function () {
      montarQuestoes();
      $('blocoQuestoes').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    setTimeout(function () {
      res.scrollIntoView({ behavior: REDUZ ? 'auto' : 'smooth', block: 'center' });
      var fg = res.querySelector('.ring-fg');
      if (fg) fg.style.strokeDashoffset = (C * (1 - acertos / total)).toFixed(2);
      if (pct >= 80) setTimeout(confete, 500);
    }, 420);
  }

  /* ---------------- start ---------------- */
  function start() {
    var page = document.body.getAttribute('data-page');
    if (page === 'home') initHome();
    else if (page === 'atividade') initAtividade();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
