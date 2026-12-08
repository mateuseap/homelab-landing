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

  /* Theme, header and reveal come from Halora (loaded before this file). The inline script in <head>
     already set data-theme before paint; the theme key stays "theme". */
  var Halora = window.Halora;

  function setupTheme() {
    if (!Halora) return;
    Halora.theme.initTheme({
      storageKey: "theme",
      labels: {
        toLight: (dict && t("header.themeToLight")) || "Switch to light theme",
        toDark: (dict && t("header.themeToDark")) || "Switch to dark theme",
      },
    });
  }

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
    setupTheme();
    setupHeader();
  }

  /* Header: scroll state and the phone menu. The menu reads its labels when wired, so wire it again
     after every language change with the translated open and close labels. */
  var offHeader = null;
  function setupHeader() {
    if (!Halora) return;
    var btn = document.querySelector("[data-ha-header-menu]");
    if (btn) {
      var open = dict && t("nav.menuOpen");
      var close = dict && t("nav.menuClose");
      if (open) btn.setAttribute("data-label-open", open);
      if (close) btn.setAttribute("data-label-close", close);
    }
    if (offHeader) offHeader();
    offHeader = Halora.header.initHeader({ selector: "#topbar" });
  }

  var cache = {};
  function setLang(lang) {
    if (LANGS.indexOf(lang) === -1) lang = DEFAULT_LANG;
    htmlEl.setAttribute("lang", lang);
    try {
      localStorage.setItem("lang", lang);
    } catch (e) {}
    var btns = document.querySelectorAll(".ha-segmented__item");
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
  var langBtns = document.querySelectorAll(".ha-segmented__item");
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
  setupTheme();
  if (Halora) {
    Halora.reveal.startReveal();
  }
  setLang(initial);
  inlineDiagram();
})();
