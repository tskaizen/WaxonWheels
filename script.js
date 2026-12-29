(function () {
  document.documentElement.classList.remove("no-js");

  // Mobile menu: an overlay panel under the sticky header, so opening it never moves the page
  var root = document.documentElement, header = document.querySelector(".site-header");
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("mobile-nav");
  if (btn && nav) {
    var setMenu = function (o) {
      if (o && header) root.style.setProperty("--nav-bottom", Math.max(0, Math.round(header.getBoundingClientRect().bottom)) + "px");
      nav.classList.toggle("open", o); btn.setAttribute("aria-expanded", String(o));
      root.classList.toggle("menu-open", o); root.classList.toggle("locked", o);
    };
    btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("click", function (e) { if (nav.classList.contains("open") && !header.contains(e.target)) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); btn.focus(); } });
    window.matchMedia("(min-width: 1080px)").addEventListener("change", function (m) { if (m.matches) setMenu(false); });
  }

  // Quick services bar: slides in under the header once you scroll, so every service is one tap away
  if (header) {
    var page = location.pathname.split("/").pop() || "index.html";
    var items = [
      ["detailing.html", "Detailing"], ["paint-headlights.html", "Paint"], ["rv-trailers.html", "RV & Trailers"],
      ["boats-motorcycles.html", "Boats & Bikes"], ["tel:5618041299", "Call", "call"]
    ];
    var bar = document.createElement("nav"); bar.className = "svc-bar"; bar.setAttribute("aria-label", "Services");
    bar.innerHTML = items.map(function (i) { return '<a href="' + i[0] + '"' + (i[2] ? ' class="' + i[2] + '" aria-label="Call Wax On Wheels at (561) 804-1299"' : "") + (page === i[0] ? ' aria-current="page"' : "") + ">" + i[1].replace("&", "&amp;") + "</a>"; }).join("");
    header.appendChild(bar);
    var ticking = false, update = function () { ticking = false; header.classList.toggle("scrolled", window.scrollY > 140); };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  // Desktop dropdown keyboard / tap support
  document.querySelectorAll(".has-dd > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = b.parentElement, o = li.classList.toggle("open");
      b.setAttribute("aria-expanded", String(o));
    });
  });
  document.addEventListener("click", function (e) {
    document.querySelectorAll(".has-dd.open").forEach(function (li) {
      if (!li.contains(e.target)) { li.classList.remove("open"); li.querySelector("button").setAttribute("aria-expanded", "false"); }
    });
  });

  // Gallery filters + lightbox
  var filters = document.querySelectorAll(".filters button");
  filters.forEach(function (f) {
    f.addEventListener("click", function () {
      filters.forEach(function (x) { x.setAttribute("aria-pressed", String(x === f)); });
      var cat = f.dataset.filter;
      document.querySelectorAll(".gallery figure").forEach(function (fig) {
        fig.style.display = (cat === "all" || fig.dataset.cat === cat) ? "" : "none";
      });
    });
  });
  var lb = document.querySelector(".lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    document.querySelectorAll(".gallery img").forEach(function (img) {
      img.addEventListener("click", function () { lbImg.src = img.src; lbImg.alt = img.alt; lb.classList.add("open"); document.documentElement.classList.add("locked"); lb.querySelector("button").focus(); });
    });
    var close = function () { if (!lb.classList.contains("open")) return; lb.classList.remove("open"); document.documentElement.classList.remove("locked"); };
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "BUTTON") close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
  }

  // Prefill service from ?service= on contact page
  var sel = document.getElementById("service");
  if (sel) {
    var want = new URLSearchParams(location.search).get("service");
    if (want) for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === want) sel.selectedIndex = i;
  }

  // Form submit: post to Formspree (emails the owner); fall back to the visitor's email app if the endpoint is unset or fails
  var form = document.querySelector("form[data-quote]");
  if (form) {
    var pd = document.getElementById("pd"); if (pd) pd.min = new Date().toISOString().slice(0, 10);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector("[name=bot-field]").value) return;
      var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
      var opt = form.querySelector("#service").selectedOptions[0];
      data.service_label = opt ? opt.text : data.service;
      var btn = form.querySelector("button[type=submit]"); btn.disabled = true;
      var done = function () { form.closest(".form-card").classList.add("sent"); };
      var fallback = function () {
        var lines = []; Object.keys(data).forEach(function (k) { if (k !== "bot-field" && data[k]) lines.push(k.replace(/_/g, " ") + ": " + data[k]); });
        location.href = "mailto:" + form.dataset.to + "?subject=" + encodeURIComponent("Appointment request: " + data.service_label) + "&body=" + encodeURIComponent(lines.join("\n"));
        done();
      };
      var endpoint = form.dataset.endpoint || "";
      if (!/^https:\/\/formspree\.io\/f\/\w+$/.test(endpoint) || /REPLACE/i.test(endpoint)) { fallback(); return; }
      data._subject = "Appointment request: " + data.service_label;
      fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { if (r.ok) done(); else fallback(); }).catch(fallback);
    });
  }

  // Before/after and luxury photos open in the same lightbox
  var lb2 = document.querySelector(".lightbox");
  if (lb2) document.querySelectorAll(".ba img, .lad img").forEach(function (img) {
    img.addEventListener("click", function () { var i = lb2.querySelector("img"); i.src = img.src; i.alt = img.alt; lb2.classList.add("open"); document.documentElement.classList.add("locked"); lb2.querySelector("button").focus(); });
  });

  // Cookie choice. Google Maps is the only thing that sets cookies, so it waits for consent.
  // Any analytics or ad script added later must also wait for choice() === "accepted".
  var KEY = "wow-consent", memory = null;
  var choice = function () { try { return localStorage.getItem(KEY) || memory; } catch (e) { return memory; } };
  var maps = document.querySelectorAll("[data-map]");
  var placeholders = [];
  maps.forEach(function (m) { placeholders.push(m.innerHTML); });
  var showMap = function (m) {
    if (m.querySelector("iframe")) return;
    var f = document.createElement("iframe");
    f.src = m.dataset.map; f.title = m.dataset.title;
    m.textContent = ""; m.appendChild(f);
  };
  maps.forEach(function (m) { m.addEventListener("click", function (e) { if (e.target.closest("button")) showMap(m); }); });
  var banner = null;
  var decide = function (v) {
    memory = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
    if (banner) { banner.remove(); banner = null; }
    maps.forEach(function (m, i) { if (v === "accepted") showMap(m); else m.innerHTML = placeholders[i]; });
  };
  var ask = function () {
    if (banner) return;
    banner = document.createElement("section");
    banner.className = "consent";
    banner.setAttribute("aria-label", "Cookie choice");
    banner.innerHTML = '<p>We use Google Maps, which may set cookies. It stays off unless you accept. <a href="privacy.html">Privacy Policy</a></p><div><button type="button" data-v="declined">Decline</button><button type="button" data-v="accepted">Accept</button></div>';
    var link = document.querySelector('a[href$="privacy.html"]');
    if (link) banner.querySelector("a").href = link.getAttribute("href");
    banner.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) decide(b.dataset.v); });
    document.body.insertBefore(banner, document.body.firstChild);
  };
  document.querySelectorAll("[data-consent-reset]").forEach(function (b) { b.addEventListener("click", ask); });
  if (choice() === "accepted") maps.forEach(showMap);
  else if (choice() !== "declined") ask();

  // Photos that open the lightbox also work from the keyboard
  if (document.querySelector(".lightbox")) document.querySelectorAll(".gallery img, .ba img, .lad img").forEach(function (img) {
    img.tabIndex = 0; img.setAttribute("role", "button");
    img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); img.click(); } });
  });

  // Reveal
  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else els.forEach(function (el) { el.classList.add("in"); });

  var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
})();
