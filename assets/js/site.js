// ehtiyarsgame.com: dil seçimi (TR/EN) ve kaydırınca beliren bölümler.
// Sayfalar Türkçe yazılır; İngilizcesi öğenin data-en özniteliğindedir. Görseller ve videolar
// için data-src-en / data-poster-en, alt metin için data-alt-en kullanılır.
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var KEY = 'eg-lang';
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var lang = stored || ((navigator.language || 'tr').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en');

  // Türkçe metinleri bir kez sakla, dil değişince geri dönebilmek için.
  var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-en]'));
  nodes.forEach(function (n) { n.setAttribute('data-tr', n.innerHTML); });
  var media = Array.prototype.slice.call(document.querySelectorAll('[data-src-en],[data-poster-en],[data-alt-en],[data-href-en]'));
  media.forEach(function (m) {
    if (m.hasAttribute('data-src-en')) m.setAttribute('data-src-tr', m.getAttribute('src') || '');
    if (m.hasAttribute('data-poster-en')) m.setAttribute('data-poster-tr', m.getAttribute('poster') || '');
    if (m.hasAttribute('data-alt-en')) m.setAttribute('data-alt-tr', m.getAttribute('alt') || '');
    if (m.hasAttribute('data-href-en')) m.setAttribute('data-href-tr', m.getAttribute('href') || '');
  });

  function apply(l) {
    lang = l;
    root.lang = l;
    nodes.forEach(function (n) { n.innerHTML = n.getAttribute('data-' + l); });
    media.forEach(function (m) {
      ['src', 'poster', 'alt', 'href'].forEach(function (a) {
        var v = m.getAttribute('data-' + a + '-' + l);
        if (v != null && m.getAttribute(a) !== v) m.setAttribute(a, v);
      });
      if (m.tagName === 'VIDEO' && m.hasAttribute('data-src-en')) { m.load(); var p = m.play && m.play(); if (p && p.catch) p.catch(function () {}); }
    });
    var t = document.querySelector('title[data-en]');
    if (t) document.title = t.textContent;
    Array.prototype.forEach.call(document.querySelectorAll('.lang button'), function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === l));
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('.lang button'), function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      try { localStorage.setItem(KEY, l); } catch (e) {}
      apply(l);
    });
  });
  apply(lang);

  // Kaydırınca belirme: görünür olan her şey hemen gösterilir; destek yoksa hiçbir şey gizli kalmaz.
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  Array.prototype.forEach.call(items, function (el) { io.observe(el); });
})();

// Ses düğmesi: çerçevedeki videonun sesini açıp kapatır; açılınca baştan oynatır.
(function () {
  Array.prototype.forEach.call(document.querySelectorAll('[data-sound]'), function (b) {
    var v = b.parentNode.querySelector('video');
    if (!v) return;
    b.addEventListener('click', function () {
      var on = v.muted;
      v.muted = !on;
      if (on) { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      b.setAttribute('aria-pressed', String(on));
      var en = document.documentElement.lang === 'en';
      b.setAttribute('aria-label', on ? (en ? 'Sound off' : 'Sesi kapat') : (en ? 'Sound on' : 'Sesi aç'));
    });
  });
})();
