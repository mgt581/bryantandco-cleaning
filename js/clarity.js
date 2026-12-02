// Microsoft Clarity heatmaps and session replays, only after the visitor taps "Allow".
// Everything people type (form fields) is masked so it is never recorded.
(function () {
  "use strict";
  var PROJECT_ID = "zmiayrvloe"; // Clarity project "Bryant & Co Cleaning"
  var KEY = "bc_analytics_consent";
  var loaded = false;

  function get() { try { return localStorage.getItem(KEY); } catch (_) { return null; } }
  function set(value) { try { localStorage.setItem(KEY, value); } catch (_) {} }

  function maskTyping(root) {
    if (!root || !root.querySelectorAll) return;
    var nodes = root.querySelectorAll("input, textarea, select, [contenteditable]");
    for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute("data-clarity-mask", "True");
  }

  function load() {
    if (loaded) return;
    loaded = true;
    maskTyping(document);
    if (window.MutationObserver) {
      new MutationObserver(function (list) {
        for (var i = 0; i < list.length; i++) {
          for (var j = 0; j < list[i].addedNodes.length; j++) {
            var n = list[i].addedNodes[j];
            if (n.nodeType !== 1) continue;
            if (/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName) || n.isContentEditable) n.setAttribute("data-clarity-mask", "True");
            maskTyping(n);
          }
        }
      }).observe(document.documentElement, { childList: true, subtree: true });
    }
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", PROJECT_ID);
    window.clarity("consent");
  }

  // Lets the privacy page offer "change my choice".
  window.bcResetAnalyticsConsent = function () {
    try { localStorage.removeItem(KEY); } catch (_) {}
    location.reload();
  };

  function showPrompt() {
    if (document.getElementById("bc-analytics")) return;
    var css = document.createElement("style");
    css.textContent =
      "#bc-analytics{position:fixed;left:16px;right:16px;bottom:16px;z-index:2147482999;max-width:560px;margin:0 auto;" +
      "background:#fff;color:#1A1A2E;border:2px solid #1B3A6B;border-radius:14px;padding:16px 18px;" +
      "box-shadow:0 18px 50px rgba(18,40,80,.25);font:15px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif}" +
      "#bc-analytics p{margin:0 0 12px}#bc-analytics a{color:#1B3A6B;text-decoration:underline}" +
      "#bc-analytics .row{display:flex;gap:10px;flex-wrap:wrap}" +
      "#bc-analytics button{flex:1;min-width:120px;padding:11px 14px;border-radius:10px;font:inherit;font-weight:700;cursor:pointer}" +
      "#bc-analytics .yes{background:#1B3A6B;color:#fff;border:2px solid #1B3A6B}" +
      "#bc-analytics .no{background:#fff;color:#1B3A6B;border:2px solid #E4E9F0}";
    document.head.appendChild(css);
    var box = document.createElement("div");
    box.id = "bc-analytics";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Help improve our website");
    box.innerHTML =
      "<p><strong>Help us improve our website?</strong> We'd like to see where visitors click and scroll (using Microsoft Clarity cookies) " +
      "so we can make it easier to use. We never record what you type. <a href=\"/privacy#analytics\">Learn more</a></p>" +
      '<div class="row"><button type="button" class="no">No thanks</button>' +
      '<button type="button" class="yes">Allow</button></div>';
    document.body.appendChild(box);
    box.querySelector(".yes").addEventListener("click", function () { set("granted"); box.remove(); load(); });
    box.querySelector(".no").addEventListener("click", function () { set("denied"); box.remove(); });
  }

  var choice = get();
  var start = function () { if (choice === "granted") load(); else if (choice !== "denied") setTimeout(showPrompt, 800); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
