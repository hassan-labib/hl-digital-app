/* HL admin — bot ratings tab. Loads admin_bot_ratings() with the signed-in session. */
(function () {
  "use strict";
  var SB = "https://kvlrbnmquhufyeqswflz.supabase.co";
  var KEY = "sb_publishable_y7lwQT0dVgXr_h2LGcKhAQ_DuuJavvo";
  var nav = document.getElementById("nav");
  var view = document.getElementById("view");
  if (!nav || !view) return;
  if (document.getElementById("nav-ratings")) return;
  var a = document.createElement("a");
  a.href = "#ratings"; a.id = "nav-ratings"; a.setAttribute("data-sec", "ratings");
  a.textContent = "\u2b50 التقييمات";
  nav.appendChild(a);
  function token() {
    try {
      var raw = localStorage.getItem("sb-kvlrbnmquhufyeqswflz-auth-token");
      if (!raw) return "";
      var d = JSON.parse(raw);
      return d.access_token || (d.currentSession && d.currentSession.access_token) || "";
    } catch (e) { return ""; }
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function stars(n) { n = Math.max(0, Math.min(5, Number(n) || 0)); return "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n); }
  function render(rows, err) {
    var t = document.getElementById("secTitle"); if (t) t.textContent = "تقييمات البوت";
    var s = document.getElementById("secSub"); if (s) s.textContent = rows ? rows.length + " تقييم" : "";
    if (err) { view.innerHTML = '<p class="muted">تعذر تحميل التقييمات: ' + esc(err) + "</p>"; return; }
    if (!rows || !rows.length) { view.innerHTML = '<p class="muted">مفيش تقييمات لسه.</p>'; return; }
    var avg = rows.reduce(function (x, r) { return x + (Number(r.stars) || 0); }, 0) / rows.length;
    var h = '<div class="adm-card" style="padding:14px;margin-bottom:12px"><b>المتوسط: ' + avg.toFixed(1) + " / 5</b> — " + rows.length + " تقييم</div>";
    h += '<div class="adm-card" style="padding:0;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px">';
    h += '<thead><tr style="text-align:right;background:rgba(255,255,255,.04)"><th style="padding:8px">التاريخ</th><th style="padding:8px">النجوم</th><th style="padding:8px">الاسم</th><th style="padding:8px">الموبايل</th><th style="padding:8px">الإيميل</th><th style="padding:8px">التعليق</th><th style="padding:8px">الخدمة</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      var d = r.created_at ? new Date(r.created_at).toLocaleString("ar-EG") : "";
      h += "<tr style=\"border-top:1px solid rgba(255,255,255,.07)\">" +
        '<td style="padding:8px;white-space:nowrap">' + esc(d) + "</td>" +
        '<td style="padding:8px;white-space:nowrap;color:#e7b64a">' + stars(r.stars) + "</td>" +
        '<td style="padding:8px">' + esc(r.name) + "</td>" +
        '<td style="padding:8px" dir="ltr">' + esc(r.phone) + "</td>" +
        '<td style="padding:8px" dir="ltr">' + esc(r.email) + "</td>" +
        '<td style="padding:8px;max-width:320px">' + esc(r.feedback) + "</td>" +
        '<td style="padding:8px">' + esc(r.service) + "</td></tr>";
    });
    h += "</tbody></table></div>";
    view.innerHTML = h;
  }
  function load() {
    view.innerHTML = '<p class="muted">بيحمّل…</p>';
    var tk = token();
    if (!tk) { render(null, "مفيش جلسة دخول — سجّل خروج ودخول تاني"); return; }
    fetch(SB + "/rest/v1/rpc/admin_bot_ratings", { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + tk }, body: "{}" })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (Array.isArray(d)) render(d); else render(null, (d && (d.message || d.error_description)) || "صلاحية غير كافية"); })
      .catch(function () { render(null, "مشكلة اتصال"); });
  }
  function active() { return (location.hash || "").replace("#", "") === "ratings"; }
  a.addEventListener("click", function (e) { e.preventDefault(); location.hash = "#ratings"; setTimeout(function () { if (active()) load(); }, 60); });
  window.addEventListener("hashchange", function () { if (active()) setTimeout(load, 60); });
  if (active()) setTimeout(load, 400);
})();
