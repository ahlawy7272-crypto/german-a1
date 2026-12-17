/* Deutsch A1 — lesson engine
   Audio: audio/manifest.json maps every German text on the page to a clip.
   Until recorded clips exist (ready:false) it speaks with the browser's German voice. */
(function () {
  'use strict';

  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
  var clips = {};          /* text -> file */
  var ready = false;       /* true once recorded clips are in place */
  var audioEl = null;

  /* ---------------- audio ---------------- */
  function loadManifest() {
    if (!window.fetch) return;
    fetch('audio/manifest.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (m) {
        ready = m && m.ready === true;
        (m && m.clips ? m.clips : []).forEach(function (c) {
          if (c && c.text && c.file) clips[c.text] = { file: c.file, ok: c.ready !== false };
        });
      })
      .catch(function () { ready = false; });
  }

  function pickVoice() {
    if (!window.speechSynthesis) return null;
    var vs = window.speechSynthesis.getVoices() || [];
    var de = vs.filter(function (v) { return /^de/i.test(v.lang || ''); });
    if (!de.length) return null;
    var pref = de.filter(function (v) { return /Google|Anna|Helena|Katja|Markus|Petra|Deutsch/i.test(v.name || ''); });
    return pref[0] || de[0];
  }

  function tts(text, btn) {
    var done = function () { if (btn) btn.classList.remove('playing'); };
    if (!window.speechSynthesis) { done(); return; }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE';
      u.rate = 0.88;
      var v = pickVoice();
      if (v) u.voice = v;
      u.onend = done;
      u.onerror = done;
      window.speechSynthesis.speak(u);
    } catch (e) { done(); }
  }

  function play(text, btn) {
    if (!text) return;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (btn) btn.classList.add('playing');
    var done = function () { if (btn) btn.classList.remove('playing'); };
    var entry = ready ? clips[text] : null;
    var file = (entry && entry.ok !== false) ? entry.file : null;
    if (file) {
      try {
        if (audioEl) { audioEl.pause(); audioEl = null; }
        audioEl = new Audio(file);
        audioEl.onended = done;
        audioEl.onerror = function () { tts(text, btn); };
        var p = audioEl.play();
        if (p && p.catch) p.catch(function () { tts(text, btn); });
        return;
      } catch (e) { /* fall through to speech */ }
    }
    tts(text, btn);
  }

  /* ---------------- play buttons ---------------- */
  function wirePlay() {
    var nodes = document.querySelectorAll('[data-say]');
    for (var i = 0; i < nodes.length; i++) {
      (function (el) {
        var say = el.getAttribute('data-say');
        if (el.classList.contains('de')) {
          if (el.nextElementSibling && el.nextElementSibling.classList &&
              el.nextElementSibling.classList.contains('pbtn')) return;
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'pbtn';
          b.setAttribute('aria-label', 'اسمع: ' + say);
          b.innerHTML = ICON;
          b.addEventListener('click', function (e) { e.stopPropagation(); play(say, b); });
          if (el.parentNode) el.parentNode.insertBefore(b, el.nextSibling);
        } else {
          el.addEventListener('click', function (e) { e.stopPropagation(); play(say, el); });
        }
      })(nodes[i]);
    }
  }

  /* ---------------- sections ---------------- */
  var secs = [].slice.call(document.querySelectorAll('.sec'));
  var bar = document.getElementById('gs');
  var pb = document.getElementById('pb');
  var bPrev = document.getElementById('prev');
  var bNext = document.getElementById('next');
  var cur = 0;

  function go(i) {
    if (!secs.length || i < 0 || i >= secs.length) return;
    secs[cur].classList.remove('on');
    cur = i;
    secs[cur].classList.add('on');
    if (bar) {
      for (var j = 0; j < bar.children.length; j++) {
        bar.children[j].classList.toggle('on', j === i);
      }
      var pill = bar.children[i];
      if (pill && pill.scrollIntoView) {
        try { pill.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); } catch (e) {}
      }
    }
    if (pb) pb.style.width = ((i + 1) / secs.length * 100) + '%';
    if (bPrev) bPrev.disabled = (i === 0);
    if (bNext) bNext.disabled = (i === secs.length - 1);
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (audioEl) { try { audioEl.pause(); } catch (e) {} }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function buildBar() {
    if (!bar) return;
    secs.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gi' + (i === 0 ? ' on' : '');
      b.textContent = s.getAttribute('data-label') || ('قسم ' + (i + 1));
      b.addEventListener('click', function () { go(i); });
      bar.appendChild(b);
    });
    if (bPrev) bPrev.addEventListener('click', function () { go(cur - 1); });
    if (bNext) bNext.addEventListener('click', function () { go(cur + 1); });
    document.addEventListener('keydown', function (e) {
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') go(cur + 1);
      if (e.key === 'ArrowRight') go(cur - 1);
    });
    var h = (location.hash || '').match(/^#s(\d+)$/);
    go(h ? Math.min(parseInt(h[1], 10) - 1, secs.length - 1) : 0);
  }

  /* ---------------- exercises ---------------- */
  function norm(s) {
    return (s || '').toString().toLowerCase().trim()
      .replace(/[.,!?؟،;:]/g, '').replace(/\s+/g, ' ');
  }

  function wireFill() {
    var boxes = document.querySelectorAll('[data-ex="fill"]');
    for (var k = 0; k < boxes.length; k++) {
      (function (ex) {
        var inputs = [].slice.call(ex.querySelectorAll('input.blank'));
        var btn = ex.querySelector('.chk');
        var score = ex.querySelector('.score');
        function check() {
          var ok = 0;
          inputs.forEach(function (inp) {
            var ans = (inp.getAttribute('data-ans') || '').split('|');
            var why = inp.getAttribute('data-why') || '';
            var q = inp.closest('.q');
            var fb = q ? q.querySelector('.fb') : null;
            inp.classList.remove('ok', 'no');
            var val = norm(inp.value);
            if (!val) {
              inp.classList.add('no');
              if (fb) { fb.className = 'fb no'; fb.textContent = 'لسه فاضي — اكتب الكلمة.'; }
              return;
            }
            var good = ans.some(function (a) { return norm(a) === val; });
            if (good) {
              ok++;
              inp.classList.add('ok');
              if (fb) { fb.className = 'fb ok'; fb.textContent = '✔ ' + why; }
            } else {
              inp.classList.add('no');
              if (fb) { fb.className = 'fb no'; fb.textContent = '✘ الصح: ' + ans[0] + ' — ' + why; }
            }
          });
          if (score) score.textContent = 'نتيجتك: ' + ok + ' من ' + inputs.length;
        }
        if (btn) btn.addEventListener('click', check);
        inputs.forEach(function (inp) {
          inp.addEventListener('keydown', function (e) {
            if (e.key === 'Enter') { e.preventDefault(); check(); }
          });
        });
      })(boxes[k]);
    }
  }

  function wireMcq() {
    var boxes = document.querySelectorAll('[data-ex="mcq"]');
    for (var k = 0; k < boxes.length; k++) {
      (function (ex) {
        var qs = ex.querySelectorAll('.q');
        for (var i = 0; i < qs.length; i++) {
          (function (q) {
            var opts = [].slice.call(q.querySelectorAll('.opt'));
            var fb = q.querySelector('.fb');
            opts.forEach(function (o) {
              o.addEventListener('click', function () {
                if (q.getAttribute('data-done') === '1') return;
                if (o.getAttribute('data-ok') === '1') {
                  q.setAttribute('data-done', '1');
                  o.classList.add('correct');
                  opts.forEach(function (x) { x.disabled = true; });
                  if (fb) { fb.className = 'fb ok'; fb.textContent = '✔ ' + (o.getAttribute('data-why') || 'صح'); }
                } else {
                  o.classList.add('wrong');
                  o.disabled = true;
                  if (fb) { fb.className = 'fb no'; fb.textContent = '✘ ' + (o.getAttribute('data-why') || 'مش صح'); }
                }
              });
            });
          })(qs[i]);
        }
      })(boxes[k]);
    }
  }

  function wireMatch() {
    var boxes = document.querySelectorAll('[data-ex="match"]');
    for (var k = 0; k < boxes.length; k++) {
      (function (ex) {
        var de = [].slice.call(ex.querySelectorAll('[data-side="de"] .mbtn'));
        var ar = [].slice.call(ex.querySelectorAll('[data-side="ar"] .mbtn'));
        var arCol = ex.querySelector('[data-side="ar"]');
        var fb = ex.querySelector('.fb');
        var sel = null, done = 0;

        for (var i = ar.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = ar[i]; ar[i] = ar[j]; ar[j] = t;
        }
        if (arCol) ar.forEach(function (b) { arCol.appendChild(b); });

        de.forEach(function (b) {
          b.addEventListener('click', function () {
            if (b.classList.contains('done')) return;
            de.forEach(function (x) { x.classList.remove('sel'); });
            b.classList.add('sel');
            sel = b;
            if (fb) { fb.className = 'fb'; fb.textContent = 'دور على المعنى الصح.'; }
          });
        });

        ar.forEach(function (b) {
          b.addEventListener('click', function () {
            if (b.classList.contains('done')) return;
            if (!sel) { if (fb) { fb.className = 'fb'; fb.textContent = 'اختار الكلمة الألمانية الأول.'; } return; }
            if (sel.getAttribute('data-pair') === b.getAttribute('data-pair')) {
              sel.classList.remove('sel');
              sel.classList.add('done');
              b.classList.add('done');
              sel = null; done++;
              if (fb) {
                fb.className = 'fb ok';
                fb.textContent = done === de.length
                  ? '✔ كله صح، ' + de.length + ' من ' + de.length
                  : '✔ صح · ' + done + ' من ' + de.length;
              }
            } else {
              b.classList.add('bad');
              setTimeout(function () { b.classList.remove('bad'); }, 420);
              if (fb) { fb.className = 'fb no'; fb.textContent = '✘ مش متطابقة. جرّب تاني.'; }
            }
          });
        });
      })(boxes[k]);
    }
  }

  /* ---------------- boot ---------------- */
  function boot() {
    loadManifest();
    wirePlay();
    buildBar();
    wireFill();
    wireMcq();
    wireMatch();
    if (window.speechSynthesis && window.speechSynthesis.addEventListener) {
      window.speechSynthesis.addEventListener('voiceschanged', function () {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
