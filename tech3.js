/* Itqan: Stage 2 (Primary 4-6) exercise types, 27 Dec 2026.
   Max (call, 27 Dec): Stage 2 like Stage 1, plus more techniques from what we hold (the 98-type list,
   Headway, English for Iraq), "قد يصيرون 50 تكنيك إذا كانوا فعالين".
   Stage 2 = 25 of Stage 1's 27 (letter tracing and listen-and-colour are for Primary 1 only) + these 25 = 50.
   From research/itqan-techniques-review/Itqan_98_Exercise_Types.md: 4 choose the better of two, 9 dictation,
   11 mini crossword, 17 guess then see the meaning, 22 word profile card, 25 domino halves, 35 put the word back,
   38 spot and fix (Max kept it), 41 punctuate it, 44 phrase-by-phrase reading, 45 timed read, 47 find the proof,
   49 text hunt, 58 read hide answer, 62 odd sentence out, 71 question and answer flip cards, 72 read look up say,
   83 listen and fill the gap, 92 silent letter tap, 96 can-do self-rating, 98 mixed review;
   from Headway: gist title before detail, scanning for an answer, personal response ("me too"), question and reply match.
   Book content only: every word and line comes from the lesson's own data or earlier Stage 2 lessons.
   Max's rule: the right answer is always on the screen. Loaded after tech2.js. */
