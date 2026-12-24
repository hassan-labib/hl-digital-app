/* Direct-sale books page (/buy/ and /ar/buy/).
   Everything that changes often lives in SHOP: the price, the payment numbers
   and the business WhatsApp. Both pages read this one file, so the price is
   written once and the two pages and every WhatsApp message follow it. */
(function () {
  "use strict";

  var SHOP = {
    priceEgp: 99,              /* ← the price: change it here only */
    whatsapp: "201222462332",  /* business WhatsApp, wa.me format */
    vodafoneCash: "01080898165",
    instapay: "01080898165",
    exclude: ["iqcwT"]         /* hidden store products: never offered for sale */
  };

  var ARABIC = /[\u0600-\u06FF]/;
  var CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  var SECTIONS = {
    ar: [
      ["stories", "قصص الأطفال", "قصص قصيرة محورها قيمة، بعربي واضح."],
      ["color", "كتب التلوين", "رسومات كبيرة وواضحة للأطفال."],
      ["tota", "حكايات توتا", "قصص وكتاب تلوين بشخصية توتا."],
      ["work", "كتب تعليمية وعملية", "أدلة قصيرة عن الشغل والمذاكرة والإنتاجية."]
    ],
    en: [
      ["stories", "Children's stories", "Short stories with a value at the centre."],
      ["color", "Colouring books", "Big, clear drawings for young children."],
      ["tota", "Tota's tales", "Tota stories and colouring books."],
      ["work", "Educational and practical guides", "Short guides on work, study and productivity."]
    ]
  };

  var TEXT = {
    ar: {
      price: function (n) { return arabicDigits(String(n)) + " جنيه"; },
      priceInMessage: function (n) { return n + " جنيه"; },
      order: "اطلب على واتساب",
      panelTitle: "كود أوردرك",
      panelHint: "الكود ده بيمشي مع رسالتك عشان نعرف مين دفع. لو واتساب مفتحش لوحده، اضغط الزرار اللي تحت.",
      open: "افتح واتساب",
      copyCode: "انسخ الكود",
      copyNumber: "انسخ",
      copied: "اتنسخ ✓",
      loading: "الكتب بتتحمّل…",
      error: "قائمة الكتب مش بتتحمّل دلوقتي. افتح صفحة الكتب من هنا وكلّمنا على واتساب.",
      message: function (code, title, price) {
        return "مرحبًا، عايز أشتري كتاب من الموقع.\n" +
          "كود الأوردر: " + code + "\n" +
          "الكتاب: " + title + "\n" +
          "السعر: " + price + "\n" +
          "هبعت صورة التحويل والإيميل اللي عايز الكتاب عليه.";
      }
    },
    en: {
      price: function (n) { return "EGP " + n; },
      priceInMessage: function (n) { return "EGP " + n; },
      order: "Order on WhatsApp",
      panelTitle: "Your order code",
      panelHint: "This code goes with your message so we can match your payment. If WhatsApp did not open, use the button below.",
      open: "Open WhatsApp",
      copyCode: "Copy the code",
      copyNumber: "Copy",
      copied: "Copied ✓",
      loading: "Loading the books…",
      error: "The book list is not loading right now. Open the books page here and message us on WhatsApp.",
      message: function (code, title, price) {
        return "Hi, I would like to buy a book from the website.\n" +
          "Order code: " + code + "\n" +
          "Book: " + title + "\n" +
          "Price: " + price + "\n" +
          "I will send the transfer screenshot and the email to deliver the book to.";
      }
    }
  };

  function arabicDigits(s) {
    return s.replace(/[0-9]/g, function (d) { return AR_DIGITS[+d]; });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function newCode() {
    var out = "", i, buf;
    if (window.crypto && window.crypto.getRandomValues) {
      buf = new Uint8Array(4);
      window.crypto.getRandomValues(buf);
      for (i = 0; i < 4; i++) out += CODE_CHARS[buf[i] % CODE_CHARS.length];
    } else {
      for (i = 0; i < 4; i++) out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return "HL-BK-" + out;
  }

  /* One code per book per browser session: clicking twice does not create a
     second order for the same buyer. */
  function codeFor(slug) {
    var key = "hl-buy-" + slug, code = null;
    try { code = window.sessionStorage.getItem(key); } catch (e) {}
    if (!code) {
      code = newCode();
      try { window.sessionStorage.setItem(key, code); } catch (e) {}
    }
    return code;
  }

  function waUrl(text) {
    return "https://wa.me/" + SHOP.whatsapp + "?text=" + encodeURIComponent(text);
  }

  function slugOf(entry) {
    if (entry.cover) return String(entry.cover).replace(/\.[^.]+$/, "");
    return String(entry.url || "").replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop();
  }

  function langOf(entry) { return ARABIC.test(entry.title || "") ? "ar" : "en"; }

  function groupOf(entry) {
    var c = String(entry.category || "");
    return c.indexOf("tota") === 0 ? "tota" : c;
  }

  function cardHtml(entry, lang, root) {
    var slug = slugOf(entry);
    var title = entry.title || "";
    var cover = root + "books/covers/" + slug + ".jpg";
    return '<article class="card card--mini buy-card">' +
      '<div class="buy-cover"><img src="' + esc(cover) + '" alt="' + esc(title) + '" loading="lazy" width="720" height="1018"></div>' +
      '<h3 class="buy-title">' + esc(title) + "</h3>" +
      '<p class="buy-sub">' + esc(entry.subtitle || "") + "</p>" +
      '<div class="buy-foot"><span class="buy-price">' + esc(TEXT[lang].price(SHOP.priceEgp)) + "</span>" +
      '<button type="button" class="btn btn--wa btn--sm" data-buy data-slug="' + esc(slug) +
      '" data-title="' + esc(title) + '">' + esc(TEXT[lang].order) + "</button></div>" +
      "</article>";
  }

  function paint(box, lang, root, list) {
    var usable = list.filter(function (e) {
      return e && e.title && SHOP.exclude.indexOf(slugOf(e)) === -1 && langOf(e) === lang;
    });
    if (!usable.length) {
      box.innerHTML = '<p class="note">' + esc(TEXT[lang].error) + "</p>";
      return;
    }
    var html = "";
    SECTIONS[lang].forEach(function (sec) {
      var items = usable.filter(function (e) { return groupOf(e) === sec[0]; });
      if (!items.length) return;
      html += '<h2 class="buy-sec">' + esc(sec[1]) + "</h2>" +
        '<p class="note buy-sec__lead">' + esc(sec[2]) + "</p>" +
        '<div class="grid grid--3 buy-grid">' +
        items.map(function (e) { return cardHtml(e, lang, root); }).join("") +
        "</div>";
    });
    box.innerHTML = html;
  }

  function copyText(text, btn, doneLabel) {
    var done = function () {
      if (!btn) return;
      var old = btn.getAttribute("data-label") || btn.textContent;
      btn.setAttribute("data-label", old);
      btn.textContent = doneLabel;
      window.setTimeout(function () { btn.textContent = old; }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () {});
    } else {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  function showPanel(lang, code, url) {
    var panel = document.getElementById("order-panel");
    if (!panel) return;
    var t = TEXT[lang];
    panel.innerHTML =
      '<p class="order-panel__label">' + esc(t.panelTitle) + "</p>" +
      '<p class="order-panel__code"><b id="order-code-value">' + esc(code) + "</b>" +
      '<button type="button" class="btn btn--ghost btn--sm" data-copy-code="' + esc(code) + '">' + esc(t.copyCode) + "</button></p>" +
      '<p class="note">' + esc(t.panelHint) + "</p>" +
      '<a class="btn btn--wa btn--sm" id="order-open" href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(t.open) + "</a>";
    panel.hidden = false;
    if (panel.scrollIntoView) panel.scrollIntoView({ block: "nearest" });
  }

  function boot() {
    var box = document.getElementById("buy-books");
    if (!box) return;

    var lang = box.getAttribute("data-lang") === "ar" ? "ar" : "en";
    var root = box.getAttribute("data-root") || "../";
    var t = TEXT[lang];

    [].forEach.call(document.querySelectorAll("[data-price]"), function (n) {
      n.textContent = t.price(SHOP.priceEgp);
    });

    document.addEventListener("click", function (ev) {
      var copyBtn = ev.target.closest ? ev.target.closest("[data-copy]") : null;
      if (copyBtn) {
        copyText(copyBtn.getAttribute("data-copy"), copyBtn, t.copied);
        return;
      }
      var codeBtn = ev.target.closest ? ev.target.closest("[data-copy-code]") : null;
      if (codeBtn) {
        copyText(codeBtn.getAttribute("data-copy-code"), codeBtn, t.copied);
        return;
      }
      var buyBtn = ev.target.closest ? ev.target.closest("[data-buy]") : null;
      if (!buyBtn) return;
      var code = codeFor(buyBtn.getAttribute("data-slug"));
      var title = buyBtn.getAttribute("data-title");
      var url = waUrl(t.message(code, title, t.priceInMessage(SHOP.priceEgp)));
      showPanel(lang, code, url);
      window.open(url, "_blank", "noopener");
    });

    if (!box.getAttribute("data-loaded")) {
      box.innerHTML = '<p class="note">' + esc(t.loading) + "</p>";
      fetch(root + "books/catalog.json", { cache: "no-store" })
        .then(function (r) {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then(function (list) {
          box.setAttribute("data-loaded", "1");
          paint(box, lang, root, Array.isArray(list) ? list : []);
        })
        .catch(function () {
          box.innerHTML = '<p class="note">' + esc(t.error) + "</p>";
        });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* Exposed so the page logic can be tested without a browser. */
  window.HLBuy = {
    newCode: newCode,
    waUrl: waUrl,
    slugOf: slugOf,
    langOf: langOf,
    groupOf: groupOf,
    SHOP: SHOP,
    message: function (lang, code, title) { return TEXT[lang].message(code, title, TEXT[lang].priceInMessage(SHOP.priceEgp)); }
  };
})();
