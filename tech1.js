/* Itqan: new exercise types for Stage 1 (Primary 1-3), pilot, 26 Dec 2026.
   Chosen from the 2,015-technique index (research/itqan-techniques-review/Itqan_98_Exercise_Types.md).
   Book content only: words, pictures and lines come from the lesson's own passage data.
   Max's rule: the right answer is always on the screen (options, tiles, word bank or picture).
   app.js calls ITQAN_TECH.extend(screens, passage, D) when it builds a Stage 1 lesson,
   and ITQAN_TECH.kinds[kind](screen, card, ctl) when it shows one of these screens. */
(function () {
  'use strict';
  function A() { return window.ITQAN_API; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function word(g) { return String(g.en || g).replace(/'m = am|'s = is/, '').trim(); }
  function isWord(w) { return /^[A-Za-z-]+$/.test(w); }
  function btn(txt, fn, cls) { return A().h('button', { cls: 'btn ' + (cls || ''), on: { click: fn } }, [txt]); }
  function bigEn(t, sz) { return A().h('div', { cls: 'en tq-big', style: 'font-size:' + (sz || 30) + 'px' }, [t]); }
  function picEl(w, sz) { var p = A().pic(w); return p ? A().h('div', { cls: 'tq-pic', style: 'font-size:' + (sz || 72) + 'px' }, [p]) : null; }
  function mark(el, ok) { el.classList.add(ok ? 'ok' : 'bad'); }

  // ---------- renderers: (sc, card, ctl) ctl.done(ok, correctText) for graded, ctl.skip() for ungraded ----------
  var K = {};

  // 1. Flip cards with confidence piles (V1, V37, V38 [A]; C9 [A])
  K.flip = function (sc, card, ctl) {
    var a = A(), deck = sc.cards.slice(), again = {};
    card.appendChild(a.tk('اضغط على البطاقة حتى تنقلب، وبعدها قلّي: تعرفها لو لا؟'));
    var box = a.h('div', { cls: 'tq-flipbox' }); card.appendChild(box);
    function one() {
      box.innerHTML = '';
      if (!deck.length) { box.appendChild(a.ar('👏 خلّصت البطاقات')); box.appendChild(btn('متابعة', ctl.skip, 'wide')); return; }
      var g = deck.shift(), w = word(g), turned = false;
      var face = a.h('button', { cls: 'tq-flip' }, [picEl(w, 90) || bigEn(w), a.h('div', { cls: 'mut' }, ['👆 اقلب البطاقة'])]);
      face.addEventListener('click', function () {
        if (turned) { a.speak(w); return; } turned = true; face.classList.add('turn');
        face.innerHTML = ''; [picEl(w, 54), bigEn(w), a.ar(g.ar)].forEach(function (e) { if (e) face.appendChild(e); });
        a.speak(w);
        var row = a.h('div', { cls: 'tq-row' }, [
          btn('😃 أعرفها', function () { a.sfx('ok'); one(); }, 'tq-k'),
          btn('🤔 مو متأكد', function () { if (!again[w]) { again[w] = 1; deck.splice(Math.min(2, deck.length), 0, g); } one(); }, 'tq-m'),
          btn('😕 ما أعرفها', function () { if (!again[w]) { again[w] = 1; deck.push(g); } one(); }, 'tq-n')]);
        box.appendChild(row);
      });
      box.appendChild(face);
    }
    one();
  };

  // 2. Look, say, cover, write, check (W85; V59)
  K.lscwc = function (sc, card, ctl) {
    var a = A(), w = sc.w.toLowerCase(), got = [];
    card.appendChild(a.tk('١ شوف الكلمة  ٢ قلها  ٣ نغطيها  ٤ ركّبها من الحروف  ٥ نتأكد'));
    var stage = a.h('div', { cls: 'tq-center' }); card.appendChild(stage);
    stage.appendChild(picEl(w, 64)); stage.appendChild(bigEn(sc.w, 36)); stage.appendChild(a.ar(sc.ar || ''));
    stage.appendChild(btn('🔊 اسمع وقلها', function () { a.speak(sc.w); }, 'ghost'));
    stage.appendChild(btn('🙈 حفظتها، غطّيها', cover, 'wide'));
    setTimeout(function () { a.speak(sc.w); }, 300);
    function cover() {
      stage.innerHTML = ''; stage.appendChild(picEl(w, 54)); stage.appendChild(a.ar(sc.ar || ''));
      var slots = a.h('div', { cls: 'tq-slots' }); stage.appendChild(slots);
      var tiles = a.h('div', { cls: 'tq-tiles' }); stage.appendChild(tiles);
      function draw() { slots.innerHTML = ''; for (var k = 0; k < w.length; k++) slots.appendChild(a.h('span', { cls: 'tq-slot' }, [got[k] ? got[k].l : ''])); }
      a.shuffle(w.split('').map(function (l, k) { return { l: l, k: k }; })).forEach(function (t) {
        var b = a.h('button', { cls: 'tq-tile' }, [t.l]);
        b.addEventListener('click', function () { if (b.disabled) return; b.disabled = true; b.classList.add('used'); got.push({ l: t.l, b: b }); draw(); if (got.length === w.length) check(); });
        tiles.appendChild(b);
      });
      stage.appendChild(btn('⌫ امسح آخر حرف', function () { var x = got.pop(); if (x) { x.b.disabled = false; x.b.classList.remove('used'); } draw(); }, 'ghost'));
      draw();
    }
    function check() {
      var typed = got.map(function (x) { return x.l; }).join(''), ok = typed === w;
      stage.appendChild(a.h('div', { cls: 'tq-cmp' }, [a.en('✍️ ' + typed), a.en('✅ ' + w)]));
      a.speak(sc.w); ctl.done(ok, sc.w);
    }
  };

  // 3. Guess the letters, with a picture clue (V118); the palm loses a leaf for each wrong letter
  K.guess = function (sc, card, ctl) {
    var a = A(), w = sc.w.toLowerCase(), found = {}, leaves = 5, over = false;
    card.appendChild(a.tk('شوف الصورة وخمّن حروف الكلمة. كل حرف غلط تطيح ورقة من السعفة'));
    card.appendChild(picEl(w, 70)); card.appendChild(a.ar(sc.ar || ''));
    var palm = a.h('div', { cls: 'tq-palm' }), slots = a.h('div', { cls: 'tq-slots' }), keys = a.h('div', { cls: 'tq-tiles' });
    card.appendChild(palm); card.appendChild(slots); card.appendChild(keys);
    function draw() { palm.textContent = '🌴 ' + '🌿'.repeat(leaves); slots.innerHTML = ''; w.split('').forEach(function (l) { slots.appendChild(a.h('span', { cls: 'tq-slot' }, [found[l] ? l : ''])); }); }
    var letters = {}; w.split('').forEach(function (l) { letters[l] = 1; });
    var extra = a.shuffle('abcdefghijklmnoprstuwy'.split('').filter(function (l) { return !letters[l]; })).slice(0, 3);
    a.shuffle(Object.keys(letters).concat(extra)).forEach(function (l) {
      var b = a.h('button', { cls: 'tq-tile' }, [l]);
      b.addEventListener('click', function () {
        if (over || b.disabled) return; b.disabled = true;
        if (letters[l]) { found[l] = 1; mark(b, true); a.sfx('step'); } else { leaves--; mark(b, false); a.sfx('bad'); }
        draw();
        var all = Object.keys(letters).every(function (x) { return found[x]; });
        if (all || leaves === 0) { over = true; if (!all) { w.split('').forEach(function (x) { found[x] = 1; }); draw(); } a.speak(sc.w); ctl.done(all, sc.w); }
      });
      keys.appendChild(b);
    });
    draw();
  };

  // 4. Speed round: 40 seconds, picture to word (V15 [A]; V130)
  K.speed = function (sc, card, ctl) {
    var a = A(), left = 40, k = 0, right = 0, tot = 0, over = false;
    card.appendChild(a.tk('جولة سرعة! عندك ٤٠ ثانية. اختر اسم كل صورة بسرعة'));
    var clock = a.h('div', { cls: 'tq-clock' }, ['⏱ 40']); card.appendChild(clock);
    var box = a.h('div', { cls: 'tq-center' }); card.appendChild(box);
    var go = btn('🏁 يلا نبدأ', start, 'wide'); box.appendChild(go);
    function start() {
      var t = setInterval(function () { if (!document.body.contains(clock)) { clearInterval(t); return; } left--; clock.textContent = '⏱ ' + left; if (left <= 0) { clearInterval(t); end(); } }, 1000);
      one();
    }
    function one() {
      if (over) return;
      if (k >= sc.items.length) { end(); return; }
      var it = sc.items[k++]; box.innerHTML = '';
      box.appendChild(picEl(it.w, 80));
      var row = a.h('div', { cls: 'opts' });
      a.shuffle(it.opts).forEach(function (o) {
        var b = a.h('button', { cls: 'opt' }, [o]);
        b.addEventListener('click', function () { if (over) return; tot++; var ok = o === it.w; if (ok) right++; mark(b, ok); a.sfx(ok ? 'step' : 'bad'); setTimeout(one, ok ? 250 : 650); if (!ok) Array.prototype.forEach.call(row.children, function (c) { if (c.textContent === it.w) mark(c, true); }); });
        row.appendChild(b);
      });
      box.appendChild(row);
    }
    function end() { if (over) return; over = true; box.innerHTML = ''; box.appendChild(a.ar('🎯 جاوبت ' + right + ' صح من ' + tot)); ctl.done(tot > 0 && right >= Math.ceil(tot * 0.7), right + ' / ' + tot); }
  };

  // 5. What's missing? (V131): look at four pictures, one goes away
  K.missing = function (sc, card, ctl) {
    var a = A(), set = sc.set, gone = set[rnd(set.length)];
    card.appendChild(a.tk('احفظ الصور الأربع زين. بعدها وحدة راح تختفي'));
    var grid = a.h('div', { cls: 'tq-grid' }); card.appendChild(grid);
    function draw(hide) { grid.innerHTML = ''; set.forEach(function (w) { grid.appendChild(a.h('div', { cls: 'tq-cell' }, [w === hide ? a.h('div', { cls: 'tq-pic', style: 'font-size:46px' }, ['❔']) : picEl(w, 46), w === hide ? null : a.en(w)])); }); }
    draw(null);
    var go = btn('👀 حفظتهن', function () {
      go.remove(); grid.innerHTML = '<div class="tq-pic" style="font-size:60px">🙈</div>';
      setTimeout(function () {
        draw(gone); card.appendChild(a.tk('شنو اللي اختفى؟'));
        var opts = a.h('div', { cls: 'opts' });
        a.shuffle(set.slice()).forEach(function (o) { var b = a.h('button', { cls: 'opt' }, [o]); b.addEventListener('click', function () { if (opts.dataset.x) return; opts.dataset.x = 1; var ok = o === gone; mark(b, ok); draw(null); a.speak(gone); ctl.done(ok, gone); }); opts.appendChild(b); });
        card.appendChild(opts);
      }, 1200);
    }, 'wide');
    card.appendChild(go);
  };

  // 6. Listening bingo (V43; L60, L156): hear a word, tap its picture
  K.bingo = function (sc, card, ctl) {
    var a = A(), calls = a.shuffle(sc.words.slice()), cur = null, errs = 0, doneN = 0;
    card.appendChild(a.tk('بنغو! اسمع الكلمة واضغط على صورتها'));
    var grid = a.h('div', { cls: 'tq-grid g3' }); card.appendChild(grid);
    sc.words.forEach(function (w) {
      var c = a.h('button', { cls: 'tq-cell' }, [picEl(w, 44)]);
      c.addEventListener('click', function () {
        if (!cur || c.classList.contains('ok')) return;
        if (w === cur) { mark(c, true); c.appendChild(a.en(w)); a.sfx('step'); doneN++; cur = null; setTimeout(call, 500); }
        else { errs++; c.classList.add('shake'); a.sfx('bad'); setTimeout(function () { c.classList.remove('shake'); }, 400); }
      });
      grid.appendChild(c);
    });
    card.appendChild(btn('🔊 أعِد الكلمة', function () { if (cur) a.speak(cur, 0.8); }, 'ghost'));
    function call() { if (!calls.length) { card.appendChild(a.ar('🎉 بنغو!')); ctl.done(errs <= 1, errs ? 'غلطت ' + errs + ' مرات' : ''); return; } cur = calls.shift(); a.speak(cur, 0.8); }
    setTimeout(call, 500);
  };

  // 7. Zoom reveal (T27): the picture clears little by little
  K.zoom = function (sc, card, ctl) {
    var a = A(), lv = 0, BL = [16, 9, 4, 0];
    card.appendChild(a.tk('الصورة مغبّشة. اعرفها قبل ما تنكشف كلها'));
    var p = picEl(sc.w, 110); p.style.filter = 'blur(' + BL[0] + 'px)'; p.style.transition = 'filter .5s'; card.appendChild(p);
    var more = btn('🔍 اكشف أكثر', function () { if (lv < 3) { lv++; p.style.filter = 'blur(' + BL[lv] + 'px)'; } if (lv === 3) more.remove(); }, 'ghost');
    card.appendChild(more);
    var opts = a.h('div', { cls: 'opts' });
    a.shuffle(sc.opts).forEach(function (o) { var b = a.h('button', { cls: 'opt' }, [o]); b.addEventListener('click', function () { if (opts.dataset.x) return; opts.dataset.x = 1; var ok = o === sc.w; mark(b, ok); p.style.filter = 'none'; if (more.parentNode) more.remove(); a.speak(sc.w); if (ok) card.appendChild(a.ar('⭐'.repeat(4 - lv) + ' عرفتها من مرحلة ' + (lv + 1))); ctl.done(ok, sc.w); }); opts.appendChild(b); });
    card.appendChild(opts);
  };

  // 8. Sequence strips (R36 [B]; R60, L149): put the book lines in order
  K.seq = function (sc, card, ctl) {
    var a = A(), order = [], N = sc.lines.length;
    card.appendChild(a.tk('رتّب أسطر القصة: اضغط السطر الأول، بعدين الثاني...'));
    card.appendChild(btn('🔊 اسمع القصة', function () { a.speakQueue ? a.speakQueue(sc.lines.map(function (l) { return { t: l.t, s: l.s }; })) : a.speak(sc.lines.map(function (l) { return l.t; }).join(' ')); }, 'ghost'));
    var list = a.h('div', { cls: 'tq-list' }); card.appendChild(list);
    a.shuffle(sc.lines.map(function (l, k) { return { l: l, k: k }; })).forEach(function (x) {
      var num = a.h('span', { cls: 'tq-num' }, ['']);
      var b = a.h('button', { cls: 'opt tq-line' }, [num, a.h('span', null, [(x.l.s ? x.l.s + ': ' : '') + x.l.t]), a.linePics(x.l.t, 2)]);
      b.addEventListener('click', function () {
        if (list.dataset.x) return;
        var at = order.indexOf(x);
        if (at >= 0) { order.splice(at, 1); } else order.push(x);
        Array.prototype.forEach.call(list.children, function (c) { c.querySelector('.tq-num').textContent = ''; c.classList.remove('sel'); });
        order.forEach(function (o, i) { o.el.querySelector('.tq-num').textContent = String(i + 1); o.el.classList.add('sel'); });
        if (order.length === N) {
          list.dataset.x = 1; var ok = order.every(function (o, i) { return o.k === i; });
          order.forEach(function (o, i) { mark(o.el, o.k === i); });
          ctl.done(ok, sc.lines.map(function (l) { return l.t; }).join(' / '));
        }
      });
      x.el = b; list.appendChild(b);
    });
  };

  // 9. Stop and guess the next word (R202; L46, L93)
  K.nextword = function (sc, card, ctl) {
    var a = A();
    card.appendChild(a.tk('اسمع. الصوت يوقف قبل آخر كلمة. شنو الكلمة الجاية؟'));
    card.appendChild(a.h('div', { cls: 'en tq-line1' }, [(sc.s ? sc.s + ': ' : '') + sc.head + ' ___' + sc.tail]));
    card.appendChild(btn('🔊 اسمع', function () { a.speak(sc.head, 0.85); }, 'ghost'));
    var opts = a.h('div', { cls: 'opts' });
    a.shuffle(sc.opts).forEach(function (o) { var b = a.h('button', { cls: 'opt' }, [o]); b.addEventListener('click', function () { if (opts.dataset.x) return; opts.dataset.x = 1; var ok = o === sc.w; mark(b, ok); a.speak(sc.full); ctl.done(ok, sc.full); }); opts.appendChild(b); });
    card.appendChild(opts);
    setTimeout(function () { a.speak(sc.head, 0.85); }, 300);
  };

  // 10. Spot the word in a row (R57): tap every copy of the target word
  K.spotword = function (sc, card, ctl) {
    var a = A(), need = 0, hit = 0, miss = 0;
    card.appendChild(a.tk('لاقي كل مرة تجي بيها هاي الكلمة واضغط عليها'));
    card.appendChild(a.h('div', { cls: 'tq-center' }, [picEl(sc.w, 44), bigEn(sc.w, 28)]));
    var row = a.h('div', { cls: 'tq-tiles wide' }); card.appendChild(row);
    sc.row.forEach(function (x) {
      if (x === sc.w) need++;
      var b = a.h('button', { cls: 'tq-tile wd' }, [x]);
      b.addEventListener('click', function () { if (row.dataset.x || b.disabled) return; b.disabled = true; if (x === sc.w) { hit++; mark(b, true); a.sfx('step'); } else { miss++; mark(b, false); a.sfx('bad'); } if (hit === need) { row.dataset.x = 1; a.speak(sc.w); ctl.done(miss === 0, sc.w + ' × ' + need); } });
      row.appendChild(b);
    });
    setTimeout(function () { a.speak(sc.w); }, 300);
  };

  // 11. Fade-out memoriser (S37, P176): the lines lose words each round; fill from the word bank
  K.fade = function (sc, card, ctl) {
    var a = A(), round = 0, errs = 0, RATE = [0, 0.34, 0.67];
    card.appendChild(a.tk('اقرأ الأسطر. كل جولة تختفي كلمات أكثر، وأنت ترجّعها من الصندوق'));
    var txt = a.h('div', { cls: 'tq-fade' }), bank = a.h('div', { cls: 'tq-tiles' }), foot = a.h('div', { cls: 'tq-center' });
    card.appendChild(txt); card.appendChild(bank); card.appendChild(foot);
    var toks = sc.lines.map(function (l) { return l.t.split(/\s+/); });
    function play() { round++; draw(); }
    function draw() {
      txt.innerHTML = ''; bank.innerHTML = ''; foot.innerHTML = '';
      var slots = [], hidden = [];
      toks.forEach(function (ws, li) {
        var line = a.h('div', { cls: 'en tq-fl' }, [sc.lines[li].s ? a.h('b', null, [sc.lines[li].s + ': ']) : null]);
        ws.forEach(function (w) {
          var core = w.replace(/[^A-Za-z']/g, '');
          var hide = round > 0 && core.length > 1 && Math.random() < RATE[Math.min(round, 2)];
          if (hide) { var s = a.h('span', { cls: 'tq-gap' }, ['____']); s.dataset.w = core; slots.push(s); hidden.push(core); line.appendChild(s); line.appendChild(document.createTextNode(w.slice(w.indexOf(core) + core.length) + ' ')); }
          else line.appendChild(document.createTextNode(w + ' '));
        });
        txt.appendChild(line);
      });
      if (round === 0) { foot.appendChild(btn('🔊 اسمع', function () { a.speak(sc.lines.map(function (l) { return l.t; }).join(' '), 0.85); }, 'ghost')); foot.appendChild(btn('يلا نخفي كلمات', play, 'wide')); a.speak(sc.lines.map(function (l) { return l.t; }).join(' '), 0.85); return; }
      if (!slots.length) { play(); return; }
      var k = 0; slots[0].classList.add('cur');
      a.shuffle(hidden).forEach(function (w) {
        var b = a.h('button', { cls: 'tq-tile wd' }, [w]);
        b.addEventListener('click', function () {
          if (k >= slots.length || b.disabled) return;
          var s = slots[k];
          if (w.toLowerCase() === s.dataset.w.toLowerCase()) { s.textContent = s.dataset.w; s.className = 'tq-gap okw'; b.disabled = true; b.classList.add('used'); k++; if (slots[k]) slots[k].classList.add('cur'); a.sfx('step');
            if (k === slots.length) { if (round >= 2) { ctl.done(errs <= 2, sc.lines.map(function (l) { return l.t; }).join(' ')); } else foot.appendChild(btn('الجولة الجاية: كلمات أكثر', play, 'wide')); } }
          else { errs++; b.classList.add('shake'); a.sfx('bad'); setTimeout(function () { b.classList.remove('shake'); }, 400); }
        });
        bank.appendChild(b);
      });
    }
    draw();
  };

  // 12. Letter tracing (W86): trace the first letter of a book word with a finger
  K.trace = function (sc, card, ctl) {
    var a = A(), L = sc.letter, W = 240;
    card.appendChild(a.tk('مرّر إصبعك فوق الحرف الرمادي'));
    card.appendChild(a.h('div', { cls: 'tq-center' }, [picEl(sc.w, 40), bigEn(sc.w, 22)]));
    var cv = document.createElement('canvas'); cv.width = W; cv.height = W; cv.className = 'tq-cv'; card.appendChild(cv);
    var g = cv.getContext('2d'), guide = document.createElement('canvas'); guide.width = W; guide.height = W;
    var gg = guide.getContext('2d'); gg.font = 'bold 190px Kalam, Arial, sans-serif'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillStyle = '#000'; gg.fillText(L, W / 2, W / 2 + 10);
    function base() { g.clearRect(0, 0, W, W); g.globalAlpha = 0.18; g.drawImage(guide, 0, 0); g.globalAlpha = 1; }
    base();
    var pts = [], down = false;
    function pos(e) { var r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: (t.clientX - r.left) * W / r.width, y: (t.clientY - r.top) * W / r.height }; }
    function st(e) { e.preventDefault(); down = true; var p = pos(e); pts.push(null, p); }
    function mv(e) { if (!down) return; e.preventDefault(); var p = pos(e), q = pts[pts.length - 1]; pts.push(p); if (q) { g.strokeStyle = '#7c3aed'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(p.x, p.y); g.stroke(); } }
    function en2() { down = false; }
    ['mousedown', 'touchstart'].forEach(function (ev) { cv.addEventListener(ev, st, { passive: false }); });
    ['mousemove', 'touchmove'].forEach(function (ev) { cv.addEventListener(ev, mv, { passive: false }); });
    ['mouseup', 'mouseleave', 'touchend'].forEach(function (ev) { cv.addEventListener(ev, en2); });
    var row = a.h('div', { cls: 'tq-row' }, [btn('↺ من جديد', function () { pts = []; base(); }, 'ghost'), btn('✔ خلصت', check, '')]);
    card.appendChild(row);
    a.speak(sc.w);
    function check() {
      var gd = gg.getImageData(0, 0, W, W).data, ud = g.getImageData(0, 0, W, W).data, inL = 0, cov = 0, mine = 0, mineIn = 0;
      for (var y = 0; y < W; y += 4) for (var x = 0; x < W; x += 4) { var o = (y * W + x) * 4, isL = gd[o + 3] > 100, isU = ud[o] > 90 && ud[o + 2] > 160 && ud[o + 3] > 200 && ud[o + 1] < 120; if (isL) { inL++; if (isU) cov++; } if (isU) { mine++; if (isL || near(x, y)) mineIn++; } }
      function near(x, y) { for (var dy = -12; dy <= 12; dy += 6) for (var dx = -12; dx <= 12; dx += 6) { var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < W && gd[(yy * W + xx) * 4 + 3] > 100) return true; } return false; }
      var good = inL && cov / inL > 0.45 && mine && mineIn / mine > 0.7;
      row.remove(); card.appendChild(a.ar(good ? '👏 كتبت الحرف ' + L + ' زين' : '🙂 محاولة حلوة. جرّب مرة ثانية بالبيت على الدفتر'));
      a.sfx(good ? 'ok' : 'step'); card.appendChild(btn('متابعة', ctl.skip, 'wide'));
    }
  };

  // 13. Beat tap: clap the syllables (P34; L226)
  K.claps = function (sc, card, ctl) {
    var a = A(), n = 0;
    card.appendChild(a.tk('اسمع الكلمة، واضرب الطبلة مرة لكل مقطع'));
    card.appendChild(a.h('div', { cls: 'tq-center' }, [picEl(sc.w, 54), bigEn(sc.w, 28)]));
    var cnt = a.h('div', { cls: 'tq-claps' }, ['']);
    var drum = a.h('button', { cls: 'tq-drum' }, ['🥁']);
    drum.addEventListener('click', function () { if (drum.disabled) return; n++; cnt.textContent = '👏'.repeat(n); a.sfx('step'); });
    card.appendChild(drum); card.appendChild(cnt);
    card.appendChild(a.h('div', { cls: 'tq-row' }, [btn('🔊 اسمع', function () { a.speak(sc.w, 0.7); }, 'ghost'), btn('↺', function () { n = 0; cnt.textContent = ''; }, 'ghost'), btn('✔ خلصت', function () { if (drum.disabled || !n) return; drum.disabled = true; var ok = n === sc.n; ctl.done(ok, sc.w + ' = ' + '👏'.repeat(sc.n) + ' (' + sc.n + ')'); }, '')]));
    setTimeout(function () { a.speak(sc.w, 0.7); }, 300);
  };

  // 14. Record and compare with the book voice (S12 [B]; P62); falls back to listen-and-repeat without a microphone
  K.echo = function (sc, card, ctl) {
    var a = A(), mine = null, rec = null;
    card.appendChild(a.tk('اسمع الجملة، سجّل صوتك، وبعدين قارن صوتك بالصوت الأصلي'));
    card.appendChild(a.h('div', { cls: 'en tq-line1' }, [(sc.s ? sc.s + ': ' : '') + sc.t]));
    var row = a.h('div', { cls: 'tq-row' }); card.appendChild(row);
    var info = a.h('div', { cls: 'tq-center' }); card.appendChild(info);
    row.appendChild(btn('🔊 الصوت الأصلي', function () { a.speak(sc.t, 0.85, sc.s); }, 'ghost'));
    var canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    if (canRec) {
      var rb = btn('🎙 سجّل', function () {
        if (rec) { rec.stop(); return; }
        navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
          var parts = []; rec = new MediaRecorder(st); rec.ondataavailable = function (e) { parts.push(e.data); };
          rec.onstop = function () { st.getTracks().forEach(function (t) { t.stop(); }); mine = URL.createObjectURL(new Blob(parts)); rec = null; rb.textContent = '🎙 سجّل مرة ثانية'; showMine(); };
          rec.start(); rb.textContent = '⏹ وقّف'; setTimeout(function () { if (rec) rec.stop(); }, 6000);
        }).catch(function () { canRec = false; rb.remove(); info.appendChild(a.ar('ما اكدر أفتح المايك. قلها بصوت عالي بعد الصوت الأصلي')); rate(); });
      }, '');
      row.appendChild(rb);
    } else { info.appendChild(a.ar('قلها بصوت عالي بعد الصوت الأصلي')); rate(); }
    function showMine() { info.innerHTML = ''; info.appendChild(a.h('div', { cls: 'tq-row' }, [btn('▶ صوتي', function () { new Audio(mine).play(); }, 'ghost'), btn('🔊 الأصلي', function () { a.speak(sc.t, 0.85, sc.s); }, 'ghost')])); rate(); }
    var rated = false;
    function rate() { if (rated) return; rated = true; card.appendChild(a.tk('شلون كان صوتك؟')); card.appendChild(a.h('div', { cls: 'tq-row' }, ['😃 نفسه', '🙂 قريب', '😕 أعيده'].map(function (t, k) { return btn(t, function () { if (k === 2) { a.speak(sc.t, 0.75, sc.s); return; } ctl.skip(); }, k === 0 ? 'tq-k' : k === 1 ? 'tq-m' : 'tq-n'); }))); }
    setTimeout(function () { a.speak(sc.t, 0.85, sc.s); }, 300);
  };

  // 15. Lesson goal (Hattie's first question: where am I going? C2 [A])
  K.goal = function (sc, card, ctl) {
    var a = A();
    card.appendChild(a.tk('🎯 هدف درس اليوم'));
    card.appendChild(a.ar('بنهاية الدرس راح تعرف هاي الكلمات، وتقرأ قصة: ' + sc.title));
    var g = a.h('div', { cls: 'tq-tiles wide' }); sc.words.forEach(function (w) { g.appendChild(a.h('span', { cls: 'tq-chip' }, [(a.pic(w) || '') + ' ' + w])); }); card.appendChild(g);
    card.appendChild(btn('يلا نبدأ 🚀', ctl.skip, 'wide'));
  };

  // 16. End of lesson (Hattie: how am I going? where to next? C2, C11 [A])
  K.selfrate = function (sc, card, ctl) {
    var a = A();
    card.appendChild(a.tk('شلون حسّيت بهذا الدرس؟'));
    var row = a.h('div', { cls: 'tq-row' }); card.appendChild(row);
    [['😃', 'سهل وفهمته'], ['🙂', 'زين، بس أريد أراجع'], ['😕', 'صعب شوي']].forEach(function (x, k) {
      row.appendChild(btn(x[0] + ' ' + x[1], function () {
        row.remove(); card.appendChild(a.ar(k === 0 ? '👏 عاشت إيدك! الدرس الجاي ينتظرك.' : k === 1 ? '👍 حلو. راجع البطاقات مرة ثانية، والكلمات اللي غلطت بيها ترجعلك.' : '💪 ولا يهمك. أعِد الدرس مرة ثانية، كل مرة يصير أسهل.'));
        if (sc.next) card.appendChild(a.ar('➡️ الدرس الجاي: ' + sc.next));
        card.appendChild(btn('متابعة', ctl.skip, 'wide'));
      }, k === 0 ? 'tq-k' : k === 1 ? 'tq-m' : 'tq-n'));
    });
  };

  // ---------- content builders from the lesson's own data ----------
  var ORDER = ['flip', 'guess', 'seq', 'missing', 'bingo', 'nextword', 'zoom', 'lscwc', 'spotword', 'fade', 'speed', 'claps', 'echo', 'trace']; // 14 kinds; each lesson gets 7, the next lesson the other 7
  var TEXTK = { seq: 1, nextword: 1, fade: 1, echo: 1 };
  var LABEL = { flip: 'بطاقات قلّابة', guess: 'خمّن الحروف', seq: 'رتّب القصة', missing: 'شنو اختفى؟', bingo: 'بنغو', nextword: 'الكلمة الجاية', zoom: 'الصورة المغبّشة', lscwc: 'شوف، غطِّ، ركّب', spotword: 'لاقي الكلمة', fade: 'احفظ الأسطر', speed: 'جولة سرعة', claps: 'اضرب الإيقاع', echo: 'سجّل وقارن', trace: 'تتبّع الحرف' };
  var HARD = /io|ia|ue|ea|eo|oe|ui|ie/;
  function syl(w) { // only words whose beats are certain; anything doubtful is left out (returns 0)
    w = w.toLowerCase(); if (/-/.test(w) || w === 'cafe') return 0; if (HARD.test(w.replace(/eo$|ie$/, '')) || /ed$|[^aeiou]e[^aeiouy]+[aeiouy]|^y|[aeiou]y[aeiou]/.test(w)) return 0;
    var g = (w.match(/[aeiouy]+/g) || []).length;
    if (/[^aeiou]e$/.test(w) && !/le$/.test(w) && g > 1) g--;
    else if (/[^aeiou]es$/.test(w) && !/(s|x|z|ch|sh|ge|ce|les)$/.test(w.slice(0, -2) + (/les$/.test(w) ? 'les' : '')) && g > 1) g--;
    return g; }

  function make(kind, p, D, pool, a) {
    var gl = p.glosses.filter(function (g) { return isWord(word(g)); });
    var picW = gl.filter(function (g) { return a.pic(word(g)); }).map(function (g) { return { en: word(g), ar: g.ar }; });
    var more = pool.filter(function (x) { return !picW.some(function (y) { return y.en.toLowerCase() === x.en.toLowerCase(); }); });
    var P = picW.concat(a.shuffle(more)); // this lesson's picture words first, then earlier ones
    function three(w, from) { return [w].concat(a.shuffle(from.filter(function (x) { return x.toLowerCase() !== w.toLowerCase(); })).slice(0, 2)); }
    var names = P.map(function (x) { return x.en; });
    var lines = (p.text || []).filter(function (l) { return l && l.t && l.t.split(/\s+/).length <= 9; });
    var W1 = picW.length ? picW[rnd(picW.length)] : P[0];
    switch (kind) {
      case 'flip': return P.length >= 3 ? { cards: picW.length >= 3 ? picW.slice(0, 5) : P.slice(0, 4), graded: false } : null;
      case 'guess': return W1 && W1.en.length >= 3 && W1.en.length <= 8 ? { w: W1.en, ar: W1.ar, words: [W1.en.toLowerCase()] } : null;
      case 'lscwc': var c = P.filter(function (x) { return x.en.length >= 3 && x.en.length <= 7; }); c = c[rnd(Math.min(c.length, 3))]; return c ? { w: c.en, ar: c.ar, words: [c.en.toLowerCase()] } : null;
      case 'missing': return P.length >= 4 ? { set: P.slice(0, 4).map(function (x) { return x.en; }), words: P.slice(0, 4).map(function (x) { return x.en.toLowerCase(); }) } : null;
      case 'bingo': return P.length >= 6 ? { words: P.slice(0, 6).map(function (x) { return x.en; }) } : null;
      case 'zoom': return W1 && names.length >= 3 ? { w: W1.en, opts: three(W1.en, names), words: [W1.en.toLowerCase()] } : null;
      case 'speed': return P.length >= 4 ? { items: a.shuffle(P.slice(0, 10)).concat(a.shuffle(P.slice(0, 10))).map(function (x) { return { w: x.en, opts: three(x.en, names) }; }) } : null;
      case 'spotword':
        if (!W1) return null; var t = W1.en.toLowerCase(), lex = Object.keys(D.lexicon || {}).filter(function (x) { return isWord(x) && x !== t && (x[0] === t[0] || Math.abs(x.length - t.length) <= 1) && x.length > 1; });
        if (lex.length < 5) return null; var row = a.shuffle([t, t, t].concat(a.shuffle(lex).slice(0, 6)));
        return { w: t, row: row, words: [t] };
      case 'claps': var cw = P.filter(function (x) { var n = syl(x.en); return n >= 1 && n <= 3; }); if (!cw.length) return null; cw = cw.sort(function (x, y) { return syl(y.en) - syl(x.en); })[0]; return { w: cw.en, n: syl(cw.en), words: [cw.en.toLowerCase()] };
      case 'trace': if (!W1) return null; return { w: W1.en, letter: W1.en[0].toLowerCase(), graded: false };
      case 'seq':
        if (lines.length < 3) return null; var st = rnd(Math.max(1, lines.length - 2)), n = lines.length >= 4 && /P[23]/.test(p.grade || '') ? 4 : 3, part = lines.slice(st, st + n);
        if (part.length < 3 || part.some(function (l, i) { return part.some(function (m, j) { return i !== j && m.t === l.t; }); })) return null;
        return { lines: part };
      case 'nextword':
        var ok = lines.filter(function (l) { var m = /([A-Za-z]{3,})([^A-Za-z]*)$/.exec(l.t); return m && l.t.split(/\s+/).length >= 3; }); if (!ok.length) return null;
        var L = ok[rnd(ok.length)], m2 = /([A-Za-z]{3,})([^A-Za-z]*)$/.exec(L.t), lw = m2[1], head = L.t.slice(0, m2.index).trim();
        var other = []; (p.text || []).forEach(function (l) { (l.t.match(/[A-Za-z]{3,}/g) || []).forEach(function (x) { if (x.toLowerCase() !== lw.toLowerCase() && other.indexOf(x) < 0) other.push(x); }); });
        if (other.length < 2) other = other.concat(names); return { s: L.s, head: head, tail: m2[2], w: lw, full: L.t, opts: three(lw, other), words: [lw.toLowerCase()] };
      case 'fade': if (lines.length < 2) return null; var f0 = rnd(Math.max(1, lines.length - 1)); return { lines: lines.slice(f0, f0 + (/P1/.test(p.grade || 'P1') ? 2 : 3)) };
      case 'echo': if (!lines.length) return null; var e1 = lines.filter(function (l) { return l.t.split(/\s+/).length <= 6; }); e1 = e1.length ? e1 : lines; var E = e1[rnd(e1.length)]; return { s: E.s, t: E.t, graded: false };
    }
    return null;
  }

  function extend(sc, p, D) {
    var a = A(); if (!a || !p || !p.glosses) return sc;
    var idx = D.passages.indexOf(p); if (idx < 0) idx = 0;
    var pool = []; D.passages.slice(0, idx).forEach(function (q) { (q.glosses || []).forEach(function (g) { var w = word(g); if (isWord(w) && a.pic(w) && !pool.some(function (x) { return x.en === w; })) pool.push({ en: w, ar: g.ar }); }); });
    var start = (idx * 7) % ORDER.length, pick = [];
    for (var k = 0; k < ORDER.length && pick.length < 7; k++) pick.push(ORDER[(start + k) % ORDER.length]);
    var made = [];
    pick.forEach(function (kind) {
      var s = make(kind, p, D, pool, a); if (!s) return;
      s.kind = 'tq_' + kind; s.tech = kind;
      s.step = (TEXTK[kind] ? '5. افهم · ' : '1. الكلمات الجديدة · ') + '✨ ' + LABEL[kind];
      made.push(s);
    });
    // a mixed review of words from earlier lessons (C10 [A]; V82 [A])
    if (pool.length >= 4 && made.every(function (s) { return s.tech !== 'flip'; })) made.push({ kind: 'tq_flip', tech: 'flip', graded: false, step: '🔄 مراجعة من الدروس السابقة · بطاقات', cards: a.shuffle(pool).slice(0, 4) });
    var out = sc.slice();
    // spread the word games through section 1 and the text games through section 5, never two of a kind in a row
    function spread(list, re) {
      var at = []; out.forEach(function (s, i) { if (re.test(s.step || '') && s.kind !== 'info') at.push(i); });
      if (!at.length || !list.length) return list;
      var gap = Math.max(2, Math.floor(at.length / (list.length + 1)));
      list.slice().reverse().forEach(function (s, r) { var pos = at[Math.min(at.length - 1, gap * (list.length - r))] + 1; out.splice(pos, 0, s); });
      return [];
    }
    var left = spread(made.filter(function (s) { return !TEXTK[s.tech] && !/^🔄/.test(s.step); }), /^1\./);
    left = left.concat(spread(made.filter(function (s) { return TEXTK[s.tech]; }), /^5\./));
    var rev = made.filter(function (s) { return /^🔄/.test(s.step); });
    var g1 = out.map(function (s) { return /^1\./.test(s.step || ''); }).lastIndexOf(true);
    out.splice(g1 + 1, 0, rev.concat(left));
    out = [].concat.apply([], out);
    out.unshift({ kind: 'tq_goal', graded: false, step: '🎯 هدف الدرس', title: p.title, words: p.glosses.map(function (g) { return word(g); }).filter(isWord).slice(0, 8) });
    var nx = D.passages[idx + 1];
    out.push({ kind: 'tq_selfrate', graded: false, step: '🌟 نهاية الدرس', next: nx ? nx.title : '' });
    return noRepeat(out);
  }

  // never the same exercise type twice in a row (Max, 25 Dec: the student gets bored with the same technique)
  function sig(s) { return s.kind === 'mc' ? 'mc:' + (s.picOpts ? 'pic' : s.listenQ ? 'lsn' : s.picQ ? 'picq' : (s.q && /[\u0600-\u06FF]/.test(s.q)) ? 'ar' : 'txt') + ':' + (s.intro || '').slice(0, 12) : s.kind; }
  function noRepeat(list) {
    for (var i = 1; i < list.length; i++) {
      if (list[i].kind === 'info' || list[i].fix || list[i].retry) continue;
      if (sig(list[i]) !== sig(list[i - 1])) continue;
      var sec = (list[i].step || '').slice(0, 2);
      for (var j = i + 1; j < list.length && (list[j].step || '').slice(0, 2) === sec; j++) {
        if (list[j].kind !== 'info' && sig(list[j]) !== sig(list[i - 1]) && (j + 1 >= list.length || sig(list[j + 1]) !== sig(list[i]))) { var t = list[i]; list[i] = list[j]; list[j] = t; break; }
      }
    }
    return list;
  }

  var kinds = {}; Object.keys(K).forEach(function (k) { kinds['tq_' + k] = K[k]; });
  window.ITQAN_TECH = { kinds: kinds, extend: extend, noRepeat: noRepeat, _syl: syl };
})();
