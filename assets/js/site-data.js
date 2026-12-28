/* Site data: services, content and settings edited from /admin/ and shown on the site. */
(function () {
  var SB = 'https://kvlrbnmquhufyeqswflz.supabase.co';
  var KEY = 'sb_publishable_y7lwQT0dVgXr_h2LGcKhAQ_DuuJavvo';
  var lang = (document.documentElement.lang || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  function get(t, q) {
    return fetch(SB + '/rest/v1/' + t + '?' + q, { headers: { apikey: KEY } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  Promise.all([
    get('services', 'select=*&active=eq.true&order=sort.asc'),
    get('content_blocks', 'select=*'),
    get('site_settings', 'select=*')
  ]).then(function (res) {
    var svc = res[0] || [], blocks = {}, set = {};
    (res[1] || []).forEach(function (b) { blocks[b.key] = b; });
    (res[2] || []).forEach(function (s) { set[s.key] = s.value; });

    function txt(b, l) { return b ? (l === 'ar' ? b.value_ar : b.value_en) : ''; }

    if (svc.length) {
      svc.forEach(function (s) {
        if (!s.slug) return;
        var links = document.querySelectorAll('a[href*="/services/' + s.slug + '/"]');
        [].forEach.call(links, function (a) {
          var card = a.closest('.card');
          if (!card) return;
          var h = card.querySelector('h3'), p = card.querySelector('p');
          var t = s[lang === 'ar' ? 'title_ar' : 'title_en'];
          var d = s[lang === 'ar' ? 'desc_ar' : 'desc_en'];
          if (h && t) h.textContent = t;
          if (p && d) p.textContent = d;
        });
      });
    }

    if (set.whatsapp) {
      [].forEach.call(document.querySelectorAll('a[href^="https://wa.me/"]'), function (a) {
        a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + set.whatsapp);
      });
    }
    window.HL_SERVICES = svc;
    window.HL_SETTINGS = set;
    try {
      document.dispatchEvent(new CustomEvent('hl-data', { detail: { services: svc, settings: set, blocks: blocks } }));
    } catch (e) {}
  });
})();
