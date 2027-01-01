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



/* Quote page: one page for the request form, so every quote link points there. */
(function () {
  try {
    var links = document.querySelectorAll('a[href*="quote/index.html"], a[href$="/quote/"], a[href*="ar/quote"]');
    for (var i = 0; i < links.length; i++) {
      var h = links[i].getAttribute('href') || '';
      if (h.indexOf('/quote/') > -1 || h.indexOf('quote/index.html') > -1) links[i].setAttribute('href', '/quote.html');
    }
  } catch (e) {}
})();

/* Language: the visitor's own choice is stored; a ?lang= in the link is honoured. */
(function () {
  var KEY = 'hl-lang';
  var cur = (document.documentElement.lang || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  var link = document.querySelector('a.lang');
  function read() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function target(el) { return /(^|\/)ar\//.test(el.getAttribute('href') || '') ? 'ar' : 'en'; }
  if (link) {
    link.addEventListener('click', function () { write(target(link)); });
  }
  try {
    var m = /[?&]lang=(ar|en)/.exec(location.search || '');
    if (m && link && m[1] !== cur) {
      var to = link.getAttribute('href');
      if (to) location.replace(to);
    }
  } catch (e) {}
  var pref = read();
  if (pref && pref === cur) write(cur);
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
 if (!list) return;
 var L = (document.documentElement.lang || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
 fetch('/data/testimonials.json', { cache: 'no-store' })
 .then(function (r) { return r.ok ? r.json() : null; })
 .then(function (data) {
 var items = ((data && data.items) || []).filter(function (it) { return it && it.quote; });
 if (!items.length) return;
 items.forEach(function (it) {
 var fig = document.createElement('figure');
 fig.className = 'quote-card';

 var q = document.createElement('blockquote');
 q.textContent = '\u201c' + it.quote + '\u201d';
 if (it.lang) { q.setAttribute('lang', it.lang); q.setAttribute('dir', it.lang === 'ar' ? 'rtl' : 'ltr'); }
 fig.appendChild(q);

 if (it.rating) {
 var stars = document.createElement('p');
 stars.className = 'quote-stars';
 var full = new Array(Math.max(0, Math.min(5, it.rating)) + 1).join('\u2605');
 stars.textContent = full;
 var num = document.createElement('span');
 num.textContent = it.rating + '/5';
 stars.appendChild(num);
 stars.setAttribute('aria-label', it.rating + ' / 5');
 fig.appendChild(stars);
 }

 var cap = document.createElement('figcaption');
 var who = document.createElement('b');
 who.textContent = it.name || '';
 cap.appendChild(who);
 var svc = it.service && (it.service[L] || it.service.en || it.service.ar);
 if (svc) cap.appendChild(document.createTextNode(' \u00b7 ' + svc));

 var meta = document.createElement('span');
 meta.className = 'quote-src';
 if (it.source && it.source.url) {
 var a = document.createElement('a');
 a.href = it.source.url;
 a.rel = 'noopener';
 a.target = '_blank';
 a.textContent = (it.source.label && (it.source.label[L] || it.source.label.en)) || it.source.url;
 meta.appendChild(a);
 }
 if (it.date) {
 var d = new Date(it.date + 'T12:00:00');
 if (!isNaN(d.getTime())) {
 if (meta.childNodes.length) meta.appendChild(document.createTextNode(' \u00b7 '));
 meta.appendChild(document.createTextNode(d.toLocaleDateString(L === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })));
 }
 }
 if (meta.childNodes.length) cap.appendChild(meta);
 fig.appendChild(cap);
 list.appendChild(fig);
 });
 if (items.length === 1) list.classList.add('feedback-grid--single');
 box.hidden = false;
 })
 .catch(function () {});
})();

/* Referrals page link in the main navigation (label only, no reward details). */
(function () {
 function addRefNav() {
 var L = (document.documentElement.lang || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
 var label = L === 'ar' ? 'الإحالات' : 'Referrals';
 var nav = document.querySelector('.nav');
 if (nav && !nav.querySelector('a[href^="/ref"]')) {
 var a = document.createElement('a');
 a.href = '/ref/';
 a.textContent = label;
 nav.appendChild(a);
 }
 var m = document.getElementById('mobileMenu');
 if (m && !m.querySelector('a[href^="/ref"]')) {
 var ul = m.querySelector('ul');
 var li = document.createElement('li');
 var b = document.createElement('a');
 b.href = '/ref/';
 b.textContent = label;
 li.appendChild(b);
 if (ul) { ul.appendChild(li); } else { m.appendChild(li); }
 }
 }
 if (document.readyState !== 'loading') { addRefNav(); } else { document.addEventListener('DOMContentLoaded', addRefNav); }
})();

/* Quote page: the official quote form lives at /quote.html */
(function () {
 'use strict';
 var exact = ['get a free quote','اطلب عرض سعر','احصل على عرض سعر','get a quote','request a quote','اطلب عرض السعر','open the quote form'];
 var links = document.querySelectorAll('a[href]');
 for (var k = 0; k < links.length; k++) {
   var h = links[k].getAttribute('href') || '';
   if (h.indexOf('quote/index.html') > -1) links[k].setAttribute('href', '/quote.html');
 }
 for (var i = 0; i < links.length; i++) {
   var a = links[i];
   var tx = (a.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
   if (!tx) continue;
   for (var j = 0; j < exact.length; j++) {
     if (tx === exact[j]) { a.setAttribute('href', '/quote.html'); break; }
   }
 }
})();

/* HLD Smart Assistant — floating site chat */
(function(){try{if(window.__hlBot)return;var s=document.createElement('script');s.src='/assets/js/chat-bot.js?v=3';s.defer=true;(document.body||document.documentElement).appendChild(s);}catch(e){}})();
  function target(el) { return /(^|\/)ar\//.test(el.getAttribute('href') || '') ? 'ar' : 'en'; }
  if (link) {
    link.addEventListener('click', function () { write(target(link)); });
  }
  try {
    var m = /[?&]lang=(ar|en)/.exec(location.search || '');
    if (m && link && m[1] !== cur) {
      var to = link.getAttribute('href');
      if (to) location.replace(to);
    }
  } catch (e) {}
  var pref = read();
  if (pref && pref === cur) write(cur);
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
 if (!list) return;
 var L = (document.documentElement.lang || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
 fetch('/data/testimonials.json', { cache: 'no-store' })
 .then(function (r) { return r.ok ? r.json() : null; })
 .then(function (data) {
 var items = ((data && data.items) || []).filter(function (it) { return it && it.quote; });
 if (!items.length) return;
 items.forEach(function (it) {
 var fig = document.createElement('figure');
 fig.className = 'quote-card';

 var q = document.createElement('blockquote');
 q.textContent = '\u201c' + it.quote + '\u201d';
 if (it.lang) { q.setAttribute('lang', it.lang); q.setAttribute('dir', it.lang === 'ar' ? 'rtl' : 'ltr'); }
 fig.appendChild(q);

 if (it.rating) {
 var stars = document.createElement('p');
 stars.className = 'quote-stars';
 var full = new Array(Math.max(0, Math.min(5, it.rating)) + 1).join('\u2605');
 stars.textContent = full;
 var num = document.createElement('span');
 num.textContent = it.rating + '/5';
 stars.appendChild(num);
 stars.setAttribute('aria-label', it.rating + ' / 5');
 fig.appendChild(stars);
 }

 var cap = document.createElement('figcaption');
 var who = document.createElement('b');
 who.textContent = it.name || '';
 cap.appendChild(who);
 var svc = it.service && (it.service[L] || it.service.en || it.service.ar);
 if (svc) cap.appendChild(document.createTextNode(' \u00b7 ' + svc));

 var meta = document.createElement('span');
 meta.className = 'quote-src';
 if (it.source && it.source.url) {
 var a = document.createElement('a');
 a.href = it.source.url;
 a.rel = 'noopener';
 a.target = '_blank';
 a.textContent = (it.source.label && (it.source.label[L] || it.source.label.en)) || it.source.url;
 meta.appendChild(a);
 }
 if (it.date) {
 var d = new Date(it.date + 'T12:00:00');
 if (!isNaN(d.getTime())) {
 if (meta.childNodes.length) meta.appendChild(document.createTextNode(' \u00b7 '));
 meta.appendChild(document.createTextNode(d.toLocaleDateString(L === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })));
 }
 }
 if (meta.childNodes.length) cap.appendChild(meta);
 fig.appendChild(cap);
 list.appendChild(fig);
 });
 if (items.length === 1) list.classList.add('feedback-grid--single');
 box.hidden = false;
 })
 .catch(function () {});
})();

/* Referrals page link in the main navigation (label only, no reward details). */
(function () {
 function addRefNav() {
 var L = (document.documentElement.lang || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
 var label = L === 'ar' ? 'الإحالات' : 'Referrals';
 var nav = document.querySelector('.nav');
 if (nav && !nav.querySelector('a[href^="/ref"]')) {
 var a = document.createElement('a');
 a.href = '/ref/';
 a.textContent = label;
 nav.appendChild(a);
 }
 var m = document.getElementById('mobileMenu');
 if (m && !m.querySelector('a[href^="/ref"]')) {
 var ul = m.querySelector('ul');
 var li = document.createElement('li');
 var b = document.createElement('a');
 b.href = '/ref/';
 b.textContent = label;
 li.appendChild(b);
 if (ul) { ul.appendChild(li); } else { m.appendChild(li); }
 }
 }
 if (document.readyState !== 'loading') { addRefNav(); } else { document.addEventListener('DOMContentLoaded', addRefNav); }
})();

/* Quote page: the official quote form lives at /quote.html */
(function () {
 'use strict';
 var exact = ['get a free quote','اطلب عرض سعر','احصل على عرض سعر','get a quote','request a quote','اطلب عرض السعر','open the quote form'];
 var links = document.querySelectorAll('a[href]');
 for (var k = 0; k < links.length; k++) {
   var h = links[k].getAttribute('href') || '';
   if (h.indexOf('quote/index.html') > -1) links[k].setAttribute('href', '/quote.html');
 }
 for (var i = 0; i < links.length; i++) {
   var a = links[i];
   var tx = (a.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
   if (!tx) continue;
   for (var j = 0; j < exact.length; j++) {
     if (tx === exact[j]) { a.setAttribute('href', '/quote.html'); break; }
   }
 }
})();

/* HLD Smart Assistant — floating site chat */
(function(){try{if(window.__hlBot)return;var s=document.createElement('script');s.src='/assets/js/chat-bot.js?v=2';s.defer=true;(document.body||document.documentElement).appendChild(s);}catch(e){}})();