(function () {
  'use strict';
  var T = window.ITQAN_TECH; if (!T) return;
  function A() { return window.ITQAN_API; }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function word(g) { return String(g.en || g).replace(/'m = am|'s = is|'re = are/, '').trim(); }
  function isWord(w) { return /^[A-Za-z]+$/.test(w); }
  function btn(txt, fn, cls) { return A().h('button', { cls: 'btn ' + (cls || ''), on: { click: fn } }, [txt]); }
  function bigEn(t, sz) { return A().h('div', { cls: 'en tq-big', style: 'font-size:' + (sz || 30) + 'px' }, [t]); }
  function picEl(w, sz) { var p = A().pic(w); return p ? A().h('div', { cls: 'tq-pic', style: 'font-size:' + (sz || 72) + 'px' }, [p]) : null; }
  function mark(el, ok) { el.classList.add(ok ? 'ok' : 'bad'); }
  function esc(w) { return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function has(line, w) { return new RegExp('\\b' + esc(w) + '\\b', 'i').test(line); }
  function line1(l) { return A().h('div', { cls: 'en tq-line1' }, [(l.s ? l.s + ': ' : '') + l.t]); }
  function say(l) { A().speak(l.t, 0.85, l.s); }
  function opts(list, right, onPick, cls) {
    var a = A(), box = a.h('div', { cls: 'opts' });
    list.forEach(function (o) {
      var b = a.h('button', { cls: 'opt ' + (cls || 'en') }, [o]);
      b.addEventListener('click', function () { if (box.dataset.x) return; box.dataset.x = 1; var ok = o === right; mark(b, ok); if (!ok) Array.prototype.forEach.call(box.children, function (c) { if (c.textContent === right) c.classList.add('ok'); }); onPick(ok); });
      box.appendChild(b);
    });
    return box;
  }
  function tiles(w, extra, done) { // build a word letter by letter; only the next right letter is taken
    var a = A(), got = 0, errs = 0, wrap = a.h('div', { cls: 'tq-center' });
    var slots = a.h('div', { cls: 'tq-slots' }), row = a.h('div', { cls: 'tq-tiles' }); wrap.appendChild(slots); wrap.appendChild(row);
    function draw() { slots.innerHTML = ''; for (var k = 0; k < w.length; k++) slots.appendChild(a.h('span', { cls: 'tq-slot' }, [k < got ? w[k] : ''])); }
    a.shuffle(w.split('').concat(extra)).forEach(function (L) {
      var b = a.h('button', { cls: 'tq-tile' }, [L]);
      b.addEventListener('click', function () { if (b.disabled || row.dataset.x) return; if (L === w[got]) { b.disabled = true; b.classList.add('used'); got++; draw(); if (got === w.length) { row.dataset.x = 1; done(errs); } } else { errs++; b.classList.add('shake'); A().sfx('bad'); setTimeout(function () { b.classList.remove('shake'); }, 400); } });
      row.appendChild(b);
    });
    draw(); return wrap;
  }
  var K = {};

  // 30. Choose the better of two (V55)
  K.choose2 = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('اختار الكلمة الأنسب للفراغ'));
    card.appendChild(a.h('div', { cls: 'en tq-line1' }, [(sc.s ? sc.s + ': ' : '') + sc.gap]));
    card.appendChild(opts(a.shuffle(sc.opts.slice()), sc.w, function (ok) { say(sc); ctl.done(ok, sc.t); }));
  };
  // 31. Dictation (V60): hear the word, build it from the letters
  K.dict = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('✍️ إملاء: اسمع الكلمة وركّبها من الحروف'));
    card.appendChild(btn('🔊 اسمع الكلمة', function () { a.speak(sc.w, 0.8); }, 'ghost'));
    card.appendChild(a.ar(sc.ar || ''));
    card.appendChild(tiles(sc.w, sc.extra, function (e) { a.speak(sc.w); ctl.done(e <= 1, sc.w); }));
    setTimeout(function () { a.speak(sc.w, 0.8); }, 300);
  };
  // 32. Guess, then see the meaning (V9)
  K.guessmean = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('🤔 خمّن معنى الكلمة الملوّنة من الجملة'));
    var d = a.h('div', { cls: 'en tq-line1' }); d.innerHTML = (sc.s ? sc.s + ': ' : '') + sc.t.replace(new RegExp('\\b(' + esc(sc.w) + ')\\b', 'i'), '<b class="tq-hl">$1</b>'); card.appendChild(d);
    card.appendChild(btn('🔊 اسمع', function () { say(sc); }, 'ghost'));
    card.appendChild(opts(a.shuffle(sc.opts.slice()), sc.ar, function (ok) { a.speak(sc.w); ctl.done(ok, sc.w + ' = ' + sc.ar); }, 'ar'));
  };
  // 33. Word profile card (V6): picture, meaning, book sentence, then one check
  K.profile = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('🪪 بطاقة الكلمة: اقرأها، بعدين جاوب'));
    var c = a.h('div', { cls: 'tq-prof' }, [picEl(sc.w, 54), bigEn(sc.w, 30), a.ar(sc.ar), a.h('div', { cls: 'en tq-ex' }, ['📖 ' + sc.t])]); card.appendChild(c);
    card.appendChild(btn('🔊 اسمع', function () { a.speak(sc.w); }, 'ghost'));
    card.appendChild(a.ar('أي جملة بيها كلمة ' + sc.w + '؟'));
    card.appendChild(opts(a.shuffle(sc.opts.slice()), sc.t, function (ok) { ctl.done(ok, sc.t); }));
    setTimeout(function () { a.speak(sc.w); }, 300);
  };
  // 34. Domino halves (V123, Max's "sentence beginnings and endings")
  K.halves = function (sc, card, ctl) {
    var a = A(), sel = null, left = sc.pairs.length, errs = 0;
    card.appendChild(a.tk('🁢 وصّل بداية الجملة بنهايتها: اضغط البداية، بعدين النهاية'));
    var L = a.h('div', { cls: 'tq-list' }), R = a.h('div', { cls: 'tq-list' }); card.appendChild(L); card.appendChild(a.h('div', { cls: 'tq-sep' }, ['⬇️'])); card.appendChild(R);
    sc.pairs.forEach(function (p, i) { var b = a.h('button', { cls: 'opt en' }, [p[0] + ' …']); b.addEventListener('click', function () { if (b.classList.contains('ok')) return; Array.prototype.forEach.call(L.children, function (x) { x.classList.remove('sel'); }); sel = i; b.classList.add('sel'); }); L.appendChild(b); });
    a.shuffle(sc.pairs.map(function (p, i) { return i; })).forEach(function (i) {
      var b = a.h('button', { cls: 'opt en' }, ['… ' + sc.pairs[i][1]]);
      b.addEventListener('click', function () {
        if (sel == null || b.classList.contains('ok')) return;
        if (sel === i) { mark(b, true); mark(L.children[i], true); L.children[i].classList.remove('sel'); a.speak(sc.pairs[i][0] + ' ' + sc.pairs[i][1], 0.85, sc.sp[i]); sel = null; if (--left === 0) ctl.done(errs <= 1, ''); }
        else { errs++; b.classList.add('shake'); a.sfx('bad'); setTimeout(function () { b.classList.remove('shake'); }, 400); }
      });
      R.appendChild(b);
    });
  };
  // 35. Put the word back (G69): tap the place where the word goes
  K.putback = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('📍 هاي الكلمة طاحت من الجملة. اضغط على مكانها'));
    card.appendChild(a.h('div', { cls: 'tq-center' }, [a.h('span', { cls: 'tq-chip' }, [sc.w])]));
    var row = a.h('div', { cls: 'en tq-put' }); card.appendChild(row);
    sc.toks.forEach(function (tk, i) {
      var g = a.h('button', { cls: 'tq-gapbtn' }, ['▾']);
      (function (pos) { g.addEventListener('click', function () { if (row.dataset.x) return; row.dataset.x = 1; var ok = pos === sc.at; g.textContent = sc.w; mark(g, ok); say(sc); ctl.done(ok, sc.t); }); })(i);
      row.appendChild(g); row.appendChild(a.h('span', null, [tk]));
    });
    var gl = a.h('button', { cls: 'tq-gapbtn' }, ['▾']); gl.addEventListener('click', function () { if (row.dataset.x) return; row.dataset.x = 1; var ok = sc.toks.length === sc.at; gl.textContent = sc.w; mark(gl, ok); say(sc); ctl.done(ok, sc.t); }); row.appendChild(gl);
  };
  // 36. Spot and fix (G45 [B]; Max: one book word changed): tap the wrong word, then pick the right one
  K.spotfix = function (sc, card, ctl) {
    var a = A(), tries = 0; card.appendChild(a.tk('🔎 بالجملة كلمة وحدة غلط. اضغط عليها، بعدين اختار الصح'));
    var row = a.h('div', { cls: 'en tq-put' }); card.appendChild(row);
    sc.toks.forEach(function (tk, i) {
      var b = a.h('button', { cls: 'tq-wbtn' }, [tk]);
      b.addEventListener('click', function () {
        if (row.dataset.x) return;
        if (i === sc.at) { row.dataset.x = 1; mark(b, true); card.appendChild(a.ar('صح! هسه اختار الكلمة الصحيحة:')); card.appendChild(opts(a.shuffle(sc.opts.slice()), sc.w, function (ok) { b.textContent = sc.w + (sc.tail || ''); say(sc); ctl.done(ok && tries <= 1, sc.t); })); }
        else { tries++; b.classList.add('shake'); a.sfx('bad'); setTimeout(function () { b.classList.remove('shake'); }, 400); if (tries >= 3) { row.children[sc.at].classList.add('hint'); } }
      });
      row.appendChild(b);
    });
  };
  // 37. Punctuate it (W87): which one has the capital letter and the full stop right?
  K.punct = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('✏️ أي جملة مكتوبة صح: الحرف الكبير وعلامة النهاية؟'));
    card.appendChild(opts(a.shuffle(sc.opts.slice()), sc.t, function (ok) { say(sc); ctl.done(ok, sc.t); }));
  };
  // 38. Phrase-by-phrase reading (R56): tap each phrase in order while you read
  K.phrase = function (sc, card, ctl) {
    var a = A(), k = 0; card.appendChild(a.tk('📖 اقرأ عبارة عبارة: اضغط على كل عبارة بالترتيب وانت تقرأها'));
    var box = a.h('div', { cls: 'tq-list' }); card.appendChild(box);
    sc.chunks.forEach(function (c, i) { var b = a.h('button', { cls: 'opt en tq-ch' + (i ? ' dim' : '') }, [c]); b.addEventListener('click', function () { if (i !== k) return; b.classList.remove('dim'); b.classList.add('ok'); k++; if (box.children[k]) box.children[k].classList.remove('dim'); if (k === sc.chunks.length) { say(sc); setTimeout(ctl.skip, 300); } }); box.appendChild(b); });
    card.appendChild(btn('🔊 اسمع الجملة كاملة', function () { say(sc); }, 'ghost'));
  };
  // 39. Timed read with a speed meter (R20)
  K.timedread = function (sc, card, ctl) {
    var a = A(), t0 = 0; card.appendChild(a.tk('⏱️ اضغط ابدأ واقرأ الأسطر بصوت، ومن تخلص اضغط خلصت'));
    var box = a.h('div', { cls: 'tq-fade' }); card.appendChild(box);
    var go = btn('▶️ ابدأ', function () { box.innerHTML = ''; sc.lines.forEach(function (l) { box.appendChild(a.h('div', { cls: 'en tq-fl' }, [(l.s ? l.s + ': ' : '') + l.t])); }); t0 = Date.now(); go.remove(); card.appendChild(fin); }, 'wide');
    var fin = btn('✔ خلصت', function () { var s = Math.max(1, (Date.now() - t0) / 1000), wpm = Math.round(sc.n * 60 / s); fin.remove(); card.appendChild(a.h('div', { cls: 'tq-clock' }, [wpm + ' كلمة بالدقيقة'])); card.appendChild(a.ar(wpm >= 60 ? '🚀 سريع وزين!' : wpm >= 35 ? '👍 حلو، كمّل تدريب.' : '🐢 على مهلك، المهم تقرأ صح. أعدها مرة ثانية.')); card.appendChild(btn('🔊 اسمع الصوت', function () { a.speakQueue && a.speakQueue(sc.lines.map(function (l) { return { t: l.t, s: l.s }; })); }, 'ghost')); card.appendChild(btn('متابعة', ctl.skip, 'wide')); }, 'wide');
    card.appendChild(go);
  };
  // 40. Find the proof (T100 [A]): true or false, then tap the line that proves it
  K.proof = function (sc, card, ctl) {
    var a = A(), ans = null; card.appendChild(a.tk('🕵️ صح لو خطأ؟ بعدين اضغط على السطر اللي يثبت جوابك'));
    card.appendChild(a.h('div', { cls: 'en tq-line1 tq-claim' }, [sc.claim]));
    var row = a.h('div', { cls: 'tq-row' }); card.appendChild(row);
    var list = a.h('div', { cls: 'tq-list' });
    [['✔ صح True', true], ['✘ خطأ False', false]].forEach(function (x) {
      row.appendChild(btn(x[0], function () { if (ans !== null) return; ans = x[1]; row.children[x[1] ? 0 : 1].classList.add(ans === sc.truth ? 'tq-k' : 'tq-n'); card.appendChild(a.ar('هسه اضغط على السطر اللي بيه الدليل:')); card.appendChild(list); }, 'ghost'));
    });
    sc.lines.forEach(function (l, i) { var b = a.h('button', { cls: 'opt en tq-line' }, [(l.s ? l.s + ': ' : '') + l.t]); b.addEventListener('click', function () { if (list.dataset.x) return; list.dataset.x = 1; var ok = i === sc.at; mark(b, ok); if (!ok) list.children[sc.at].classList.add('ok'); say(sc.lines[sc.at]); ctl.done(ok && ans === sc.truth, (sc.truth ? 'True: ' : 'False: ') + sc.lines[sc.at].t); }); list.appendChild(b); });
  };
  // 41. Text hunt (R35 [B]): tap every new word of the lesson in the text
  K.hunt = function (sc, card, ctl) {
    var a = A(), need = 0, got = 0, miss = 0; card.appendChild(a.tk('🎯 صيد الكلمات: اضغط على كل كلمة من كلمات الدرس الجديدة بالنص'));
    card.appendChild(a.h('div', { cls: 'tq-tiles wide' }, sc.targets.map(function (w) { return a.h('span', { cls: 'tq-chip' }, [w]); })));
    var box = a.h('div', { cls: 'tq-fade' }); card.appendChild(box);
    sc.lines.forEach(function (l) {
      var d = a.h('div', { cls: 'en tq-fl' }, [l.s ? a.h('b', null, [l.s + ': ']) : null]);
      l.t.split(/\s+/).forEach(function (x) {
        var core = x.replace(/[^A-Za-z']/g, '').toLowerCase(), hit = sc.targets.indexOf(core) >= 0; if (hit) need++;
        var s = a.h('span', { cls: 'tq-kw tap' }, [x]); s.addEventListener('click', function () { if (s.dataset.x || box.dataset.x) return; s.dataset.x = 1; if (hit) { s.classList.add('found'); got++; a.sfx('step'); if (got === need) { box.dataset.x = 1; ctl.done(miss <= 1, sc.targets.join(' · ')); } } else { miss++; s.classList.add('nope'); a.sfx('bad'); } });
        d.appendChild(s); d.appendChild(document.createTextNode(' '));
      });
      box.appendChild(d);
    });
  };
  // 42. Read, hide, answer (R204 [A])
  K.readhide = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('👀 اقرأ زين، بعدين النص يختفي وتجاوب من ذاكرتك'));
    var box = a.h('div', { cls: 'tq-fade' }); sc.lines.forEach(function (l) { box.appendChild(a.h('div', { cls: 'en tq-fl' }, [(l.s ? l.s + ': ' : '') + l.t])); }); card.appendChild(box);
    var go = btn('🙈 قرأت، خفّي النص', function () { box.remove(); go.remove(); card.appendChild(a.h('div', { cls: 'en tq-line1' }, [sc.q])); card.appendChild(opts(a.shuffle(sc.opts.slice()), sc.right, function (ok) { ctl.done(ok, sc.right); })); }, 'wide');
    card.appendChild(go);
  };
  // 43. Odd sentence out (R248): which line is not from this story?
  K.oddline = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('🧩 وحدة من هاي الجمل مو من قصة اليوم. أي وحدة؟'));
    card.appendChild(opts(a.shuffle(sc.lines.slice()), sc.odd, function (ok) { ctl.done(ok, sc.odd); }));
  };
  // 44. Question and answer flip cards (S35)
  K.qaflip = function (sc, card, ctl) {
    var a = A(), deck = sc.cards.slice(); card.appendChild(a.tk('🃏 بطاقات سؤال وجواب: اقرأ السؤال، جاوب بذهنك، بعدين اقلب'));
    var box = a.h('div', { cls: 'tq-flipbox' }); card.appendChild(box);
    function one() {
      box.innerHTML = ''; if (!deck.length) { box.appendChild(a.ar('👏 خلّصت البطاقات')); box.appendChild(btn('متابعة', ctl.skip, 'wide')); return; }
      var c = deck.shift(), f = a.h('button', { cls: 'tq-flip' }, [a.h('div', { cls: 'en tq-big', style: 'font-size:20px' }, [c.q]), a.h('div', { cls: 'mut' }, ['👆 اقلب'])]);
      f.addEventListener('click', function () { if (f.dataset.x) return; f.dataset.x = 1; f.classList.add('turn'); f.innerHTML = ''; f.appendChild(a.h('div', { cls: 'en tq-big', style: 'font-size:18px' }, [c.q])); f.appendChild(a.h('div', { cls: 'en tq-big', style: 'font-size:22px;color:var(--ok)' }, ['✔ ' + c.a]));
        box.appendChild(a.h('div', { cls: 'tq-row' }, [btn('😃 جاوبت صح', function () { a.sfx('ok'); one(); }, 'tq-k'), btn('🔁 أريدها مرة ثانية', function () { deck.push(c); one(); }, 'tq-m')])); });
      box.appendChild(f);
    }
    one();
  };
  // 45. Read, look up, say (S145)
  K.lookup = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('👁️ اقرأ الجملة، ارفع راسك وقولها بدون ما تشوف، بعدين تأكّد'));
    var l = line1(sc); card.appendChild(l);
    var go = btn('🙈 غطّي وأني أقولها', function () { l.style.visibility = 'hidden'; go.remove(); card.appendChild(btn('👀 اكشف وتأكّد', function () { l.style.visibility = ''; say(sc); this.remove(); card.appendChild(btn('✔ تمام', ctl.skip, 'wide')); }, 'wide')); }, 'wide');
    card.appendChild(btn('🔊 اسمع أول', function () { say(sc); }, 'ghost')); card.appendChild(go);
  };
  // 46. Listen and fill the gap (L20)
  K.listengap = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('🎧 اسمع الجملة واختار الكلمة الناقصة'));
    card.appendChild(btn('🔊 اسمع', function () { say(sc); }, 'ghost'));
    card.appendChild(a.h('div', { cls: 'en tq-line1' }, [(sc.s ? sc.s + ': ' : '') + sc.gap]));
    card.appendChild(opts(a.shuffle(sc.opts.slice()), sc.w, function (ok) { say(sc); ctl.done(ok, sc.t); }));
    setTimeout(function () { say(sc); }, 300);
  };
  // 47. Silent letter tap (P45)
  K.silent = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('🤫 بهاي الكلمة حرف ما ينلفظ. اسمعها واضغط عليه'));
    card.appendChild(a.h('div', { cls: 'tq-center' }, [picEl(sc.w, 48), a.ar(sc.ar || '')]));
    card.appendChild(btn('🔊 اسمع', function () { a.speak(sc.w, 0.8); }, 'ghost'));
    var row = a.h('div', { cls: 'tq-tiles' }); card.appendChild(row);
    sc.w.split('').forEach(function (L, i) { var b = a.h('button', { cls: 'tq-tile' }, [L]); b.addEventListener('click', function () { if (row.dataset.x) return; row.dataset.x = 1; var ok = sc.at.indexOf(i) >= 0; mark(b, ok); sc.at.forEach(function (j) { row.children[j].classList.add('ok', 'tq-mute'); }); a.speak(sc.w); ctl.done(ok, sc.w + ': ' + sc.at.map(function (j) { return sc.w[j]; }).join('') + ' ما ينلفظ'); }); row.appendChild(b); });
    setTimeout(function () { a.speak(sc.w, 0.8); }, 300);
  };
  // 48. Can-do self-rating (C11 [A]): the lesson's aims as "I can..."
  K.cando = function (sc, card, ctl) {
    var a = A(), left = sc.items.length; card.appendChild(a.tk('🌟 شنو صرت تگدر تسوي؟ لكل سطر: تگدر عليه؟'));
    sc.items.forEach(function (t) {
      var r = a.h('div', { cls: 'tq-cando' }, [a.ar('✅ ' + t)]), row = a.h('div', { cls: 'tq-row' });
      [['😃 أي', 'tq-k'], ['🙂 شوية', 'tq-m'], ['😕 بعد', 'tq-n']].forEach(function (x) { row.appendChild(btn(x[0], function () { row.innerHTML = ''; row.appendChild(a.h('span', { cls: 'tq-chip' }, [x[0]])); if (--left === 0) { card.appendChild(a.ar(sc.next ? '➡️ الدرس الجاي: ' + sc.next : '👏 عاشت إيدك')); card.appendChild(btn('متابعة', ctl.skip, 'wide')); } }, x[1])); });
      r.appendChild(row); card.appendChild(r);
    });
  };
  // 49. Mixed review of old units (C10 [A])
  K.mixrev = function (sc, card, ctl) {
    var a = A(), i = 0, errs = 0; card.appendChild(a.tk('🔄 مراجعة: كلمات من الدروس اللي فاتت. شنو معناها؟'));
    var area = a.h('div', { cls: 'tq-center' }); card.appendChild(area);
    function q() { area.innerHTML = ''; if (i >= sc.items.length) { ctl.done(errs <= 1, ''); return; } var it = sc.items[i++]; area.appendChild(a.h('div', { cls: 'mut' }, [i + ' / ' + sc.items.length])); var pe = picEl(it.w, 44); if (pe) area.appendChild(pe); area.appendChild(bigEn(it.w, 30)); a.speak(it.w);
      area.appendChild(opts(a.shuffle(it.opts.slice()), it.ar, function (ok) { if (!ok) errs++; setTimeout(q, 800); }, 'ar')); }
    q();
  };
  // 50. Gist title (Headway: read for gist before detail)
  K.title = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('🏷️ أي عنوان يناسب قصة اليوم؟'));
    card.appendChild(a.h('div', { cls: 'en tq-ex' }, [sc.first]));
    card.appendChild(opts(a.shuffle(sc.opts.slice()), sc.right, function (ok) { ctl.done(ok, sc.right); }));
  };
  // 51. Scan for the answer (Headway: scanning): tap the line that answers the question
  K.scan = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('🔍 دوّر بسرعة: أي سطر بيه جواب السؤال؟'));
    card.appendChild(a.h('div', { cls: 'en tq-line1' }, ['❓ ' + sc.q]));
    var list = a.h('div', { cls: 'tq-list' }); card.appendChild(list);
    sc.lines.forEach(function (l, i) { var b = a.h('button', { cls: 'opt en tq-line' }, [(l.s ? l.s + ': ' : '') + l.t]); b.addEventListener('click', function () { if (list.dataset.x) return; list.dataset.x = 1; var ok = i === sc.at; mark(b, ok); if (!ok) list.children[sc.at].classList.add('ok'); card.appendChild(a.h('div', { cls: 'en tq-ex' }, ['✔ ' + sc.right])); ctl.done(ok, sc.right); }); list.appendChild(b); });
  };
  // 52. Me too? (Headway: personal response): not graded
  K.metoo = function (sc, card, ctl) {
    var a = A(), n = 0; card.appendChild(a.tk('🙋 هاي جمل من القصة. وإنت؟ نفسها لو لا؟'));
    sc.lines.forEach(function (l) { var r = a.h('div', { cls: 'tq-cando' }, [a.h('div', { cls: 'en tq-fl' }, [(l.s ? l.s + ': ' : '') + l.t])]), row = a.h('div', { cls: 'tq-row' });
      [['👍 وآني هم', 'tq-k'], ['👎 آني لا', 'tq-n']].forEach(function (x) { row.appendChild(btn(x[0], function () { row.innerHTML = ''; row.appendChild(a.h('span', { cls: 'tq-chip' }, [x[0]])); say(l); if (++n === sc.lines.length) card.appendChild(btn('متابعة', ctl.skip, 'wide')); }, x[1])); });
      r.appendChild(row); card.appendChild(r); });
  };
  // 53. Question and reply (Headway: functional exchanges): pick the reply that follows
  K.qmatch = function (sc, card, ctl) {
    var a = A(); card.appendChild(a.tk('💬 شنو الرد على هذا السؤال بالقصة؟'));
    card.appendChild(line1(sc.qL)); card.appendChild(btn('🔊 اسمع', function () { say(sc.qL); }, 'ghost'));
    card.appendChild(opts(a.shuffle(sc.opts.slice()), sc.right, function (ok) { a.speakQueue && a.speakQueue([{ t: sc.qL.t, s: sc.qL.s }, { t: sc.rL.t, s: sc.rL.s }]); ctl.done(ok, sc.right); }));
  };
  // 54. Mini crossword (V94): two words cross at one letter; build each from tiles
  K.cross = function (sc, card, ctl) {
    var a = A(), stage = 0, errs = 0, W = [sc.a, sc.b]; card.appendChild(a.tk('✳️ كلمات متقاطعة: ركّب الكلمتين. الحرف المشترك يربطهن'));
    var grid = a.h('div', { cls: 'tq-cross' }); card.appendChild(grid);
    var R = sc.bi, C = sc.ai, rows = sc.b.length, cols = sc.a.length, cells = {};
    grid.style.gridTemplateColumns = 'repeat(' + cols + ',34px)';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) { var on = r === R || c === C; var e = a.h('span', { cls: 'tq-cc' + (on ? ' on' : '') }, ['']); cells[r + ',' + c] = e; grid.appendChild(e); }
    var area = a.h('div', { cls: 'tq-center' }); card.appendChild(area);
    function clue() { area.innerHTML = ''; var w = W[stage]; area.appendChild(a.ar((stage === 0 ? '➡️ ' : '⬇️ ') + (sc.ars[stage] || ''))); var pe = picEl(w, 40); if (pe) area.appendChild(pe); area.appendChild(tiles(w, sc.extra, function (e) { errs += e; for (var k = 0; k < w.length; k++) (stage === 0 ? cells[R + ',' + k] : cells[k + ',' + C]).textContent = w[k]; a.speak(w); stage++; setTimeout(function () { if (stage < 2) clue(); else { area.innerHTML = ''; ctl.done(errs <= 2, sc.a + ' · ' + sc.b); } }, 600); })); }
    clue();
  };

  // ---------- builders ----------
  var ORDER3 = ['choose2', 'title', 'dict', 'proof', 'guessmean', 'halves', 'putback', 'scan', 'spotfix', 'readhide', 'punct', 'cross', 'listengap', 'oddline', 'profile', 'qmatch', 'silent', 'phrase', 'mixrev', 'hunt', 'qaflip', 'lookup', 'timedread', 'metoo'];
  var TEXT3 = { title: 1, proof: 1, halves: 1, scan: 1, readhide: 1, oddline: 1, qmatch: 1, phrase: 1, hunt: 1, qaflip: 1, lookup: 1, timedread: 1, metoo: 1, putback: 1, spotfix: 1, punct: 1, listengap: 1 };
  var LABEL3 = { choose2: 'اختر الأنسب', dict: 'إملاء', guessmean: 'خمّن المعنى', profile: 'بطاقة الكلمة', halves: 'بداية ونهاية', putback: 'رجّع الكلمة', spotfix: 'صحّح الخطأ', punct: 'الحرف الكبير والنقطة', phrase: 'اقرأ عبارة عبارة', timedread: 'قراءة بوقت', proof: 'أثبت من النص', hunt: 'صيد الكلمات', readhide: 'اقرأ واخفِ وجاوب', oddline: 'الجملة الدخيلة', qaflip: 'بطاقات سؤال وجواب', lookup: 'اقرأ، ارفع راسك، قل', listengap: 'اسمع وكمّل', silent: 'الحرف الصامت', cando: 'شنو أگدر أسوي؟', mixrev: 'مراجعة مخلوطة', title: 'أحسن عنوان', scan: 'دوّر على الجواب', metoo: 'وإنت؟', qmatch: 'السؤال والرد', cross: 'كلمات متقاطعة' };
  var SILENT = { know: [0], knee: [0], knife: [0], knock: [0], write: [0], wrong: [0], wrist: [0], climb: [4], comb: [3], thumb: [4], lamb: [3], hour: [0], honest: [0], walk: [2], talk: [2], half: [2], listen: [3], castle: [3], island: [1], answer: [2], night: [2, 3], light: [2, 3], right: [2, 3], eight: [3, 4], daughter: [3, 4], high: [2, 3], Wednesday: [2], doubt: [3], two: [1], could: [3], should: [4], would: [3], white: [1], what: [1], when: [1], which: [1], why: [1], where: [1], ghost: [1], school: [2], autumn: [5], sign: [2], guitar: [1], build: [1], biscuit: [4], fruit: [3] };
  var STOP = /^(a|an|the|is|are|am|i|you|he|she|it|we|they|to|of|in|on|at|and|my|your|his|her|our|their|this|that|be|do|does|can|was|were|has|have)$/i;

  function make3(kind, p, D, a, idx) {
    var gl = p.glosses.filter(function (g) { return isWord(word(g)); }).map(function (g) { return { en: word(g), ar: g.ar }; });
    var lines = (p.text || []).filter(function (l) { return l && l.t && l.t.split(/\s+/).length >= 3 && l.t.split(/\s+/).length <= 14; });
    var ear = []; D.passages.slice(Math.max(0, idx - 12), idx).forEach(function (q) { (q.glosses || []).forEach(function (g) { var w = word(g); if (isWord(w) && !gl.some(function (x) { return x.en.toLowerCase() === w.toLowerCase(); }) && !ear.some(function (x) { return x.en === w; })) ear.push({ en: w, ar: g.ar }); }); });
    var allW = gl.concat(ear);
    function wl(w) { return lines.filter(function (l) { return has(l.t, w); }); }
    function gapLine() { var c = a.shuffle(gl.filter(function (g) { return g.en.length >= 3 && wl(g.en).length; })); if (!c.length) return null; var g = c[0], l = wl(g.en)[0], m = new RegExp('\\b' + esc(g.en) + '\\b', 'i').exec(l.t); return { g: g, l: l, w: m[0], gap: l.t.slice(0, m.index) + '___' + l.t.slice(m.index + m[0].length) }; }
    function others(w, n, from) { return a.shuffle((from || allW).map(function (x) { return x.en; }).filter(function (x) { return x.toLowerCase() !== w.toLowerCase(); })).slice(0, n); }
    function far(n) { var q = D.passages[(idx + 40 + rnd(60)) % D.passages.length]; return q === p ? D.passages[(idx + 1) % D.passages.length] : q; }
    switch (kind) {
      case 'choose2': var G = gapLine(); if (!G || allW.length < 3) return null; return { s: G.l.s, t: G.l.t, gap: G.gap, w: G.w, opts: [G.w].concat(others(G.w, 1)), words: [G.g.en.toLowerCase()] };
      case 'listengap': var G2 = gapLine(); if (!G2 || allW.length < 3) return null; return { s: G2.l.s, t: G2.l.t, gap: G2.gap, w: G2.w, opts: [G2.w].concat(others(G2.w, 2)), words: [G2.g.en.toLowerCase()] };
      case 'dict': var dw = a.shuffle(gl.filter(function (g) { return /^[a-z]{4,8}$/.test(g.en); }))[0]; if (!dw) return null; return { w: dw.en, ar: dw.ar, extra: a.shuffle('aeioustnrl'.split('').filter(function (x) { return dw.en.indexOf(x) < 0; })).slice(0, 2), words: [dw.en] };
      case 'guessmean': var G3 = gapLine(); if (!G3) return null; var ars = a.shuffle(allW.filter(function (x) { return x.ar !== G3.g.ar; }).map(function (x) { return x.ar; })).slice(0, 2); if (ars.length < 2) return null; return { s: G3.l.s, t: G3.l.t, w: G3.w, ar: G3.g.ar, opts: [G3.g.ar].concat(ars), words: [G3.g.en.toLowerCase()] };
      case 'profile': var G4 = gapLine(); if (!G4) return null; var oth = lines.filter(function (l) { return !has(l.t, G4.g.en); }); if (!oth.length) return null; return { w: G4.g.en, ar: G4.g.ar, t: G4.l.t, opts: [G4.l.t, oth[rnd(oth.length)].t], words: [G4.g.en.toLowerCase()] };
      case 'halves':
        var hl = a.shuffle(lines.filter(function (l) { var n = l.t.split(/\s+/).length; return n >= 5 && n <= 12; })).slice(0, 3); if (hl.length < 3) return null;
        var pr = hl.map(function (l) { var w = l.t.split(/\s+/), c = Math.ceil(w.length / 2); return [w.slice(0, c).join(' '), w.slice(c).join(' ')]; });
        if (pr.some(function (x, i) { return pr.some(function (y, j) { return i !== j && (x[0] === y[0] || x[1] === y[1]); }); })) return null;
        return { pairs: pr, sp: hl.map(function (l) { return l.s; }) };
      case 'putback':
        var pc = a.shuffle(lines.filter(function (l) { return l.t.split(/\s+/).length >= 4 && l.t.split(/\s+/).length <= 10; })); if (!pc.length) return null;
        var PL = pc[0], tk = PL.t.split(/\s+/), cand = []; tk.forEach(function (x, i) { var c = x.replace(/[^A-Za-z']/g, ''); if (i > 0 && i < tk.length - 1 && c === x && c.length >= 3 && !STOP.test(c) && tk.filter(function (y) { return y === x; }).length === 1) cand.push(i); });
        if (!cand.length) return null; var at = cand[rnd(cand.length)], rest = tk.slice(0, at).concat(tk.slice(at + 1));
        if (rest.some(function (x, i) { return i > 0 && x === rest[i - 1]; })) return null;
        return { s: PL.s, t: PL.t, w: tk[at], toks: rest, at: at };
      case 'spotfix':
        var sfL = a.shuffle(lines).find(function (l) { return gl.some(function (g) { return g.en.length >= 3 && has(l.t, g.en); }); }); if (!sfL) return null;
        var sg = gl.filter(function (g) { return g.en.length >= 3 && has(sfL.t, g.en); })[0], sw = sfL.t.split(/\s+/), si = -1;
        sw.forEach(function (x, i) { if (si < 0 && x.replace(/[^A-Za-z]/g, '').toLowerCase() === sg.en.toLowerCase()) si = i; }); if (si < 0) return null;
        var core = sw[si].replace(/[^A-Za-z]/g, ''), tail = sw[si].slice(sw[si].indexOf(core) + core.length), bad = others(sg.en, 6).filter(function (x) { return !has(sfL.t, x); })[0]; if (!bad) return null;
        var toks = sw.slice(); toks[si] = (core[0] === core[0].toUpperCase() ? bad[0].toUpperCase() + bad.slice(1) : bad) + tail;
        var right = core; return { s: sfL.s, t: sfL.t, toks: toks, at: si, w: right, tail: tail, opts: [right, bad].concat(others(sg.en, 4).filter(function (x) { return x !== bad; }).slice(0, 1)), words: [sg.en.toLowerCase()] };
      case 'punct':
        var pu = a.shuffle(lines.filter(function (l) { return /^[A-Z][a-z]/.test(l.t) && /[.?!]$/.test(l.t) && !/^I\b/.test(l.t) && l.t.split(/\s+/).length <= 10; }))[0]; if (!pu) return null;
        var lo = pu.t[0].toLowerCase() + pu.t.slice(1), np = pu.t.replace(/[.?!]$/, ''); return { s: pu.s, t: pu.t, opts: [pu.t, lo, np] };
      case 'phrase':
        var ph = a.shuffle(lines.filter(function (l) { return l.t.split(/\s+/).length >= 7; }))[0]; if (!ph) return null;
        var ch = ph.t.split(/(?<=[,;])\s+/).reduce(function (acc, part) { var w = part.split(/\s+/); while (w.length > 4) { acc.push(w.splice(0, 3).join(' ')); } acc.push(w.join(' ')); return acc; }, []);
        if (ch.length < 2) return null; return { s: ph.s, t: ph.t, chunks: ch, graded: false };
      case 'timedread': if (lines.length < 3) return null; var t0 = rnd(Math.max(1, lines.length - 3)), tl = lines.slice(t0, t0 + 4); return { lines: tl, n: tl.reduce(function (s, l) { return s + l.t.split(/\s+/).length; }, 0), graded: false };
      case 'proof':
        if (lines.length < 3) return null; var pl = a.shuffle(lines.slice()).slice(0, 4), at2 = rnd(pl.length), base = pl[at2], truth = Math.random() < 0.5, claim = base.t;
        if (!truth) { var bw = gl.filter(function (g) { return has(base.t, g.en); })[0], rep = bw && others(bw.en, 4).filter(function (x) { return !has(base.t, x); })[0]; if (!bw || !rep) truth = true; else claim = base.t.replace(new RegExp('\\b' + esc(bw.en) + '\\b', 'i'), rep); }
        if (base.s) claim = base.s + ': ' + claim; return { lines: pl, at: at2, truth: truth, claim: claim };
      case 'hunt':
        var tg = (p.new || []).map(function (x) { return String(x).toLowerCase(); }).filter(isWord); var hl2 = lines.slice(0, 5); tg = tg.filter(function (w) { return hl2.some(function (l) { return l.t.toLowerCase().split(/[^a-z']+/).indexOf(w) >= 0; }); });
        if (tg.length < 2) return null; return { lines: hl2, targets: tg.slice(0, 5), words: tg };
      case 'readhide':
        var cq = (p.comp || []).filter(function (c) { return c.options && c.options.length >= 2; }); if (!cq.length || lines.length < 2) return null; var C = cq[rnd(cq.length)];
        return { lines: lines.slice(0, 5), q: C.q, opts: C.options.slice(), right: C.options[C.answer] };
      case 'oddline':
        if (lines.length < 3) return null; var fq = far(), fl = (fq.text || []).filter(function (l) { return l.t.split(/\s+/).length >= 3 && l.t.split(/\s+/).length <= 12 && !lines.some(function (m) { return m.t === l.t; }); }); if (!fl.length) return null;
        var mine = a.shuffle(lines.slice()).slice(0, 3).map(function (l) { return l.t; }), odd = fl[rnd(fl.length)].t; return { lines: mine.concat([odd]), odd: odd };
      case 'qaflip': var qc = (p.comp || []).filter(function (c) { return c.options; }).slice(0, 4).map(function (c) { return { q: c.q, a: c.options[c.answer] }; }); return qc.length >= 2 ? { cards: qc, graded: false } : null;
      case 'lookup': var lk = a.shuffle(lines.filter(function (l) { return l.t.split(/\s+/).length <= 9; }))[0]; return lk ? { s: lk.s, t: lk.t, graded: false } : null;
      case 'silent':
        var known = {}; D.passages.slice(0, idx + 1).forEach(function (q) { (q.text || []).forEach(function (l) { (l.t.match(/[A-Za-z]+/g) || []).forEach(function (x) { known[x.toLowerCase()] = 1; }); }); });
        var sl = Object.keys(SILENT).filter(function (w) { return known[w.toLowerCase()]; }); if (!sl.length) return null; var sw2 = sl[rnd(sl.length)], sg2 = allW.filter(function (x) { return x.en.toLowerCase() === sw2.toLowerCase(); })[0];
        return { w: sw2, at: SILENT[sw2], ar: sg2 ? sg2.ar : '', words: [sw2.toLowerCase()] };
      case 'mixrev': if (ear.length < 4) return null; var mi = a.shuffle(ear.slice()).slice(0, 3); return { items: mi.map(function (x) { return { w: x.en, ar: x.ar, opts: [x.ar].concat(a.shuffle(ear.filter(function (y) { return y.ar !== x.ar; }).map(function (y) { return y.ar; })).slice(0, 2)) }; }) };
      case 'title':
        if (!lines.length) return null; var tt = []; for (var g = 0; g < 8 && tt.length < 2; g++) { var fp = far(); if (fp.title !== p.title && tt.indexOf(fp.title) < 0 && fp.unit !== p.unit) tt.push(fp.title); }
        if (tt.length < 2) return null; return { first: lines.slice(0, 2).map(function (l) { return l.t; }).join(' '), right: p.title, opts: [p.title].concat(tt) };
      case 'scan':
        var sc0 = (p.comp || []).map(function (c) { var r = c.options[c.answer], key = r.replace(/[^A-Za-z0-9 ]/g, '').split(/\s+/).filter(function (w) { return w.length >= 3 && !STOP.test(w); }); var hits = lines.map(function (l, i) { return key.filter(function (k) { return has(l.t, k); }).length; }); var best = Math.max.apply(null, hits.concat([0])); return best >= 1 && hits.filter(function (h) { return h === best; }).length === 1 ? { q: c.q, right: r, at: hits.indexOf(best) } : null; }).filter(Boolean);
        if (!sc0.length || !/[A-Za-z]/.test(sc0[0].q)) return null; var S0 = sc0[0], lo2 = Math.max(0, Math.min(S0.at - 2, lines.length - 5)), win = lines.slice(lo2, lo2 + 5);
        return { q: S0.q, right: S0.right, lines: win, at: S0.at - lo2 };
      case 'metoo': var me = lines.filter(function (l) { return /^(I|I'm|My)\b/.test(l.t) && l.t.split(/\s+/).length <= 10; }).slice(0, 3); return me.length >= 2 ? { lines: me, graded: false } : null;
      case 'qmatch':
        var src = (p.dialogue && p.dialogue.length ? p.dialogue : p.text) || [], qs = [];
        for (var i = 0; i < src.length - 1; i++) if (/\?$/.test(src[i].t) && src[i + 1].s && src[i + 1].s !== src[i].s && !/\?$/.test(src[i + 1].t) && src[i].t.indexOf('(') < 0 && src[i + 1].t.indexOf('(') < 0) qs.push([src[i], src[i + 1]]);
        if (qs.length < 3) return null; var pick = qs[rnd(qs.length)], wrong = a.shuffle(qs.filter(function (x) { return x !== pick && x[1].t !== pick[1].t; }).map(function (x) { return x[1].t; })).slice(0, 2);
        if (wrong.length < 2) return null; return { qL: pick[0], rL: pick[1], right: pick[1].t, opts: [pick[1].t].concat(wrong) };
      case 'cross':
        var cw = a.shuffle(gl.filter(function (g) { return /^[a-z]{3,7}$/.test(g.en); }).concat(ear.filter(function (g) { return /^[a-z]{3,6}$/.test(g.en); }).slice(0, 6)));
        for (var x = 0; x < cw.length; x++) for (var y = 0; y < cw.length; y++) { if (x === y) continue; var A1 = cw[x].en, B1 = cw[y].en; for (var ai = 0; ai < A1.length; ai++) { var bi = B1.indexOf(A1[ai]); if (bi >= 0) return { a: A1, b: B1, ai: ai, bi: bi, ars: [cw[x].ar, cw[y].ar], extra: a.shuffle('aeiost'.split('').filter(function (z) { return A1.indexOf(z) < 0 && B1.indexOf(z) < 0; })).slice(0, 1), words: [A1, B1] }; } }
        return null;
    }
    return null;
  }

  var ST1_OUT = { tq_trace: 1, tq_colour: 1 }; // Primary 1 only
  var prev = T.extend;
  function extend3(sc, p, D) {
    var out = prev(sc, p, D), a = A();
    if (!a || !p || !/^S2/.test(p.id || '')) return out;
    var idx = D.passages.indexOf(p); if (idx < 0) idx = 0;
    out = out.filter(function (s) { return !ST1_OUT[s.kind]; });
    // keep Stage 2 lessons about as long: 3 of the Stage 1 types stay (5 kept in Stage 1), 4 of these 25 join
    var old = out.filter(function (s) { return /^tq_/.test(s.kind) && !/^tq_(goal|selfrate|hattie3)$/.test(s.kind) && !/^🔄/.test(s.step || ''); });
    var keep = old.length > 3 ? a.shuffle(old.slice()).slice(0, 4) : old;
    old.filter(function (s) { return keep.indexOf(s) < 0; }).forEach(function (s) { out.splice(out.indexOf(s), 1); });
    var start = (idx * 4) % ORDER3.length, made = [];
    for (var k = 0; k < ORDER3.length && made.length < 4; k++) {
      var kind = ORDER3[(start + k) % ORDER3.length], s = make3(kind, p, D, a, idx); if (!s) continue;
      s.step = kind === 'mixrev' ? '🔄 مراجعة من الدروس السابقة · ' + LABEL3[kind] : (TEXT3[kind] ? '5. افهم · ' : '1. الكلمات الجديدة · ') + '✨ ' + LABEL3[kind];
      s.kind = 'tq_' + kind; s.tech = kind; made.push(s);
    }
    made.forEach(function (s) {
      var re = /^🔄/.test(s.step) ? /^🔄|^1\./ : TEXT3[s.tech] ? /^5\./ : /^1\./, at = [];
      out.forEach(function (x, i) { if (re.test(x.step || '') && x.kind !== 'info') at.push(i); });
      if (!at.length) out.forEach(function (x, i) { if (/^[1-5]\./.test(x.step || '')) at.push(i); });
      var pos = s.tech === 'title' ? at[0] : (at.length ? at[rnd(at.length)] + 1 : out.length - 1);
      out.splice(pos, 0, s);
    });
    // the lesson ends with one of three: how did you feel, Hattie's three questions, or "what can I do now?"
    var last = out[out.length - 1];
    if (idx % 3 === 2 && last && /^tq_(selfrate|hattie3)$/.test(last.kind) && p.func && p.func.length) {
      var items = p.func.map(function (f) { return String(f.q || '').replace(/[:：]\s*$/, '').trim(); }).filter(function (t) { return t && t.length < 60; });
      items = items.filter(function (t, i) { return items.indexOf(t) === i; }).slice(0, 3);
      if (items.length) out[out.length - 1] = { kind: 'tq_cando', tech: 'cando', graded: false, step: '🌟 نهاية الدرس · ' + LABEL3.cando, items: items, next: last.next };
    }
    return T.noRepeat(out);
  }
  Object.keys(K).forEach(function (k) { T.kinds['tq_' + k] = K[k]; });
  T.extend = extend3; T._make3 = make3; T.ORDER3 = ORDER3;
})();
