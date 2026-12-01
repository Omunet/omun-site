/* Leave-site menu.
   A click on a link to another host opens a small dropdown under that
   link: the destination domain, then Stay here / Continue to website.
   Same-site links, #anchors, mailto:, tel: and download links are left
   alone. The menu is delegated from document, so links added later
   (header icons, project tiles) are covered too. */
(function () {
  "use strict";

  if (document.getElementById("leave-root")) return;

  var COPY = {
    en: { stay: "Stay here", go: "Continue to website" },
    fr: { stay: "Rester ici", go: "Continuer vers le site" },
    es: { stay: "Quedarme aquí", go: "Ir al sitio web" },
    ca: { stay: "Quedar-me aquí", go: "Anar al lloc web" }
  };

  var open = false;
  var trigger = null;
  var root;
  var menu;
  var hostEl;
  var caret;
  var stayBtn;
  var goBtn;

  function labels() {
    var lang = (document.documentElement.lang || "en").toLowerCase().split("-")[0];
    return COPY[lang] || COPY.en;
  }

  function focusEl(el) {
    if (!el) return;
    try {
      el.focus({ preventScroll: true });
    } catch (e) {
      el.focus();
    }
  }

  function destination(link) {
    if (!link || link.hasAttribute("download")) return null;
    var raw = link.getAttribute("href");
    if (raw == null) return null;
    raw = raw.replace(/^\s+|\s+$/g, "");
    if (!raw || raw.charAt(0) === "#") return null;
    if (/^(mailto:|tel:)/i.test(raw)) return null;
    var url;
    try {
      url = new URL(raw, document.baseURI);
    } catch (e) {
      return null;
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.host === window.location.host) return null;
    return url;
  }

  function primaryClick(e) {
    return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  }

  function clearTrigger(link) {
    if (!link) return;
    link.removeAttribute("aria-expanded");
    link.removeAttribute("aria-haspopup");
    link.removeAttribute("aria-controls");
  }

  function close(restore) {
    var link = trigger;
    open = false;
    trigger = null;
    root.hidden = true;
    root.classList.remove("is-open");
    menu.style.maxHeight = "";
    clearTrigger(link);
    if (restore) focusEl(link);
  }

  function viewport() {
    return {
      w: document.documentElement.clientWidth || window.innerWidth,
      h: window.innerHeight
    };
  }

  function place(allowScroll) {
    if (!trigger || !trigger.isConnected) return false;
    var rect = trigger.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    var box = viewport();
    if (rect.bottom <= 0 || rect.top >= box.h || rect.right <= 0 || rect.left >= box.w) return false;

    var pad = 8;
    var gap = 9;
    menu.style.maxHeight = "";

    var width = root.offsetWidth;
    var height = root.offsetHeight;
    /* Opening near the bottom: scroll just enough that the menu can
       drop down under the link and still fit on screen. */
    if (allowScroll) {
      var deficit = rect.bottom + gap + height + pad - box.h;
      if (deficit > 1) {
        var html = document.documentElement;
        var prevScroll = html.style.scrollBehavior;
        html.style.scrollBehavior = "auto";
        var y = window.scrollY || window.pageYOffset || 0;
        var maxScroll = Math.max(0, html.scrollHeight - box.h);
        var delta = Math.min(deficit, Math.max(0, maxScroll - y));
        if (delta > 1) window.scrollBy(0, delta);
        html.style.scrollBehavior = prevScroll;
        rect = trigger.getBoundingClientRect();
      }
    }

    var left = rect.left;
    if (left + width > box.w - pad) left = box.w - pad - width;
    if (left < pad) left = pad;

    var top = rect.bottom + gap;
    if (top + height > box.h - pad) top = Math.max(pad, box.h - pad - height);
    if (height > box.h - pad * 2) {
      menu.style.maxHeight = Math.max(44, box.h - pad * 2 - (height - menu.offsetHeight)) + "px";
    }

    root.style.top = Math.round(top) + "px";
    root.style.left = Math.round(left) + "px";

    var mid = rect.left + rect.width / 2;
    var caretX = mid - left - 6;
    var limit = Math.max(14, root.offsetWidth - 22);
    if (caretX < 14) caretX = 14;
    if (caretX > limit) caretX = limit;
    caret.style.left = Math.round(caretX) + "px";
    return true;
  }

  function openAt(link, url) {
    if (trigger && trigger !== link) clearTrigger(trigger);
    trigger = link;
    link.setAttribute("aria-expanded", "true");
    link.setAttribute("aria-haspopup", "menu");
    link.setAttribute("aria-controls", "leave-menu");

    var copy = labels();
    stayBtn.textContent = copy.stay;
    goBtn.textContent = copy.go;
    hostEl.textContent = url.hostname;

    root.hidden = false;
    root.classList.remove("is-open");
    if (!place(true)) {
      close(false);
      return false;
    }
    void root.offsetWidth;
    root.classList.add("is-open");
    open = true;
    focusEl(stayBtn);
    return true;
  }

  function follow(link) {
    var href = link.href;
    var target = link.getAttribute("target");
    if (!target || target === "_self") {
      window.location.assign(href);
      return;
    }
    if (target === "_top") {
      window.top.location.assign(href);
      return;
    }
    if (target === "_parent") {
      window.parent.location.assign(href);
      return;
    }
    var rel = (link.getAttribute("rel") || "").toLowerCase();
    var features = [];
    if (target === "_blank" || rel.indexOf("noopener") !== -1 || rel.indexOf("noreferrer") !== -1) {
      features.push("noopener");
    }
    if (rel.indexOf("noreferrer") !== -1) features.push("noreferrer");
    var opened = window.open(href, target, features.join(","));
    if (opened && features.indexOf("noopener") !== -1) {
      try { opened.opener = null; } catch (err) {}
    }
  }

  function items() {
    return [stayBtn, goBtn];
  }

  function shown(el) {
    if (el.closest("[hidden]")) return false;
    var cs = window.getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden";
  }

  function tabbables() {
    var sel = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]';
    var all = document.querySelectorAll(sel);
    var list = [];
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (root.contains(el)) continue;
      if (el.tabIndex < 0) continue;
      if (!shown(el)) continue;
      list.push(el);
    }
    return list;
  }

  function onClick(e) {
    if (root.contains(e.target)) {
      if (!primaryClick(e)) return;
      var item = e.target.closest("[data-leave]");
      if (!item) return;
      var current = trigger;
      if (item.getAttribute("data-leave") === "go") {
        close(false);
        if (current) follow(current);
      } else {
        close(false);
        focusEl(current);
      }
      return;
    }

    var link = e.target.closest ? e.target.closest("a") : null;
    if (link && primaryClick(e)) {
      var dest = destination(link);
      if (dest) {
        e.preventDefault();
        if (open && trigger === link) close(true);
        else openAt(link, dest);
        return;
      }
    }

    if (open) close(false);
  }

  function onKey(e) {
    if (!open) return;
    var list = items();
    var index = list.indexOf(document.activeElement);

    if (e.key === "Escape") {
      e.preventDefault();
      var link = trigger;
      close(false);
      focusEl(link);
      return;
    }

    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Home" || e.key === "End") {
      var inMenu = index !== -1 || document.activeElement === trigger;
      if (!inMenu) return;
      e.preventDefault();
      if (e.key === "Home" || (e.key === "ArrowDown" && index === -1)) {
        focusEl(list[0]);
      } else if (e.key === "End" || (e.key === "ArrowUp" && index === -1)) {
        focusEl(list[list.length - 1]);
      } else if (e.key === "ArrowDown") {
        focusEl(list[(index + 1) % list.length]);
      } else {
        focusEl(list[(index - 1 + list.length) % list.length]);
      }
      return;
    }

    if (e.key !== "Tab") return;
    if (document.activeElement !== trigger && !root.contains(document.activeElement)) return;
    var from = trigger;
    var forward = !e.shiftKey;
    var order = tabbables();
    var at = order.indexOf(from);
    var next = at === -1 ? null : order[at + (forward ? 1 : -1)];
    if (!next) return;
    e.preventDefault();
    close(false);
    focusEl(next);
  }

  function onMove() {
    if (!open) return;
    if (!place()) close(false);
  }

  function build() {
    root = document.createElement("div");
    root.id = "leave-root";
    root.className = "leave-root";
    root.hidden = true;

    caret = document.createElement("span");
    caret.className = "leave-caret";
    caret.setAttribute("aria-hidden", "true");

    hostEl = document.createElement("p");
    hostEl.id = "leave-host";
    hostEl.className = "leave-host";

    menu = document.createElement("div");
    menu.id = "leave-menu";
    menu.className = "leave-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-orientation", "vertical");
    menu.setAttribute("aria-labelledby", "leave-host");

    stayBtn = document.createElement("button");
    stayBtn.type = "button";
    stayBtn.className = "leave-item";
    stayBtn.setAttribute("role", "menuitem");
    stayBtn.tabIndex = -1;
    stayBtn.setAttribute("data-leave", "stay");

    goBtn = document.createElement("button");
    goBtn.type = "button";
    goBtn.className = "leave-item";
    goBtn.setAttribute("role", "menuitem");
    goBtn.tabIndex = -1;
    goBtn.setAttribute("data-leave", "go");

    menu.appendChild(stayBtn);
    menu.appendChild(goBtn);
    root.appendChild(caret);
    root.appendChild(hostEl);
    root.appendChild(menu);
    document.body.appendChild(root);
  }

  function init() {
    build();
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", onMove);
      window.visualViewport.addEventListener("scroll", onMove);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
