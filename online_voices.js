/* Itqan online voices (Max, 25 Dec): every voice stays built into the app, so it works with no internet.
   When the phone is online, the app also reads a small list (manifest.json) from the Itqan website and
   - adds voices that are missing in the app ("add"),
   - or swaps a built-in voice for a newer one ("replace").
   Works for every stage, because the keys are the same as in audio.js / audio2.js: "speaker|text" ("|text" = narrator).
   manifest.json: {"version": 2, "clips": [{"key": "|hello", "file": "clips/hello.mp3", "mode": "add", "m": "clips/hello-m.mp3"}]}
   ("m" is the man's voice, optional). Make it with make_online_voices.py.
   To use another address, change ONLINE_BASE below (it must end with /). */
(function () {
  var ONLINE_BASE = 'https://gemini249e-sketch.github.io/Itqan-6/voices-online/';
  // on the website itself the list sits beside the app
  if (/\.github\.io$/.test(location.hostname)) ONLINE_BASE = location.href.replace(/[^\/]*([?#].*)?$/, '') + 'voices-online/';
  var O = window.ITQAN_ONLINE = { ready: false, rep: {}, add: {}, male: {}, version: 0, base: ONLINE_BASE, count: 0 };
  var LS = 'itqan_online_voices';
  function apply(man, base) {
    if (!man || !man.clips || !man.clips.length) return;
    var rep = {}, add = {}, male = {};
    man.clips.forEach(function (c) {
      if (!c || !c.key || !c.file) return;
      var url = /^https?:/.test(c.file) ? c.file : base + c.file;
      (c.mode === 'replace' ? rep : add)[c.key] = url;
      if (c.m) male[url] = /^https?:/.test(c.m) ? c.m : base + c.m;
    });
    O.rep = rep; O.add = add; O.male = male; O.version = man.version || 0; O.count = man.clips.length; O.ready = true;
  }
  try { var cached = JSON.parse(localStorage.getItem(LS) || 'null'); if (cached) apply(cached.m, cached.b); } catch (e) {}
  // a swapped voice needs the internet: with no connection the built-in voice plays
  window.addEventListener('offline', function () { O.offline = true; });
  window.addEventListener('online', function () { O.offline = false; check(); });
  function check() {
    if (navigator.onLine === false || !window.fetch) return;
    var done = false, t = setTimeout(function () { done = true; }, 8000);
    fetch(ONLINE_BASE + 'manifest.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (man) {
      clearTimeout(t); if (done || !man) return;
      apply(man, ONLINE_BASE);
      try { localStorage.setItem(LS, JSON.stringify({ m: man, b: ONLINE_BASE })); } catch (e) {}
      // fetch the added voices once, so the offline copy keeps them for later
      var urls = Object.keys(O.add).map(function (k) { return O.add[k]; }).concat(Object.keys(O.male).map(function (u) { return O.male[u]; }));
      var i = 0; (function next() { if (i >= urls.length || navigator.onLine === false) return; fetch(urls[i++]).catch(function () {}).then(function () { setTimeout(next, 150); }); })();
    }).catch(function () {});
  }
  setTimeout(check, 2500);
})();
