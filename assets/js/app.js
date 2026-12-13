/* Cozy Minimalist Studio — language switch, catalogue rendering, small helpers. */
(function () {
  "use strict";

  var I18N = window.I18N || { en: {}, zh: {} };
  var LANG_KEY = "cms-lang";
  var CM = (window.CM = window.CM || {});

  function detectLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === "en" || saved === "zh") return saved;
    } catch (e) {}
    var nav = (navigator.language || "").toLowerCase();
    return nav.indexOf("zh") === 0 ? "zh" : "en";
  }

  CM.lang = detectLang();

  CM.t = function (key, vars) {
    var dict = I18N[CM.lang] || I18N.en;
    var text = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : I18N.en[key];
    if (typeof text !== "string") return key;
    return vars
      ? text.replace(/\{(\w+)\}/g, function (m, name) {
          return Object.prototype.hasOwnProperty.call(vars, name) ? vars[name] : m;
        })
      : text;
  };

  function applyStrings(lang) {
    document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
    document.body.setAttribute("data-lang", lang);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var text = CM.t(el.getAttribute("data-i18n"));
      if (typeof text === "string") el.textContent = text;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var html = CM.t(el.getAttribute("data-i18n-html"));
      if (typeof html === "string") el.innerHTML = html;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var text = CM.t(el.getAttribute("data-i18n-placeholder"));
      if (typeof text === "string") el.setAttribute("placeholder", text);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      var text = CM.t(el.getAttribute("data-i18n-aria"));
      if (typeof text === "string") el.setAttribute("aria-label", text);
    });

    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang-btn") === lang));
    });

    var page = document.body.getAttribute("data-page");
    if (page) {
      document.title = CM.t("meta." + page + "Title");
      var desc = document.querySelector('meta[name="description"]');
      if (desc) desc.setAttribute("content", CM.t("meta." + page + "Desc"));
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", CM.t("meta." + page + "Title"));
      var ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute("content", CM.t("meta." + page + "Desc"));
    }
  }

  CM.setLang = function (lang) {
    CM.lang = lang === "zh" ? "zh" : "en";
    try {
      localStorage.setItem(LANG_KEY, CM.lang);
    } catch (e) {}
    applyStrings(CM.lang);
    document.dispatchEvent(new CustomEvent("cm:lang", { detail: { lang: CM.lang } }));
  };

  document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-lang-btn]");
    if (!btn) return;
    CM.setLang(btn.getAttribute("data-lang-btn"));
  });

  /* ---------- catalogue ---------- */

  CM.root = document.body.getAttribute("data-root") || "";

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  CM.esc = esc;

  function pick(obj, key) {
    if (!obj) return "";
    var value = obj[CM.lang];
    if (value == null) value = obj.en;
    return value == null ? "" : value;
  }

  function money(price) {
    if (price == null) return "";
    return "$" + Number(price).toFixed(2);
  }

  function picture(name, alt, cls) {
    var base = CM.root + "assets/img/" + name;
    return (
      '<picture>' +
      '<source srcset="' + base + '.webp" type="image/webp">' +
      '<img src="' + base + '.jpg" alt="' + esc(alt) + '" width="1200" height="675" loading="lazy" decoding="async"' +
      (cls ? ' class="' + cls + '"' : "") +
      ">" +
      "</picture>"
    );
  }

  function productCard(product, detailed) {
    var live = product.status === "live" && product.url;
    var classes = "card-product" + (live ? "" : " is-soon");
    var badge = live
      ? '<span class="badge">' + esc(CM.t("goods.price")) + "</span>"
      : '<span class="badge badge-soon">' + esc(CM.t("goods.soon")) + "</span>";
    var foot = live
      ? '<a class="btn btn-accent btn-sm" href="' + esc(product.url) + '" target="_blank" rel="noopener sponsored">' +
        esc(CM.t("store.buy")) + ' <span class="arrow" aria-hidden="true">↗</span></a>'
      : '<span class="pending">' + esc(CM.t("partners.pending")) + "</span>";

    var details = "";
    if (detailed) {
      var bullets = pick(product.details);
      if (Array.isArray(bullets) && bullets.length) {
        details = '<ul class="card-list">' + bullets.map(function (item) {
          return "<li>" + esc(item) + "</li>";
        }).join("") + "</ul>";
      }
    }

    return (
      '<article class="' + classes + '">' +
      '<div class="card-media">' + picture(product.image, pick(product.title)) + badge + "</div>" +
      '<div class="card-body">' +
      '<span class="card-kicker">' + esc(pick(product.category)) + "</span>" +
      "<h3>" + esc(pick(product.title)) + "</h3>" +
      "<p>" + esc(pick(product.summary)) + "</p>" +
      details +
      '<div class="card-foot">' +
      (live ? '<span class="price">' + esc(money(product.price)) + " <small>" + esc(product.currency || "USD") + "</small></span>" : "") +
      foot + "</div>" +
      "</div></article>"
    );
  }

  function partnerCard(partner) {
    var body =
      '<span class="partner-tag">' + esc(pick(partner.tag)) + "</span>" +
      "<h3>" + esc(pick(partner.title)) + "</h3>" +
      "<p>" + esc(pick(partner.body)) + "</p>";
    var foot = partner.url
      ? '<a class="link-out" href="' + esc(partner.url) + '" target="_blank" rel="noopener sponsored">' +
        esc(pick(partner.cta)) + ' <span class="arrow" aria-hidden="true">↗</span></a>'
      : '<span class="pending">' + esc(CM.t("partners.pending")) + "</span>";
    return '<article class="card-partner">' + body + foot + "</article>";
  }

  function fetchJSON(path) {
    return fetch(path, { cache: "no-cache" }).then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    });
  }

  var state = { products: null, partners: null };

  function renderCatalogue() {
    var products = state.products || [];

    var preview = document.querySelector('[data-products="preview"]');
    if (preview && state.products) {
      preview.innerHTML = products
        .filter(function (p) { return p.status === "live"; })
        .slice(0, 2)
        .map(function (p) { return productCard(p, false); })
        .join("");
    }

    var liveGrid = document.querySelector('[data-products="live"]');
    if (liveGrid && state.products) {
      liveGrid.innerHTML = products
        .filter(function (p) { return p.status === "live"; })
        .map(function (p) { return productCard(p, true); })
        .join("");
    }

    var soonGrid = document.querySelector('[data-products="soon"]');
    if (soonGrid && state.products) {
      var soon = products.filter(function (p) { return p.status !== "live"; });
      soonGrid.innerHTML = soon
        .map(function (p) { return productCard(p, false); })
        .join("");
      var soonSection = document.getElementById("coming");
      if (soonSection) soonSection.style.display = soon.length ? "" : "none";
    }

    if (state.partners) {
      document.querySelectorAll("[data-partners]").forEach(function (grid) {
        grid.innerHTML = state.partners.map(partnerCard).join("");
      });
    }
  }

  function dataError() {
    return '<p class="calc-empty">' + esc(CM.t("err.data")) +
      ' <a href="https://asiana7.gumroad.com" target="_blank" rel="noopener">Gumroad ↗</a></p>';
  }

  function loadCatalogue() {
    if (!document.querySelector("[data-products], [data-partners]")) return;

    fetchJSON(CM.root + "data/products.json")
      .then(function (data) {
        state.products = data.products || [];
        renderCatalogue();
      })
      .catch(function () {
        document.querySelectorAll("[data-products]").forEach(function (el) {
          el.innerHTML = dataError();
        });
      });

    fetchJSON(CM.root + "data/partners.json")
      .then(function (data) {
        state.partners = data.partners || [];
        renderCatalogue();
      })
      .catch(function () {
        document.querySelectorAll("[data-partners]").forEach(function (el) {
          el.innerHTML = dataError();
        });
      });
  }

  document.addEventListener("cm:lang", renderCatalogue);

  /* exposed for scripts/check.py */
  CM.renderProductCard = productCard;
  CM.renderPartnerCard = partnerCard;

  /* ---------- boot ---------- */

  function boot() {
    applyStrings(CM.lang);
    loadCatalogue();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
