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
    function block(key) {
      var b = blocks[key];
      if (!b) return '';
      return (txt(b, lang) || '').trim();
    }
    /* Text from the panel replaces the node's content; *word* becomes <em>, the rest stays plain
       text so no markup from the dashboard can break the layout. */
    function put(node, text) {
      if (!node || !text) return;
      node.textContent = '';
      String(text).split(/(\*[^*]+\*)/).forEach(function (part) {
        if (!part) return;
        if (part.length > 2 && part.charAt(0) === '*' && part.charAt(part.length - 1) === '*') {
          var em = document.createElement('em');
          em.textContent = part.slice(1, -1);
          node.appendChild(em);
        } else {
          node.appendChild(document.createTextNode(part));
        }
      });
    }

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

    /* Marked text blocks: any element carrying data-hl-block="<key>". */
    [].forEach.call(document.querySelectorAll('[data-hl-block]'), function (node) {
      put(node, block(node.getAttribute('data-hl-block')));
    });

    /* Home page sections. Guarded by path so the same selectors never touch
       the inner pages that reuse the .hero / .head classes. */
    var path = location.pathname.replace(/index\.html$/, '');
    if (path === '/' || path === '/ar/') {
      var hero = document.querySelector('#main .hero');
      if (hero) {
        put(hero.querySelector('h1'), block('home_hero_title'));
        put(hero.querySelector('.hero__lead'), block('home_hero_lead'));
      }
      var services = document.querySelector('#main #services');
      if (services) {
        put(services.querySelector('.head h2'), block('home_services_title'));
        put(services.querySelector('.head p:not(.eyebrow)'), block('home_services_lead'));
      }
      var faq = document.querySelector('#main #faq .faq__list');
      if (faq) {
        var items = faq.querySelectorAll('details');
        [[0, 'faq_1_q', 'faq_1_a'], [1, 'faq_2_q', 'faq_2_a']].forEach(function (m) {
          var d = items[m[0]];
          if (!d) return;
          put(d.querySelector('summary'), block(m[1]));
          put(d.querySelector('p'), block(m[2]));
        });
      }
    }

    /* Footer tagline + bottom note: same markup on every page, so no per-page attributes. */
    var grid = document.querySelector('.site-footer .footer__grid');
    if (grid) {
      var tag = grid.querySelector('div:first-child > p.muted');
      put(tag, block('footer_tagline'));
    }
    var note = document.querySelector('.site-footer .footer__bottom span:last-child');
    if (note && (set.footer_note || '').trim()) note.textContent = set.footer_note.trim();

    /* Social links: only rewritten when the panel holds a value, so empty fields leave the page alone. */
    var social = { youtube: 'youtube.com', facebook: 'facebook.com', instagram: 'instagram.com', tiktok: 'tiktok.com' };
    Object.keys(social).forEach(function (k) {
      var v = (set[k] || '').trim();
      if (!v) return;
      [].forEach.call(document.querySelectorAll('.site-footer a[href*="' + social[k] + '"]'), function (a) { a.href = v; });
    });
    if ((set.email || '').trim()) {
      [].forEach.call(document.querySelectorAll('a[href^="mailto:"]'), function (a) {
        a.href = 'mailto:' + set.email.trim();
      });
    }
    if ((set.phone || '').trim()) {
      [].forEach.call(document.querySelectorAll('a[href^="tel:"]'), function (a) {
        a.href = 'tel:' + set.phone.replace(/[^\d+]/g, '');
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
  })();
})();
