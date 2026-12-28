/* Admin panel — Hassan Labib Digital Services.
   Same admin session as the rest of the site (localStorage 'hl-adm'). */
(function () {
  var SB = 'https://kvlrbnmquhufyeqswflz.supabase.co';
  var KEY = 'sb_publishable_y7lwQT0dVgXr_h2LGcKhAQ_DuuJavvo';
  var STEPS = ['received', 'progress', 'done', 'cancelled'];
  var ST = {
    received: ['جديد', 'pill--new'],
    progress: ['شغال عليه', 'pill--prog'],
    done: ['خلص', 'pill--done'],
    cancelled: ['ملغي', 'pill--no']
  };
  var ses = null;
  try { ses = JSON.parse(localStorage.getItem('hl-adm') || 'null'); } catch (e) { ses = null; }

  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }
  function money(n) { return (n == null || n === '' ? '—' : Number(n).toLocaleString('ar-EG')); }
  function when(s) {
    if (!s) return '—';
    var d = new Date(s);
    return d.toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit' }) + ' · ' +
      d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  }
  function pill(status) {
    var m = ST[status] || [status || '—', ''];
    var p = el('span', 'pill ' + m[1], m[0]);
    return p;
  }

  /* ---------- api ---------- */
  function save(j) {
    ses = { at: j.access_token, rt: j.refresh_token, exp: Date.now() + ((j.expires_in || 3600) * 1000), email: (j.user && j.user.email) || '' };
    try { localStorage.setItem('hl-adm', JSON.stringify(ses)); } catch (e) {}
  }
  function api(path, opt) {
    opt = opt || {};
    var h = { apikey: KEY, 'Content-Type': 'application/json' };
    if (opt.token) h.Authorization = 'Bearer ' + opt.token;
    if (opt.prefer) h.Prefer = opt.prefer;
    return fetch(SB + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined })
      .then(function (r) {
        return r.text().then(function (t) {
          var j = null;
          try { j = t ? JSON.parse(t) : null; } catch (e) { j = t; }
          if (!r.ok) { var err = new Error((j && j.message) || ('HTTP ' + r.status)); err.status = r.status; throw err; }
          return j;
        });
      });
  }
  function token() {
    if (ses && ses.at && ses.exp && Date.now() < ses.exp - 60000) return Promise.resolve(ses.at);
    if (ses && ses.rt) {
      return api('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: ses.rt } })
        .then(function (j) { save(j); return ses.at; })
        .catch(function () { ses = null; try { localStorage.removeItem('hl-adm'); } catch (e) {} throw new Error('expired'); });
    }
    ses = null;
    return Promise.reject(new Error('expired'));
  }
  function authed(path, opt) {
    opt = opt || {};
    return token().then(function (t) { opt.token = t; return api(path, opt); });
  }
  function rpc(fn, body) { return authed('/rest/v1/rpc/' + fn, { method: 'POST', body: body || {} }); }

  /* ---------- shell ---------- */
  function showLogin(msg) {
    $('panel').hidden = true;
    $('login').hidden = false;
    $('loginMsg').textContent = msg || '';
  }
  function showPanel() {
    $('login').hidden = true;
    $('panel').hidden = false;
    $('who').textContent = (ses && ses.email) || '';
  }
  function needLogin(x) {
    if (x && (x.status === 401 || x.status === 400 || x.message === 'expired')) {
      ses = null; try { localStorage.removeItem('hl-adm'); } catch (e) {}
      showLogin('محتاج تدخل تاني.');
      return true;
    }
    return false;
  }

  var SECTIONS = {
    orders: ['الطلبات', 'كل الطلبات، الحالة، المحادثة، السعر والمدة.'],
    tickets: ['التذاكر', 'رسايل الدعم من المحيلين.'],
    withdrawals: ['التحويلات', 'طلبات السحب والموافقة عليها.'],
    referrals: ['الإحالات', 'المحيلين والصفقات والحجز.'],
    services: ['الخدمات والأسعار', 'الخدمات اللي بتظهر على الموقع وأسعارها.'],
    content: ['محتوى الموقع', 'نصوص الأقسام الرئيسية.'],
    settings: ['الإعدادات', 'الواتساب ولينكات السوشيال والفوتر.']
  };
  var cur = 'orders';

  function route() {
    var h = (location.hash || '#orders').replace('#', '');
    if (!SECTIONS[h]) h = 'orders';
    cur = h;
    [].forEach.call(document.querySelectorAll('#nav a'), function (a) {
      a.classList.toggle('is-on', a.getAttribute('data-sec') === h);
    });
    $('secTitle').textContent = SECTIONS[h][0];
    $('secSub').textContent = SECTIONS[h][1];
    $('view').innerHTML = '<p class="muted">بيحمّل…</p>';
    if (h === 'orders') loadOrders();
    else if (h === 'referrals' || h === 'tickets' || h === 'withdrawals') loadOverview(h);
    else placeholder(h);
  }

  function placeholder(h) {
    var v = $('view');
    v.innerHTML = '';
    var c = el('div', 'adm-card');
    c.appendChild(el('h3', null, SECTIONS[h][0]));
    c.appendChild(el('p', 'muted', 'القسم ده هيتوصل بقاعدة البيانات في المرحلة الجاية — الشكل جاهز.'));
    v.appendChild(c);
  }

  /* ---------- orders ---------- */
  var ORD = [], FILTER = 'all';
  function loadOrders() {
    return authed('/rest/v1/orders?select=*&order=created_at.desc').then(function (rows) {
      ORD = rows || [];
      drawOrders();
    }).catch(function (x) {
      if (!needLogin(x)) $('view').innerHTML = '<p class="muted">مشكلة في الاتصال: ' + x.message + '</p>';
    });
  }
  function drawOrders() {
    var v = $('view'); v.innerHTML = '';
    var counts = { all: ORD.length, received: 0, progress: 0, done: 0, cancelled: 0 };
    ORD.forEach(function (o) { counts[o.status] = (counts[o.status] || 0) + 1; });
    $('n-orders').textContent = counts.received ? String(counts.received) : '';

    var stats = el('div', 'adm-stats');
    [['إجمالي الطلبات', counts.all], ['جديدة', counts.received], ['شغال عليها', counts.progress], ['خلصت', counts.done]].forEach(function (s) {
      var d = el('div', 'adm-stat');
      d.appendChild(el('b', null, String(s[1])));
      d.appendChild(el('span', null, s[0]));
      stats.appendChild(d);
    });
    v.appendChild(stats);

    var chips = el('div', 'adm-chips');
    [['all', 'الكل'], ['received', 'جديد'], ['progress', 'شغال عليه'], ['done', 'خلص'], ['cancelled', 'ملغي']].forEach(function (c) {
      var b = el('button', 'adm-chip' + (FILTER === c[0] ? ' is-on' : ''), c[1] + ' (' + (counts[c[0]] || 0) + ')');
      b.type = 'button';
      b.onclick = function () { FILTER = c[0]; drawOrders(); };
      chips.appendChild(b);
    });
    v.appendChild(chips);

    var card = el('div', 'adm-card');
    var wrap = el('div', 'adm-tbl-wrap');
    var t = el('table', 'adm-tbl');
    var hr = el('tr');
    ['الكود', 'الاسم', 'الخدمة', 'السعر', 'الحالة', 'التاريخ', ''].forEach(function (h) { hr.appendChild(el('th', null, h)); });
    t.appendChild(hr);
    var rows = ORD.filter(function (o) { return FILTER === 'all' || o.status === FILTER; });
    if (!rows.length) {
      var tr = el('tr'); var td = el('td', 'muted', 'مفيش طلبات هنا.'); td.colSpan = 7; tr.appendChild(td); t.appendChild(tr);
    }
    rows.forEach(function (o) {
      var tr = el('tr', 'row');
      tr.appendChild(el('td', null, o.code)).setAttribute('dir', 'ltr');
      tr.appendChild(el('td', null, o.name || '—'));
      tr.appendChild(el('td', 'muted', (o.note || '—').slice(0, 40)));
      tr.appendChild(el('td', null, money(o.price) + (o.price ? ' ج' : '')));
      var st = el('td'); st.appendChild(pill(o.status)); tr.appendChild(st);
      tr.appendChild(el('td', 'muted', when(o.created_at)));
      var op = el('td'); var b = el('button', 'btn btn--ghost btn--sm', 'فتح'); b.type = 'button';
      b.onclick = function (ev) { ev.stopPropagation(); openOrder(o.code); };
      op.appendChild(b); tr.appendChild(op);
      tr.onclick = function () { openOrder(o.code); };
      t.appendChild(tr);
    });
    wrap.appendChild(t); card.appendChild(wrap); v.appendChild(card);
  }

  function openOrder(code) {
    var d = $('drawer'); var box = $('drawerBody');
    box.innerHTML = '<p class="muted">بيحمّل…</p>';
    d.classList.add('is-on');
    authed('/rest/v1/messages?select=*&code=eq.' + encodeURIComponent(code) + '&order=created_at.asc')
      .then(function (msgs) { drawOrder(code, msgs || []); })
      .catch(function (x) { if (!needLogin(x)) box.innerHTML = '<p class="muted">مشكلة: ' + x.message + '</p>'; });
  }

  function drawOrder(code, msgs) {
    var o = null;
    for (var i = 0; i < ORD.length; i++) if (ORD[i].code === code) o = ORD[i];
    var box = $('drawerBody'); box.innerHTML = '';
    var head = el('div', 'drawer__head');
    var hb = el('div');
    hb.appendChild(el('h2', null, code)).setAttribute('dir', 'ltr');
    var sub = el('div', 'muted', (o && o.name ? o.name : '') + ' · ' + when(o && o.created_at));
    hb.appendChild(sub);
    head.appendChild(hb);
    var close = el('button', 'btn btn--ghost btn--sm', 'إغلاق'); close.type = 'button';
    close.onclick = function () { $('drawer').classList.remove('is-on'); };
    head.appendChild(close);
    box.appendChild(head);

    if (o) {
      var meta = el('div', 'adm-card');
      var g = el('div', 'grid2');
      function field(label, node) { var f = el('div', 'adm-field'); f.appendChild(el('label', null, label)); f.appendChild(node); return f; }
      var price = el('input', 'adm-inp'); price.type = 'number'; price.value = o.price == null ? '' : o.price;
      var eta = el('input', 'adm-inp'); eta.value = o.eta || '';
      var email = el('input', 'adm-inp'); email.type = 'email'; email.value = o.email || ''; email.dir = 'ltr';
      var status = el('select', 'adm-inp');
      STEPS.forEach(function (s) {
        var op = el('option', null, ST[s][0]); op.value = s;
        if (o.status === s) op.selected = true;
        status.appendChild(op);
      });
      g.appendChild(field('السعر (جنيه)', price));
      g.appendChild(field('المدة', eta));
      g.appendChild(field('الحالة', status));
      g.appendChild(field('إيميل العميل', email));
      meta.appendChild(g);
      meta.appendChild(el('p', 'muted', 'الملاحظة: ' + (o.note || '—')));
      if (o.pay_receipt) meta.appendChild(el('p', 'muted', 'إيصال الدفع: ' + o.pay_receipt));
      var btns = el('div'); btns.style.cssText = 'display:flex;gap:8px;margin-top:8px;flex-wrap:wrap';
      var saveB = el('button', 'btn btn--gold btn--sm', 'حفظ'); saveB.type = 'button';
      saveB.onclick = function () {
        saveB.disabled = true;
        rpc('admin_order_set', { p_code: code, p_status: status.value, p_price: price.value === '' ? null : Number(price.value), p_eta: eta.value.trim() })
          .then(function () { return rpc('set_client_email', { p_code: code, p_email: email.value.trim() }); })
          .then(function () { saveB.disabled = false; loadOrders(); openOrder(code); })
          .catch(function (x) { saveB.disabled = false; if (!needLogin(x)) alert('مش قادر أحفظ: ' + x.message); });
      };
      btns.appendChild(saveB);
      if (o.pay_receipt && !o.pay_confirmed_at) {
        var cb = el('button', 'btn btn--ghost btn--sm', 'تأكيد الدفع'); cb.type = 'button';
        cb.onclick = function () {
          if (!confirm('تأكيد إن الدفع وصل؟')) return;
          cb.disabled = true;
          rpc('admin_confirm_payment', { p_code: code }).then(function () { loadOrders(); openOrder(code); }).catch(function () { cb.disabled = false; });
        };
        btns.appendChild(cb);
      }
      meta.appendChild(btns);
      box.appendChild(meta);
    }

    var chatCard = el('div', 'adm-card');
    chatCard.appendChild(el('h3', null, 'المحادثة'));
    var chat = el('div', 'chat');
    if (!msgs.length) chat.appendChild(el('p', 'muted', 'مفيش رسايل.'));
    msgs.forEach(function (m) {
      var isAdmin = m.sender === 'admin';
      var b = el('div', 'msg ' + (isAdmin ? 'msg--a' : 'msg--c'));
      var body = m.body || '';
      var re = /\[\[img:([^\]]+)\]\]/g, m2, parts = [], last = 0;
      while ((m2 = re.exec(body))) {
        if (m2.index > last) parts.push({ t: body.slice(last, m2.index) });
        parts.push({ img: m2[1] });
        last = m2.index + m2[0].length;
      }
      if (last < body.length) parts.push({ t: body.slice(last) });
      parts.forEach(function (p) {
        if (p.t) b.appendChild(el('div', null, p.t.trim()));
        if (p.img) {
          var img = el('img'); img.alt = 'صورة';
          fetch(SB + '/storage/v1/object/receipts/' + encodeURIComponent(p.img), { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
            .then(function (r) { return r.ok ? r.blob() : null; })
            .then(function (bl) { if (bl) img.src = URL.createObjectURL(bl); })
            .catch(function () {});
          img.onclick = function () { if (img.src) window.open(img.src, '_blank'); };
          b.appendChild(img);
        }
      });
      b.appendChild(el('small', null, (isAdmin ? 'الاستوديو' : 'العميل') + ' · ' + when(m.created_at)));
      chat.appendChild(b);
    });
    chatCard.appendChild(chat);

    var form = el('form');
    var ta = el('textarea', 'adm-inp'); ta.rows = 2; ta.placeholder = 'اكتب رد للعميل…';
    form.appendChild(ta);
    var row2 = el('div'); row2.style.cssText = 'display:flex;gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap';
    var af = el('input'); af.type = 'file'; af.accept = 'image/*';
    var sb = el('button', 'btn btn--gold btn--sm', 'إرسال'); sb.type = 'submit';
    row2.appendChild(af); row2.appendChild(sb); form.appendChild(row2);
    var ok = el('p', 'muted'); form.appendChild(ok);
    form.onsubmit = function (ev) {
      ev.preventDefault();
      var v = ta.value.trim(); var file = af.files && af.files[0];
      if (!v && !file) return;
      sb.disabled = true;
      var prep = file ? upload(file, code).then(function (path) { return (v ? v + '\n' : '') + '[[img:' + path + ']]'; }) : Promise.resolve(v);
      prep.then(function (body) { return rpc('admin_order_reply', { p_code: code, p_reply: body }); })
        .then(function () { openOrder(code); loadOrders(); })
        .catch(function (x) { sb.disabled = false; ok.textContent = needLogin(x) ? '' : 'مش قادر يبعت: ' + x.message; });
    };
    chatCard.appendChild(form);
    box.appendChild(chatCard);
  }

  function upload(file, code) {
    var ext = ((file.name || 'jpg').split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    var path = (code || 'chat') + '-' + Date.now() + '.' + ext;
    return fetch(SB + '/storage/v1/object/receipts/' + encodeURIComponent(path), {
      method: 'POST',
      headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': file.type || 'image/jpeg', 'x-upsert': 'true' },
      body: file
    }).then(function (r) { if (!r.ok) throw new Error('upload'); return path; });
  }

  /* ---------- referrals / tickets / withdrawals ---------- */
  var OV = null;
  function loadOverview(which) {
    return rpc('admin_referral_overview').then(function (d) {
      OV = d || {};
      if (which === 'tickets') drawTickets();
      else if (which === 'withdrawals') drawWithdrawals();
      else drawReferrals();
      var t = (OV.tickets || []).filter(function (k) { return k.status !== 'answered'; }).length;
      $('n-tickets').textContent = t ? String(t) : '';
      var w = (OV.withdrawals || []).filter(function (x) { return x.status === 'pending'; }).length;
      $('n-wd').textContent = w ? String(w) : '';
    }).catch(function (x) {
      if (!needLogin(x)) $('view').innerHTML = '<p class="muted">مشكلة في الاتصال: ' + x.message + '</p>';
    });
  }

  function table(headers) {
    var wrap = el('div', 'adm-tbl-wrap'); var t = el('table', 'adm-tbl');
    var hr = el('tr'); headers.forEach(function (h) { hr.appendChild(el('th', null, h)); });
    t.appendChild(hr); wrap.appendChild(t);
    var card = el('div', 'adm-card'); card.appendChild(wrap);
    return { card: card, table: t };
  }

  function drawTickets() {
    var v = $('view'); v.innerHTML = '';
    var tks = OV.tickets || [];
    var x = table(['المُحيل', 'الموبايل', 'الموضوع', 'الرسالة', 'الحالة', 'الرد']);
    if (!tks.length) { var tr = el('tr'); var td = el('td', 'muted', 'مفيش تذاكر.'); td.colSpan = 6; tr.appendChild(td); x.table.appendChild(tr); }
    tks.forEach(function (k) {
      var tr = el('tr');
      tr.appendChild(el('td', null, k.name || k.username));
      tr.appendChild(el('td', 'muted', k.phone || ''));
      tr.appendChild(el('td', null, k.subject));
      var bd = el('td', 'muted', k.body); bd.style.maxWidth = '260px'; tr.appendChild(bd);
      var st = el('td'); st.appendChild(el('span', 'pill ' + (k.status === 'answered' ? 'pill--done' : 'pill--new'), k.status === 'answered' ? 'اترد عليها' : 'مفتوحة')); tr.appendChild(st);
      var rp = el('td');
      var inp = el('input', 'adm-inp'); inp.value = k.reply || ''; inp.placeholder = 'اكتب الرد'; inp.style.minWidth = '180px';
      var sb = el('button', 'btn btn--gold btn--sm', 'رد'); sb.type = 'button'; sb.style.marginInlineStart = '6px';
      sb.onclick = function () {
        sb.disabled = true;
        rpc('admin_reply_ticket', { p_id: k.id, p_reply: inp.value }).then(function () { loadOverview('tickets'); }).catch(function () { sb.disabled = false; });
      };
      var line = el('div'); line.style.cssText = 'display:flex;gap:6px;align-items:center';
      line.appendChild(inp); line.appendChild(sb); rp.appendChild(line); tr.appendChild(rp);
      x.table.appendChild(tr);
    });
    v.appendChild(x.card);
  }

  function drawWithdrawals() {
    var v = $('view'); v.innerHTML = '';
    var ws = OV.withdrawals || [];
    var x = table(['المُحيل', 'المبلغ', 'الطريقة', 'الرقم', 'الحالة', 'التاريخ', '']);
    if (!ws.length) { var tr = el('tr'); var td = el('td', 'muted', 'مفيش طلبات سحب.'); td.colSpan = 7; tr.appendChild(td); x.table.appendChild(tr); }
    ws.forEach(function (w) {
      var tr = el('tr');
      tr.appendChild(el('td', null, w.username));
      tr.appendChild(el('td', null, money(w.amount) + ' ج'));
      tr.appendChild(el('td', 'muted', w.method === 'instapay' ? 'إنستاباي' : 'فودافون كاش'));
      tr.appendChild(el('td', null, w.payout_no)).setAttribute('dir', 'ltr');
      var st = el('td');
      var map = { pending: ['منتظر', 'pill--prog'], paid: ['تم', 'pill--done'], cancelled: ['ملغي', 'pill--no'] };
      var m = map[w.status] || [w.status, ''];
      st.appendChild(el('span', 'pill ' + m[1], m[0])); tr.appendChild(st);
      tr.appendChild(el('td', 'muted', when(w.created_at || w.at)));
      var op = el('td'); op.style.whiteSpace = 'nowrap';
      if (w.status === 'pending') {
        var b1 = el('button', 'btn btn--gold btn--sm', 'تم التحويل'); b1.type = 'button';
        b1.onclick = function () {
          if (!confirm('تأكيد إتمام التحويل؟ هيتبعت للمحيل إيميل.')) return;
          b1.disabled = true;
          rpc('admin_withdraw_done', { p_id: w.id }).then(function () { loadOverview('withdrawals'); }).catch(function () { b1.disabled = false; });
        };
        var b2 = el('button', 'btn btn--ghost btn--sm', 'رفض'); b2.type = 'button'; b2.style.marginInlineStart = '6px';
        b2.onclick = function () {
          if (!confirm('إلغاء الطلب؟ المبلغ هيرجع لرصيد المحيل.')) return;
          b2.disabled = true;
          rpc('admin_withdraw_cancel', { p_id: w.id }).then(function () { loadOverview('withdrawals'); }).catch(function () { b2.disabled = false; });
        };
        op.appendChild(b1); op.appendChild(b2);
      }
      tr.appendChild(op);
      x.table.appendChild(tr);
    });
    v.appendChild(x.card);
  }

  function drawReferrals() {
    var v = $('view'); v.innerHTML = '';
    var refs = OV.referrers || [];
    var x = table(['المُحيل', 'اللينك', 'الموبايل', 'زوار', 'صفقات', 'محسوب', 'متاح', 'محجوز', '']);
    if (!refs.length) { var tr = el('tr'); var td = el('td', 'muted', 'مفيش محيلين.'); td.colSpan = 9; tr.appendChild(td); x.table.appendChild(tr); }
    refs.forEach(function (r) {
      var tr = el('tr');
      tr.appendChild(el('td', null, r.name + (r.active ? '' : ' (موقوف)')));
      var td = el('td'); td.innerHTML = '<span dir="ltr">/r/' + r.username + '</span>'; tr.appendChild(td);
      tr.appendChild(el('td', null, r.phone || '—')).setAttribute('dir', 'ltr');
      tr.appendChild(el('td', null, money(r.visitors)));
      tr.appendChild(el('td', null, money(r.deals)));
      tr.appendChild(el('td', null, money(r.credited)));
      tr.appendChild(el('td', null, money(r.available)));
      var hd = el('td', null, money(r.held));
      tr.appendChild(hd);
      var op = el('td');
      if (Number(r.held) > 0) {
        var hb = el('button', 'btn btn--gold btn--sm', 'فك الحجز'); hb.type = 'button';
        hb.onclick = function () {
          if (!confirm('فك كل حجز ' + r.name + ' (' + money(r.held) + ' ج)؟ هيبقى متاح للسحب على طول.')) return;
          hb.disabled = true;
          rpc('admin_hold_release', { p_username: r.username, p_note: 'فك حجز من لوحة الإدارة' }).then(function () { loadOverview('referrals'); }).catch(function () { hb.disabled = false; });
        };
        op.appendChild(hb);
      }
      tr.appendChild(op);
      x.table.appendChild(tr);
    });
    v.appendChild(x.card);

    var deals = OV.deals || [];
    var y = table(['المُحيل', 'الكود', 'المبلغ', 'الحالة', 'التاريخ', '']);
    deals.slice(0, 40).forEach(function (d) {
      var tr = el('tr');
      tr.appendChild(el('td', null, d.username));
      tr.appendChild(el('td', null, d.code)).setAttribute('dir', 'ltr');
      tr.appendChild(el('td', null, money(d.amount)));
      var st = el('td');
      st.appendChild(el('span', 'pill ' + (d.paid_at ? 'pill--done' : (d.released_at ? 'pill--prog' : '')), d.paid_at ? 'اتحول' : (d.released_at ? 'متاح' : 'محجوز')));
      tr.appendChild(st);
      tr.appendChild(el('td', 'muted', when(d.created_at || d.at)));
      var op = el('td');
      if (!d.released_at) {
        var rb = el('button', 'btn btn--ghost btn--sm', 'فك الحجز'); rb.type = 'button';
        rb.onclick = function () {
          if (!confirm('فك حجز الصفقة ' + d.code + '؟')) return;
          rb.disabled = true;
          rpc('admin_hold_release', { p_username: d.username, p_code: d.code, p_note: 'فك حجز من لوحة الإدارة' }).then(function () { loadOverview('referrals'); }).catch(function () { rb.disabled = false; });
        };
        op.appendChild(rb);
      } else if (d.released_at && !d.paid_at) {
        var ub = el('button', 'btn btn--ghost btn--sm', 'ترجيع الحجز'); ub.type = 'button';
        ub.onclick = function () {
          if (!confirm('ترجيع الحجز للصفقة ' + d.code + '؟')) return;
          ub.disabled = true;
          rpc('admin_hold_undo', { p_username: d.username, p_code: d.code }).then(function () { loadOverview('referrals'); }).catch(function () { ub.disabled = false; });
        };
        op.appendChild(ub);
      }
      tr.appendChild(op);
      y.table.appendChild(tr);
    });
    v.appendChild(y.card);
  }

  /* ---------- boot ---------- */
  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = e.target.querySelector('button[type=submit]');
    b.disabled = true;
    api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: $('a-email').value.trim(), password: $('a-pass').value } })
      .then(function (j) { save(j); showPanel(); route(); })
      .catch(function (x) { b.disabled = false; $('loginMsg').textContent = x.status === 400 ? 'الإيميل أو الباسورد غلط.' : ('مشكلة: ' + x.message); });
  });
  $('logout').addEventListener('click', function () {
    ses = null; try { localStorage.removeItem('hl-adm'); } catch (e) {}
    showLogin('');
  });
  $('refresh').addEventListener('click', route);
  window.addEventListener('hashchange', route);
  $('drawer').addEventListener('click', function (e) { if (e.target === $('drawer')) $('drawer').classList.remove('is-on'); });

  if (ses && ses.at) { showPanel(); route(); } else { showLogin(''); }
})();
