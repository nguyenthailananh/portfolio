/* The menu button on small screens, and the language switch: the other language opens at the section being read. */
(function () {
  var nav = document.querySelector('body > nav'), button = document.getElementById('menu-btn'), vi = document.documentElement.lang === 'vi';
  function set(open) {
    nav.classList.toggle('open', open);
    button.setAttribute('aria-expanded', open ? 'true' : 'false');
    button.setAttribute('aria-label', open ? (vi ? 'Đóng menu' : 'Close menu') : (vi ? 'Mở menu' : 'Open menu'));
  }
  button.addEventListener('click', function () { set(!nav.classList.contains('open')); });
  nav.querySelectorAll('.links a').forEach(function (a) { a.addEventListener('click', function () { set(false); }); });

  /* home page: underline the section being read; contact has its own button */
  var spots = [].slice.call(nav.querySelectorAll('.links a[href^="#"]')), contact = document.getElementById('contact'), queued = false;
  function mark() {
    queued = false;
    var line = innerHeight * 0.45, now = null;
    spots.forEach(function (a) { if (document.querySelector(a.getAttribute('href')).getBoundingClientRect().top < line) now = a; });
    if (contact && contact.getBoundingClientRect().top < line) now = null;
    spots.forEach(function (a) { if (a === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  if (spots.length) {
    addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
    mark();
  }

  /* The flag turns over once, then the other language opens. Section ids are the same in both languages. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.lang'); if (!a) return;
    var here = '';
    document.querySelectorAll('main section[id], main h2[id]').forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight * 0.45) here = '#' + s.id; });
    a.href = a.getAttribute('href').split('#')[0] + here;
    if (e.ctrlKey || e.metaKey || e.shiftKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    if (a.classList.contains('turn')) return;
    a.classList.add('turn');
    setTimeout(function () { location.href = a.href; }, 560);
  });
  /* back button: the page may return exactly as it was left */
  addEventListener('pageshow', function () { document.querySelectorAll('.lang.turn').forEach(function (a) { a.classList.remove('turn'); }); });
})();
