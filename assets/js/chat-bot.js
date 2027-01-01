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
    net: 'Connection problem. Try again.', view: 'Open the ticket',
    doneWords: /(that.?s all|that.?s it|no thanks|nothing else|i.?m done|done for now|thanks,? (that|this) is all|شكرا|شكرًا|خلاص|تمام كده|مفيش حاجة تانية|مش محتاج حاجة|كفاية كده|سلام)/i,
    rateTitle: 'How was this chat? Tap a star and tell us what you liked.',
    ratePh: 'What did you like? (optional)', rateSend: 'Send rating', rateThanks: 'Thanks! Your rating is saved.'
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
    net: 'في مشكلة في الاتصال. جرّب تاني.', view: 'افتح التذكرة',
    doneWords: /(that.?s all|that.?s it|no thanks|nothing else|i.?m done|done for now|thanks,? (that|this) is all|شكرا|شكرًا|خلاص|تمام كده|مفيش حاجة تانية|مش محتاج حاجة|كفاية كده|سلام)/i,
    rateTitle: 'المحادثة كانت عاملة إزاي؟ اختار نجوم واكتب إيه اللي عجبك.',
    ratePh: 'إيه اللي عجبك؟ (اختياري)', rateSend: 'ابعت التقييم', rateThanks: 'شكرًا! التقييم اتحفظ.'
  };
  var css = ''
    + '.hlb-launch{position:fixed;bottom:22px;right:22px;left:auto;top:auto;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,#f3d184,#e7b64a);color:#191207;box-shadow:0 10px 26px rgba(0,0,0,.42);z-index:2147482001}'
    + '.hlb-launch svg{width:26px;height:26px;display:block}'
    + '.hlb-tip{display:none}'
    + '@media (max-width:560px){.hlb-launch{bottom:calc(88px + env(safe-area-inset-bottom));right:16px;width:54px;height:54px}}'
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
  var inp = panel.querySelector('.hlb-foot input'), flow = { step: '', name: '', email: '', phone: '' }, history = [], question = '', SID = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), clientMsgs = 0, ratingShown = false, summarySent = false, ticketCode = '', ratingTimer = null;
  function add(kind, text, links) {
    var d = el('div', 'hlb-m ' + kind, esc(text));
    if (links && links.length) {
      var w = el('div', 'lks');
      links.forEach(function (l) { var a = el('a'); a.href = l.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.label; w.appendChild(a); });
      d.appendChild(w);
    }
    body.appendChild(d); body.scrollTop = body.scrollHeight; return d;
  }
  function bookMsg(c, code) {
    var price = LANG === 'en' ? '99 EGP' : '٩٩ جنيه مصري';
    var lines = LANG === 'en'
      ? ['Book order — Hassan Labib Digital', 'Book: ' + c.book, 'Price: ' + price, 'Name: ' + (c.name || '—'), 'Email: ' + (c.email || '—'), 'Phone: ' + (c.phone || '—')]
      : ['طلب كتاب — حسن لبيب ديجيتال', 'الكتاب: ' + c.book, 'السعر: ' + price, 'الاسم: ' + (c.name || '—'), 'الإيميل: ' + (c.email || '—'), 'الموبايل: ' + (c.phone || '—')];
    if (code) lines.push((LANG === 'en' ? 'Order code: ' : 'كود الطلب: ') + code);
    return lines.join('\n');
  }
  function orderCard(c, code) {
    var msg = bookMsg(c, code);
    var wrap = el('div');
    var box = el('div', 'hlb-order', msg);
    box.setAttribute('dir', LANG === 'ar' ? 'rtl' : 'ltr');
    box.style.cssText = 'margin:2px 0 6px;padding:10px 12px;border:1px solid rgba(231,182,74,.5);border-radius:12px;background:rgba(231,182,74,.08);font-size:13px;line-height:1.8;white-space:pre-wrap;color:#f2f4f9';
    var row = el('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    var cp = el('button', null, LANG === 'en' ? 'Copy message' : 'انسخ الرسالة');
    cp.type = 'button';
    cp.style.cssText = 'border:0;border-radius:999px;padding:7px 12px;background:rgba(255,255,255,.14);color:#f2f4f9;font:inherit;font-size:12px;cursor:pointer';
    cp.onclick = function () {
      try { navigator.clipboard.writeText(msg); } catch (e) {}
      cp.textContent = LANG === 'en' ? 'Copied ✓' : 'اتنسخت ✓';
    };
    var wa = el('a', null, LANG === 'en' ? 'Send on WhatsApp' : 'ابعت على واتساب');
    wa.href = 'https://wa.me/201222462332?text=' + encodeURIComponent(msg);
    wa.target = '_blank'; wa.rel = 'noopener';
    wa.style.cssText = 'border-radius:999px;padding:7px 12px;background:#25d366;color:#08130b;font:inherit;font-size:12px;font-weight:700;text-decoration:none';
    row.appendChild(cp); row.appendChild(wa);
    wrap.appendChild(box); wrap.appendChild(row);
    body.appendChild(wrap); body.scrollTop = body.scrollHeight;
    return wrap;
  }
  function showOrder(c) {
    var note = (LANG === 'en' ? 'Book order — site bot' : 'طلب كتاب — بوت الموقع')
      + '\n' + (LANG === 'en' ? 'Book: ' : 'الكتاب: ') + c.book
      + '\n' + (LANG === 'en' ? 'Name: ' : 'الاسم: ') + (c.name || '-')
      + '\n' + (LANG === 'en' ? 'Email: ' : 'الإيميل: ') + (c.email || '-')
      + '\n' + (LANG === 'en' ? 'Phone: ' : 'التليفون: ') + (c.phone || '-');
    var wait = el('div', 'hlb-sys', esc(LANG === 'en' ? 'Opening your order…' : 'بفتحلك الطلب…'));
    body.appendChild(wait); body.scrollTop = body.scrollHeight;
    rpc('start_chat_ref', { p_name: c.name || 'client', p_body: note, p_ref: '', p_device: 'site-bot' })
      .catch(function () { return rpc('start_chat', { p_name: c.name || 'client', p_body: note }); })
      .then(function (code) {
        wait.remove();
        var ok = code && typeof code === 'string';
        if (ok && c.email) rpc('set_client_email', { p_code: code, p_email: c.email }).catch(function () {});
        orderCard(c, ok ? code : '');
      })
      .catch(function () { wait.remove(); orderCard(c, ''); });
  }

  function escWa() {
    var txt = LANG === 'en' ? 'I want to talk to someone from the team.' : 'عايز أتكلم مع حد من الفريق.';
    var d = el('div', 'hlb-m bot');
    var row = el('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    var a = el('a', null, LANG === 'en' ? 'Message us on WhatsApp' : 'كلمنا على واتساب');
    a.href = 'https://wa.me/201222462332?text=' + encodeURIComponent(txt);
    a.target = '_blank'; a.rel = 'noopener';
    a.style.cssText = 'border-radius:999px;padding:9px 14px;background:#25d366;color:#08130b;font-weight:700;font-size:13px;text-decoration:none';
    var t = el('button', null, LANG === 'en' ? 'Open a ticket' : 'افتح تذكرة');
    t.type = 'button';
    t.style.cssText = 'border:1px solid rgba(231,182,74,.55);border-radius:999px;padding:9px 14px;background:rgba(231,182,74,.12);color:#f2f4f9;font:inherit;font-size:13px;font-weight:700;cursor:pointer';
    t.onclick = function () { startTicket(); };
    row.appendChild(a); row.appendChild(t);
    d.appendChild(row);
    body.appendChild(d); body.scrollTop = body.scrollHeight;
    return d;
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
        ticketCode = code;
        setTimeout(function(){ if (!ratingShown) showRating(); }, 6000);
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
    clientMsgs += 1;
    if (ratingTimer) { clearTimeout(ratingTimer); ratingTimer = null; }
    var isDone = T.doneWords.test(msg);
    if (isDone && !ratingShown) {
      ratingTimer = setTimeout(function(){ if (!ratingShown) showRating(); }, 2500);
    } else if (clientMsgs >= 3 && !ratingShown) {
      ratingTimer = setTimeout(function(){ if (!ratingShown) showRating(); }, 45000);
    }
    if (!question) question = msg;
    typing(true);
    var wd = setTimeout(function () { typing(false); add('bot', T.net); }, 30000);
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY, apikey: KEY }, body: JSON.stringify({ message: msg, lang: LANG, history: history }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        clearTimeout(wd);
        typing(false);
        if (d.escalate) { sys(T.sys); escWa(); }
        add('bot', d.text || '…', d.links);
        if (d.checkout && d.checkout.book) showOrder(d.checkout);
        setChips([T.ticket]);
        history.push({ role: 'user', text: msg });
        history.push({ role: 'model', text: d.text || '' });
        if (history.length > 12) history = history.slice(-12);
      })
      .catch(function () { clearTimeout(wd); typing(false); add('bot', T.net); });
  }
  panel.querySelector('.hlb-foot button').onclick = function () { send(); };
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  function lastBotText() {
    var ms = body.querySelectorAll('.hlb-m.bot');
    return ms.length ? ms[ms.length - 1].innerText.slice(0, 300) : '';
  }
  function sendSummary(rating) {
    if (summarySent) return;
    if (clientMsgs < 3 && !ticketCode) return;
    summarySent = true;
    rpc('submit_bot_summary', {
      p_name: flow.name || '', p_email: flow.email || '',
      p_asked: question || '', p_helped: lastBotText(),
      p_ticket: ticketCode || '', p_rating: rating || null
    }).catch(function () {});
  }
  function showRating() {
    if (ratingShown) return;
    ratingShown = true;
    var card = el('div', 'hlb-tk');
    card.style.borderColor = 'rgba(231,182,74,.45)';
    card.style.background = 'rgba(231,182,74,.07)';
    card.innerHTML = '<b>' + esc(T.rateTitle) + '</b>';
    var stars = el('div'); stars.style.cssText = 'display:flex;gap:6px;margin:9px 0;direction:ltr';
    var picked = 0;
    for (var i = 1; i <= 5; i++) {
      (function (n) {
        var b = el('button', null, '★');
        b.style.cssText = 'background:none;border:0;font-size:22px;line-height:1;cursor:pointer;color:#4b5a6e;padding:0';
        b.onclick = function () {
          picked = n;
          Array.prototype.forEach.call(stars.children, function (c, idx) { c.style.color = idx < n ? '#e7b64a' : '#4b5a6e'; });
        };
        stars.appendChild(b);
      })(i);
    }
    card.appendChild(stars);
    var ta = el('textarea');
    ta.placeholder = T.ratePh;
    ta.style.cssText = 'width:100%;min-height:52px;background:#111a26;border:1px solid rgba(255,255,255,.12);border-radius:9px;color:#f2f4f9;font-family:inherit;font-size:12.5px;padding:8px;resize:vertical';
    card.appendChild(ta);
    var send = el('button', null, T.rateSend);
    send.style.cssText = 'margin-top:8px;background:linear-gradient(145deg,#f3d184,#e7b64a);border:0;color:#191207;font-weight:700;padding:8px 12px;border-radius:9px;cursor:pointer;font-family:inherit';
    send.onclick = function () {
      if (!picked) { send.textContent = LANG === 'en' ? 'Pick a star first' : 'اختار النجوم الأول'; return; }
      send.disabled = true; send.textContent = '…';
      rpc('submit_bot_rating', {
        p_name: flow.name || '', p_email: flow.email || '', p_phone: flow.phone || '',
        p_stars: picked, p_text: ta.value || '', p_summary: (question || '') + ' | ' + lastBotText(),
        p_service: '', p_session: SID
      }).then(function () {
        card.innerHTML = '<b>' + esc(T.rateThanks) + '</b>';
        sendSummary(picked);
      }).catch(function () { send.disabled = false; send.textContent = T.rateSend; });
    };
    card.appendChild(send);
    body.appendChild(card); body.scrollTop = body.scrollHeight;
  }
  window.addEventListener('beforeunload', function () { sendSummary(0); });
  add('bot', T.greet);
  setChips(T.chips);
})();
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
  var inp = panel.querySelector('.hlb-foot input'), flow = { step: '', name: '', email: '', phone: '' }, history = [], question = '', SID = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), clientMsgs = 0, ratingShown = false, summarySent = false, ticketCode = '', ratingTimer = null;
  function add(kind, text, links) {
    var d = el('div', 'hlb-m ' + kind, esc(text));
    if (links && links.length) {
      var w = el('div', 'lks');
      links.forEach(function (l) { var a = el('a'); a.href = l.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.label; w.appendChild(a); });
      d.appendChild(w);
    }
    body.appendChild(d); body.scrollTop = body.scrollHeight; return d;
  }
  function bookMsg(c, code) {
    var price = LANG === 'en' ? '99 EGP' : '٩٩ جنيه مصري';
    var lines = LANG === 'en'
      ? ['Book order — Hassan Labib Digital', 'Book: ' + c.book, 'Price: ' + price, 'Name: ' + (c.name || '—'), 'Email: ' + (c.email || '—'), 'Phone: ' + (c.phone || '—')]
      : ['طلب كتاب — حسن لبيب ديجيتال', 'الكتاب: ' + c.book, 'السعر: ' + price, 'الاسم: ' + (c.name || '—'), 'الإيميل: ' + (c.email || '—'), 'الموبايل: ' + (c.phone || '—')];
    if (code) lines.push((LANG === 'en' ? 'Order code: ' : 'كود الطلب: ') + code);
    return lines.join('\n');
  }
  function orderCard(c, code) {
    var msg = bookMsg(c, code);
    var wrap = el('div');
    var box = el('div', 'hlb-order', msg);
    box.setAttribute('dir', LANG === 'ar' ? 'rtl' : 'ltr');
    box.style.cssText = 'margin:2px 0 6px;padding:10px 12px;border:1px solid rgba(231,182,74,.5);border-radius:12px;background:rgba(231,182,74,.08);font-size:13px;line-height:1.8;white-space:pre-wrap;color:#f2f4f9';
    var row = el('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    var cp = el('button', null, LANG === 'en' ? 'Copy message' : 'انسخ الرسالة');
    cp.type = 'button';
    cp.style.cssText = 'border:0;border-radius:999px;padding:7px 12px;background:rgba(255,255,255,.14);color:#f2f4f9;font:inherit;font-size:12px;cursor:pointer';
    cp.onclick = function () {
      try { navigator.clipboard.writeText(msg); } catch (e) {}
      cp.textContent = LANG === 'en' ? 'Copied ✓' : 'اتنسخت ✓';
    };
    var wa = el('a', null, LANG === 'en' ? 'Send on WhatsApp' : 'ابعت على واتساب');
    wa.href = 'https://wa.me/201222462332?text=' + encodeURIComponent(msg);
    wa.target = '_blank'; wa.rel = 'noopener';
    wa.style.cssText = 'border-radius:999px;padding:7px 12px;background:#25d366;color:#08130b;font:inherit;font-size:12px;font-weight:700;text-decoration:none';
    row.appendChild(cp); row.appendChild(wa);
    wrap.appendChild(box); wrap.appendChild(row);
    body.appendChild(wrap); body.scrollTop = body.scrollHeight;
    return wrap;
  }
  function showOrder(c) {
    var note = (LANG === 'en' ? 'Book order — site bot' : 'طلب كتاب — بوت الموقع')
      + '\n' + (LANG === 'en' ? 'Book: ' : 'الكتاب: ') + c.book
      + '\n' + (LANG === 'en' ? 'Name: ' : 'الاسم: ') + (c.name || '-')
      + '\n' + (LANG === 'en' ? 'Email: ' : 'الإيميل: ') + (c.email || '-')
      + '\n' + (LANG === 'en' ? 'Phone: ' : 'التليفون: ') + (c.phone || '-');
    var wait = el('div', 'hlb-sys', esc(LANG === 'en' ? 'Opening your order…' : 'بفتحلك الطلب…'));
    body.appendChild(wait); body.scrollTop = body.scrollHeight;
    rpc('start_chat_ref', { p_name: c.name || 'client', p_body: note, p_ref: '', p_device: 'site-bot' })
      .catch(function () { return rpc('start_chat', { p_name: c.name || 'client', p_body: note }); })
      .then(function (code) {
        wait.remove();
        var ok = code && typeof code === 'string';
        if (ok && c.email) rpc('set_client_email', { p_code: code, p_email: c.email }).catch(function () {});
        orderCard(c, ok ? code : '');
      })
      .catch(function () { wait.remove(); orderCard(c, ''); });
  }

  function escWa() {
    var txt = LANG === 'en' ? 'I want to talk to someone from the team.' : 'عايز أتكلم مع حد من الفريق.';
    var d = el('div', 'hlb-m bot');
    var row = el('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    var a = el('a', null, LANG === 'en' ? 'Message us on WhatsApp' : 'كلمنا على واتساب');
    a.href = 'https://wa.me/201222462332?text=' + encodeURIComponent(txt);
    a.target = '_blank'; a.rel = 'noopener';
    a.style.cssText = 'border-radius:999px;padding:9px 14px;background:#25d366;color:#08130b;font-weight:700;font-size:13px;text-decoration:none';
    var t = el('button', null, LANG === 'en' ? 'Open a ticket' : 'افتح تذكرة');
    t.type = 'button';
    t.style.cssText = 'border:1px solid rgba(231,182,74,.55);border-radius:999px;padding:9px 14px;background:rgba(231,182,74,.12);color:#f2f4f9;font:inherit;font-size:13px;font-weight:700;cursor:pointer';
    t.onclick = function () { startTicket(); };
    row.appendChild(a); row.appendChild(t);
    d.appendChild(row);
    body.appendChild(d); body.scrollTop = body.scrollHeight;
    return d;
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
        ticketCode = code;
        setTimeout(function(){ if (!ratingShown) showRating(); }, 6000);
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
    clientMsgs += 1;
    if (ratingTimer) { clearTimeout(ratingTimer); ratingTimer = null; }
    var isDone = T.doneWords.test(msg);
    if (isDone && !ratingShown) {
      ratingTimer = setTimeout(function(){ if (!ratingShown) showRating(); }, 2500);
    } else if (clientMsgs >= 3 && !ratingShown) {
      ratingTimer = setTimeout(function(){ if (!ratingShown) showRating(); }, 45000);
    }
    if (!question) question = msg;
    typing(true);
    var wd = setTimeout(function () { typing(false); add('bot', T.net); }, 30000);
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY, apikey: KEY }, body: JSON.stringify({ message: msg, lang: LANG, history: history }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        clearTimeout(wd);
        typing(false);
        if (d.escalate) { sys(T.sys); escWa(); }
        add('bot', d.text || '…', d.links);
        if (d.checkout && d.checkout.book) showOrder(d.checkout);
        setChips([T.ticket]);
        history.push({ role: 'user', text: msg });
        history.push({ role: 'model', text: d.text || '' });
        if (history.length > 12) history = history.slice(-12);
      })
      .catch(function () { clearTimeout(wd); typing(false); add('bot', T.net); });
  }
  panel.querySelector('.hlb-foot button').onclick = function () { send(); };
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  function lastBotText() {
    var ms = body.querySelectorAll('.hlb-m.bot');
    return ms.length ? ms[ms.length - 1].innerText.slice(0, 300) : '';
  }
  function sendSummary(rating) {
    if (summarySent) return;
    if (clientMsgs < 3 && !ticketCode) return;
    summarySent = true;
    rpc('submit_bot_summary', {
      p_name: flow.name || '', p_email: flow.email || '',
      p_asked: question || '', p_helped: lastBotText(),
      p_ticket: ticketCode || '', p_rating: rating || null
    }).catch(function () {});
  }
  function showRating() {
    if (ratingShown) return;
    ratingShown = true;
    var card = el('div', 'hlb-tk');
    card.style.borderColor = 'rgba(231,182,74,.45)';
    card.style.background = 'rgba(231,182,74,.07)';
    card.innerHTML = '<b>' + esc(T.rateTitle) + '</b>';
    var stars = el('div'); stars.style.cssText = 'display:flex;gap:6px;margin:9px 0;direction:ltr';
    var picked = 0;
    for (var i = 1; i <= 5; i++) {
      (function (n) {
        var b = el('button', null, '★');
        b.style.cssText = 'background:none;border:0;font-size:22px;line-height:1;cursor:pointer;color:#4b5a6e;padding:0';
        b.onclick = function () {
          picked = n;
          Array.prototype.forEach.call(stars.children, function (c, idx) { c.style.color = idx < n ? '#e7b64a' : '#4b5a6e'; });
        };
        stars.appendChild(b);
      })(i);
    }
    card.appendChild(stars);
    var ta = el('textarea');
    ta.placeholder = T.ratePh;
    ta.style.cssText = 'width:100%;min-height:52px;background:#111a26;border:1px solid rgba(255,255,255,.12);border-radius:9px;color:#f2f4f9;font-family:inherit;font-size:12.5px;padding:8px;resize:vertical';
    card.appendChild(ta);
    var send = el('button', null, T.rateSend);
    send.style.cssText = 'margin-top:8px;background:linear-gradient(145deg,#f3d184,#e7b64a);border:0;color:#191207;font-weight:700;padding:8px 12px;border-radius:9px;cursor:pointer;font-family:inherit';
    send.onclick = function () {
      if (!picked) { send.textContent = LANG === 'en' ? 'Pick a star first' : 'اختار النجوم الأول'; return; }
      send.disabled = true; send.textContent = '…';
      rpc('submit_bot_rating', {
        p_name: flow.name || '', p_email: flow.email || '', p_phone: flow.phone || '',
        p_stars: picked, p_text: ta.value || '', p_summary: (question || '') + ' | ' + lastBotText(),
        p_service: '', p_session: SID
      }).then(function () {
        card.innerHTML = '<b>' + esc(T.rateThanks) + '</b>';
        sendSummary(picked);
      }).catch(function () { send.disabled = false; send.textContent = T.rateSend; });
    };
    card.appendChild(send);
    body.appendChild(card); body.scrollTop = body.scrollHeight;
  }
  window.addEventListener('beforeunload', function () { sendSummary(0); });
  add('bot', T.greet);
  setChips(T.chips);
})();
    opening: 'بفتحلك التذكرة…',
    done: 'التذكرة {code} اتفتحت يا {name}. هنرد عليك على الإيميل {email}.',
    fail: 'مش قادر أفتح التذكرة دلوقتي. جرّب تاني أو كلمنا على واتساب.',
    net: 'في مشكلة في الاتصال. جرّب تاني.', view: 'افتح التذكرة',
    doneWords: /(that.?s all|that.?s it|no thanks|nothing else|i.?m done|done for now|thanks,? (that|this) is all|شكرا|شكرًا|خلاص|تمام كده|مفيش حاجة تانية|مش محتاج حاجة|كفاية كده|سلام)/i,
    rateTitle: 'المحادثة كانت عاملة إزاي؟ اختار نجوم واكتب إيه اللي عجبك.',
    ratePh: 'إيه اللي عجبك؟ (اختياري)', rateSend: 'ابعت التقييم', rateThanks: 'شكرًا! التقييم اتحفظ.'
  };
  var css = ''
    + '.hlb-launch{position:fixed;bottom:22px;right:22px;left:auto;top:auto;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,#f3d184,#e7b64a);color:#191207;box-shadow:0 10px 26px rgba(0,0,0,.42);z-index:2147482001}'
    + '.hlb-launch svg{width:26px;height:26px;display:block}'
    + '.hlb-tip{display:none}'
    + '@media (max-width:560px){.hlb-launch{bottom:calc(16px + env(safe-area-inset-bottom));right:16px;width:54px;height:54px}}'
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
  var inp = panel.querySelector('.hlb-foot input'), flow = { step: '', name: '', email: '', phone: '' }, history = [], question = '', SID = 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), clientMsgs = 0, ratingShown = false, summarySent = false, ticketCode = '', ratingTimer = null;
  function add(kind, text, links) {
    var d = el('div', 'hlb-m ' + kind, esc(text));
    if (links && links.length) {
      var w = el('div', 'lks');
      links.forEach(function (l) { var a = el('a'); a.href = l.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.label; w.appendChild(a); });
      d.appendChild(w);
    }
    body.appendChild(d); body.scrollTop = body.scrollHeight; return d;
  }
  function bookMsg(c, code) {
    var price = LANG === 'en' ? '99 EGP' : '٩٩ جنيه مصري';
    var lines = LANG === 'en'
      ? ['Book order — Hassan Labib Digital', 'Book: ' + c.book, 'Price: ' + price, 'Name: ' + (c.name || '—'), 'Email: ' + (c.email || '—'), 'Phone: ' + (c.phone || '—')]
      : ['طلب كتاب — حسن لبيب ديجيتال', 'الكتاب: ' + c.book, 'السعر: ' + price, 'الاسم: ' + (c.name || '—'), 'الإيميل: ' + (c.email || '—'), 'الموبايل: ' + (c.phone || '—')];
    if (code) lines.push((LANG === 'en' ? 'Order code: ' : 'كود الطلب: ') + code);
    return lines.join('\n');
  }
  function orderCard(c, code) {
    var msg = bookMsg(c, code);
    var wrap = el('div');
    var box = el('div', 'hlb-order', msg);
    box.setAttribute('dir', LANG === 'ar' ? 'rtl' : 'ltr');
    box.style.cssText = 'margin:2px 0 6px;padding:10px 12px;border:1px solid rgba(231,182,74,.5);border-radius:12px;background:rgba(231,182,74,.08);font-size:13px;line-height:1.8;white-space:pre-wrap;color:#f2f4f9';
    var row = el('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    var cp = el('button', null, LANG === 'en' ? 'Copy message' : 'انسخ الرسالة');
    cp.type = 'button';
    cp.style.cssText = 'border:0;border-radius:999px;padding:7px 12px;background:rgba(255,255,255,.14);color:#f2f4f9;font:inherit;font-size:12px;cursor:pointer';
    cp.onclick = function () {
      try { navigator.clipboard.writeText(msg); } catch (e) {}
      cp.textContent = LANG === 'en' ? 'Copied ✓' : 'اتنسخت ✓';
    };
    var wa = el('a', null, LANG === 'en' ? 'Send on WhatsApp' : 'ابعت على واتساب');
    wa.href = 'https://wa.me/201222462332?text=' + encodeURIComponent(msg);
    wa.target = '_blank'; wa.rel = 'noopener';
    wa.style.cssText = 'border-radius:999px;padding:7px 12px;background:#25d366;color:#08130b;font:inherit;font-size:12px;font-weight:700;text-decoration:none';
    row.appendChild(cp); row.appendChild(wa);
    wrap.appendChild(box); wrap.appendChild(row);
    body.appendChild(wrap); body.scrollTop = body.scrollHeight;
    return wrap;
  }
  function showOrder(c) {
    var note = (LANG === 'en' ? 'Book order — site bot' : 'طلب كتاب — بوت الموقع')
      + '\n' + (LANG === 'en' ? 'Book: ' : 'الكتاب: ') + c.book
      + '\n' + (LANG === 'en' ? 'Name: ' : 'الاسم: ') + (c.name || '-')
      + '\n' + (LANG === 'en' ? 'Email: ' : 'الإيميل: ') + (c.email || '-')
      + '\n' + (LANG === 'en' ? 'Phone: ' : 'التليفون: ') + (c.phone || '-');
    var wait = el('div', 'hlb-sys', esc(LANG === 'en' ? 'Opening your order…' : 'بفتحلك الطلب…'));
    body.appendChild(wait); body.scrollTop = body.scrollHeight;
    rpc('start_chat_ref', { p_name: c.name || 'client', p_body: note, p_ref: '', p_device: 'site-bot' })
      .catch(function () { return rpc('start_chat', { p_name: c.name || 'client', p_body: note }); })
      .then(function (code) {
        wait.remove();
        var ok = code && typeof code === 'string';
        if (ok && c.email) rpc('set_client_email', { p_code: code, p_email: c.email }).catch(function () {});
        orderCard(c, ok ? code : '');
      })
      .catch(function () { wait.remove(); orderCard(c, ''); });
  }

  function escWa() {
    var txt = LANG === 'en' ? 'I want to talk to someone from the team.' : 'عايز أتكلم مع حد من الفريق.';
    var d = el('div', 'hlb-m bot');
    var row = el('div');
    row.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap';
    var a = el('a', null, LANG === 'en' ? 'Message us on WhatsApp' : 'كلمنا على واتساب');
    a.href = 'https://wa.me/201222462332?text=' + encodeURIComponent(txt);
    a.target = '_blank'; a.rel = 'noopener';
    a.style.cssText = 'border-radius:999px;padding:9px 14px;background:#25d366;color:#08130b;font-weight:700;font-size:13px;text-decoration:none';
    var t = el('button', null, LANG === 'en' ? 'Open a ticket' : 'افتح تذكرة');
    t.type = 'button';
    t.style.cssText = 'border:1px solid rgba(231,182,74,.55);border-radius:999px;padding:9px 14px;background:rgba(231,182,74,.12);color:#f2f4f9;font:inherit;font-size:13px;font-weight:700;cursor:pointer';
    t.onclick = function () { startTicket(); };
    row.appendChild(a); row.appendChild(t);
    d.appendChild(row);
    body.appendChild(d); body.scrollTop = body.scrollHeight;
    return d;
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
        ticketCode = code;
        setTimeout(function(){ if (!ratingShown) showRating(); }, 6000);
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
    clientMsgs += 1;
    if (ratingTimer) { clearTimeout(ratingTimer); ratingTimer = null; }
    var isDone = T.doneWords.test(msg);
    if (isDone && !ratingShown) {
      ratingTimer = setTimeout(function(){ if (!ratingShown) showRating(); }, 2500);
    } else if (clientMsgs >= 3 && !ratingShown) {
      ratingTimer = setTimeout(function(){ if (!ratingShown) showRating(); }, 45000);
    }
    if (!question) question = msg;
    typing(true);
    var wd = setTimeout(function () { typing(false); add('bot', T.net); }, 30000);
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY, apikey: KEY }, body: JSON.stringify({ message: msg, lang: LANG, history: history }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        clearTimeout(wd);
        typing(false);
        if (d.escalate) { sys(T.sys); escWa(); }
        add('bot', d.text || '…', d.links);
        if (d.checkout && d.checkout.book) showOrder(d.checkout);
        setChips([T.ticket]);
        history.push({ role: 'user', text: msg });
        history.push({ role: 'model', text: d.text || '' });
        if (history.length > 12) history = history.slice(-12);
      })
      .catch(function () { clearTimeout(wd); typing(false); add('bot', T.net); });
  }
  panel.querySelector('.hlb-foot button').onclick = function () { send(); };
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
  function lastBotText() {
    var ms = body.querySelectorAll('.hlb-m.bot');
    return ms.length ? ms[ms.length - 1].innerText.slice(0, 300) : '';
  }
  function sendSummary(rating) {
    if (summarySent) return;
    if (clientMsgs < 3 && !ticketCode) return;
    summarySent = true;
    rpc('submit_bot_summary', {
      p_name: flow.name || '', p_email: flow.email || '',
      p_asked: question || '', p_helped: lastBotText(),
      p_ticket: ticketCode || '', p_rating: rating || null
    }).catch(function () {});
  }
  function showRating() {
    if (ratingShown) return;
    ratingShown = true;
    var card = el('div', 'hlb-tk');
    card.style.borderColor = 'rgba(231,182,74,.45)';
    card.style.background = 'rgba(231,182,74,.07)';
    card.innerHTML = '<b>' + esc(T.rateTitle) + '</b>';
    var stars = el('div'); stars.style.cssText = 'display:flex;gap:6px;margin:9px 0;direction:ltr';
    var picked = 0;
    for (var i = 1; i <= 5; i++) {
      (function (n) {
        var b = el('button', null, '★');
        b.style.cssText = 'background:none;border:0;font-size:22px;line-height:1;cursor:pointer;color:#4b5a6e;padding:0';
        b.onclick = function () {
          picked = n;
          Array.prototype.forEach.call(stars.children, function (c, idx) { c.style.color = idx < n ? '#e7b64a' : '#4b5a6e'; });
        };
        stars.appendChild(b);
      })(i);
    }
    card.appendChild(stars);
    var ta = el('textarea');
    ta.placeholder = T.ratePh;
    ta.style.cssText = 'width:100%;min-height:52px;background:#111a26;border:1px solid rgba(255,255,255,.12);border-radius:9px;color:#f2f4f9;font-family:inherit;font-size:12.5px;padding:8px;resize:vertical';
    card.appendChild(ta);
    var send = el('button', null, T.rateSend);
    send.style.cssText = 'margin-top:8px;background:linear-gradient(145deg,#f3d184,#e7b64a);border:0;color:#191207;font-weight:700;padding:8px 12px;border-radius:9px;cursor:pointer;font-family:inherit';
    send.onclick = function () {
      if (!picked) { send.textContent = LANG === 'en' ? 'Pick a star first' : 'اختار النجوم الأول'; return; }
      send.disabled = true; send.textContent = '…';
      rpc('submit_bot_rating', {
        p_name: flow.name || '', p_email: flow.email || '', p_phone: flow.phone || '',
        p_stars: picked, p_text: ta.value || '', p_summary: (question || '') + ' | ' + lastBotText(),
        p_service: '', p_session: SID
      }).then(function () {
        card.innerHTML = '<b>' + esc(T.rateThanks) + '</b>';
        sendSummary(picked);
      }).catch(function () { send.disabled = false; send.textContent = T.rateSend; });
    };
    card.appendChild(send);
    body.appendChild(card); body.scrollTop = body.scrollHeight;
  }
  window.addEventListener('beforeunload', function () { sendSummary(0); });
  add('bot', T.greet);
  setChips(T.chips);
})();
