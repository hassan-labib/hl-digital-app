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
    if (typeof mfaButton === 'function') mfaButton();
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
    else if (h === 'services') loadServices();
    else if (h === 'content') loadContent();
    else loadSettings();
  }

  function fail(x) {
    if (!needLogin(x)) $('view').innerHTML = '<p class="muted">مشكلة: ' + x.message + '</p>';
  }

  /* ---------- services ---------- */
  var SVC = [];
  function loadServices() {
    return authed('/rest/v1/services?select=*&order=sort.asc').then(function (rows) {
      SVC = rows || [];
      drawServices();
    }).catch(fail);
  }
  function drawServices() {
    var v = $('view'); v.innerHTML = '';
    var top = el('div', 'adm-card');
    var bar = el('div'); bar.style.cssText = 'display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap';
    bar.appendChild(el('h3', null, 'الخدمات والأسعار'));
    var nb = el('button', 'btn btn--gold btn--sm', 'خدمة جديدة'); nb.type = 'button';
    nb.onclick = function () { serviceForm(null); };
    bar.appendChild(nb); top.appendChild(bar);
    top.appendChild(el('p', 'muted', 'أي تعديل هنا يظهر فورًا على صفحة الخدمات وفي أزرار عرض السعر.'));
    v.appendChild(top);

    var x = table(['الخدمة (عربي)', 'Service (EN)', 'السعر من', 'الترتيب', 'ظاهر', '']);
    if (!SVC.length) { var tr0 = el('tr'); var td0 = el('td', 'muted', 'مفيش خدمات.'); td0.colSpan = 6; tr0.appendChild(td0); x.table.appendChild(tr0); }
    SVC.forEach(function (s) {
      var tr = el('tr');
      tr.appendChild(el('td', null, s.title_ar));
      tr.appendChild(el('td', 'muted', s.title_en));
      tr.appendChild(el('td', null, s.price_from ? money(s.price_from) + ' ' + (s.currency === 'EGP' ? 'ج' : s.currency) : '—'));
      tr.appendChild(el('td', null, String(s.sort)));
      var ac = el('td');
      ac.appendChild(el('span', 'pill ' + (s.active ? 'pill--done' : 'pill--no'), s.active ? 'ظاهر' : 'مخفي'));
      tr.appendChild(ac);
      var op = el('td'); op.style.whiteSpace = 'nowrap';
      var eb = el('button', 'btn btn--ghost btn--sm', 'تعديل'); eb.type = 'button';
      eb.onclick = function () { serviceForm(s); };
      var tb = el('button', 'btn btn--ghost btn--sm', s.active ? 'إخفاء' : 'إظهار'); tb.type = 'button'; tb.style.marginInlineStart = '6px';
      tb.onclick = function () {
        tb.disabled = true;
        rpc('admin_service_toggle', { p_id: s.id, p_active: !s.active }).then(loadServices).catch(function () { tb.disabled = false; });
      };
      op.appendChild(eb); op.appendChild(tb); tr.appendChild(op);
      x.table.appendChild(tr);
    });
    v.appendChild(x.card);
  }

  function serviceForm(s) {
    var box = $('drawerBody'); $('drawer').classList.add('is-on');
    box.innerHTML = '';
    var head = el('div', 'drawer__head');
    head.appendChild(el('h2', null, s ? 'تعديل خدمة' : 'خدمة جديدة'));
    var close = el('button', 'btn btn--ghost btn--sm', 'إغلاق'); close.type = 'button';
    close.onclick = function () { $('drawer').classList.remove('is-on'); };
    head.appendChild(close); box.appendChild(head);

    var card = el('div', 'adm-card');
    function field(label, node, hint) {
      var f = el('div', 'adm-field'); f.appendChild(el('label', null, label));
      f.appendChild(node);
      if (hint) f.appendChild(el('p', 'muted', hint));
      return f;
    }
    var ta = el('input', 'adm-inp'); ta.value = s ? s.title_ar : ''; ta.maxLength = 80;
    var te = el('input', 'adm-inp'); te.value = s ? s.title_en : ''; te.maxLength = 80; te.dir = 'ltr';
    var da = el('textarea', 'adm-inp'); da.rows = 2; da.value = s ? (s.desc_ar || '') : ''; da.maxLength = 400;
    var de = el('textarea', 'adm-inp'); de.rows = 2; de.value = s ? (s.desc_en || '') : ''; de.maxLength = 400; de.dir = 'ltr';
    var xa = el('textarea', 'adm-inp'); xa.rows = 4; xa.value = s ? (s.details_ar || '') : ''; xa.maxLength = 600;
    var xe = el('textarea', 'adm-inp'); xe.rows = 4; xe.value = s ? (s.details_en || '') : ''; xe.maxLength = 600; xe.dir = 'ltr';
    var ea = el('input', 'adm-inp'); ea.value = s ? (s.eta_ar || '') : ''; ea.maxLength = 120;
    var ee = el('input', 'adm-inp'); ee.value = s ? (s.eta_en || '') : ''; ee.maxLength = 120; ee.dir = 'ltr';
    var pr = el('input', 'adm-inp'); pr.type = 'number'; pr.value = s && s.price_from != null ? s.price_from : '';
    var so = el('input', 'adm-inp'); so.type = 'number'; so.value = s ? s.sort : 100;

    card.appendChild(field('الاسم بالعربي', ta, '٨٠ حرف كحد أقصى'));
    card.appendChild(field('الاسم بالإنجليزي', te, '80 characters max'));
    card.appendChild(field('وصف قصير (عربي)', da, '٤٠٠ حرف'));
    card.appendChild(field('وصف قصير (إنجليزي)', de, '400 characters'));
    card.appendChild(field('التفاصيل (عربي) — كل سطر نقطة', xa, '٦٠٠ حرف'));
    card.appendChild(field('التفاصيل (إنجليزي) — كل سطر نقطة', xe, '600 characters'));
    var g2 = el('div', 'grid2');
    g2.appendChild(field('مدة التسليم (عربي)', ea));
    g2.appendChild(field('مدة التسليم (إنجليزي)', ee));
    card.appendChild(g2);
    var g3 = el('div', 'grid2');
    g3.appendChild(field('السعر يبدأ من (جنيه)', pr));
    g3.appendChild(field('الترتيب', so));
    card.appendChild(g3);

    var save = el('button', 'btn btn--gold', 'حفظ'); save.type = 'button';
    var del = el('button', 'btn btn--ghost btn--sm', 'حذف الخدمة'); del.type = 'button'; del.style.marginInlineStart = '8px';
    var msg = el('p', 'muted');
    save.onclick = function () {
      save.disabled = true;
      var body = { p: {
        id: s ? s.id : null, slug: s ? s.slug : null,
        title_ar: ta.value.trim(), title_en: te.value.trim(),
        desc_ar: da.value.trim(), desc_en: de.value.trim(),
        details_ar: xa.value.trim(), details_en: xe.value.trim(),
        eta_ar: ea.value.trim(), eta_en: ee.value.trim(),
        price_from: pr.value === '' ? null : pr.value,
        sort: so.value === '' ? 100 : Number(so.value),
        active: s ? s.active : true
      } };
      rpc('admin_service_save', body).then(function () {
        $('drawer').classList.remove('is-on');
        loadServices();
      }).catch(function (x) { save.disabled = false; msg.textContent = 'مش قادر يحفظ: ' + x.message; });
    };
    del.onclick = function () {
      if (!s) return;
      if (!confirm('حذف الخدمة «' + s.title_ar + '» نهائيًا؟')) return;
      del.disabled = true;
      rpc('admin_service_delete', { p_id: s.id }).then(function () { $('drawer').classList.remove('is-on'); loadServices(); }).catch(function () { del.disabled = false; });
    };
    var row = el('div'); row.style.marginTop = '10px';
    row.appendChild(save);
    if (s) row.appendChild(del);
    card.appendChild(row); card.appendChild(msg);
    box.appendChild(card);
  }

  /* ---------- content ---------- */
  function loadContent() {
    return authed('/rest/v1/content_blocks?select=*&order=key.asc').then(function (rows) {
      var v = $('view'); v.innerHTML = '';
      var intro = el('div', 'adm-card');
      intro.appendChild(el('h3', null, 'محتوى الموقع'));
      intro.appendChild(el('p', 'muted', 'النصوص دي بتظهر على الموقع فورًا بعد الحفظ. كل خانة ليها حد أقصى للحروف عشان التصميم ما يتكسرش.'));
      v.appendChild(intro);
      (rows || []).forEach(function (b) {
        var c = el('div', 'adm-card');
        c.appendChild(el('h4', null, b.label_ar || b.key));
        var ta = el('textarea', 'adm-inp'); ta.rows = 2; ta.value = b.value_ar || ''; ta.maxLength = b.max_len;
        var te = el('textarea', 'adm-inp'); te.rows = 2; te.value = b.value_en || ''; te.maxLength = b.max_len; te.dir = 'ltr';
        var f1 = el('div', 'adm-field'); f1.appendChild(el('label', null, 'عربي — ' + (b.value_ar || '').length + '/' + b.max_len)); f1.appendChild(ta);
        var f2 = el('div', 'adm-field'); f2.appendChild(el('label', null, 'English — ' + (b.value_en || '').length + '/' + b.max_len)); f2.appendChild(te);
        c.appendChild(f1); c.appendChild(f2);
        var b1 = el('button', 'btn btn--gold btn--sm', 'حفظ العربي'); b1.type = 'button';
        var b2 = el('button', 'btn btn--ghost btn--sm', 'Save English'); b2.type = 'button'; b2.style.marginInlineStart = '6px';
        var msg = el('p', 'muted');
        b1.onclick = function () {
          b1.disabled = true;
          rpc('admin_content_set', { p_key: b.key, p_lang: 'ar', p_value: ta.value })
            .then(function () { msg.textContent = 'اتحفظ ✓'; b1.disabled = false; })
            .catch(function (x) { b1.disabled = false; msg.textContent = 'مش قادر: ' + x.message; });
        };
        b2.onclick = function () {
          b2.disabled = true;
          rpc('admin_content_set', { p_key: b.key, p_lang: 'en', p_value: te.value })
            .then(function () { msg.textContent = 'Saved ✓'; b2.disabled = false; })
            .catch(function (x) { b2.disabled = false; msg.textContent = 'Error: ' + x.message; });
        };
        var row = el('div'); row.appendChild(b1); row.appendChild(b2); row.appendChild(msg);
        c.appendChild(row);
        v.appendChild(c);
      });
    }).catch(fail);
  }

  /* ---------- settings ---------- */
  function loadSettings() {
    return authed('/rest/v1/site_settings?select=*&order=key.asc').then(function (rows) {
      var v = $('view'); v.innerHTML = '';
      var intro = el('div', 'adm-card');
      intro.appendChild(el('h3', null, 'الإعدادات'));
      intro.appendChild(el('p', 'muted', 'الواتساب ولينكات السوشيال والفوتر. أي تعديل بيظهر على الموقع فورًا.'));
      v.appendChild(intro);
      (rows || []).forEach(function (s) {
        var c = el('div', 'adm-card');
        var f = el('div', 'adm-field');
        f.appendChild(el('label', null, s.label_ar || s.key));
        var inp = el('input', 'adm-inp'); inp.value = s.value || ''; inp.maxLength = s.max_len; inp.dir = 'ltr';
        f.appendChild(inp);
        c.appendChild(f);
        var b = el('button', 'btn btn--gold btn--sm', 'حفظ'); b.type = 'button';
        var msg = el('p', 'muted');
        b.onclick = function () {
          b.disabled = true;
          rpc('admin_setting_set', { p_key: s.key, p_value: inp.value.trim() })
            .then(function () { msg.textContent = 'اتحفظ ✓'; b.disabled = false; })
            .catch(function (x) { b.disabled = false; msg.textContent = 'مش قادر: ' + x.message; });
        };
        var row = el('div'); row.appendChild(b); row.appendChild(msg);
        c.appendChild(row);
        v.appendChild(c);
      });
    }).catch(fail);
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
      tr.appendChild(el('td', null, money(o.price) + (o.price ? (o.currency === 'USD' ? ' $' : ' ج') : '')));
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
      var curr = el('select', 'adm-inp');
      [['EGP', 'جنيه (EGP)'], ['USD', 'دولار (USD)']].forEach(function (c) {
        var op = el('option', null, c[1]); op.value = c[0];
        if ((o.currency || 'EGP') === c[0]) op.selected = true;
        curr.appendChild(op);
      });
      g.appendChild(field('السعر', price));
      g.appendChild(field('العملة', curr));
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
        rpc('admin_order_set', { p_code: code, p_status: status.value, p_price: price.value === '' ? null : Number(price.value), p_eta: eta.value.trim(), p_currency: curr.value })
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

  /* ---------- security: login log + two-factor ---------- */
  var MFA_NEEDED = false;
  function logLogin(email, ok, route) {
    try {
      fetch(SB + '/rest/v1/rpc/log_login', {
        method: 'POST',
        headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_email: email || '', p_ok: !!ok, p_route: route || 'admin', p_ua: navigator.userAgent })
      });
    } catch (e) {}
  }
  function jwtAal(tok) {
    try {
      var b = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4) b += '=';
      return JSON.parse(atob(b)).aal || 'aal1';
    } catch (e) { return 'aal1'; }
  }
  function myFactors(tok) {
    return api('/auth/v1/user', { token: tok }).then(function (u) { return (u && u.factors) || []; });
  }
  var mfaBox = null;
  function mfaPanel(html) {
    if (!mfaBox) {
      mfaBox = document.createElement('div');
      mfaBox.id = 'mfaBox'; mfaBox.className = 'adm-login';
      document.body.appendChild(mfaBox);
    }
    mfaBox.innerHTML = html; mfaBox.hidden = false;
    $('login').hidden = true; $('panel').hidden = true;
    return mfaBox;
  }
  function hideMfa() { if (mfaBox) mfaBox.hidden = true; }

  function askCode(f, tok) {
    var box = mfaPanel('<div class="adm-card"><h1 style="font-size:20px;margin:0 0 6px">تحقق بخطوتين</h1>' +
      '<p class="muted" style="margin:0 0 14px">اكتب الكود المكوّن من ٦ أرقام من تطبيق المصادقة.</p>' +
      '<form id="mfaForm"><div class="adm-field"><label for="mfaCode">الكود</label>' +
      '<input class="adm-inp" id="mfaCode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" required></div>' +
      '<button class="btn btn--gold btn--block" type="submit">تأكيد</button>' +
      '<p class="muted" style="margin:10px 0 0"><a href="#" id="rcLink" style="color:#f5d98a">فقدت التطبيق؟ استخدم كود استرداد</a></p>' +
      '<p class="muted" id="mfaMsg" style="margin-top:10px"></p></form></div>');
    var form = box.querySelector('#mfaForm'), inp = box.querySelector('#mfaCode'), msg = box.querySelector('#mfaMsg');
    var rl = box.querySelector('#rcLink');
    if (rl) rl.onclick = function (ev) {
      ev.preventDefault();
      var code = prompt('اكتب كود الاسترداد');
      if (!code) return;
      fetch(SB + '/rest/v1/rpc/admin_mfa_recovery_use', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: code }) })
        .then(function (r) { return r.json(); })
        .then(function (ok) { if (ok === true) { ses = null; try { localStorage.removeItem('hl-adm'); } catch (e) {} hideMfa(); showLogin('اتفك القفل بكود الاسترداد. سجّل دخولك وبعدين فعّل التحقق من جديد.'); } else { msg.textContent = 'الكود غلط أو مستخدم قبل كده.'; } })
        .catch(function () { msg.textContent = 'مش قادر أتحقق دلوقتي.'; });
    };
    setTimeout(function () { inp.focus(); }, 60);
    form.onsubmit = function (ev) {
      ev.preventDefault();
      var btn = form.querySelector('button'); btn.disabled = true;
      api('/auth/v1/factors/' + f.id + '/challenge', { method: 'POST', token: tok, body: {} })
        .then(function (c) {
          return api('/auth/v1/factors/' + f.id + '/verify', { method: 'POST', token: tok, body: { challenge_id: c.id, code: inp.value.trim() } });
        })
        .then(function (j) {
          if (!j || !j.access_token) throw new Error('no session');
          save(j); logLogin((ses && ses.email) || '', true, 'admin-2fa');
          hideMfa(); MFA_NEEDED = false; showPanel(); route();
        })
        .catch(function () { btn.disabled = false; msg.textContent = 'الكود غلط أو انتهت صلاحيته.'; });
    };
  }

  function showRecoveryCodes() {
    token().then(function (tok) {
      return api('/rest/v1/rpc/admin_mfa_recovery_issue', { method: 'POST', token: tok, body: {} });
    }).then(function (codes) {
      var list = (codes || []).join('\n');
      var box = mfaPanel('<div class="adm-card"><h1 style="font-size:20px;margin:0 0 6px">أكواد الاسترداد</h1>' +
        '<p class="muted">احفظ الأكواد دي في مكان آمن. كل كود يشتغل مرة واحدة، وبيفك القفل لو فقدت تطبيق المصادقة.</p>' +
        '<pre id="rcList" style="direction:ltr;text-align:left;font-family:ui-monospace,Menlo,Consolas,monospace;font-size:14px;line-height:1.9;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.14);border-radius:10px;padding:10px;overflow:auto;white-space:pre-wrap"></pre>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn--ghost btn--sm" type="button" id="rcCopy">نسخ الأكواد</button>' +
        '<a class="btn btn--ghost btn--sm" id="rcDl" download="hl-recovery-codes.txt">تنزيل ملف</a></div>' +
        '<button class="btn btn--gold btn--block" type="button" id="rcDone" style="margin-top:10px">حفظتهم — تمام</button></div>');
      box.querySelector('#rcList').textContent = list;
      box.querySelector('#rcDl').href = 'data:text/plain;charset=utf-8,' + encodeURIComponent('Hassan Labib Digital Services — admin recovery codes\n\n' + list + '\n');
      box.querySelector('#rcCopy').onclick = function () {
        var b = box.querySelector('#rcCopy');
        var ok = function () { b.textContent = 'اتنسخ ✓'; setTimeout(function () { b.textContent = 'نسخ الأكواد'; }, 1800); };
        try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(list).then(ok, function () {});
              else { var r = document.createRange(); r.selectNodeContents(box.querySelector('#rcList')); var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r); document.execCommand('copy'); ok(); } } catch (e) {}
      };
      box.querySelector('#rcDone').onclick = function () { MFA_NEEDED = false; hideMfa(); showPanel(); route(); };
    }).catch(function () { MFA_NEEDED = false; hideMfa(); showPanel(); route(); });
  }

  function enrollMfa() {
    token().then(function (tok) {
      return api('/auth/v1/factors', { method: 'POST', token: tok, body: { factor_type: 'totp', friendly_name: 'Admin ' + Date.now(), issuer: 'Hassan Labib Digital' } });
    }).then(function (r) {
      var t = (r && r.totp) || {};
      var issuer = '', account = '';
      try {
        var m = String(t.uri || '').match(/^otpauth:\/\/totp\/([^?]*)/i);
        if (m) { var lbl = decodeURIComponent(m[1]); var parts = lbl.split(':'); account = parts.pop() || ''; issuer = parts.join(':') || ''; }
      } catch (e) {}
      var keyGroups = String(t.secret || '').replace(/\s+/g, '').match(/.{1,4}/g) || [];
      var box = mfaPanel('<div class="adm-card"><h1 style="font-size:20px;margin:0 0 6px">تفعيل التحقق بخطوتين</h1>' +
        '<p class="muted">امسح الكود بتطبيق Google Authenticator أو أي تطبيق مصادقة، وبعدين اكتب الكود اللي هيظهر.</p>' +
        '<div id="qrBox" style="display:flex;justify-content:center;margin:10px 0"></div>'
        (t.secret ?
          '<div style="margin:10px 0 4px;padding:10px 12px;border:1px solid rgba(245,185,50,.45);border-radius:10px;background:rgba(245,185,50,.06)">' +
            '<div style="font-size:12px;color:#9fb0d0;margin-bottom:4px">النوع: TOTP (تطبيق مصادقة)' + (issuer ? ' · الجهة: ' + issuer : '') + (account ? ' · الحساب: ' + account : '') + '</div>' +
            '<div id="mfaSecret" dir="ltr" style="font-family:ui-monospace,Menlo,Consolas,monospace;font-size:15px;letter-spacing:.5px;line-height:1.7;word-break:break-all;-webkit-user-select:all;user-select:all">' + keyGroups.join(' ') + '</div>' +
            '<button class="btn btn--ghost btn--sm" type="button" id="copySecret" style="margin-top:8px">نسخ المفتاح</button>' +
          '</div>' +
          '<p class="muted" style="margin:0 0 10px">لو بتفتح من الموبايل، استخدم إدخال المفتاح يدويًا في التطبيق.</p>' : '') +
        '<form id="enrForm"><div class="adm-field"><label for="enrCode">الكود</label>' +
        '<input class="adm-inp" id="enrCode" inputmode="numeric" maxlength="6" dir="ltr" required></div>' +
        '<button class="btn btn--gold btn--block" type="submit">تفعيل</button>' +
        '<button class="btn btn--ghost btn--block" type="button" id="enrSkip" style="margin-top:8px">بعدين</button>' +
        '<p class="muted" id="enrMsg" style="margin-top:10px"></p></form></div>');
      var qb = box.querySelector('#qrBox');
      if (qb && t.qr_code) { var qi = document.createElement('img'); qi.alt = 'QR'; qi.width = 190; qi.height = 190; qi.style.cssText = 'background:#fff;padding:8px;border-radius:10px;display:block'; qi.src = t.qr_code; qb.appendChild(qi); }
      var form = box.querySelector('#enrForm'), inp = box.querySelector('#enrCode'), msg = box.querySelector('#enrMsg');
      box.querySelector('#enrSkip').onclick = function () { hideMfa(); showPanel(); route(); };
      var cb = box.querySelector('#copySecret');
      if (cb) cb.onclick = function () {
        var txt = String(t.secret || '');
        var done = function () { cb.textContent = 'اتنسخ ✓'; setTimeout(function () { cb.textContent = 'نسخ المفتاح'; }, 1800); };
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () {});
          else {
            var r = document.createRange(); r.selectNodeContents(box.querySelector('#mfaSecret'));
            var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
            document.execCommand('copy'); done();
          }
        } catch (e) {}
      };
      form.onsubmit = function (ev) {
        ev.preventDefault();
        var btn = form.querySelector('button[type=submit]'); btn.disabled = true;
        token().then(function (tok) {
          return api('/auth/v1/factors/' + r.id + '/challenge', { method: 'POST', token: tok, body: {} })
            .then(function (c) {
              return api('/auth/v1/factors/' + r.id + '/verify', { method: 'POST', token: tok, body: { challenge_id: c.id, code: inp.value.trim() } });
            });
        }).then(function (j) {
          if (j && j.access_token) save(j);
          showRecoveryCodes();
        }).catch(function () { btn.disabled = false; msg.textContent = 'الكود غلط. جرّب الكود اللي في التطبيق دلوقتي.'; });
      };
      setTimeout(function () { inp.focus(); }, 60);
    }).catch(function () {
      hideMfa(); showPanel(); route();
      alert('مش قادر أبدأ تفعيل التحقق بخطوتين.');
    });
  }

  function afterAuth(tok) {
    return myFactors(tok).then(function (fs) {
      var v = (fs || []).filter(function (f) { return f.status === 'verified' && f.factor_type === 'totp'; });
      if (v.length && jwtAal(tok) !== 'aal2') { askCode(v[0], tok); return; }
      MFA_NEEDED = v.length === 0;
      hideMfa(); showPanel(); route();
    }).catch(function () { hideMfa(); showPanel(); route(); });
  }

  function mfaButton() {
    var foot = document.querySelector('.adm-side__foot');
    if (!foot || document.getElementById('mfaStart')) return;
    var b = el('button', 'btn btn--ghost btn--sm', (MFA_NEEDED ? '🔐 فعّل التحقق بخطوتين' : '🔑 أكواد الاسترداد'));
    b.type = 'button'; b.id = 'mfaStart';
    b.onclick = MFA_NEEDED ? enrollMfa : showRecoveryCodes;
    foot.insertBefore(b, foot.firstChild);
  }

  /* ---------- boot ---------- */
  $('loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var b = e.target.querySelector('button[type=submit]');
    b.disabled = true;
    var mail = $('a-email').value.trim();
    api('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: mail, password: $('a-pass').value } })
      .then(function (j) { save(j); logLogin(mail, true, 'admin'); return afterAuth(j.access_token); })
      .catch(function (x) {
        b.disabled = false;
        logLogin(mail, false, 'admin');
        $('loginMsg').textContent = x.status === 400 ? 'الإيميل أو الباسورد غلط.' : ('مشكلة: ' + x.message);
      });
  });
  $('logout').addEventListener('click', function () {
    ses = null; try { localStorage.removeItem('hl-adm'); } catch (e) {}
    showLogin('');
  });
  $('refresh').addEventListener('click', route);
  window.addEventListener('hashchange', route);
  $('drawer').addEventListener('click', function (e) { if (e.target === $('drawer')) $('drawer').classList.remove('is-on'); });

  if (ses && ses.at) {
    token().then(afterAuth).catch(function () { showLogin(''); });
  } else { showLogin(''); }
})();
