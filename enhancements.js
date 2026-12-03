/* =========================================================
   Shree Ram Hotel & Lodge — Add-on: enhancements.js
   Load AFTER script.js (and after GSAP). Everything is injected
   from here, so index.html needs no other change.
   Turn any feature off by setting it to false below.
   ========================================================= */
(function () {
  "use strict";

  const FEATURES = {
    preloader: true,
    scrollProgress: true,
    backToTop: true,
    cursor: true,
    marquee: true,
    buttonEffects: true,
    roomGlow: true,
    parallax: true,
    reviews: true,
    faq: true,
    priceEstimate: true,
    googleMapPhotos: false, // Set to true after adding your Google Maps Place ID + API key or photo URLs below
  };

  /* ---------- GOOGLE MAPS PHOTO INTEGRATION ---------- */
  // Option A: Paste direct image URLs copied from your Google Maps listing
  // Option B: Provide your Google Places API key + Place ID to auto-load photos
  const GOOGLE_MAP_PHOTOS = {
    apiKey: "",
    placeId: "",
    hero: "",
    lobby: "",
    rooms: [], // e.g., ["https://lh3.googleusercontent.com/...", ...]
  };

  /* ---------- EDIT THESE ---------- */

  // Trust strip under the hero
  const MARQUEE = [
    "Free high-speed Wi-Fi",
    "Free secure parking",
    "24-hour front desk",
    "2 to 8 Bed AC Rooms & Halls",
    "Full power backup",
    "Family suites",
    "Daily housekeeping",
  ];

  // !! SAMPLE TEXT — replace with real guest reviews (or set FEATURES.reviews = false)
  const REVIEWS = [
    { name: "Guest name", trip: "Family stay", text: "Replace this with a real review from one of your guests." },
    { name: "Guest name", trip: "Business trip", text: "Replace this with a real review from one of your guests." },
    { name: "Guest name", trip: "Pilgrimage visit", text: "Replace this with a real review from one of your guests." },
  ];

  // Answers match what is already written on your site — edit freely
  const FAQS = [
    { q: "What are the check-in and check-out times?", a: "Check-in is at 12:00 PM and check-out is at 11:00 AM. If you need an early check-in, mention it in the enquiry form and the front desk will confirm." },
    { q: "Is parking available?", a: "Yes. Free private parking is available for cars and two-wheelers, with round-the-clock monitoring." },
    { q: "What types of AC rooms and halls are available?", a: "All 6 room and hall categories are air-conditioned: 2 Bed AC (Non-Attached), 2 Bed AC (Attached), 3 Bed AC (Attached), plus 5 Bed, 6 Bed, and 8 Bed Family AC Halls with attached bathrooms." },
    { q: "How many guests can stay in the 5 to 8 Bed Family AC Halls?", a: "Our 5, 6, and 8 Bed AC Halls comfortably accommodate 5 to 12 guests together, with attached bathrooms, TV, Wi-Fi, and geyser hot water." },
    { q: "How do I book a room?", a: "Call the front desk, message us on WhatsApp, or fill in the booking enquiry form on this page. We reply with availability as soon as we can." },
    { q: "Is Wi-Fi free?", a: "Yes. High-speed Wi-Fi is free in all rooms and in the lounge." },
  ];

  /* ---------- helpers ---------- */
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function el(html) {
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  const refresh = () => { if (hasGSAP) window.ScrollTrigger.refresh(); };

  /* ---------- 1. preloader ---------- */
  function preloader() {
    if (reduced) return;
    const logo = ($(".brand-logo") || {}).src || "";
    const p = el(
      '<div class="fx-preloader" aria-hidden="true"><div class="fx-pre-inner">' +
      (logo ? '<img src="' + esc(logo) + '" alt="" />' : "") +
      '<div class="fx-pre-name">SHREE RAM</div><div class="fx-pre-sub">HOTEL &amp; LODGE</div>' +
      '<div class="fx-pre-bar"><span></span></div></div></div>'
    );
    document.body.prepend(p);
    document.documentElement.classList.add("fx-loading");
    const t0 = performance.now();
    let finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      setTimeout(function () {
        p.classList.add("is-done");
        document.documentElement.classList.remove("fx-loading");
        setTimeout(function () { p.remove(); refresh(); }, 1000);
      }, Math.max(0, 1200 - (performance.now() - t0)));
    }
    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });
    setTimeout(finish, 6000); // failsafe
  }

  /* ---------- 2. scroll progress + back to top ---------- */
  function progressAndTop() {
    const bar = FEATURES.scrollProgress ? el('<div class="fx-progress" aria-hidden="true"><span></span></div>') : null;
    const btn = FEATURES.backToTop
      ? el('<button type="button" class="fx-top" aria-label="Back to top"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="fx-top-track" cx="22" cy="22" r="19"/><circle class="fx-top-ring" cx="22" cy="22" r="19"/></svg><b aria-hidden="true">&uarr;</b></button>')
      : null;
    if (bar) document.body.appendChild(bar);
    if (btn) document.body.appendChild(btn);
    const C = 2 * Math.PI * 19;
    const ring = btn && $(".fx-top-ring", btn);
    if (ring) ring.style.strokeDasharray = C;

    function update() {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      if (bar) bar.firstElementChild.style.transform = "scaleX(" + p + ")";
      if (ring) ring.style.strokeDashoffset = C * (1 - p);
      if (btn) btn.classList.toggle("show", window.scrollY > window.innerHeight * 1.2);
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    if (btn) btn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---------- 3. cursor follower ---------- */
  function cursor() {
    if (reduced || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const ring = el('<div class="fx-cursor" aria-hidden="true"></div>');
    const dot = el('<div class="fx-cursor-dot" aria-hidden="true"></div>');
    document.body.append(ring, dot);
    let x = 0, y = 0, rx = 0, ry = 0, shown = false;
    window.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY;
      if (!shown) { shown = true; rx = x; ry = y; ring.classList.add("on"); dot.classList.add("on"); }
      dot.style.transform = "translate3d(" + x + "px," + y + "px,0) translate(-50%,-50%)";
    }, { passive: true });
    (function loop() {
      rx += (x - rx) * 0.16; ry += (y - ry) * 0.16;
      ring.style.transform = "translate3d(" + rx + "px," + ry + "px,0) translate(-50%,-50%)";
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", function (e) {
      ring.classList.toggle("hot", !!(e.target.closest && e.target.closest("a,button,input,select,textarea,.room-card,.gallery-item")));
    });
    document.documentElement.addEventListener("mouseleave", function () { shown = false; ring.classList.remove("on"); dot.classList.remove("on"); });
  }

  /* ---------- 4. marquee strip ---------- */
  function marquee() {
    const about = $("#about");
    if (!about || !MARQUEE.length) return;
    const row = MARQUEE.map((t) => "<span>" + esc(t) + "</span><i aria-hidden=\"true\">&#10022;</i>").join("");
    const m = el('<div class="fx-marquee" role="presentation"><div class="fx-marquee-track"><div>' + row + '</div><div aria-hidden="true">' + row + "</div></div></div>");
    about.parentNode.insertBefore(m, about);
  }

  /* ---------- 5. button shine + ripple ---------- */
  function buttonEffects() {
    $$(".btn-signal").forEach((b) => b.appendChild(el('<span class="fx-shine" aria-hidden="true"></span>')));
    if (reduced) return;
    document.addEventListener("pointerdown", function (e) {
      const b = e.target.closest && e.target.closest(".btn");
      if (!b) return;
      const r = b.getBoundingClientRect();
      const s = Math.max(r.width, r.height) * 2;
      const rip = el('<span class="fx-ripple" aria-hidden="true"></span>');
      rip.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + (e.clientX - r.left - s / 2) + "px;top:" + (e.clientY - r.top - s / 2) + "px";
      b.appendChild(rip);
      setTimeout(function () { rip.remove(); }, 700);
    });
  }

  /* ---------- 6. room card glow ---------- */
  function roomGlow() {
    $$(".room-card").forEach((card) => {
      card.appendChild(el('<span class="fx-glare" aria-hidden="true"></span>'));
      card.addEventListener("pointermove", function (e) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
        card.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
      }, { passive: true });
    });
  }

  /* ---------- parallax on About image ---------- */
  function parallax() {
    if (!hasGSAP || reduced) return;
    $$(".about-img").forEach((img) => {
      window.gsap.fromTo(img, { yPercent: -6, scale: 1.14 }, {
        yPercent: 6, scale: 1.14, ease: "none",
        scrollTrigger: { trigger: img.closest(".arch-frame") || img, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
  }

  /* ---------- 7. reviews ---------- */
  function reviews() {
    const anchor = $("#location");
    if (!anchor || !REVIEWS.length) return;
    const cards = REVIEWS.map((r, i) =>
      '<figure class="fx-rev-card' + (i === 0 ? " is-active" : "") + '" aria-hidden="' + (i !== 0) + '">' +
      '<div class="fx-stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>' +
      '<blockquote class="fx-rev-text" style="margin-inline:auto">' + esc(r.text) + "</blockquote>" +
      '<figcaption class="fx-rev-by"><span class="fx-rev-av">' + esc((r.name || "G").charAt(0).toUpperCase()) + "</span>" +
      "<span><strong>" + esc(r.name) + "</strong><small>" + esc(r.trip) + "</small></span></figcaption></figure>"
    ).join("");
    const sec = el(
      '<section class="section fx-reviews" id="reviews"><div class="container">' +
      '<div class="section-header"><span class="section-eyebrow">Guest Reviews</span>' +
      '<h2 class="section-title">Words from <em>Our</em> Guests</h2></div>' +
      '<div class="fx-rev-stage" aria-live="polite">' + cards + "</div>" +
      '<div class="fx-rev-dots" role="tablist" aria-label="Choose review">' +
      REVIEWS.map((_, i) => '<button type="button" role="tab" aria-label="Review ' + (i + 1) + '" class="' + (i === 0 ? "is-active" : "") + '"></button>').join("") +
      "</div></div></section>"
    );
    anchor.parentNode.insertBefore(sec, anchor);

    const slides = $$(".fx-rev-card", sec);
    const dots = $$(".fx-rev-dots button", sec);
    let i = 0, timer = null;
    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle("is-active", k === i); s.setAttribute("aria-hidden", String(k !== i)); });
      dots.forEach((d, k) => d.classList.toggle("is-active", k === i));
    }
    function start() { if (!reduced && slides.length > 1) { stop(); timer = setInterval(() => go(i + 1), 6500); } }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    dots.forEach((d, k) => d.addEventListener("click", () => { go(k); start(); }));
    sec.addEventListener("mouseenter", stop);
    sec.addEventListener("mouseleave", start);
    start();
  }

  /* ---------- 8. FAQ ---------- */
  function faq() {
    const anchor = $("#contact");
    if (!anchor || !FAQS.length) return;
    const items = FAQS.map((f, i) =>
      '<div class="fx-faq-item"><h3 style="margin:0"><button type="button" class="fx-faq-q" id="fxq' + i + '" aria-expanded="false" aria-controls="fxa' + i + '">' +
      "<span>" + esc(f.q) + '</span><span class="fx-plus" aria-hidden="true"></span></button></h3>' +
      '<div class="fx-faq-a" id="fxa' + i + '" role="region" aria-labelledby="fxq' + i + '"><div><p>' + esc(f.a) + "</p></div></div></div>"
    ).join("");
    const sec = el(
      '<section class="section fx-faq" id="faq"><div class="container">' +
      '<div class="section-header"><span class="section-eyebrow">Before You Book</span>' +
      '<h2 class="section-title">Questions <em>Guests</em> Ask Us</h2></div>' +
      '<div class="fx-faq-list">' + items + "</div></div></section>"
    );
    anchor.parentNode.insertBefore(sec, anchor);
    $$(".fx-faq-q", sec).forEach((btn) => {
      btn.addEventListener("click", function () {
        const item = btn.closest(".fx-faq-item");
        const open = !item.classList.contains("is-open");
        $$(".fx-faq-item.is-open", sec).forEach((o) => { o.classList.remove("is-open"); $(".fx-faq-q", o).setAttribute("aria-expanded", "false"); });
        item.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
        setTimeout(refresh, 450);
      });
    });
  }

  /* ---------- 9. live price estimate ---------- */
  function priceEstimate() {
    const form = $("#bookingForm");
    const actions = form && $(".form-actions", form);
    const inD = $("#checkInDate"), outD = $("#checkOutDate"), room = $("#roomSelect");
    if (!actions || !inD || !outD || !room) return;
    const box = el('<div class="fx-estimate" aria-live="polite"><span>Estimated stay</span><strong>Pick your dates to see an estimate</strong></div>');
    actions.parentNode.insertBefore(box, actions);
    const out = box.lastElementChild;
    const fmt = (n) => "\u20B9" + n.toLocaleString("en-IN");

    function calc() {
      const nights = Math.round((new Date(outD.value) - new Date(inD.value)) / 864e5);
      const label = room.selectedOptions[0] ? room.selectedOptions[0].textContent : "";
      const m = label.match(/\u20B9\s?([\d,]+)/);
      const price = m ? parseInt(m[1].replace(/,/g, ""), 10) : 0;
      if (!inD.value || !outD.value || !(nights > 0) || !price) {
        box.classList.remove("has");
        out.textContent = "Pick your dates to see an estimate";
        return;
      }
      box.classList.add("has");
      out.innerHTML = nights + (nights > 1 ? " nights" : " night") + " \u00D7 " + fmt(price) + " = <em>" + fmt(nights * price) + "</em>";
    }
    form.addEventListener("input", calc);
    form.addEventListener("change", calc);
    document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".select-room-btn")) setTimeout(calc, 150); });
    document.addEventListener("submit", function () { setTimeout(calc, 200); });
    calc();
  }

  /* ---------- 10. optional Google Maps / Places photo loader ---------- */
  function loadGoogleMapPhotos() {
    function applyPhotoList(urls) {
      if (!urls || !urls.length) return;
      const heroImg = $("#heroImg");
      const aboutImg = $(".about-img");
      const galleryImgs = $$("#galleryRail .gallery-item img");
      if (heroImg && urls[0]) heroImg.src = urls[0];
      if (aboutImg && urls[1]) aboutImg.src = urls[1];
      galleryImgs.forEach(function (img, idx) {
        if (urls[idx]) img.src = urls[idx];
      });
    }

    const manualUrls = [GOOGLE_MAP_PHOTOS.hero, GOOGLE_MAP_PHOTOS.lobby].concat(GOOGLE_MAP_PHOTOS.rooms || []).filter(Boolean);
    if (manualUrls.length) {
      applyPhotoList(manualUrls);
      return;
    }

    if (!GOOGLE_MAP_PHOTOS.apiKey || !GOOGLE_MAP_PHOTOS.placeId) return;

    window.__initShreeRamMapsPhotos = function () {
      if (!window.google || !window.google.maps || !window.google.maps.places) return;
      const service = new window.google.maps.places.PlacesService(document.createElement("div"));
      service.getDetails({ placeId: GOOGLE_MAP_PHOTOS.placeId, fields: ["photos", "formatted_address", "url"] }, function (place, status) {
        if (status !== window.google.maps.places.PlacesServiceStatus.OK || !place) return;
        if (place.photos && place.photos.length) {
          applyPhotoList(place.photos.slice(0, 6).map(function (p) { return p.getUrl({ maxWidth: 1600 }); }));
        }
        if (place.formatted_address && $(".loc-address")) {
          $(".loc-address").textContent = place.formatted_address;
        }
        if (place.url && $(".location-info-card a.btn")) {
          $(".location-info-card a.btn").href = place.url;
        }
      });
    };

    const s = document.createElement("script");
    s.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(GOOGLE_MAP_PHOTOS.apiKey) + "&libraries=places&callback=__initShreeRamMapsPhotos";
    s.async = true;
    s.defer = true;
    document.head.appendChild(s);
  }

  /* ---------- init ---------- */
  function init() {
    if (FEATURES.preloader) preloader();
    if (FEATURES.scrollProgress || FEATURES.backToTop) progressAndTop();
    if (FEATURES.cursor) cursor();
    if (FEATURES.marquee) marquee();
    if (FEATURES.buttonEffects) buttonEffects();
    if (FEATURES.roomGlow) roomGlow();
    if (FEATURES.parallax) parallax();
    if (FEATURES.reviews) reviews();
    if (FEATURES.faq) faq();
    if (FEATURES.priceEstimate) priceEstimate();
    if (FEATURES.googleMapPhotos) loadGoogleMapPhotos();
    refresh();
    window.addEventListener("load", refresh);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
