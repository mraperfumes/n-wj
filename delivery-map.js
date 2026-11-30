/* Nawaje map picker: search anywhere in Nigeria or drag the pin. GPS is optional. */
(function () {
  "use strict";
  var ND = window.NawajeDelivery, openBtn = document.getElementById("pickOnMap");
  if (!openBtn) return;
  if (!ND || !window.L) { openBtn.hidden = true; return; } // map library blocked: manual address still works
  var css = ".mp{position:fixed;inset:0;z-index:99999;background:#0a0a0a;display:none;flex-direction:column;color:#fff}.mp.open{display:flex}" +
    ".mp-top{display:flex;gap:8px;padding:10px;align-items:center}.mp-top input{flex:1;min-width:0;padding:11px;border-radius:8px;border:1px solid #c9a24b;background:#151515;color:#fff;font-size:16px}" +
    ".mp-top button,.mp-foot button{padding:11px 14px;border-radius:8px;border:0;font-weight:600;cursor:pointer;background:#c9a24b;color:#000}.mp-top .mp-x{background:#222;color:#fff}" +
    ".mp-res{max-height:30vh;overflow:auto}.mp-res button{display:block;width:100%;text-align:left;background:#151515;color:#fff;border-bottom:1px solid #2a2a2a;border-radius:0;font-weight:400}" +
    "#mpMap{flex:1;min-height:200px}.mp-foot{padding:10px;display:flex;flex-direction:column;gap:8px}.mp-lbl{font-size:.85rem;color:#ccc;min-height:2.4em}" +
    ".mp-pin{width:22px;height:22px;border-radius:50%;background:#c9a24b;border:3px solid #fff;box-shadow:0 0 0 2px #000}.mp-shop{background:#fff;border-color:#000}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var el = document.createElement("div"); el.className = "mp"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Choose delivery location");
  el.innerHTML = '<div class="mp-top"><input id="mpQ" type="search" placeholder="Search area, street or city in Nigeria"><button id="mpGo" type="button">Search</button><button class="mp-x" id="mpX" type="button" aria-label="Close map">✕</button></div>' +
    '<div class="mp-res" id="mpRes"></div><div id="mpMap"></div><div class="mp-foot"><div class="mp-lbl" id="mpLbl">Tap the map or drag the pin to your exact delivery spot.</div>' +
    '<button id="mpGps" type="button" style="background:#222;color:#fff">Use my GPS (optional)</button><button id="mpOk" type="button">Confirm this location</button></div>';
  document.body.appendChild(el);
  var $ = function (id) { return document.getElementById(id); }, map, pin, label = "", timer;
  var NG = "https://nominatim.openstreetmap.org/";
  function get(u) { var c = new AbortController(); var t = setTimeout(function () { c.abort(); }, 8000); return fetch(u, { signal: c.signal }).then(function (r) { return r.json(); }).finally(function () { clearTimeout(t); }); }
  function icon(c) { return L.divIcon({ className: "", html: '<div class="mp-pin ' + c + '"></div>', iconSize: [22, 22], iconAnchor: [11, 11] }); }
  function move(ll, text) {
    pin.setLatLng(ll); label = text || ""; $("#mpLbl").textContent = text || "Finding address…";
    if (text) return; clearTimeout(timer);
    timer = setTimeout(function () {
      get(NG + "reverse?format=jsonv2&lat=" + ll.lat + "&lon=" + ll.lng).then(function (d) { label = d && d.display_name || ""; $("#mpLbl").textContent = label || "Pin placed. Address name unavailable — distance will still be measured."; }).catch(function () { $("#mpLbl").textContent = "Pin placed. Address name unavailable — distance will still be measured."; });
    }, 700);
  }
  function init() {
    if (map) return;
    var p = ND.getPin(), start = p ? [p.lat, p.lng] : [9.08, 8.68];
    map = L.map("mpMap").setView(start, p ? 15 : 6);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
    L.marker([ND.dispatch.lat, ND.dispatch.lng], { icon: icon("mp-shop"), interactive: false, title: "Nawaje dispatch" }).addTo(map);
    pin = L.marker(start, { draggable: true, icon: icon("") }).addTo(map);
    pin.on("dragend", function () { move(pin.getLatLng()); });
    map.on("click", function (e) { move(e.latlng); });
  }
  function open() { el.classList.add("open"); init(); setTimeout(function () { map.invalidateSize(); }, 50); }
  function close() { el.classList.remove("open"); }
  function search() {
    var q = $("#mpQ").value.trim(); if (!q) return; var res = $("#mpRes"); res.textContent = "Searching…";
    get(NG + "search?format=jsonv2&limit=5&countrycodes=ng&q=" + encodeURIComponent(q)).then(function (a) {
      res.textContent = a.length ? "" : "No match. Try adding the city/state, or tap the map.";
      a.forEach(function (r) { var b = document.createElement("button"); b.type = "button"; b.textContent = r.display_name;
        b.onclick = function () { var ll = L.latLng(parseFloat(r.lat), parseFloat(r.lon)); map.setView(ll, 16); move(ll, r.display_name); res.textContent = ""; }; res.appendChild(b); });
    }).catch(function () { res.textContent = "Search unavailable right now. Tap the map to place your pin instead."; });
  }
  openBtn.addEventListener("click", open);
  $("#mpX").onclick = close; $("#mpGo").onclick = search;
  $("#mpQ").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); search(); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  $("#mpGps").onclick = function () {
    if (!navigator.geolocation) { $("#mpLbl").textContent = "GPS isn't available. Search or tap the map instead."; return; }
    $("#mpLbl").textContent = "Getting GPS…";
    navigator.geolocation.getCurrentPosition(function (p) { var ll = L.latLng(p.coords.latitude, p.coords.longitude); map.setView(ll, 16); move(ll); },
      function () { $("#mpLbl").textContent = "GPS unavailable — no problem. Search or tap the map instead."; }, { enableHighAccuracy: true, timeout: 10000 });
  };
  $("#mpOk").onclick = function () { var ll = pin.getLatLng(); close(); ND.setPin(ll.lat, ll.lng, label); };
})();
