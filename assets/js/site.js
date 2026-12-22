(function () {
  'use strict';
  var t = document.querySelector('.nav-toggle');
  var menu = document.getElementById('mobileMenu');
  if (t && menu) {
    t.addEventListener('click', function () {
      var open = menu.getAttribute('data-open') === 'true';
      menu.setAttribute('data-open', open ? 'false' : 'true');
      t.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { menu.setAttribute('data-open', 'false'); t.setAttribute('aria-expanded', 'false'); }
    });
  }
})();

/* PWA: cache shell for offline and install */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}

/* Client feedback: rendered only from real, permitted quotes in /data/testimonials.json.
   With an empty list the section stays hidden, so the page never shows invented reviews. */
(function () {
  var box = document.getElementById('feedback');
  if (!box) return;
  var list = document.getElementById('feedback-list');
  fetch('/data/testimonials.json', { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      var items = (data && data.items) || [];
      if (!items.length) return;
      items.forEach(function (it) {
        if (!it || !it.quote) return;
        var fig = document.createElement('figure');
        fig.className = 'quote-card';
        var q = document.createElement('blockquote');
        q.textContent = '\u201c' + it.quote + '\u201d';
        var cap = document.createElement('figcaption');
        cap.textContent = [it.name, it.project].filter(Boolean).join(' \u00b7 ');
        fig.appendChild(q);
        fig.appendChild(cap);
        list.appendChild(fig);
      });
      box.hidden = false;
    })
    .catch(function () {});
})();
