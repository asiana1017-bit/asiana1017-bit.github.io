/* Cozy Minimalist Studio — Korea travel budget estimator.
   Pure maths in estimate(); the DOM wiring only reads inputs and paints numbers. */
(function () {
  "use strict";

  var CM = window.CM || {};
  var t = function (key) { return CM.t ? CM.t(key) : key; };

  var PRICING = {
    rates: { usd: 1325, twd: 40.1, asOf: "2026-12-14" },
    stay: [
      { v: "hostel", krw: 32000, label: { en: "Hostel dorm bed", zh: "青年旅館床位" } },
      { v: "guesthouse", krw: 45000, label: { en: "Guesthouse or motel", zh: "民宿・旅館" } },
      { v: "hotel3", krw: 75000, label: { en: "3-star hotel", zh: "三星飯店" } },
      { v: "hotel4", krw: 120000, label: { en: "4-star hotel", zh: "四星飯店" } },
      { v: "hanok", krw: 190000, label: { en: "Hanok or boutique", zh: "韓屋・精品旅店" } }
    ],
    food: [
      { v: "street", krw: 20000, label: { en: "Street food & convenience", zh: "街頭小吃・便利商店" } },
      { v: "casual", krw: 38000, label: { en: "Casual local restaurants", zh: "在地小餐館" } },
      { v: "cafe", krw: 62000, label: { en: "Café-hopping foodie", zh: "咖啡廳與美食" } },
      { v: "fine", krw: 110000, label: { en: "Fine dining", zh: "精緻餐廳" } }
    ],
    transit: [
      { v: "light", krw: 2500, label: { en: "Mostly walking", zh: "大多步行" } },
      { v: "tmoney", krw: 4500, label: { en: "Subway & bus (T-money)", zh: "地鐵與公車（T-money）" } },
      { v: "taxi", krw: 18000, label: { en: "Taxi-heavy", zh: "多數搭計程車" } }
    ],
    airport: [
      { v: "none", krw: 0, label: { en: "Not needed", zh: "不需要" } },
      { v: "arex", krw: 11000, label: { en: "AREX express train", zh: "AREX 直達列車" } },
      { v: "bus", krw: 17000, label: { en: "Airport limousine bus", zh: "機場巴士" } },
      { v: "taxi", krw: 70000, label: { en: "Taxi", zh: "計程車" } }
    ],
    shop: [
      { v: "none", krw: 0, label: { en: "No shopping", zh: "不購物" } },
      { v: "light", krw: 15000, label: { en: "Light — snacks & gifts", zh: "輕度——零食與小禮物" } },
      { v: "moderate", krw: 40000, label: { en: "Moderate — K-beauty & clothes", zh: "中等——韓妝與衣服" } },
      { v: "heavy", krw: 90000, label: { en: "Heavy — a full suitcase", zh: "大量——裝滿行李箱" } }
    ],
    extras: { esim: 15000, insurance: 12000 },
    defaults: {
      days: 5,
      travellers: 2,
      stay: "hotel3",
      food: "casual",
      transit: "tmoney",
      airport: "arex",
      shop: "light",
      esim: true,
      insurance: false,
      buffer: true
    }
  };

  var GROUPS = [
    { key: "stay", legend: "cal.stay", hint: "cal.stayHint", cols: "" },
    { key: "food", legend: "cal.food", hint: "cal.foodHint", cols: "" },
    { key: "transit", legend: "cal.transit", hint: "cal.transitHint", cols: "three" },
    { key: "airport", legend: "cal.airport", hint: "cal.airportHint", cols: "" },
    { key: "shop", legend: "cal.shop", hint: "cal.shopHint", cols: "" }
  ];

  var STORAGE = "cms-budget-v1";

  function clampInt(value, min, max, fallback) {
    var n = parseInt(value, 10);
    if (isNaN(n)) n = fallback;
    return Math.min(max, Math.max(min, n));
  }

  function rateFor(group, value) {
    var list = PRICING[group] || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].v === value) return list[i].krw;
    }
    return list.length ? list[0].krw : 0;
  }

  function estimate(input) {
    var days = clampInt(input.days, 1, 60, 1);
    var travellers = clampInt(input.travellers, 1, 20, 1);
    var nights = Math.max(days - 1, 0);

    var stay = rateFor("stay", input.stay) * nights * travellers;
    var food = rateFor("food", input.food) * days * travellers;
    var transit = rateFor("transit", input.transit) * days * travellers;
    var airport = rateFor("airport", input.airport) * 2 * travellers;
    var shop = rateFor("shop", input.shop) * days * travellers;
    var extras =
      ((input.esim ? PRICING.extras.esim : 0) + (input.insurance ? PRICING.extras.insurance : 0)) * travellers;

    var subtotal = stay + food + transit + airport + shop + extras;
    var buffer = input.buffer ? Math.round(subtotal * 0.1) : 0;
    var total = subtotal + buffer;

    return {
      days: days,
      travellers: travellers,
      nights: nights,
      rows: [
        { key: "res.rowStay", krw: stay, count: nights, unit: nights === 1 ? "res.night" : "res.nights" },
        { key: "res.rowFood", krw: food, count: days, unit: days === 1 ? "res.day" : "res.days" },
        { key: "res.rowTransit", krw: transit, count: days, unit: days === 1 ? "res.day" : "res.days" },
        { key: "res.rowAirport", krw: airport, count: 2, unit: "res.trips" },
        { key: "res.rowShop", krw: shop, count: days, unit: days === 1 ? "res.day" : "res.days" },
        { key: "res.rowExtras", krw: extras, count: 0, unit: "" }
      ],
      buffer: buffer,
      subtotal: subtotal,
      total: total,
      perPerson: total / travellers,
      perDay: total / travellers / days
    };
  }

  function num(value) {
    return Math.round(value).toLocaleString("en-US");
  }

  function krw(value) {
    return "₩" + Math.round(value).toLocaleString("en-US");
  }
  function usd(value) {
    return "$" + Math.round(value / PRICING.rates.usd).toLocaleString("en-US");
  }
  function twd(value) {
    return "NT$" + Math.round(value / PRICING.rates.twd).toLocaleString("en-US");
  }

  function lang() {
    return CM.lang === "zh" ? "zh" : "en";
  }

  var els = {};
  var lastInput = null;

  function readInput() {
    var input = {
      buffer: els.buffer ? els.buffer.checked : true
    };
    ["days", "travellers"].forEach(function (key) {
      input[key] = els[key] ? els[key].value : PRICING.defaults[key];
    });
    ["stay", "food", "transit", "airport", "shop"].forEach(function (key) {
      var checked = document.querySelector('input[name="' + key + '"]:checked');
      input[key] = checked ? checked.value : PRICING.defaults[key];
    });
    input.esim = els.esim ? els.esim.checked : true;
    input.insurance = els.insurance ? els.insurance.checked : false;
    return input;
  }

  function paintRows(result) {
    var tbody = els.rows;
    if (!tbody) return;
    tbody.innerHTML = result.rows
      .map(function (row) {
        var label = t(row.key);
        if (row.count) label += " (" + row.count + " " + t(row.unit) + ")";
        var empty = row.krw === 0 ? ' class="is-empty"' : "";
        return (
          "<tr" + empty + "><th scope=\"row\">" + label + "</th><td>" + num(row.krw) + "</td><td>" +
          num(row.krw / PRICING.rates.usd) + "</td><td>" + num(row.krw / PRICING.rates.twd) + "</td></tr>"
        );
      })
      .join("");
  }

  function paintBars(result) {
    if (!els.bars) return;
    var byKey = {};
    result.rows.forEach(function (row) { byKey[row.key] = row.krw; });
    var groups = [
      { label: t("res.rowStay"), value: byKey["res.rowStay"] },
      { label: t("res.rowFood"), value: byKey["res.rowFood"] },
      { label: t("res.barTransit"), value: byKey["res.rowTransit"] + byKey["res.rowAirport"] },
      { label: t("res.barShopping"), value: byKey["res.rowShop"] + byKey["res.rowExtras"] },
      { label: t("res.rowBuffer"), value: result.buffer }
    ];
    var total = result.total || 1;
    els.bars.innerHTML = groups
      .map(function (group) {
        var pct = Math.max(0, Math.round((group.value / total) * 100));
        return (
          "<li>" + group.label + " · " + pct + "%" +
          '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%"></div></div></li>'
        );
      })
      .join("");
  }

  function paint() {
    var input = readInput();
    lastInput = input;
    var result = estimate(input);
    lastResult = result;

    if (els.totalKrw) els.totalKrw.textContent = krw(result.total);
    if (els.totalUsd) els.totalUsd.textContent = usd(result.total).replace("$", "");
    if (els.totalTwd) els.totalTwd.textContent = twd(result.total).replace("NT$", "");
    if (els.perPerson) els.perPerson.textContent = krw(result.perPerson);
    if (els.perDay) els.perDay.textContent = krw(result.perDay);
    if (els.fKrw) els.fKrw.textContent = num(result.total);
    if (els.fUsd) els.fUsd.textContent = num(result.total / PRICING.rates.usd);
    if (els.fTwd) els.fTwd.textContent = num(result.total / PRICING.rates.twd);

    paintRows(result);
    paintBars(result);

    if (els.note) {
      els.note.textContent = t("res.note")
        .replace("{usd}", PRICING.rates.usd.toLocaleString("en-US"))
        .replace("{twd}", String(PRICING.rates.twd));
    }

    if (els.copyBtn) els.copyBtn.textContent = t("res.copy");
    save(inputSnapshot());
  }

  var lastResult = null;

  function inputSnapshot() {
    var input = readInput();
    return {
      days: input.days,
      travellers: input.travellers,
      stay: input.stay,
      food: input.food,
      transit: input.transit,
      airport: input.airport,
      shop: input.shop,
      esim: input.esim,
      insurance: input.insurance,
      buffer: input.buffer
    };
  }

  function save(input) {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(input));
    } catch (e) {}
  }

  function applyInput(data) {
    ["days", "travellers"].forEach(function (key) {
      if (!els[key]) return;
      var max = key === "days" ? 60 : 20;
      els[key].value = clampInt(data[key], 1, max, PRICING.defaults[key]);
    });
    ["stay", "food", "transit", "airport", "shop"].forEach(function (group) {
      var wanted = data[group];
      var ok = PRICING[group].some(function (item) { return item.v === wanted; });
      var value = ok ? wanted : PRICING.defaults[group];
      var radio = document.querySelector('input[name="' + group + '"][value="' + value + '"]');
      if (radio) radio.checked = true;
    });
    if (els.esim) els.esim.checked = data.esim !== false;
    if (els.insurance) els.insurance.checked = data.insurance === true;
    if (els.buffer) els.buffer.checked = data.buffer !== false;
  }

  function restore() {
    var saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE) || "null");
    } catch (e) {
      saved = null;
    }
    applyInput(saved && typeof saved === "object" ? saved : PRICING.defaults);
  }

  function renderGroups() {
    var host = document.querySelector("[data-calc-groups]");
    if (!host) return;
    host.innerHTML = GROUPS.map(function (group) {
      var options = PRICING[group.key]
        .map(function (item) {
          var label = item.label[lang()] || item.label.en;
          return (
            '<label class="choice">' +
            '<input type="radio" name="' + group.key + '" value="' + item.v + '">' +
            '<span class="choice-name">' + label + "</span>" +
            '<span class="choice-price">' + krw(item.krw) + "</span>" +
            "</label>"
          );
        })
        .join("");
      return (
        '<fieldset class="choice-group">' +
        "<legend>" + t(group.legend) +
        '<span class="legend-hint">' + t(group.hint) + "</span></legend>" +
        '<div class="choices' + (group.cols ? " " + group.cols : "") + '">' + options + "</div>" +
        "</fieldset>"
      );
    }).join("");
  }

  function copySummary() {
    if (!lastResult) return;
    var result = lastResult;
    var lines = [
      t("res.copyTitle") + " — " + result.days + " " + t(result.days === 1 ? "res.day" : "res.days") +
        ", " + result.travellers + " " + (lang() === "zh" ? "人" : "travellers"),
      ""
    ];
    result.rows.forEach(function (row) {
      if (!row.krw) return;
      var label = t(row.key) + (row.count ? " (" + row.count + " " + t(row.unit) + ")" : "");
      lines.push(label + ": " + krw(row.krw) + " / " + usd(row.krw) + " / " + twd(row.krw));
    });
    if (result.buffer) lines.push(t("res.rowBuffer") + ": " + krw(result.buffer) + " / " + usd(result.buffer) + " / " + twd(result.buffer));
    lines.push("");
    lines.push(t("res.rowTotal") + ": " + krw(result.total) + " / " + usd(result.total) + " / " + twd(result.total));
    lines.push(t("res.perPerson") + ": " + krw(result.perPerson) + " · " + t("res.perDay") + ": " + krw(result.perDay));
    lines.push("US$1 = ₩" + PRICING.rates.usd + " · NT$1 = ₩" + PRICING.rates.twd);

    var text = lines.join("\n");
    var done = function () {
      if (!els.copyBtn) return;
      els.copyBtn.textContent = t("res.copied") + " ✓";
      window.setTimeout(function () {
        if (els.copyBtn) els.copyBtn.textContent = t("res.copy");
      }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      done();
    } catch (e) {}
    document.body.removeChild(area);
  }

  function init() {
    var form = document.getElementById("calcForm");
    if (!form) return;

    els = {
      days: document.getElementById("days"),
      travellers: document.getElementById("travellers"),
      esim: document.getElementById("esim"),
      insurance: document.getElementById("insurance"),
      buffer: document.getElementById("buffer"),
      totalKrw: document.getElementById("totalKrw"),
      totalUsd: document.getElementById("totalUsd"),
      totalTwd: document.getElementById("totalTwd"),
      perPerson: document.getElementById("perPerson"),
      perDay: document.getElementById("perDay"),
      fKrw: document.getElementById("fKrw"),
      fUsd: document.getElementById("fUsd"),
      fTwd: document.getElementById("fTwd"),
      rows: document.getElementById("breakdownRows"),
      bars: document.getElementById("bars"),
      note: document.getElementById("resNote"),
      copyBtn: document.getElementById("copyBtn")
    };

    renderGroups();
    restore();
    paint();

    form.addEventListener("input", paint);
    form.addEventListener("change", paint);

    form.addEventListener("click", function (event) {
      var button = event.target.closest("[data-step]");
      if (!button) return;
      var key = button.getAttribute("data-step");
      var field = els[key];
      if (!field) return;
      var max = key === "days" ? 60 : 20;
      var next = clampInt(Number(field.value) + Number(button.getAttribute("data-dir")), 1, max, 1);
      field.value = next;
      paint();
    });

    form.addEventListener("blur", function (event) {
      var field = event.target;
      if (!field.id || (field.id !== "days" && field.id !== "travellers")) return;
      var max = field.id === "days" ? 60 : 20;
      field.value = clampInt(field.value, 1, max, PRICING.defaults[field.id]);
      paint();
    }, true);

    var reset = document.getElementById("calcReset");
    if (reset) {
      reset.addEventListener("click", function () {
        try {
          localStorage.removeItem(STORAGE);
        } catch (e) {}
        applyInput(PRICING.defaults);
        paint();
      });
    }

    if (els.copyBtn) els.copyBtn.addEventListener("click", copySummary);

    document.addEventListener("cm:lang", function () {
      var snapshot = lastInput || readInput();
      renderGroups();
      applyInput(snapshot);
      paint();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.CM_budget = { estimate: estimate, PRICING: PRICING, clampInt: clampInt };
})();
