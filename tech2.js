/* Itqan: 13 more exercise types for Stage 1 (Primary 1-3), 27 Dec 2026.
   Max (call, 27 Dec): Stage 1 should have 27 techniques. tech1.js has 14; these 13 make 27.
   From the Stage 1 list in research/itqan-techniques-review/Itqan_98_Exercise_Types.md:
   7 missing letters then unscramble, 12 picture labelling, 15 word catcher, 28 What am I?, 43 read-along,
   46 predict then check, 56 who said it?, 59 choose the picture, 76 listen and colour, 80 board game,
   85 odd sound out, 95 sure or not sure?, 97 Hattie's three questions.
   Book content only: words, pictures and lines come from the lesson's own data and earlier lessons.
   Max's rule: the right answer is always on the screen.
   Loaded after tech1.js; it adds its kinds to ITQAN_TECH and wraps ITQAN_TECH.extend. */
(function () {
  'use strict';
  var T = window.ITQAN_TECH; if (!T) return;
  function A() { return window.ITQAN_API; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function word(g) { return String(g.en || g).replace(/'m = am|'s = is/, '').trim(); }
  function isWord(w) { return /^[A-Za-z-]+$/.test(w); }
  function btn(txt, fn, cls) { return A().h('button', { cls: 'btn ' + (cls || ''), on: { click: fn } }, [txt]); }
  function bigEn(t, sz) { return A().h('div', { cls: 'en tq-big', style: 'font-size:' + (sz || 30) + 'px' }, [t]); }
  function picEl(w, sz) { var p = A().pic(w); return p ? A().h('div', { cls: 'tq-pic', style: 'font-size:' + (sz || 72) + 'px' }, [p]) : null; }
  function mark(el, ok) { el.classList.add(ok ? 'ok' : 'bad'); }
  function optRow(list, right, onPick, en) {
    var a = A(), box = a.h('div', { cls: 'opts' });
    list.forEach(function (o) {
      var b = a.h('button', { cls: 'opt' + (en === false ? '' : ' en') }, [o.el || o.t || o]);
      b.addEventListener('click', function () { if (box.dataset.x) return; box.dataset.x = 1; var v = o.v != null ? o.v : (o.t || o); var ok = v === right; mark(b, ok); onPick(ok, b); });
      box.appendChild(b);
    });
    return box;
  }
  var K = {};

  // 17. Missing letters, then unscramble (W33, V61): fill the gap, then build the same word from mixed letters
  K.unscr = function (sc, card, ctl) {
    var a = A(), w = sc.w, i = sc.gap, errs = 0;
    card.appendChild(a.tk('أولًا: اختار الحرف الناقص. بعدين رتّب حروف الكلمة'));
    var top = a.h('div', { cls: 'tq-center' }, [picEl(w, 60), a.ar(sc.ar || '')]); card.appendChild(top);
    var stage = a.h('div', { cls: 'tq-center' }); card.appendChild(stage);
    stage.appendChild(bigEn(w.slice(0, i) + '_' + w.slice(i + 1), 34));
    var tiles = a.h('div', { cls: 'tq-tiles' }); stage.appendChild(tiles);
    a.shuffle(sc.letters).forEach(function (L) {
      var b = a.h('button', { cls: 'tq-tile' }, [L]);
      b.addEventListener('click', function () {
        if (tiles.dataset.x) return;
        if (L === w[i]) { tiles.dataset.x = 1; mark(b, true); a.sfx('step'); a.speak(w); setTimeout(part2, 700); }
        else { errs++; b.disabled = true; mark(b, false); a.sfx('bad'); }
      });
      tiles.appendChild(b);
    });
    function part2() {
      stage.innerHTML = ''; var got = [];
      stage.appendChild(a.ar('هسه رتّب الحروف حتى تكتب الكلمة'));
      var slots = a.h('div', { cls: 'tq-slots' }); stage.appendChild(slots);
      var t2 = a.h('div', { cls: 'tq-tiles' }); stage.appendChild(t2);
      var mix = w.split(''); for (var g = 0; g < 6 && mix.join('') === w; g++) mix = a.shuffle(mix);
      function draw() { slots.innerHTML = ''; for (var k = 0; k < w.length; k++) slots.appendChild(a.h('span', { cls: 'tq-slot' }, [got[k] ? got[k].L : ''])); }
      mix.forEach(function (L) {
        var b = a.h('button', { cls: 'tq-tile' }, [L]);
        b.addEventListener('click', function () {
          if (b.disabled || t2.dataset.x) return;
          if (L === w[got.length]) { b.disabled = true; b.classList.add('used'); got.push({ L: L }); draw(); if (got.length === w.length) { t2.dataset.x = 1; a.speak(w); ctl.done(errs <= 1, w); } }
          else { errs++; b.classList.add('shake'); a.sfx('bad'); setTimeout(function () { b.classList.remove('shake'); }, 400); }
        });
        t2.appendChild(b);
      });
      draw();
    }
  };

  // 18. Picture labelling (V12, V102): tap a word, then tap its picture
  K.label = function (sc, card, ctl) {
    var a = A(), sel = null, left = sc.words.length, errs = 0;
    card.appendChild(a.tk('اضغط على كلمة، وبعدين اضغط على صورتها حتى تلصقها عليها'));
    var grid = a.h('div', { cls: 'tq-grid' }); card.appendChild(grid);
    var chips = a.h('div', { cls: 'tq-tiles' }); card.appendChild(chips);
    a.shuffle(sc.words.slice()).forEach(function (w) {
      var c = a.h('button', { cls: 'tq-cell', 'data-w': w }, [picEl(w, 50), a.h('div', { cls: 'en tq-lab' }, ['?'])]);
      c.addEventListener('click', function () {
        if (!sel || c.classList.contains('ok')) return;
        if (sel.dataset.w === w) { mark(c, true); c.querySelector('.tq-lab').textContent = w; sel.remove(); sel = null; a.speak(w); a.sfx('step'); if (--left === 0) ctl.done(errs <= 1, sc.words.join(' · ')); }
        else { errs++; c.classList.add('shake'); a.sfx('bad'); setTimeout(function () { c.classList.remove('shake'); }, 400); }
      });
      grid.appendChild(c);
    });
    a.shuffle(sc.words.slice()).forEach(function (w) {
      var b = a.h('button', { cls: 'tq-tile wd', 'data-w': w }, [w]);
      b.addEventListener('click', function () { Array.prototype.forEach.call(chips.children, function (x) { x.classList.remove('sel'); }); sel = b; b.classList.add('sel'); a.speak(w); });
      chips.appendChild(b);
    });
  };

  // 19. Word catcher (L1, V42): the voice says words one by one; press the big button when you hear the target
  K.catcher = function (sc, card, ctl) {
    var a = A(), list = sc.seq, i = -1, hit = 0, miss = 0, need = list.filter(function (x) { return x === sc.w; }).length, pressed = false, timer = null;
    card.appendChild(a.tk('راح تسمع كلمات. اضغط الزر بس لما تسمع هاي الكلمة'));
    card.appendChild(a.h('div', { cls: 'tq-center' }, [picEl(sc.w, 54), bigEn(sc.w, 28)]));
    var now = a.h('div', { cls: 'tq-clock' }, ['']); card.appendChild(now);
    var big = a.h('button', { cls: 'btn wide tq-catch' }, ['✋ هاي هيه!']); card.appendChild(big);
    var go = btn('▶️ ابدأ', function () { go.remove(); next(); }, 'ghost'); card.appendChild(go);
    big.addEventListener('click', function () {
      if (i < 0 || i >= list.length || pressed) return; pressed = true;
      if (list[i] === sc.w) { hit++; a.sfx('step'); big.classList.add('ok'); } else { miss++; a.sfx('bad'); big.classList.add('bad'); }
      setTimeout(function () { big.classList.remove('ok', 'bad'); }, 350);
    });
    function next() {
      if (i >= 0 && list[i] === sc.w && !pressed) miss++;
      i++; pressed = false;
      if (i >= list.length) { now.textContent = '✔'; big.disabled = true; ctl.done(miss === 0 && hit === need, sc.w + ' × ' + need); return; }
      now.textContent = '🔊 ' + (i + 1) + ' / ' + list.length; a.speak(list[i], 0.85);
      timer = setTimeout(next, 1700);
    }
  };

  // 20. What am I? (V145, T52): clues are lines from the book with the word hidden
  K.riddle = function (sc, card, ctl) {
    var a = A(), shown = 1;
    card.appendChild(a.tk('🕵️ مين أنا؟ اقرأ التلميح واختار الصورة'));
    var clues = a.h('div', { cls: 'tq-list' }); card.appendChild(clues);
    function addClue(k) { clues.appendChild(a.h('div', { cls: 'en tq-clue' }, ['💡 ' + sc.clues[k]])); }
    addClue(0);
    if (sc.clues.length > 1) { var more = btn('💡 تلميح ثاني', function () { if (shown < sc.clues.length) addClue(shown++); if (shown >= sc.clues.length) more.remove(); }, 'ghost'); card.appendChild(more); }
    var grid = a.h('div', { cls: 'tq-grid g3' }); card.appendChild(grid);
    a.shuffle(sc.opts.slice()).forEach(function (w) {
      var c = a.h('button', { cls: 'tq-cell' }, [picEl(w, 50)]);
      c.addEventListener('click', function () { if (grid.dataset.x) return; grid.dataset.x = 1; var ok = w === sc.w; mark(c, ok); c.appendChild(a.en(w)); a.speak(sc.w); if (more && more.parentNode) more.remove(); ctl.done(ok, sc.w); });
      grid.appendChild(c);
    });
  };

  // 21. Read-along (R43, P61): the voice reads and each word lights up in turn
  K.karaoke = function (sc, card, ctl) {
    var a = A(), timers = [];
    card.appendChild(a.tk('🎤 اقرأ ويّا الصوت. كل كلمة تضوي لما يقولها'));
    var box = a.h('div', { cls: 'tq-fade' }); card.appendChild(box);
    var spans = [];
    sc.lines.forEach(function (l) {
      var line = a.h('div', { cls: 'en tq-fl' }, [l.s ? a.h('b', null, [l.s + ': ']) : null]);
      l.t.split(/\s+/).forEach(function (x) { var s = a.h('span', { cls: 'tq-kw' }, [x]); spans.push({ s: s, li: spans.length }); line.appendChild(s); line.appendChild(document.createTextNode(' ')); });
      box.appendChild(line);
    });
    function run() {
      timers.forEach(clearTimeout); timers = []; spans.forEach(function (x) { x.s.classList.remove('on', 'past'); });
      var t = 0, off = 0;
      sc.lines.forEach(function (l, li) {
        var ws = l.t.split(/\s+/), dur = 0;
        ws.forEach(function (x, k) { var me = spans[off + k].s, at = t + dur; timers.push(setTimeout(function () { spans.forEach(function (y) { if (y.s.classList.contains('on')) { y.s.classList.remove('on'); y.s.classList.add('past'); } }); me.classList.add('on'); }, at)); dur += 260 + 75 * x.replace(/[^A-Za-z]/g, '').length; });
        (function (lt, ls, at) { timers.push(setTimeout(function () { a.speak(lt, 0.85, ls); }, at)); })(l.t, l.s, t);
        off += ws.length; t += dur + 900;
      });
      timers.push(setTimeout(function () { spans.forEach(function (y) { y.s.classList.remove('on'); y.s.classList.add('past'); }); }, t));
    }
    card.appendChild(btn('🔁 مرة ثانية', run, 'ghost'));
    card.appendChild(btn('✔ قرأتها ويّا الصوت', function () { timers.forEach(clearTimeout); if (a.stopAll) a.stopAll(); ctl.skip(); }, 'wide'));
    setTimeout(run, 300);
  };

  // 22. Predict, then check (R46, L12): guess who is in the story from its title and pictures, then listen
  K.predict = function (sc, card, ctl) {
    var a = A();
    card.appendChild(a.tk('🔮 قبل ما تقرأ: شوف العنوان والصور. توقّع منو موجود بالقصة؟'));
    card.appendChild(a.h('div', { cls: 'tq-center' }, [bigEn(sc.title, 24), a.linePics(sc.pics, 4)]));
    var chosen = {}, row = a.h('div', { cls: 'tq-tiles' }); card.appendChild(row);
    sc.opts.forEach(function (n) { var b = a.h('button', { cls: 'tq-tile wd' }, [n]); b.addEventListener('click', function () { if (row.dataset.x) return; chosen[n] = !chosen[n]; b.classList.toggle('sel', chosen[n]); }); row.appendChild(b); });
    var go = btn('🔊 خلّي نسمع ونتأكد', function () {
      row.dataset.x = 1; go.remove(); var right = 0;
      Array.prototype.forEach.call(row.children, function (b) { var n = b.textContent, inS = sc.who.indexOf(n) >= 0; if (inS) b.classList.add('ok'); else if (chosen[n]) b.classList.add('bad'); if (inS === !!chosen[n]) right++; });
      card.appendChild(a.ar(right === sc.opts.length ? '🎯 توقّعك صح كله!' : '👍 حلو التوقّع. الأخضر هم اللي بالقصة.'));
      if (a.speakQueue) a.speakQueue(sc.first); card.appendChild(btn('متابعة', ctl.skip, 'wide'));
    }, 'wide');
    card.appendChild(go);
  };

  // 23. Who said it? (R56, L40): a line from the dialogue, pick the speaker
  K.whosaid = function (sc, card, ctl) {
    var a = A();
    card.appendChild(a.tk('🗣️ مين قال هاي الجملة؟'));
    card.appendChild(a.h('div', { cls: 'en tq-line1' }, ['“' + sc.t + '”']));
    card.appendChild(btn('🔊 اسمع', function () { a.speak(sc.t, 0.85, sc.s); }, 'ghost'));
    card.appendChild(optRow(a.shuffle(sc.opts.slice()), sc.s, function (ok) { a.speak(sc.t, 0.85, sc.s); ctl.done(ok, sc.s + ': ' + sc.t); }));
    setTimeout(function () { a.speak(sc.t, 0.85, sc.s); }, 300);
  };

  // 24. Choose the picture that shows it (R59): a book line, three pictures
  K.pickpic = function (sc, card, ctl) {
    var a = A();
    card.appendChild(a.tk('🖼️ اقرأ الجملة. أي صورة تمثّلها؟'));
    card.appendChild(a.h('div', { cls: 'en tq-line1' }, [(sc.s ? sc.s + ': ' : '') + sc.t]));
    card.appendChild(btn('🔊 اسمع', function () { a.speak(sc.t, 0.85, sc.s); }, 'ghost'));
    var grid = a.h('div', { cls: 'tq-grid g3' }); card.appendChild(grid);
    a.shuffle(sc.opts.slice()).forEach(function (w) {
      var c = a.h('button', { cls: 'tq-cell' }, [picEl(w, 54)]);
      c.addEventListener('click', function () { if (grid.dataset.x) return; grid.dataset.x = 1; var ok = w === sc.w; mark(c, ok); c.appendChild(a.en(w)); ctl.done(ok, sc.w); });
      grid.appendChild(c);
    });
  };

  // 25. Listen and colour (L76, V20): hear a colour, colour the balloon
  var CSS = { red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#facc15', black: '#111827', white: '#ffffff', pink: '#f472b6', brown: '#92400e', orange: '#f97316', grey: '#9ca3af', gray: '#9ca3af', purple: '#a855f7' };
  K.colour = function (sc, card, ctl) {
    var a = A(), k = 0, errs = 0;
    card.appendChild(a.tk('🎨 اسمع اللون ولوّن البالونة بيه'));
    var shape = a.h('div', { cls: 'tq-center' }); card.appendChild(shape);
    var pal = a.h('div', { cls: 'tq-tiles tq-pal' }); card.appendChild(pal);
    card.appendChild(btn('🔊 أعِد', function () { a.speak(sc.seq[k], 0.85); }, 'ghost'));
    function draw(c) { shape.innerHTML = '<svg viewBox="0 0 100 130" width="120" height="156"><path d="M50 8C27 8 14 27 14 47c0 25 22 45 36 50 14-5 36-25 36-50C86 27 73 8 50 8z" fill="' + (c || '#f3f4f6') + '" stroke="#1e293b" stroke-width="3"/><path d="M50 97l-6 9h12z" fill="#1e293b"/><path d="M50 106c-6 8 6 14 0 22" stroke="#64748b" stroke-width="2" fill="none"/><ellipse cx="37" cy="34" rx="6" ry="10" fill="#fff" opacity=".55"/></svg>'; }
    draw('');
    a.shuffle(sc.cols.slice()).forEach(function (c) {
      var b = a.h('button', { cls: 'tq-sw', style: 'background:' + CSS[c], title: c, 'data-c': c }, []);
      b.addEventListener('click', function () {
        if (pal.dataset.x) return;
        if (c === sc.seq[k]) { draw(CSS[c]); a.sfx('step'); shape.appendChild(a.en(c)); k++; pal.dataset.x = 1; setTimeout(function () { pal.dataset.x = ''; if (k >= sc.seq.length) ctl.done(errs <= 1, sc.seq.join(' · ')); else { draw(''); a.speak(sc.seq[k], 0.85); } }, 900); }
        else { errs++; b.classList.add('shake'); a.sfx('bad'); setTimeout(function () { b.classList.remove('shake'); }, 400); }
      });
      pal.appendChild(b);
    });
    setTimeout(function () { a.speak(sc.seq[0], 0.85); }, 300);
  };

  // 26. Odd sound out (P85): three words, two start with the same sound
  K.oddsound = function (sc, card, ctl) {
    var a = A();
    card.appendChild(a.tk('👂 اسمع الكلمات الثلاث. وحدة تبدأ بصوت يختلف. أي وحدة؟'));
    card.appendChild(btn('🔊 اسمع الثلاث', function () { if (a.speakQueue) a.speakQueue(sc.words); }, 'ghost'));
    var grid = a.h('div', { cls: 'tq-grid g3' }); card.appendChild(grid);
    sc.words.forEach(function (w) {
      var c = a.h('button', { cls: 'tq-cell' }, [picEl(w, 44), a.en(w)]);
      c.addEventListener('click', function () { if (grid.dataset.x) return; grid.dataset.x = 1; var ok = w === sc.odd; mark(c, ok); a.speak(sc.odd); card.appendChild(a.ar('الكلمتين ' + sc.same.join(' و ') + ' تبدأ بصوت ' + sc.letter + '، و ' + sc.odd + ' تبدأ بصوت ثاني.')); ctl.done(ok, sc.odd); });
      grid.appendChild(c);
    });
    setTimeout(function () { if (a.speakQueue) a.speakQueue(sc.words); }, 300);
  };

  // 27. Sure or not sure? (C95, Hattie: confidence): say how sure you are, then answer
  K.sure = function (sc, card, ctl) {
    var a = A(), conf = null;
    card.appendChild(a.tk('قبل ما تجاوب: إنت متأكد تعرف هاي الكلمة؟'));
    card.appendChild(a.h('div', { cls: 'tq-center' }, [picEl(sc.w, 80)]));
    var row = a.h('div', { cls: 'tq-row' }); card.appendChild(row);
    [['😎 متأكد', 1], ['🤔 مو متأكد', 0]].forEach(function (x) {
      row.appendChild(btn(x[0], function () {
        conf = x[1]; row.remove();
        card.appendChild(a.ar('هسه اختار اسم الصورة:'));
        card.appendChild(optRow(a.shuffle(sc.opts.slice()), sc.w, function (ok) {
          a.speak(sc.w);
          card.appendChild(a.ar(ok && conf ? '😎 صح، وجنت متأكد. عفية!' : ok ? '🙂 صح! هسه صرت تعرفها، المرة الجاية گول متأكد.' : conf ? '🙃 جنت متأكد بس الجواب غلط. شوفها زين: ' + sc.w : '👍 زين اللي گلت مو متأكد. هاي كلمة ' + sc.w + '، راح ترجعلك.'));
          ctl.done(ok, sc.w);
        }));
      }, x[1] ? 'tq-k' : 'tq-m'));
    });
  };

  // 28. Board-game review route (V80, C10): roll the die, answer to move along the path
  K.board = function (sc, card, ctl) {
    var a = A(), pos = 0, N = 8, errs = 0, qi = 0;
    card.appendChild(a.tk('🎲 لعبة الطاولة: ارمِ الزار وجاوب حتى توصل للنهاية 🏁'));
    var path = a.h('div', { cls: 'tq-board' }); card.appendChild(path);
    var area = a.h('div', { cls: 'tq-center' }); card.appendChild(area);
    function drawPath() { path.innerHTML = ''; for (var k = 0; k <= N; k++) path.appendChild(a.h('span', { cls: 'tq-sq' + (k === pos ? ' me' : k < pos ? ' past' : '') }, [k === pos ? '🐼' : k === N ? '🏁' : String(k)])); }
    function roll() {
      area.innerHTML = '';
      var d = 1 + rnd(3), die = a.h('div', { cls: 'tq-die' }, ['⚀⚁⚂'[d - 1]]); area.appendChild(die); a.sfx('tap');
      var it = sc.items[qi++ % sc.items.length];
      area.appendChild(a.ar('جاوب صح حتى تتقدم ' + d + ' خطوات'));
      area.appendChild(picEl(it.w, 60));
      area.appendChild(optRow(a.shuffle(it.opts.slice()), it.w, function (ok) {
        a.speak(it.w);
        if (ok) { pos = Math.min(N, pos + d); a.sfx('step'); } else errs++;
        drawPath();
        setTimeout(function () { if (pos >= N) { area.innerHTML = ''; area.appendChild(a.ar('🏁 وصلت للنهاية!')); ctl.done(errs <= 2, ''); } else { area.innerHTML = ''; area.appendChild(btn('🎲 ارمِ الزار', roll, 'wide')); } }, 700);
      }));
    }
    drawPath(); area.appendChild(btn('🎲 ارمِ الزار', roll, 'wide'));
  };

  // 29. Hattie's three questions (C97): where am I going, how am I going, where to next
  K.hattie3 = function (sc, card, ctl) {
    var a = A(), step = 0, known = {};
    card.appendChild(a.tk('🌟 ثلاث أسئلة بنهاية الدرس'));
    var area = a.h('div', { cls: 'tq-center' }); card.appendChild(area);
    function s1() {
      area.innerHTML = ''; area.appendChild(a.ar('1️⃣ وين جنت رايح؟ هاي كلمات درس اليوم. اضغط على الكلمات اللي صرت تعرفها:'));
      var g = a.h('div', { cls: 'tq-tiles wide' }); area.appendChild(g);
      sc.words.forEach(function (w) { var b = a.h('button', { cls: 'tq-tile wd' }, [(a.pic(w) || '') + ' ' + w]); b.addEventListener('click', function () { known[w] = !known[w]; b.classList.toggle('ok', known[w]); a.speak(w); }); g.appendChild(b); });
      area.appendChild(btn('التالي ⬅️', s2, 'wide'));
    }
    function s2() {
      var n = Object.keys(known).filter(function (k) { return known[k]; }).length;
      area.innerHTML = ''; area.appendChild(a.ar('2️⃣ شلون ماشي؟ تعرف ' + n + ' من ' + sc.words.length + ' كلمات.'));
      area.appendChild(a.h('div', { cls: 'tq-clock' }, ['⭐'.repeat(Math.max(1, Math.round(5 * n / Math.max(1, sc.words.length))))]));
      var rest = sc.words.filter(function (w) { return !known[w]; });
      if (rest.length) area.appendChild(a.ar('هاي الكلمات راح ترجعلك بالمراجعة: ' + rest.join(' · ')));
      area.appendChild(btn('التالي ⬅️', s3, 'wide'));
    }
    function s3() {
      area.innerHTML = ''; area.appendChild(a.ar('3️⃣ وين بعدين؟' + (sc.next ? ' الدرس الجاي: ' + sc.next : ' كمّل المراجعة.')));
      area.appendChild(btn('متابعة', ctl.skip, 'wide'));
    }
    s1();
  };

  // ---------- content builders ----------
  var ORDER2 = ['riddle', 'unscr', 'whosaid', 'label', 'karaoke', 'catcher', 'pickpic', 'oddsound', 'sure', 'predict', 'colour', 'board'];
  var TEXT2 = { whosaid: 1, karaoke: 1, pickpic: 1, predict: 1 };
  var LABEL2 = { riddle: 'مين أنا؟', unscr: 'الحرف الناقص والترتيب', whosaid: 'مين قالها؟', label: 'الصق الكلمات على الصور', karaoke: 'اقرأ ويّا الصوت', catcher: 'صيّاد الكلمة', pickpic: 'أي صورة؟', oddsound: 'الصوت الغريب', sure: 'متأكد لو لا؟', predict: 'توقّع وتأكّد', colour: 'اسمع ولوّن', board: 'لعبة الطاولة', hattie3: 'ثلاث أسئلة' };
  var EASY = 'bdfghjlmnprtvwz'; // one clear first sound each

  function make2(kind, p, D, a, idx) {
    var gl = p.glosses.filter(function (g) { return isWord(word(g)); });
    var picW = gl.filter(function (g) { return a.pic(word(g)); }).map(function (g) { return { en: word(g), ar: g.ar }; });
    var pool = []; D.passages.slice(0, idx).forEach(function (q) { (q.glosses || []).forEach(function (g) { var w = word(g); if (isWord(w) && a.pic(w) && !pool.some(function (x) { return x.en.toLowerCase() === w.toLowerCase(); }) && !picW.some(function (x) { return x.en.toLowerCase() === w.toLowerCase(); })) pool.push({ en: w, ar: g.ar }); }); });
    var P = picW.concat(a.shuffle(pool.slice()));
    var names = P.map(function (x) { return x.en; });
    function others(w, n, from) { return a.shuffle((from || names).filter(function (x) { return x.toLowerCase() !== w.toLowerCase(); })).slice(0, n); }
    var lines = (p.text || []).filter(function (l) { return l && l.t && l.t.split(/\s+/).length <= 9; });
    var W1 = picW.length ? picW[rnd(picW.length)] : P[0];
    var speakers = []; (p.text || []).forEach(function (l) { if (l.s && speakers.indexOf(l.s) < 0) speakers.push(l.s); });
    switch (kind) {
      case 'unscr':
        var u = P.filter(function (x) { return /^[a-z]{3,6}$/.test(x.en); }); if (!u.length) return null; u = u[rnd(Math.min(u.length, 3))];
        var gi = 1 + rnd(u.en.length - 1), L = u.en[gi], vow = 'aeiou'.indexOf(L) >= 0 ? 'aeiou' : 'bcdfghklmnprst', opt = a.shuffle(vow.split('').filter(function (x) { return x !== L; })).slice(0, 2);
        return { w: u.en, ar: u.ar, gap: gi, letters: [L].concat(opt), words: [u.en.toLowerCase()] };
      case 'label': return P.length >= 4 ? { words: P.slice(0, 4).map(function (x) { return x.en; }), wordsT: 1 } : null;
      case 'catcher':
        if (!W1 || names.length < 4) return null; var o4 = others(W1.en, 4), seq = a.shuffle([W1.en, W1.en].concat(o4));
        if (seq[0] === W1.en) { seq.push(seq.shift()); }
        return { w: W1.en, seq: seq, words: [W1.en.toLowerCase()] };
      case 'riddle':
        if (!W1 || names.length < 3) return null; var re = new RegExp('\\b' + W1.en.replace(/[^A-Za-z-]/g, '') + 's?\\b', 'i'), cl = [];
        D.passages.slice(0, idx + 1).reverse().forEach(function (q) { (q.text || []).forEach(function (l) { if (cl.length < 3 && re.test(l.t) && l.t.split(/\s+/).length <= 10) { var c = l.t.replace(re, '___'); if (cl.indexOf(c) < 0) cl.push(c); } }); });
        if (!cl.length) return null; return { w: W1.en, clues: cl.slice(0, 2), opts: [W1.en].concat(others(W1.en, 2)), words: [W1.en.toLowerCase()] };
      case 'karaoke': if (!lines.length) return null; var k0 = rnd(Math.max(1, lines.length - 1)); return { lines: lines.slice(k0, k0 + (/P1/.test(p.grade || 'P1') ? 1 : 2)), graded: false };
      case 'predict':
        if (speakers.length < 2) return null; var outs = []; D.passages.forEach(function (q) { (q.text || []).forEach(function (l) { if (l.s && speakers.indexOf(l.s) < 0 && outs.indexOf(l.s) < 0 && !/and/.test(l.s)) outs.push(l.s); }); });
        var who = speakers.slice(0, 3); if (outs.length < 1) return null;
        return { title: p.title, pics: picW.slice(0, 4).map(function (x) { return x.en; }).join(' '), who: who, opts: a.shuffle(who.concat(a.shuffle(outs).slice(0, 2))), first: lines.slice(0, 2).map(function (l) { return { t: l.t, s: l.s }; }), graded: false };
      case 'whosaid':
        if (speakers.length < 2) return null; var cand = lines.filter(function (l) { return l.s && lines.filter(function (m) { return m.t === l.t && m.s !== l.s; }).length === 0; }); if (!cand.length) return null;
        var W = cand[rnd(cand.length)]; return { s: W.s, t: W.t, opts: [W.s].concat(a.shuffle(speakers.filter(function (x) { return x !== W.s; })).slice(0, 2)) };
      case 'pickpic':
        var pl = lines.map(function (l) { var hit = P.filter(function (x) { return new RegExp('\\b' + x.en + 's?\\b', 'i').test(l.t); }); return hit.length === 1 ? { l: l, w: hit[0].en } : null; }).filter(Boolean);
        if (!pl.length || names.length < 3) return null; var Q = pl[rnd(pl.length)];
        var bad = names.filter(function (x) { return x !== Q.w && !new RegExp('\\b' + x + 's?\\b', 'i').test(Q.l.t); });
        if (bad.length < 2) return null; return { s: Q.l.s, t: Q.l.t, w: Q.w, opts: [Q.w].concat(a.shuffle(bad).slice(0, 2)), words: [Q.w.toLowerCase()] };
      case 'colour':
        var known = []; D.passages.slice(0, idx + 1).forEach(function (q) { (q.glosses || []).forEach(function (g) { var c = word(g).toLowerCase(); if (CSS[c] && c !== 'gray' && known.indexOf(c) < 0) known.push(c); }); });
        if (known.length < 3) return null; var cols = a.shuffle(known).slice(0, 4); return { cols: cols, seq: a.shuffle(cols.slice()).slice(0, 2), words: [] };
      case 'oddsound':
        var by = {}; P.forEach(function (x) { var w = x.en.toLowerCase(); if (!/^[a-z]+$/.test(w) || EASY.indexOf(w[0]) < 0 || /^(wh|wr|ph|kn)/.test(w)) return; (by[w[0]] = by[w[0]] || []).push(x.en); });
        var two = Object.keys(by).filter(function (k) { return by[k].length >= 2; }); if (!two.length) return null; var L2 = two[rnd(two.length)], same = a.shuffle(by[L2]).slice(0, 2);
        var oth = Object.keys(by).filter(function (k) { return k !== L2; }); if (!oth.length) return null; var odd = by[oth[rnd(oth.length)]][0];
        return { words: a.shuffle(same.concat([odd])), same: same, odd: odd, letter: L2, words2: 1 };
      case 'sure': return W1 && names.length >= 3 ? { w: W1.en, opts: [W1.en].concat(others(W1.en, 2)), words: [W1.en.toLowerCase()] } : null;
      case 'board':
        var bp = pool.length >= 4 ? pool : P; if (bp.length < 4) return null; var bn = bp.map(function (x) { return x.en; });
        return { items: a.shuffle(bp.slice()).slice(0, 8).map(function (x) { return { w: x.en, opts: [x.en].concat(a.shuffle(bn.filter(function (y) { return y !== x.en; })).slice(0, 2)) }; }) };
    }
    return null;
  }

  var base = T.extend;
  function extend2(sc, p, D) {
    var out = base(sc, p, D), a = A(); if (!a || !p || !p.glosses) return out;
    var idx = D.passages.indexOf(p); if (idx < 0) idx = 0;
    // keep the lesson length about the same: 5 of the 14 older types stay, 4 of these 13 join, all 27 come round every few lessons
    var old = out.filter(function (s) { return /^tq_/.test(s.kind) && s.kind !== 'tq_goal' && s.kind !== 'tq_selfrate' && !/^🔄/.test(s.step || ''); });
    var TX1 = { tq_seq: 1, tq_nextword: 1, tq_fade: 1, tq_echo: 1 }, oW = old.filter(function (s) { return !TX1[s.kind]; }), oT = old.filter(function (s) { return TX1[s.kind]; });
    var r0 = Math.floor(idx / 2) % Math.max(1, oW.length); oW = oW.slice(r0).concat(oW.slice(0, r0)); var keep = oW.slice(0, 3).concat(oT.slice(0, 2)); if (keep.length < 5) keep = keep.concat(oW.slice(3, 3 + 5 - keep.length));
    old.filter(function (s) { return keep.indexOf(s) < 0; }).forEach(function (s) { out.splice(out.indexOf(s), 1); });
    var start = (idx * 4) % ORDER2.length, made = [];
    for (var k = 0; k < ORDER2.length && made.length < 4; k++) {
      var kind = ORDER2[(start + k) % ORDER2.length], s = make2(kind, p, D, a, idx); if (!s) continue;
      if (kind === 'board') { s.step = '🔄 مراجعة من الدروس السابقة · 🎲 ' + LABEL2.board; }
      else s.step = (TEXT2[kind] ? '5. افهم · ' : '1. الكلمات الجديدة · ') + '✨ ' + LABEL2[kind];
      s.kind = 'tq_' + kind; s.tech = kind; made.push(s);
    }
    made.forEach(function (s) {
      var re = /^🔄/.test(s.step) ? /^🔄/ : TEXT2[s.tech] ? /^5\./ : /^1\./, at = [];
      out.forEach(function (x, i) { if (re.test(x.step || '') && x.kind !== 'info') at.push(i); });
      if (!at.length) { var g1 = out.map(function (x) { return /^1\./.test(x.step || ''); }).lastIndexOf(true); at = [g1 >= 0 ? g1 : out.length - 2]; }
      var pos = s.tech === 'predict' ? Math.max(0, at[0]) : at[rnd(at.length)] + 1;
      out.splice(pos, 0, s);
    });
    // Hattie's three questions take the place of the feelings screen in every second lesson
    if (idx % 2 === 1) { var last = out[out.length - 1]; if (last && last.kind === 'tq_selfrate') out[out.length - 1] = { kind: 'tq_hattie3', tech: 'hattie3', graded: false, step: '🌟 نهاية الدرس · ' + LABEL2.hattie3, next: last.next, words: p.glosses.map(function (g) { return word(g); }).filter(isWord).slice(0, 8) }; }
    return T.noRepeat(out);
  }

  Object.keys(K).forEach(function (k) { T.kinds['tq_' + k] = K[k]; });
  T.extend = extend2; T._make2 = make2; T.ORDER2 = ORDER2;
})();
