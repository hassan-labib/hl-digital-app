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
(function(){try{if(window.__hlBot)return;var s=document.createElement('script');s.src='/assets/js/chat-bot.js?v=1';s.defer=true;(document.body||document.documentElement).appendChild(s);}catch(e){}})();


/* ===== HLD Smart Assistant widget (inline) ===== */
/* HLD Smart Assistant — floating chat widget for hassanlabibdigital.xyz.
   Answers come from the Supabase Edge Function "chat-bot" (its price list is the same
   `pricing` RPC the quote page uses). Tickets go through the site's own start_chat RPC. */
(function () {
  'use strict';
  if (window.__hlBot) return;
  window.__hlBot = 1;
  var SB = 'https://kvlrbnmquhufyeqswflz.supabase.co';
  var KEY = 'sb_publishable_y7lwQT0dVgXr_h2LGcKhAQ_DuuJavvo';
  var API = SB + '/functions/v1/chat-bot';
  var LANG = (document.documentElement.lang || 'ar').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  var T = LANG === 'en' ? {
    tip: 'Need help', name: 'HL Assistant', sub: 'Online — replies in seconds',
    ph: 'Type your message…', greet: 'Hi, I can give you a price, send you the right page, or open a ticket for the team. What do you need?',
    chips: ['Website price', 'Logo', 'Open a ticket'],
    sys: 'Chat passed to the team', ticket: 'Open a ticket',
    askName: 'Before I open the ticket I need 3 things. What is your name?',
    askEmail: 'Your email, please.', askPhone: 'And your phone number (WhatsApp is fine).',
    badEmail: 'That email does not look right. Write it again, please.',
    badPhone: 'That phone number does not look right. Write it again, please.',
    opening: 'Opening your ticket…',
    done: 'Ticket {code} is open, {name}. The team replies by email at {email}.',
    fail: 'I could not open the ticket right now. Please try again, or message us on WhatsApp.',
    net: 'Connection problem. Try again.', view: 'Open the ticket'
  } : {
    tip: 'محتاج مساعدة', name: 'مساعد HL', sub: 'متصل — بيرد في ثواني',
    ph: 'اكتب رسالتك…', greet: 'أهلًا بيك، أقدر أقولك السعر، أبعتلك الصفحة اللي محتاجها، أو أفتحلك تذكرة للفريق. محتاج إيه؟',
    chips: ['سعر موقع', 'لوجو', 'افتح تذكرة'],
    sys: 'الشات اتحوّل للإدارة', ticket: 'افتح تذكرة',
    askName: 'قبل ما أفتح التذكرة محتاج ٣ حاجات. اسمك؟',
    askEmail: 'الإيميل بتاعك؟', askPhone: 'ورقم التليفون (واتساب عادي).',
    badEmail: 'الإيميل شكله مش صح. اكتبه تاني.',
    badPhone: 'رقم التليفون شكله مش صح. اكتبه تاني.',
    opening: 'بفتحلك التذكرة…',
    done: 'التذكرة {code} اتفتحت يا {name}. هنرد عليك على الإيميل {email}.',
    fail: 'مش قادر أفتح التذكرة دلوقتي. جرّب تاني أو كلمنا على واتساب.',
    net: 'في مشكلة في الاتصال. جرّب تاني.', view: 'افتح التذكرة'
  };
  var css = ''
    + '.hlb-launch{position:fixed;top:42%;border:0;cursor:pointer;padding:14px 12px;display:flex;align-items:center;background:linear-gradient(145deg,#f3d184,#e7b64a);color:#191207;box-shadow:0 14px 34px rgba(0,0,0,.45);z-index:2147482001}'
    + 'html[dir="rtl"] .hlb-launch{right:0;left:auto;border-start-start-radius:16px;border-end-start-radius:16px}'
    + 'html[dir="ltr"] .hlb-launch{left:0;right:auto;border-start-end-radius:16px;border-end-end-radius:16px}'
    + '.hlb-launch svg{width:24px;height:24px;display:block}'
    + '.hlb-tip{position:fixed;top:calc(42% + 12px);background:#111a26;color:#f2f4f9;border:1px solid rgba(255,255,255,.12);padding:7px 11px;border-radius:10px;font-size:12.5px;font-weight:600;box-shadow:0 8px 20px rgba(0,0,0,.4);z-index:2147482001;white-space:nowrap;cursor:pointer}'
    + 'html[dir="rtl"] .hlb-tip{right:64px}html[dir="ltr"] .hlb-tip{left:64px}'
    + '.hlb-dot{position:absolute;top:6px;right:6px;width:9px;height:9px;border-radius:50%;background:#25d366;box-shadow:0 0 0 3px rgba(37,211,102,.2)}'
    + '.hlb-panel{position:fixed;bottom:20px;width:378px;max-width:calc(100vw - 24px);height:620px;max-height:calc(100vh - 40px);display:flex;flex-direction:column;background:linear-gradient(180deg,#101827,#0b1119);border:1px solid rgba(255,255,255,.1);border-radius:20px;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.6);z-index:2147482002}'
    + 'html[dir="rtl"] .hlb-panel{right:20px}html[dir="ltr"] .hlb-panel{left:20px}'
    + '.hlb-panel[hidden]{display:none}'
    + '.hlb-head{display:flex;align-items:center;gap:11px;padding:14px 16px;background:linear-gradient(180deg,#16202f,#111925);border-bottom:1px solid rgba(255,255,255,.08)}'
    + '.hlb-av{width:38px;height:38px;border-radius:12px;background:linear-gradient(145deg,#f3d184,#e7b64a);color:#151009;display:grid;place-items:center;font-weight:700;font-size:14px}'
    + '.hlb-nm{font-weight:700;font-size:15px;line-height:1.2;color:#f2f4f9}'
    + '.hlb-sub{font-size:11.5px;color:#93a0b4;margin-top:2px}'
    + '.hlb-x{margin-inline-start:auto;background:none;border:0;color:#93a0b4;font-size:22px;line-height:1;cursor:pointer}'
    + '.hlb-body{flex:1;overflow:auto;padding:16px 14px;display:flex;flex-direction:column;gap:10px}'
    + '.hlb-m{max-width:84%;padding:10px 13px;border-radius:14px;font-size:13.5px;line-height:1.65;white-space:pre-line;word-break:break-word}'
    + '.hlb-m.bot{background:#141c28;border:1px solid rgba(255,255,255,.08);color:#e8eef7;border-end-start-radius:5px;align-self:flex-start}'
    + '.hlb-m.user{background:linear-gradient(145deg,#f3d184,#e7b64a);color:#191207;font-weight:600;border-end-end-radius:5px;align-self:flex-end}'
    + '.hlb-m .lks{display:flex;flex-wrap:wrap;gap:7px;margin-top:9px}'
    + '.hlb-m .lks a{display:inline-block;background:rgba(231,182,74,.12);border:1px solid rgba(231,182,74,.4);color:#f3d184;padding:6px 11px;border-radius:9px;font-size:12.5px;text-decoration:none;font-weight:600}'
    + '.hlb-sys{align-self:center;font-size:11.5px;color:#f0b429;background:rgba(240,180,41,.1);border:1px solid rgba(240,180,41,.28);padding:6px 12px;border-radius:999px;text-align:center}'
    + '.hlb-tk{align-self:stretch;border:1px solid rgba(37,211,102,.35);background:rgba(37,211,102,.08);border-radius:12px;padding:10px 12px;font-size:12.5px;line-height:1.7;color:#c9f2da}'
    + '.hlb-tk b{color:#7ee2a8}.hlb-tk a{display:inline-block;margin-top:8px;color:#7ee2a8;font-weight:700;text-decoration:underline}'
    + '.hlb-ty{align-self:flex-start;background:#141c28;border:1px solid rgba(255,255,255,.08);padding:11px 14px;border-radius:14px;display:flex;gap:4px}'
    + '.hlb-ty i{width:6px;height:6px;border-radius:50%;background:#93a0b4;animation:hlbb 1.1s infinite}'
    + '.hlb-ty i:nth-child(2){animation-delay:.15s}.hlb-ty i:nth-child(3){animation-delay:.3s}'
    + '@keyframes hlbb{0%,60%,100%{opacity:.35;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}'
    + '.hlb-chips{display:flex;flex-wrap:wrap;gap:7px;padding:0 14px 8px}'
    + '.hlb-chips button{background:#141d2a;border:1px solid rgba(255,255,255,.1);color:#cbd5e1;border-radius:999px;padding:7px 12px;font-size:12px;font-family:inherit;cursor:pointer}'
    + '.hlb-foot{display:flex;gap:8px;padding:12px 14px;border-top:1px solid rgba(255,255,255,.08);background:#0c131d}'
    + '.hlb-foot input{flex:1;background:#111a26;border:1px solid rgba(255,255,255,.1);border-radius:11px;padding:11px 13px;color:#f2f4f9;font-family:inherit;font-size:13px;outline:none}'
    + '.hlb-foot button{width:42px;height:42px;border-radius:11px;border:0;background:linear-gradient(145deg,#f3d184,#e7b64a);color:#191207;font-size:16px;cursor:pointer}'
    + '@media(max-width:480px){.hlb-panel{right:8px;left:8px;width:auto;height:76vh}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  function el(tag, cls, html) { var d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  var launch = el('button', 'hlb-launch');
  launch.setAttribute('aria-label', T.name);
  launch.innerHTML = '<span class="hlb-dot"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-4-.9L3 21l1.9-4.4A8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4z"/></svg>';
  var tip = el('div', 'hlb-tip', esc(T.tip));
  document.body.appendChild(launch); document.body.appendChild(tip);
  var panel = el('div', 'hlb-panel'); panel.hidden = true;
  panel.setAttribute('dir', LANG === 'ar' ? 'rtl' : 'ltr');
  panel.innerHTML = '<div class="hlb-head"><div class="hlb-av">HL</div><div><div class="hlb-nm">' + esc(T.name) + '</div><div class="hlb-sub">' + esc(T.sub) + '</div></div><button class="hlb-x" aria-label="close">×</button></div><div class="hlb-body"></div><div class="hlb-chips"></div><div class="hlb-foot"><input placeholder="' + esc(T.ph) + '" autocomplete="off"><button aria-label="send">➤</button></div>';
  document.body.appendChild(panel);
  var body = panel.querySelector('.hlb-body'), chips = panel.querySelector('.hlb-chips');
  var inp = panel.querySelector('.hlb-foot input'), flow = { step: '', name: '', email: '', phone: '' }, history = [], question = '';
  function add(kind, text, links) {
    var d = el('div', 'hlb-m ' + kind, esc(text));
    if (links && links.length) {
      var w = el('div', 'lks');
      links.forEach(function (l) { var a = el('a'); a.href = l.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.label; w.appendChild(a); });
      d.appendChild(w);
    }
    body.appendChild(d); body.scrollTop = body.scrollHeight; return d;
  }
  function sys(t) { var d = el('div', 'hlb-sys', esc(t)); body.appendChild(d); body.scrollTop = body.scrollHeight; }
  function typing(on) {
    var t = body.querySelector('.hlb-ty');
    if (on) { if (t) return; t = el('div', 'hlb-ty', '<i></i><i></i><i></i>'); body.appendChild(t); body.scrollTop = body.scrollHeight; }
    else if (t) t.remove();
  }
  function setChips(list) {
    chips.innerHTML = '';
    (list || []).forEach(function (c) {
      var b = el('button', null, esc(c));
      b.onclick = function () { if (c === T.ticket) startTicket(); else send(c); };
      chips.appendChild(b);
    });
  }
  function open() { panel.hidden = false; launch.style.display = 'none'; tip.style.display = 'none'; inp.focus(); }
  function close() { panel.hidden = true; launch.style.display = ''; tip.style.display = ''; }
  launch.onclick = open; tip.onclick = open;
  panel.querySelector('.hlb-x').onclick = close;
  function rpc(fn, payload) {
    return fetch(SB + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: KEY, Authorization: 'Bearer ' + KEY }, body: JSON.stringify(payload || {}) }).then(function (r) { return r.json(); });
  }
  function startTicket() { flow = { step: 'name', name: '', email: '', phone: '' }; setChips([]); add('bot', T.askName); }
  function normDigits(x) {
    return String(x).replace(/[\u0660-\u0669]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
                    .replace(/[\u06F0-\u06F9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); });
  }
  function handleFlow(msg) {
    msg = normDigits(msg);
    if (flow.step === 'name') { flow.name = msg.trim().slice(0, 80); flow.step = 'email'; add('bot', T.askEmail); return true; }
    if (flow.step === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(msg.trim())) { add('bot', T.badEmail); return true; }
      flow.email = msg.trim().slice(0, 120); flow.step = 'phone'; add('bot', T.askPhone); return true;
    }
    if (flow.step === 'phone') {
      if (!/^[+0-9\s\-()]{8,}$/.test(msg.trim())) { add('bot', T.badPhone); return true; }
      flow.phone = msg.trim().slice(0, 30); flow.step = ''; createTicket(); return true;
    }
    return false;
  }
  function createTicket() {
    var note = 'بوت الموقع — طلب تواصل\nالاسم: ' + flow.name + '\nالإيميل: ' + flow.email + '\nالتليفون: ' + flow.phone + '\nالسؤال: ' + (question || '—');
    var wait = el('div', 'hlb-sys', esc(T.opening)); body.appendChild(wait); body.scrollTop = body.scrollHeight;
    rpc('start_chat_ref', { p_name: flow.name, p_body: note, p_ref: '', p_device: 'site-bot' })
      .catch(function () { return rpc('start_chat', { p_name: flow.name, p_body: note }); })
      .then(function (code) {
        wait.remove();
        if (!code || typeof code !== 'string') { add('bot', T.fail); setChips([T.ticket]); return; }
        rpc('set_client_email', { p_code: code, p_email: flow.email }).catch(function () {});
        var card = el('div', 'hlb-tk');
        card.innerHTML = '<b>' + esc(T.done.replace('{code}', code).replace('{name}', flow.name).replace('{email}', flow.email)) + '</b><div style="margin-top:6px;color:#9fb0c4">' + esc(flow.name) + ' · ' + esc(flow.email) + ' · ' + esc(flow.phone) + '</div>';
        var a = el('a'); a.href = '/support/?code=' + encodeURIComponent(code); a.textContent = T.view;
        card.appendChild(a);
        body.appendChild(card); body.scrollTop = body.scrollHeight;
        setChips([T.ticket]);
      })
      .catch(function () { wait.remove(); add('bot', T.fail); setChips([T.ticket]); });
  }
  function send(text) {
    var msg = (text || inp.value || '').trim();
    if (!msg) return;
    inp.value = '';
    add('user', msg);
    if (handleFlow(msg)) return;
    if (!question) question = msg;
    typing(true);
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY, apikey: KEY }, body: JSON.stringify({ message: msg, lang: LANG, history: history }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        typing(false);
        if (d.escalate) sys(T.sys);
        add('bot', d.text || '…', d.links);
        setChips([T.ticket]);
        history.push({ role: 'user', text: msg });
        history.push({ role: 'model', text: d.text || '' });
        if (history.length > 12) history = history.slice(-12);
      })
      .catch(function () { typing(false); add('bot', T.net); });
  }
  panel.querySelector('.hlb-foot button').onclick = function () { send(); };
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  add('bot', T.greet);
  setChips(T.chips);
})();

