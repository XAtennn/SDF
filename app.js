/* MSU Dorm Finder - plain JavaScript, no build step, no external libraries. */
(function () {
  "use strict";
  var DORMS = window.DORMS || [];
  var page = document.body.getAttribute("data-page");

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function byId(id) { return DORMS.filter(function (d) { return d.id === id; })[0]; }
  function firstPay(d) { return d.rent + d.deposit; }
  function waterText(d) {
    if (!d.water) return "Not stated";
    return d.water.type === "flat" ? fmt(d.water.amount) + " THB / month flat" : d.water.amount + " THB / unit (min " + d.water.min + ")";
  }
  function distText(m) { return m >= 1000 ? (m / 1000).toFixed(1).replace(".0", "") + " km" : m + " m"; }
  function dateText(s) { return new Date(s + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
  function isOld(s) { return (Date.now() - new Date(s + "T00:00:00").getTime()) / 86400000 > 60; }

  var ICONS = {
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    chat: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
  };
  function icon(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + "</svg>"; }
  function photo(label) { return '<div class="ph" role="img" aria-label="Photo placeholder for ' + esc(label) + '">' + icon("image") + "<span>Photo placeholder</span></div>"; }

  /* ---------- compare store ---------- */
  var mem = [];
  var store = {
    get: function () { try { var v = JSON.parse(localStorage.getItem("msu-compare") || "[]"); return Array.isArray(v) ? v.filter(byId) : []; } catch (e) { return mem; } },
    set: function (v) { mem = v; try { localStorage.setItem("msu-compare", JSON.stringify(v)); } catch (e) {} }
  };
  function toggleCompare(id) {
    var list = store.get(), i = list.indexOf(id), msg;
    if (i > -1) { list.splice(i, 1); msg = byId(id).name + " removed from compare."; }
    else if (list.length >= 3) { msg = "Compare is full. Remove a dorm to add another."; }
    else { list.push(id); msg = byId(id).name + " added to compare."; }
    store.set(list); refreshCompareUI(); announce(msg);
  }
  function announce(msg) { var s = $("#sr-status"); if (s) s.textContent = msg; }

  /* ---------- shared header and footer ---------- */
  var NAV = [["index.html", "Home", "home"], ["find-dorm.html", "Find Dorm", "find"], ["map.html", "Map", "map"], ["service.html", "Service", "service"], ["service.html#parents", "Parents", "parents"], ["contact.html", "Contact", "contact"]];
  function renderChrome() {
    var h = $("#site-header");
    if (h) {
      var links = NAV.map(function (n) { return '<a href="' + n[0] + '"' + (n[2] === page ? ' aria-current="page"' : "") + ">" + n[1] + "</a>"; }).join("");
      h.outerHTML = '<a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="container bar">' +
        '<a class="logo" href="index.html"><span class="mark">' + icon("home") + "</span><span>MSU Dorm Finder</span></a>" +
        '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>' +
        '<nav class="nav" id="nav" aria-label="Main">' + links + "</nav>" +
        '<a class="btn btn-primary sm header-cta" href="find-dorm.html">Find a dorm</a></div></header>';
      var btn = $(".menu-btn"), nav = $("#nav");
      btn.addEventListener("click", function () { var open = nav.classList.toggle("open"); btn.setAttribute("aria-expanded", open); });
    }
    var f = $("#site-footer");
    if (f) {
      f.outerHTML = '<footer class="site-footer"><div class="container"><div class="foot-grid">' +
        '<div><a class="logo" href="index.html"><span class="mark" style="color:#212327">' + icon("home") + "</span><span>MSU Dorm Finder</span></a>" +
        "<p>Find, compare and contact dorms near Mahasarakham University with the real costs shown up front.</p></div>" +
        '<div><h2>Explore</h2><ul><li><a href="find-dorm.html">Find dorms</a></li><li><a href="compare.html">Compare dorms</a></li><li><a href="map.html">Campus map</a></li></ul></div>' +
        '<div><h2>Help</h2><ul><li><a href="service.html#parents">Parent Center</a></li><li><a href="service.html">Service details</a></li><li><a href="service.html#faq">FAQ</a></li></ul></div>' +
        '<div><h2>Contact</h2><ul><li>043-XXX-XXX (placeholder)</li><li>LINE: @placeholder</li><li><a href="contact.html">Send a message</a></li></ul></div></div>' +
        '<p class="foot-bottom">Design concept for review. All dorm names, prices, distances, reviews and contact details are sample data and not official university information.</p></div></footer>' +
        '<div id="sr-status" class="visually-hidden" role="status" aria-live="polite"></div>';
    }
  }

  /* ---------- dorm card ---------- */
  var FAC = [["wifi", "Wi-Fi"], ["parking", "Parking"], ["cctv", "CCTV"], ["guard", "Night guard"], ["heater", "Water heater"], ["fridge", "Fridge"], ["laundry", "Laundry"]];
  function dormCard(d) {
    var chips = FAC.filter(function (f) { return d[f[0]] === true; }).slice(0, 3).map(function (f) { return '<li class="chip">' + f[1] + "</li>"; }).join("");
    return '<article class="dorm-card" data-id="' + d.id + '">' + photo(d.name) +
      '<div class="dc-body"><div class="dc-title"><h3><a href="dorm.html?id=' + d.id + '">' + esc(d.name) + '</a></h3><span class="chip yl">' + (d.ac ? "Air-con" : "Fan") + "</span></div>" +
      '<p class="loc">' + icon("pin") + esc(d.area) + " · " + distText(d.gate) + " to gate</p>" +
      '<ul class="chips">' + chips + '<li class="chip muted-chip">' + esc(d.kind) + "</li></ul>" +
      '<p class="small muted">Deposit ' + fmt(d.deposit) + " · Electricity " + d.power + "/unit · Water " + (d.water ? (d.water.type === "flat" ? d.water.amount + "/month flat" : d.water.amount + "/unit") : "not stated") + "</p></div>" +
      '<div class="dc-price"><p class="price"><strong>' + fmt(d.rent) + "</strong> <span>THB / month</span></p>" +
      '<p class="first">First payment ≈ ' + fmt(firstPay(d)) + " THB</p>" +
      '<a class="btn btn-primary" href="dorm.html?id=' + d.id + '">View details</a>' +
      '<button class="btn btn-secondary compare-btn" type="button" data-id="' + d.id + '" aria-pressed="false">Add to compare</button></div></article>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest(".compare-btn") : null;
    if (b) toggleCompare(b.getAttribute("data-id"));
  });

  /* ---------- compare tray and button state ---------- */
  function refreshCompareUI() {
    var list = store.get(), full = list.length >= 3;
    $$(".compare-btn").forEach(function (b) {
      var id = b.getAttribute("data-id"), on = list.indexOf(id) > -1;
      b.setAttribute("aria-pressed", on);
      b.setAttribute("aria-disabled", !on && full);
      b.innerHTML = on ? icon("check") + " Added to compare" : (!on && full ? "Compare is full (3 of 3)" : icon("plus") + " Add to compare");
    });
    var tray = $("#tray");
    if (!tray) { return; }
    if (!list.length) { tray.hidden = true; document.body.classList.remove("has-tray"); return; }
    tray.hidden = false; document.body.classList.add("has-tray");
    tray.innerHTML = '<div class="container"><div><p><strong>' + list.length + " of 3 dorms selected</strong></p>" +
      "<ul>" + list.map(function (id) { return "<li>" + esc(byId(id).name) + '<button type="button" data-remove="' + id + '" aria-label="Remove ' + esc(byId(id).name) + ' from compare">' + icon("x") + "</button></li>"; }).join("") + "</ul></div>" +
      '<div class="actions" style="align-items:center"><button type="button" class="btn-clear" id="tray-clear">Clear</button>' +
      (list.length >= 2 ? '<a class="btn btn-primary" href="compare.html">Compare now</a>' : '<span class="small">Pick at least 2 dorms to compare</span>') + "</div></div>";
    $("#tray-clear").addEventListener("click", function () { store.set([]); refreshCompareUI(); announce("Compare cleared."); });
    $$("[data-remove]", tray).forEach(function (b) { b.addEventListener("click", function () { toggleCompare(b.getAttribute("data-remove")); }); });
  }
  function addTray() {
    var t = document.createElement("div"); t.id = "tray"; t.className = "tray"; t.setAttribute("role", "region"); t.setAttribute("aria-label", "Compare tray"); t.hidden = true;
    document.body.appendChild(t);
  }

  /* ---------- filtering (Find Dorm and Map) ---------- */
  var BUDGET = { low: [0, 3500], mid: [3501, 5000], high: [5001, 1e9] };
  var BUDGET_LABEL = { low: "Up to 3,500", mid: "3,500–5,000", high: "Over 5,000" };
  var AREAS = ["Khamriang", "Front of university", "Tha Khon Yang", "City center"];
  var FACLABEL = { wifi: "Wi-Fi", parking: "Parking", cctv: "Security / CCTV", heater: "Water heater", fridge: "Fridge", laundry: "Laundry" };
  function matches(d, s) {
    if (s.q && (d.name + " " + d.area).toLowerCase().indexOf(s.q.toLowerCase()) < 0) return false;
    if (s.budget !== "all" && (d.rent < BUDGET[s.budget][0] || d.rent > BUDGET[s.budget][1])) return false;
    if (s.areas.length && s.areas.indexOf(d.area) < 0) return false;
    if (s.room === "air" && d.ac !== true) return false;
    if (s.room === "fan" && d.ac !== false) return false;
    for (var i = 0; i < s.fac.length; i++) if (d[s.fac[i]] !== true) return false;
    if (s.pets && d.pets !== true) return false;
    return true;
  }
  function readState() {
    var p = new URLSearchParams(location.search), a = (p.get("areas") || p.get("area") || "").split(",").filter(function (x) { return AREAS.indexOf(x) > -1; });
    var b = p.get("budget"), r = p.get("room");
    return { q: p.get("q") || "", budget: BUDGET[b] ? b : "all", areas: a, room: r === "air" || r === "fan" ? r : "any",
      fac: (p.get("fac") || "").split(",").filter(function (x) { return FACLABEL[x]; }), pets: p.get("pets") === "1", sort: p.get("sort") || "price" };
  }
  function writeState(s) {
    var p = new URLSearchParams();
    if (s.q) p.set("q", s.q); if (s.budget !== "all") p.set("budget", s.budget); if (s.areas.length) p.set("areas", s.areas.join(","));
    if (s.room !== "any") p.set("room", s.room); if (s.fac.length) p.set("fac", s.fac.join(",")); if (s.pets) p.set("pets", "1"); if (s.sort !== "price") p.set("sort", s.sort);
    var q = p.toString(); try { history.replaceState(null, "", location.pathname + (q ? "?" + q : "")); } catch (e) {}
  }
  function sorted(list, sort) {
    var c = list.slice();
    c.sort(function (a, b) { return sort === "price-desc" ? b.rent - a.rent : sort === "distance" ? a.gate - b.gate : a.rent - b.rent; });
    return c;
  }
  function activeFilters(s) {
    var out = [];
    if (s.q) out.push({ k: "q", label: "Search: " + s.q });
    if (s.budget !== "all") out.push({ k: "budget", label: BUDGET_LABEL[s.budget] });
    s.areas.forEach(function (a) { out.push({ k: "area:" + a, label: a }); });
    if (s.room !== "any") out.push({ k: "room", label: s.room === "air" ? "Air-con" : "Fan" });
    s.fac.forEach(function (f) { out.push({ k: "fac:" + f, label: FACLABEL[f] }); });
    if (s.pets) out.push({ k: "pets", label: "Pets allowed" });
    return out;
  }
  function without(s, k) {
    var c = JSON.parse(JSON.stringify(s));
    if (k === "q") c.q = ""; else if (k === "budget") c.budget = "all"; else if (k === "room") c.room = "any"; else if (k === "pets") c.pets = false;
    else if (k.indexOf("area:") === 0) c.areas = c.areas.filter(function (a) { return a !== k.slice(5); });
    else if (k.indexOf("fac:") === 0) c.fac = c.fac.filter(function (f) { return f !== k.slice(4); });
    return c;
  }

  /* ---------- pages ---------- */
  function initHome() {
    var el = $("#featured"); if (!el) return;
    el.innerHTML = ["A", "B", "C"].map(function (id) { return dormCard(byId(id)); }).join("");
  }

  function initFind() {
    var state = readState();
    var form = $("#filter-form"), results = $("#results"), count = $("#count"), chips = $("#active"), wrap = $("#filters-wrap");
    function setOpen() { wrap.open = window.innerWidth >= 960; }
    setOpen(); window.addEventListener("resize", setOpen);
    // counts
    $$("[data-count]").forEach(function (n) {
      var k = n.getAttribute("data-count").split(":"), c = DORMS.filter(function (d) { return k[0] === "budget" ? matches(d, { q: "", budget: k[1], areas: [], room: "any", fac: [], pets: false }) : k[0] === "area" ? d.area === k[1] : k[0] === "room" ? (k[1] === "air" ? d.ac === true : d.ac === false) : false; }).length;
      n.textContent = c;
    });
    function syncForm() {
      $("#q").value = state.q; $("#sort").value = state.sort;
      $$("input[name=budget]").forEach(function (i) { i.checked = i.value === state.budget; });
      $$("input[name=room]").forEach(function (i) { i.checked = i.value === state.room; });
      $$("input[name=area]").forEach(function (i) { i.checked = state.areas.indexOf(i.value) > -1; });
      $$("input[name=fac]").forEach(function (i) { i.checked = state.fac.indexOf(i.value) > -1; });
      $("#pets").checked = state.pets;
    }
    function render() {
      var list = sorted(DORMS.filter(function (d) { return matches(d, state); }), state.sort);
      count.textContent = list.length + (list.length === 1 ? " dorm matches" : " dorms match");
      $("#show-btn").textContent = "Show " + list.length + (list.length === 1 ? " dorm" : " dorms");
      var af = activeFilters(state);
      chips.innerHTML = af.map(function (f) { return '<span class="chip yl">' + esc(f.label) + '<button type="button" data-k="' + esc(f.k) + '" aria-label="Remove filter ' + esc(f.label) + '">' + icon("x") + "</button></span>"; }).join("");
      if (list.length) { results.innerHTML = list.map(dormCard).join(""); }
      else {
        var best = null; af.forEach(function (f) { var n = DORMS.filter(function (d) { return matches(d, without(state, f.k)); }).length; if (!best || n > best.n) best = { f: f, n: n }; });
        results.innerHTML = '<div class="empty"><h3>No dorms match these filters</h3><p class="muted">' + (best && best.n ? "Remove “" + esc(best.f.label) + "” to see " + best.n + (best.n === 1 ? " dorm." : " dorms.") : "Try a different search.") + '</p><button class="btn btn-secondary" type="button" id="reset">Clear all filters</button></div>';
        $("#reset").addEventListener("click", reset);
      }
      writeState(state); refreshCompareUI(); announce(count.textContent);
    }
    function reset() { state = { q: "", budget: "all", areas: [], room: "any", fac: [], pets: false, sort: state.sort }; syncForm(); render(); }
    function onChange() {
      state.q = $("#q").value.trim(); state.sort = $("#sort").value; state.pets = $("#pets").checked;
      var b = $("input[name=budget]:checked"); state.budget = b ? b.value : "all";
      var r = $("input[name=room]:checked"); state.room = r ? r.value : "any";
      state.areas = $$("input[name=area]:checked").map(function (i) { return i.value; });
      state.fac = $$("input[name=fac]:checked").map(function (i) { return i.value; });
      render();
    }
    form.addEventListener("input", onChange); $("#q").addEventListener("input", onChange);
    form.addEventListener("submit", function (e) { e.preventDefault(); $("#results-heading").focus(); });
    $("#clear-all").addEventListener("click", function (e) { e.preventDefault(); reset(); });
    chips.addEventListener("click", function (e) { var b = e.target.closest("button[data-k]"); if (b) { state = without(state, b.getAttribute("data-k")); syncForm(); render(); } });
    $("#sort").addEventListener("change", function () { state.sort = this.value; render(); });
    syncForm(); render();
  }

  var ROWS = [
    { g: "Cost" },
    { l: "Rent / month", v: function (d) { return d.rent; }, f: function (v) { return fmt(v) + " THB"; }, best: "min" },
    { l: "Deposit", v: function (d) { return d.deposit; }, f: function (v) { return fmt(v) + " THB"; }, best: "min" },
    { l: "First payment", v: function (d) { return firstPay(d); }, f: function (v) { return fmt(v) + " THB"; }, best: "min" },
    { l: "Electricity", v: function (d) { return d.power; }, f: function (v) { return v + " THB / unit"; }, best: "min" },
    { l: "Water", v: waterText },
    { l: "Contract", v: function (d) { return d.contract; } },
    { g: "Facilities" },
    { l: "Air-con", v: function (d) { return d.ac; }, bool: 1 }, { l: "Wi-Fi", v: function (d) { return d.wifi; }, bool: 1 },
    { l: "Fridge", v: function (d) { return d.fridge; }, bool: 1 }, { l: "Water heater", v: function (d) { return d.heater; }, bool: 1 },
    { l: "Parking", v: function (d) { return d.parking; }, bool: 1 }, { l: "Laundry", v: function (d) { return d.laundry; }, bool: 1 },
    { g: "Rules and location" },
    { l: "Pets allowed", v: function (d) { return d.pets; }, bool: 1 },
    { l: "Distance to gate", v: function (d) { return d.gate; }, f: distText, best: "min", tag: "NEAREST" },
    { g: "Safety and information" },
    { l: "CCTV", v: function (d) { return d.cctv; }, bool: 1 }, { l: "Night guard", v: function (d) { return d.guard; }, bool: 1 },
    { l: "Last verified", v: function (d) { return d.verified; }, f: dateText, old: 1 }
  ];
  function boolCell(v) { return v === true ? '<span class="yes">' + icon("check") + "Yes</span>" : v === false ? '<span class="no">' + icon("x") + "No</span>" : '<span class="ns">Not stated</span>'; }

  function initCompare() {
    var ids = (new URLSearchParams(location.search).get("ids") || "").split(",").filter(byId);
    var fromUrl = ids.length > 0;
    var list = (fromUrl ? ids : store.get()).slice(0, 3).map(byId);
    var root = $("#compare-root"), diff = $("#diff-only");
    function copyText(t) { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t); return Promise.reject(); }
    function render() {
      if (list.length < 2) {
        root.innerHTML = '<div class="empty"><h2>Pick at least 2 dorms to compare</h2><p class="muted">Add dorms from the search results. You can compare up to 3 at a time.</p><a class="btn btn-primary" href="find-dorm.html">Find dorms</a></div>';
        $("#compare-tools").hidden = true; $("#share-wrap").hidden = true; return;
      }
      $("#compare-tools").hidden = false; $("#share-wrap").hidden = false;
      var onlyDiff = diff.checked, hidden = [], html = "";
      var head = '<tr><th scope="col"><span class="small muted">Comparing ' + list.length + " dorms</span></th>" + list.map(function (d) {
        return '<th scope="col"><div class="col-head"><div class="dc-title"><h3><a href="dorm.html?id=' + d.id + '">' + esc(d.name) + '</a></h3><button class="btn btn-secondary sm" type="button" data-rm="' + d.id + '" aria-label="Remove ' + esc(d.name) + '">' + icon("x") + "</button></div>" +
          '<p class="loc small">' + icon("pin") + esc(d.area) + " · " + distText(d.gate) + '</p><p class="price"><strong style="font-size:1.6rem">' + fmt(d.rent) + "</strong> <span>THB / month</span></p>" +
          '<a class="btn btn-primary sm" href="dorm.html?id=' + d.id + '">View details</a></div></th>'; }).join("") + "</tr>";
      var pendingGroup = null, shown = 0;
      ROWS.forEach(function (r) {
        if (r.g) { pendingGroup = r.g; return; }
        var vals = list.map(r.v), same = vals.every(function (v) { return JSON.stringify(v) === JSON.stringify(vals[0]); });
        if (onlyDiff && same) { hidden.push(r.l); return; }
        if (pendingGroup) { html += '<tr class="group"><th colspan="' + (list.length + 1) + '" scope="colgroup">' + pendingGroup + "</th></tr>"; pendingGroup = null; }
        var min = null; if (r.best && !same) min = Math.min.apply(null, vals);
        html += '<tr><th scope="row">' + r.l + "</th>" + vals.map(function (v) {
          var cell;
          if (r.bool) cell = boolCell(v);
          else if (r.best && min !== null && v === min) cell = '<span class="best">' + (r.f ? r.f(v) : v) + "<small>" + (r.tag || "LOWEST") + "</small></span>";
          else cell = esc(r.f ? r.f(v) : v) + (r.old && isOld(v) ? ' <span class="chip">Older</span>' : "");
          return "<td>" + cell + "</td>"; }).join("") + "</tr>"; shown++;
      });
      root.innerHTML = '<div class="note" role="status">' + icon("check") + (onlyDiff ? "Showing " + shown + " rows that differ." + (hidden.length ? " " + hidden.length + " identical rows are hidden: " + hidden.join(", ") + "." : "") : "Showing all " + shown + " rows. Turn on “Show differences only” to hide rows that are the same.") + "</div>" +
        '<div class="table-wrap" tabindex="0" role="region" aria-label="Comparison table, scrollable"><table class="compare"><thead>' + head + "</thead><tbody>" + html + "</tbody></table></div>";
      $$("[data-rm]", root).forEach(function (b) { b.addEventListener("click", function () { var id = b.getAttribute("data-rm"); list = list.filter(function (d) { return d.id !== id; }); if (!fromUrl) store.set(list.map(function (d) { return d.id; })); render(); }); });
      var url = location.origin + location.pathname + "?ids=" + list.map(function (d) { return d.id; }).join(",");
      $("#share-link").textContent = url;
      $("#line-share").href = "https://line.me/R/msg/text/?" + encodeURIComponent("Dorm comparison: " + url);
    }
    diff.addEventListener("change", render);
    $("#copy-link").addEventListener("click", function () { var t = $("#share-link").textContent; copyText(t).then(function () { announce("Link copied."); $("#copy-state").textContent = "Link copied"; }, function () { $("#copy-state").textContent = "Copy failed. Select the link and copy it."; }); });
    $("#clear-compare").addEventListener("click", function (e) { e.preventDefault(); list = []; store.set([]); render(); });
    render();
  }

  function initMap() {
    var state = { budget: "all", room: "any", sel: "A" };
    var pins = $("#pins"), items = $("#map-list"), pop = $("#popup"), count = $("#map-count");
    function filtered() { return DORMS.filter(function (d) { return matches(d, { q: "", budget: state.budget, areas: [], room: state.room, fac: [], pets: false }); }); }
    function render() {
      var list = filtered(); if (list.length && !list.some(function (d) { return d.id === state.sel; })) state.sel = list[0].id; if (!list.length) state.sel = null;
      count.textContent = list.length + (list.length === 1 ? " dorm in view" : " dorms in view");
      pins.innerHTML = list.map(function (d) { return '<button class="pin" type="button" style="left:' + d.x + "%;top:" + d.y + '%" data-id="' + d.id + '" aria-pressed="' + (d.id === state.sel) + '" aria-label="' + esc(d.name) + ", " + fmt(d.rent) + ' THB per month">' + fmt(d.rent) + "</button>"; }).join("");
      items.innerHTML = list.length ? list.map(function (d) { return '<button class="item" type="button" data-id="' + d.id + '" aria-pressed="' + (d.id === state.sel) + '">' + photo(d.name).replace("<span>Photo placeholder</span>", "") + '<span><strong>' + esc(d.name) + '</strong><br><span class="small muted">' + esc(d.area) + " · " + distText(d.gate) + '</span><br><strong style="font-size:1.2rem">' + fmt(d.rent) + '</strong> <span class="small muted">THB / month</span></span></button>'; }).join("") : '<div class="empty"><p>No dorms match these filters.</p></div>';
      var s = state.sel && byId(state.sel);
      pop.hidden = !s;
      if (s) pop.innerHTML = "<div><strong style=\"font-size:1.1rem\">" + esc(s.name) + '</strong><p class="small muted">' + esc(s.area) + " · " + distText(s.gate) + ' to gate</p><p><strong style="font-size:1.4rem">' + fmt(s.rent) + '</strong> <span class="small muted">THB / month · first payment ≈ ' + fmt(firstPay(s)) + '</span></p></div><div class="actions"><a class="btn btn-primary sm" href="dorm.html?id=' + s.id + '">Details</a><button class="btn btn-secondary sm compare-btn" type="button" data-id="' + s.id + '" aria-pressed="false">Add to compare</button></div>';
      refreshCompareUI();
    }
    document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-id].pin, [data-id].item"); if (b) { state.sel = b.getAttribute("data-id"); render(); } });
    $("#m-budget").addEventListener("change", function () { state.budget = this.value; render(); });
    $("#m-room").addEventListener("change", function () { state.room = this.value; render(); });
    render();
  }

  function initDetail() {
    var id = new URLSearchParams(location.search).get("id") || "A", d = byId(id), root = $("#detail-root");
    if (!d) { root.innerHTML = '<div class="container section"><div class="empty"><h1>Dorm not found</h1><p class="muted">This dorm is not in the sample list.</p><a class="btn btn-primary" href="find-dorm.html">Back to search</a></div></div>'; return; }
    document.title = d.name + " | MSU Dorm Finder";
    function row(a, b) { return '<div class="kv"><dt>' + a + "</dt><dd>" + b + "</dd></div>"; }
    var inc = [["ac", "Air-con"], ["wifi", "Wi-Fi"], ["fridge", "Fridge"], ["heater", "Water heater"], ["furniture", "Bed, wardrobe and desk"], ["parking", "Parking"], ["cctv", "CCTV"], ["guard", "Night guard"], ["laundry", "Laundry"]];
    var has = inc.filter(function (f) { return d[f[0]] === true; }), none = inc.filter(function (f) { return d[f[0]] === null; });
    var similar = DORMS.filter(function (x) { return x.id !== d.id; }).sort(function (a, b) { return (a.area === d.area ? 0 : 1) - (b.area === d.area ? 0 : 1) || Math.abs(a.rent - d.rent) - Math.abs(b.rent - d.rent); }).slice(0, 3);
    var shareUrl = location.href;
    root.innerHTML =
      '<div class="container" style="padding-top:28px;padding-bottom:20px"><nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span><a href="find-dorm.html">Find Dorm</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(d.name) + "</span></nav>" +
      '<div class="detail-top" style="margin-top:16px"><div class="stack" style="--s:10px"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><h1 style="font-size:clamp(2rem,4vw,2.75rem)">' + esc(d.name) + '</h1><span class="chip yl">' + (d.ac ? "Air-con" : "Fan") + '</span></div>' +
      '<p class="loc" style="font-size:1rem">' + icon("pin") + esc(d.area) + " · " + distText(d.gate) + ' to gate</p><p class="loc" style="font-size:1rem">' + icon("clock") + "Details verified " + dateText(d.verified) + " (sample)</p></div></div></div>" +
      '<div class="container" style="padding-bottom:32px"><div class="gallery"><div class="big">' + photo(d.name + ", photo 1 of 8").replace('class="ph"', 'class="ph big" style="min-height:432px"') + '</div><div class="side">' + photo(d.name + ", photo 2") + photo(d.name + ", photo 3") + "</div></div></div>" +
      '<div class="container"><nav class="tabs" aria-label="Sections"><a href="#cost" aria-current="true">Cost</a><a href="#facilities">Facilities</a><a href="#rules">Rules and safety</a><a href="#location">Location</a><a href="#reviews">Reviews</a></nav></div>' +
      '<div class="container detail-layout"><div class="detail-main">' +
      '<section id="cost"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><h2>Cost summary</h2><span class="chip yl">Sample</span></div><div class="cost">' +
      "<h3>Pay on day one</h3><dl class=\"stack\" style=\"--s:12px\">" + row("Rent (1 month)", fmt(d.rent) + " THB") + row("Deposit", fmt(d.deposit) + " THB") + '</dl><hr class="rule"><div class="kv"><span style="font-weight:600">Total on day one</span><span class="total">' + fmt(firstPay(d)) + " THB</span></div>" +
      "<h3>Billed by use</h3><dl class=\"stack\" style=\"--s:12px\">" + row("Electricity", d.power + " THB / unit") + row("Water", waterText(d)) + row("Contract", esc(d.contract)) + "</dl>" +
      '<p class="small muted">Ask the dorm how the deposit is returned when the contract ends.</p><div class="actions"><a class="btn btn-primary" href="https://line.me/R/msg/text/?' + encodeURIComponent(d.name + " costs: first payment " + fmt(firstPay(d)) + " THB. " + shareUrl) + '" target="_blank" rel="noopener">' + icon("chat") + ' Send summary to a parent on LINE</a><button class="btn btn-secondary" type="button" id="copy-detail">Copy link</button></div><p class="small" id="copy-detail-state" role="status"></p></div></section>' +
      '<section id="facilities"><div><h2>Facilities</h2><p class="muted">Only what the dorm has stated is shown as included.</p></div><div class="facility-grid">' + has.map(function (f) { return '<div class="facility"><span class="badge">' + icon("check") + "</span>" + f[1] + "</div>"; }).join("") + "</div>" +
      (none.length ? '<div class="chips" style="align-items:center"><span class="small muted" style="font-weight:600">Not stated by the dorm:</span>' + none.map(function (f) { return '<span class="chip muted-chip">' + f[1] + "</span>"; }).join("") + "</div>" : "") + "</section>" +
      '<section id="rules"><h2>Rules and safety</h2><div class="two"><div class="card"><div style="display:flex;gap:12px;align-items:center"><span class="badge sm">' + icon("shield") + "</span><h3>Rules</h3></div><dl class=\"stack\" style=\"--s:12px\">" + row("Pets", d.pets === true ? "Allowed" : d.pets === false ? "Not allowed" : "Not stated") + row("Contract", esc(d.contract)) + row("Visitors", "Not stated") + "</dl></div>" +
      '<div class="card"><div style="display:flex;gap:12px;align-items:center"><span class="badge sm">' + icon("shield") + "</span><h3>Safety</h3></div><dl class=\"stack\" style=\"--s:12px\">" + row("CCTV", d.cctv === true ? "Yes" : d.cctv === false ? "No" : "Not stated") + row("Night guard", d.guard === true ? "Yes" : d.guard === false ? "No" : "Not stated") + row("Emergency contact", "See contact card") + "</dl></div></div></section>" +
      '<section id="location"><h2>Location</h2><div class="ph" style="min-height:220px;border-radius:20px" role="img" aria-label="Map placeholder">' + icon("image") + "<span>Map placeholder: dorm location</span></div><div class=\"grid cols-3\" style=\"gap:12px\">" +
      [["Main gate", distText(d.gate)], ["Convenience store", "150 m (sample)"], ["Songthaew stop", "100 m (sample)"]].map(function (x) { return '<div class="facility" style="gap:12px">' + icon("pin") + '<span><span class="small muted">' + x[0] + '</span><br><strong>' + x[1] + "</strong></span></div>"; }).join("") + '</div><a class="btn btn-secondary" style="width:fit-content" href="map.html">See on the map</a></section>' +
      '<section id="reviews"><div><h2>Reviews</h2><p class="muted">Moderated. Sample reviews for design review.</p></div><div style="display:flex;flex-wrap:wrap;gap:24px"><div class="score"><strong>4.2</strong><span class="small muted">12 sample reviews</span></div><div class="stack" style="--s:14px;flex:1;min-width:260px">' +
      [["Cleanliness", 4.5], ["Security", 4.0], ["Noise", 3.5], ["Owner response", 4.5]].map(function (x) { return '<div class="bar-row"><span style="font-weight:500">' + x[0] + '</span><span class="bar" role="img" aria-label="' + x[1] + ' out of 5"><i style="width:' + (x[1] / 5 * 100) + '%"></i></span><strong>' + x[1].toFixed(1) + "</strong></div>"; }).join("") + '</div></div><div class="two">' +
      [["S", "Student, Year 1", "Nov 2026", "Clean building and quick repairs. The room is quiet at night."], ["P", "Parent", "Oct 2026", "Costs matched what the dorm told us. Easy to reach by LINE."]].map(function (r) { return '<article class="rv"><div style="display:flex;gap:12px;align-items:center"><span class="avatar" aria-hidden="true">' + r[0] + '</span><div><strong>' + r[1] + '</strong><br><span class="small muted">' + r[2] + "</span></div></div><p>" + r[3] + "</p></article>"; }).join("") + "</div></section></div>" +
      '<aside class="aside" aria-label="Contact"><div class="aside-card"><p class="price"><strong style="font-size:2.5rem">' + fmt(d.rent) + "</strong> <span>THB / month</span></p><p class=\"first\">First payment ≈ " + fmt(firstPay(d)) + " THB</p>" +
      (d.rooms > 0 ? '<span class="chip yl" style="width:fit-content">' + icon("check") + d.rooms + (d.rooms === 1 ? " room" : " rooms") + " available (sample)</span>" : '<span class="chip muted-chip" style="width:fit-content">No rooms available (sample)</span>') + '<hr class="rule">' +
      '<span class="btn btn-primary block" aria-disabled="true" role="link" title="Placeholder number">' + icon("phone") + " Call 043-XXX-XXX</span>" +
      '<a class="btn btn-secondary block" href="contact.html">' + icon("chat") + " Message the dorm</a>" +
      '<button class="btn btn-secondary block compare-btn" type="button" data-id="' + d.id + '" aria-pressed="false">Add to compare</button>' +
      '<p class="small muted">Booking is confirmed with the dorm. Contact hours: Mon–Fri, 08:30–16:30 (placeholder).</p><hr class="rule"><p class="small muted" style="display:flex;gap:10px;align-items:center">' + icon("shield") + "Details last verified " + dateText(d.verified) + " (sample)</p></div></aside></div>" +
      '<section class="section alt"><div class="container"><h2 style="margin-bottom:28px">Similar dorms nearby</h2><div class="grid cols-3">' + similar.map(function (s) { return '<article class="dorm-card">' + photo(s.name) + '<div class="dc-body"><h3><a href="dorm.html?id=' + s.id + '" style="text-decoration:none">' + esc(s.name) + '</a></h3><p class="loc small">' + icon("pin") + esc(s.area) + " · " + distText(s.gate) + '</p><p class="price"><strong style="font-size:1.5rem">' + fmt(s.rent) + "</strong> <span>THB / month</span></p></div></article>"; }).join("") + "</div></div></section>";
    var tabs = $$(".tabs a"), secs = tabs.map(function (a) { return $(a.getAttribute("href")); });
    function spy() { var y = window.scrollY + 190, cur = 0; secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; }); tabs.forEach(function (a, i) { a.setAttribute("aria-current", i === cur ? "true" : "false"); }); }
    window.addEventListener("scroll", spy); spy();
    $("#copy-detail").addEventListener("click", function () { var s = $("#copy-detail-state"); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(function () { s.textContent = "Link copied"; }, function () { s.textContent = "Copy failed"; }); else s.textContent = "Copy is not available in this browser."; });
    refreshCompareUI();
  }

  function initContact() {
    var form = $("#contact-form"), status = $("#form-status");
    var rules = [["name", function (v) { return v.trim().length > 1; }], ["reach", function (v) { return v.trim().length > 3; }], ["message", function (v) { return v.trim().length > 9; }]];
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, bad = null;
      rules.forEach(function (r) {
        var el = $("#" + r[0]), good = r[1](el.value);
        el.setAttribute("aria-invalid", String(!good));
        if (!good) { ok = false; if (!bad) bad = el; }
      });
      var c = $("#consent");
      c.setAttribute("aria-invalid", String(!c.checked));
      if (!c.checked) { ok = false; if (!bad) bad = c; }
      status.className = "form-status show";
      if (!ok) { status.textContent = "Check the highlighted fields and try again."; bad.focus(); return; }
      status.textContent = "Thanks. This is a design demo, so no message was sent.";
      form.reset();
    });
    $$("#contact-form input, #contact-form textarea").forEach(function (el) {
      el.addEventListener("input", function () { el.setAttribute("aria-invalid", "false"); });
    });
  }

  /* ---------- start ---------- */
  renderChrome();
  if (["find", "map", "detail", "compare"].indexOf(page) > -1) addTray();
  if (page === "home") initHome();
  if (page === "find") initFind();
  if (page === "compare") initCompare();
  if (page === "map") initMap();
  if (page === "detail") initDetail();
  if (page === "contact") initContact();
  refreshCompareUI();
})();
