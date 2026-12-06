(function () {
  "use strict";

  var LANGS = ["en", "pt-BR", "es"];
  var DEFAULT_LANG = "en";
  var htmlEl = document.documentElement;
  var dict = null;

  function t(key) {
    var val = key.split(".").reduce(function (o, k) {
      return o && o[k];
    }, dict);
    return typeof val === "string" ? val : null;
  }

  /* Theme: the inline script in <head> already set data-theme before paint. */
  function currentTheme() {
    return htmlEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function syncThemeButton() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var key = currentTheme() === "dark" ? "header.themeToLight" : "header.themeToDark";
    var fallback = currentTheme() === "dark" ? "Switch to light theme" : "Switch to dark theme";
    var label = (dict && t(key)) || fallback;
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  }
  function setTheme(theme) {
    htmlEl.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {}
    syncThemeButton();
  }
  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }

  /* Header: transparent bar that becomes a glass pill after scrolling. */
  var topbar = document.getElementById("topbar");
  function onScroll() {
    if (topbar) topbar.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* i18n: fill [data-i18n] text and [data-i18n-attr="attr:key"] attributes. */
  function apply() {
    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      var val = t(nodes[i].getAttribute("data-i18n"));
      if (val !== null) nodes[i].textContent = val;
    }
    var attrNodes = document.querySelectorAll("[data-i18n-attr]");
    for (var j = 0; j < attrNodes.length; j++) {
      var pair = attrNodes[j].getAttribute("data-i18n-attr").split(":");
      var v = t(pair[1]);
      if (v !== null) attrNodes[j].setAttribute(pair[0], v);
    }
    var title = t("meta.title");
    if (title) document.title = title;
    var desc = t("meta.description");
    var metaDesc = document.querySelector('meta[name="description"]');
    if (desc && metaDesc) metaDesc.setAttribute("content", desc);
    var img = document.querySelector("#diagram img");
    var alt = t("arch.imgAlt");
    if (img && alt) img.setAttribute("alt", alt);
    var svg = document.querySelector("#diagram svg");
    if (svg && alt) {
      var titleEl = svg.querySelector("title");
      if (titleEl) titleEl.textContent = alt;
    }
    syncThemeButton();
  }

  var cache = {};
  function setLang(lang) {
    if (LANGS.indexOf(lang) === -1) lang = DEFAULT_LANG;
    htmlEl.setAttribute("lang", lang);
    try {
      localStorage.setItem("lang", lang);
    } catch (e) {}
    var btns = document.querySelectorAll(".lang-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-lang") === lang ? "true" : "false");
    }
    if (cache[lang]) {
      dict = cache[lang];
      apply();
      return;
    }
    fetch("/i18n/" + (lang === "pt-BR" ? "pt" : lang) + ".json")
      .then(function (r) {
        return r.json();
      })
      .then(function (d) {
        cache[lang] = d;
        dict = d;
        apply();
      })
      .catch(function () {});
  }
  var langBtns = document.querySelectorAll(".lang-btn");
  for (var i = 0; i < langBtns.length; i++) {
    langBtns[i].addEventListener("click", function () {
      setLang(this.getAttribute("data-lang"));
    });
  }

  /* Architecture diagram: inline the SVG so it follows the page theme. */
  function inlineDiagram() {
    var host = document.getElementById("diagram");
    var img = host && host.querySelector("img");
    if (!img || !window.fetch) return;
    fetch("/architecture.svg")
      .then(function (r) {
        return r.text();
      })
      .then(function (src) {
        var doc = new DOMParser().parseFromString(src, "image/svg+xml");
        var svg = doc.documentElement;
        if (!svg || svg.nodeName.toLowerCase() !== "svg") return;
        svg.removeAttribute("width");
        svg.removeAttribute("height");
        svg.setAttribute("role", "img");
        var node = document.importNode(svg, true);
        var titleEl = node.querySelector("title");
        if (titleEl) titleEl.textContent = img.getAttribute("alt") || titleEl.textContent;
        host.replaceChild(node, img);
      })
      .catch(function () {});
  }

  /* Reveal on scroll, same rules as the rest of the family: threshold 0 with no negative margin,
     elements already on screen or above it shown right away, and everything shown without
     IntersectionObserver, under reduced motion, and before printing. Content stays visible without
     JS (see .js in CSS). */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    var showAll = function () {
      for (var i = 0; i < els.length; i++) els[i].classList.add("in");
    };
    window.addEventListener("beforeprint", showAll);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduced) {
      showAll();
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0 }
    );
    for (var j = 0; j < els.length; j++) {
      var r = els[j].getBoundingClientRect();
      if (r.bottom <= 0) {
        els[j].classList.add("no-transition", "in");
      } else if (r.top < window.innerHeight) {
        els[j].classList.add("in");
      } else {
        io.observe(els[j]);
      }
    }
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        for (var k = 0; k < els.length; k++) els[k].classList.remove("no-transition");
      });
    });
  }

  /* Boot: stored language, else the browser language, else English. */
  var initial = DEFAULT_LANG;
  try {
    var stored = localStorage.getItem("lang");
    if (stored && LANGS.indexOf(stored) !== -1) {
      initial = stored;
    } else {
      var nav = (navigator.language || "").toLowerCase();
      if (nav.indexOf("pt") === 0) initial = "pt-BR";
      else if (nav.indexOf("es") === 0) initial = "es";
    }
  } catch (e) {}
  setLang(initial);
  inlineDiagram();
  initReveal();
})();
