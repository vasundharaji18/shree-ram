/* =========================================================
   Shree Ram Hotel & Lodge — Animated GSAP + Canvas Engine
   ========================================================= */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "919876543210"; // Replace with actual hotel WhatsApp number
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";

  if (hasGSAP) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  /* ================= THEME MODE (DEFAULT LIGHT) ================= */
  const themeToggle = document.getElementById("themeToggle");
  const themeLabel = themeToggle?.querySelector(".theme-label");

  function applyTheme(theme) {
    const mode = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = mode;
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", String(mode === "dark"));
      themeToggle.setAttribute(
        "aria-label",
        mode === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
    if (themeLabel) {
      themeLabel.textContent = mode === "dark" ? "Light" : "Dark";
    }
  }

  let initialTheme = "light";
  try {
    if (localStorage.getItem("sr_theme") === "dark") initialTheme = "dark";
  } catch (e) {}
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("sr_theme", next);
      } catch (e) {}
    });
  }

  /* ================= FOOTER YEAR & MOBILE NAV ================= */
  const header = document.getElementById("header");
  const navToggle = document.getElementById("navToggle");
  const mainNav = document.getElementById("mainNav");
  const navLinks = document.querySelectorAll(".nav-link");
  const yearEl = document.getElementById("currentYear");
  const sections = document.querySelectorAll("main section[id]");

  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  function updateHeaderOnScroll() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 24);
    }

    const scrollPos = window.scrollY + 140;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute("id");
      const matchingLink = document.querySelector(`.nav-link[href="#${id}"]`);
      if (matchingLink && scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((l) => l.classList.remove("active"));
        matchingLink.classList.add("active");
      }
    });
  }

  window.addEventListener("scroll", updateHeaderOnScroll, { passive: true });
  updateHeaderOnScroll();

  function closeMobileNav() {
    if (!mainNav || !navToggle) return;
    mainNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  }

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    mainNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMobileNav));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMobileNav();
    });
  }

  /* ================= 64-POINT FLOWER CLIP-PATH MORPH ================= */
  function buildPolygonPoints(isFlower) {
    const pts = [];
    const total = 64;
    for (let i = 0; i < total; i++) {
      const theta = (i / total) * Math.PI * 2;
      let r;
      if (isFlower) {
        r = 50 * (0.74 + 0.26 * Math.abs(Math.cos(4 * theta)));
      } else {
        const cos = Math.abs(Math.cos(theta));
        const sin = Math.abs(Math.sin(theta));
        r = Math.min(48 / Math.max(cos, 0.001), 48 / Math.max(sin, 0.001));
        r = Math.min(r, 56);
      }
      const x = (50 + r * Math.cos(theta)).toFixed(2);
      const y = (50 + r * Math.sin(theta)).toFixed(2);
      pts.push(`${x}% ${y}%`);
    }
    return `polygon(${pts.join(", ")})`;
  }

  const squarePoly = buildPolygonPoints(false);
  const flowerPoly = buildPolygonPoints(true);

  document.querySelectorAll(".flower-plus-btn, .flower-arrow-btn").forEach((btn) => {
    btn.style.clipPath = squarePoly;
    btn.addEventListener("mouseenter", () => {
      btn.style.clipPath = flowerPoly;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.clipPath = squarePoly;
    });
  });

  /* ================= MAGNETIC PILL BUTTONS ================= */
  if (hasGSAP && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        window.gsap.to(el, {
          x: dx * 0.25,
          y: dy * 0.35,
          rotation: -1,
          duration: 0.35,
          ease: "power2.out",
          overwrite: "auto",
        });
      });

      el.addEventListener("mouseleave", () => {
        window.gsap.to(el, {
          x: 0,
          y: 0,
          rotation: 0,
          duration: 0.7,
          ease: "elastic.out(1, 0.4)",
          overwrite: "auto",
        });
      });
    });
  }

  /* ================= HERO STARFIELD CANVAS ================= */
  const heroEl = document.getElementById("hero");
  const starsCanvas = document.getElementById("heroStarsCanvas");
  let starsActive = true;

  if (starsCanvas && !prefersReducedMotion) {
    const sCtx = starsCanvas.getContext("2d");
    let stars = [];

    function resizeStars() {
      const rect = starsCanvas.getBoundingClientRect();
      starsCanvas.width = rect.width || window.innerWidth;
      starsCanvas.height = rect.height || window.innerHeight;
      const count = Math.max(30, Math.floor((starsCanvas.width * starsCanvas.height) / 7000));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * starsCanvas.width,
        y: Math.random() * starsCanvas.height,
        r: 0.3 + Math.random() * 1.3,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.035,
        cyanTint: Math.random() > 0.72,
      }));
    }

    resizeStars();
    window.addEventListener("resize", resizeStars);

    if ("IntersectionObserver" in window && heroEl) {
      new IntersectionObserver(
        (entries) => {
          starsActive = entries[0].isIntersecting;
        },
        { threshold: 0.05 }
      ).observe(heroEl);
    }

    function drawStars() {
      if (starsActive && sCtx) {
        sCtx.clearRect(0, 0, starsCanvas.width, starsCanvas.height);
        for (let i = 0; i < stars.length; i++) {
          const st = stars[i];
          st.phase += st.speed;
          st.x += 0.09;
          st.y -= 0.07;
          if (st.x > starsCanvas.width) st.x = 0;
          if (st.y < 0) st.y = starsCanvas.height;

          const isDark = document.documentElement.dataset.theme === "dark";
          const alpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(st.phase));
          sCtx.beginPath();
          sCtx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          if (isDark) {
            sCtx.fillStyle = st.cyanTint
              ? `rgba(0, 229, 255, ${alpha.toFixed(2)})`
              : `rgba(248, 250, 252, ${alpha.toFixed(2)})`;
          } else {
            sCtx.fillStyle = st.cyanTint
              ? `rgba(0, 140, 163, ${(alpha * 0.65).toFixed(2)})`
              : `rgba(59, 10, 107, ${(alpha * 0.45).toFixed(2)})`;
          }
          sCtx.fill();
        }
      }
      requestAnimationFrame(drawStars);
    }

    requestAnimationFrame(drawStars);
  }

  /* ================= CURSOR-CHASING PAPER PLANES + DOTTED TRAIL ================= */
  const trailCanvas = document.getElementById("planeTrailCanvas");
  const planeCyan = document.getElementById("planeCyan");
  const planeAmethyst = document.getElementById("planeAmethyst");

  if (trailCanvas && planeCyan && planeAmethyst && heroEl && !prefersReducedMotion) {
    const tCtx = trailCanvas.getContext("2d");
    let cw = window.innerWidth;
    let ch = window.innerHeight;
    let pointerX = cw * 0.55;
    let pointerY = ch * 0.42;
    let lastMoveTime = 0;
    const dots = [];

    function resizeTrail() {
      const rect = heroEl.getBoundingClientRect();
      cw = rect.width || window.innerWidth;
      ch = rect.height || window.innerHeight;
      trailCanvas.width = cw;
      trailCanvas.height = ch;
    }
    resizeTrail();
    window.addEventListener("resize", resizeTrail);

    heroEl.addEventListener("mousemove", (e) => {
      const rect = heroEl.getBoundingClientRect();
      pointerX = e.clientX - rect.left;
      pointerY = e.clientY - rect.top;
      lastMoveTime = performance.now();
    });

    const planes = [
      {
        el: planeCyan,
        x: cw * 0.35,
        y: ch * 0.35,
        factor: 0.045,
        orbit: 58,
        angle: 0,
        orbitSpeed: 0.028,
        lastDotX: cw * 0.35,
        lastDotY: ch * 0.35,
        color: "0, 229, 255",
      },
      {
        el: planeAmethyst,
        x: cw * 0.7,
        y: ch * 0.55,
        factor: 0.03,
        orbit: 140,
        angle: Math.PI,
        orbitSpeed: -0.019,
        lastDotX: cw * 0.7,
        lastDotY: ch * 0.55,
        color: "245, 237, 222",
      },
    ];

    function animatePlanes(now) {
      if (starsActive && tCtx) {
        const idle = now - lastMoveTime > 3500;
        const targetBaseX = idle
          ? cw * 0.5 + Math.sin(now * 0.00055) * (cw * 0.28)
          : pointerX;
        const targetBaseY = idle
          ? ch * 0.42 + Math.sin(now * 0.0009) * (ch * 0.16)
          : pointerY;

        for (let i = 0; i < planes.length; i++) {
          const p = planes[i];
          p.angle += p.orbitSpeed;
          const tx = targetBaseX + Math.cos(p.angle) * p.orbit;
          const ty = targetBaseY + Math.sin(p.angle) * (p.orbit * 0.55);

          const prevX = p.x;
          const prevY = p.y;
          p.x += (tx - p.x) * p.factor;
          p.y += (ty - p.y) * p.factor;

          const rotDeg = (Math.atan2(p.y - prevY, p.x - prevX) * 180) / Math.PI;
          p.el.style.transform = `translate3d(${p.x - 14}px, ${p.y - 14}px, 0) rotate(${rotDeg.toFixed(1)}deg)`;

          const distFromDot = Math.hypot(p.x - p.lastDotX, p.y - p.lastDotY);
          if (distFromDot >= 13) {
            dots.push({
              x: p.x,
              y: p.y,
              born: now,
              color: p.color,
            });
            p.lastDotX = p.x;
            p.lastDotY = p.y;
          }
        }

        tCtx.clearRect(0, 0, cw, ch);
        const LIFE = 4800;
        for (let i = dots.length - 1; i >= 0; i--) {
          const d = dots[i];
          const age = (now - d.born) / LIFE;
          if (age >= 1) {
            dots.splice(i, 1);
            continue;
          }
          const radius = 1.8 + age * 1.6;
          const alpha = Math.pow(1 - age, 1.6) * 0.72;
          tCtx.save();
          tCtx.beginPath();
          tCtx.arc(d.x, d.y, radius, 0, Math.PI * 2);
          tCtx.fillStyle = `rgba(${d.color}, ${alpha.toFixed(3)})`;
          tCtx.shadowColor = `rgba(${d.color}, ${alpha.toFixed(3)})`;
          tCtx.shadowBlur = 2 + age * 16;
          tCtx.fill();
          tCtx.restore();
        }
      }
      requestAnimationFrame(animatePlanes);
    }

    requestAnimationFrame(animatePlanes);
  }

  /* ================= FULL-SCREEN HERO ENTRANCE & PARALLAX (GSAP) ================= */
  const heroImg = document.getElementById("heroImg");
  const heroContent = document.getElementById("heroContent");
  const heroScrollCue = document.getElementById("heroScrollCue");

  if (hasGSAP && !prefersReducedMotion && heroEl) {
    window.gsap.fromTo(
      heroImg,
      { scale: 1.08 },
      { scale: 1.0, duration: 1.6, ease: "power2.out" }
    );

    if (heroContent) {
      window.gsap.fromTo(
        heroContent.children,
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.85, stagger: 0.1, delay: 0.2, ease: "power3.out" }
      );
    }

    window.gsap.to(heroImg, {
      yPercent: 12,
      ease: "none",
      scrollTrigger: {
        trigger: heroEl,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });

    if (heroScrollCue) {
      window.gsap.to(heroScrollCue, {
        opacity: 0,
        y: -12,
        scrollTrigger: {
          trigger: heroEl,
          start: "top top",
          end: "25% top",
          scrub: true,
        },
      });
    }
  } else {
    if (heroScrollCue) heroScrollCue.style.display = "none";
    if (heroContent) {
      heroContent.style.opacity = "1";
      heroContent.style.transform = "none";
    }
  }

  /* ================= SPLIT-WORD MASKED HEADLINES & COUNT-UPS ================= */
  document.querySelectorAll(".split-reveal").forEach((heading) => {
    const nodes = Array.from(heading.childNodes);
    heading.innerHTML = "";

    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const parts = node.textContent.split(/(\s+)/);
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            heading.appendChild(document.createTextNode(part));
          } else {
            const mask = document.createElement("span");
            mask.className = "word-mask";
            const inner = document.createElement("span");
            inner.className = "word-inner";
            inner.textContent = part;
            mask.appendChild(inner);
            heading.appendChild(mask);
          }
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const mask = document.createElement("span");
        mask.className = "word-mask";
        const inner = document.createElement("span");
        inner.className = "word-inner";
        inner.appendChild(node.cloneNode(true));
        mask.appendChild(inner);
        heading.appendChild(mask);
      }
    });

    if (hasGSAP && !prefersReducedMotion) {
      const words = heading.querySelectorAll(".word-inner");
      window.gsap.from(words, {
        y: "115%",
        opacity: 0,
        duration: 0.85,
        stagger: 0.06,
        ease: "power4.out",
        scrollTrigger: {
          trigger: heading,
          start: "top 78%",
          once: true,
        },
      });
    }
  });

  // Count-up numbers in About Us
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "";
    if (!target || prefersReducedMotion) return;

    const runCount = () => {
      const duration = 1100;
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            runCount();
            obs.disconnect();
          }
        },
        { threshold: 0.4 }
      );
      obs.observe(el);
    }
  });

  // Staggered GSAP entrance for Rooms, Amenities, and About Arch
  if (hasGSAP && !prefersReducedMotion) {
    const aboutArch = document.getElementById("aboutArchFrame");
    if (aboutArch) {
      window.gsap.from(aboutArch, {
        y: 60,
        scale: 0.92,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: aboutArch, start: "top 80%", once: true },
      });
    }

    window.gsap.from(".room-card", {
      y: 50,
      opacity: 0,
      duration: 0.75,
      stagger: 0.14,
      ease: "power3.out",
      scrollTrigger: { trigger: "#roomsGrid", start: "top 80%", once: true },
    });

    window.gsap.from(".amenity-card", {
      y: 36,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: "power2.out",
      scrollTrigger: { trigger: ".amenities-grid", start: "top 82%", once: true },
    });
  }

  /* ================= ROOM DETAILS "+" DRAWER & FILTERS ================= */
  document.querySelectorAll(".flower-plus-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const card = btn.closest(".room-card");
      if (!card) return;
      const isOpen = card.classList.toggle("drawer-open");
      btn.setAttribute("aria-expanded", String(isOpen));
      const drawer = card.querySelector(".room-details-drawer");
      if (drawer) drawer.setAttribute("aria-hidden", String(!isOpen));
    });
  });

  const roomFilterBtns = document.querySelectorAll(".filter-btn");
  const roomCards = document.querySelectorAll(".room-card");

  roomFilterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      roomFilterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      roomCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const matches = filter === "all" || categories.includes(filter);
        card.classList.toggle("is-hidden", !matches);
      });
    });
  });

  /* ================= GALLERY NON-NATIVE DRAG / ARROW CAROUSEL + LIGHTBOX ================= */
  const galleryViewport = document.getElementById("galleryViewport");
  const galleryRail = document.getElementById("galleryRail");
  const galPrev = document.getElementById("galPrev");
  const galNext = document.getElementById("galNext");
  const galleryTabs = document.querySelectorAll(".gallery-tab");
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));

  let railOffset = 0;
  let wasDragged = false;

  function getMaxOffset() {
    if (!galleryViewport || !galleryRail) return 0;
    return Math.max(0, galleryRail.scrollWidth - galleryViewport.clientWidth);
  }

  function moveRail(targetX, duration = 0.7) {
    const max = getMaxOffset();
    railOffset = Math.max(-max, Math.min(0, targetX));
    if (hasGSAP && !prefersReducedMotion) {
      window.gsap.to(galleryRail, {
        x: railOffset,
        duration,
        ease: "power3.out",
        overwrite: "auto",
      });
    } else if (galleryRail) {
      galleryRail.style.transform = `translate3d(${railOffset}px, 0, 0)`;
    }
  }

  function stepCarousel(dir) {
    const firstVisible = galleryItems.find((el) => !el.classList.contains("is-hidden"));
    const cardW = firstVisible ? firstVisible.getBoundingClientRect().width + 22 : 340;
    const stepCards = window.innerWidth <= 860 ? 1 : 2;
    moveRail(railOffset + dir * cardW * stepCards, 0.7);
  }

  if (galPrev) galPrev.addEventListener("click", () => stepCarousel(1));
  if (galNext) galNext.addEventListener("click", () => stepCarousel(-1));
  window.addEventListener("resize", () => moveRail(railOffset, 0));

  if (galleryViewport) {
    let startX = 0;
    let startOffset = 0;
    let dragging = false;

    galleryViewport.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      wasDragged = false;
      startX = e.clientX;
      startOffset = railOffset;
      galleryViewport.classList.add("is-dragging");
    });

    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 6) {
        wasDragged = true;
        moveRail(startOffset + dx, 0.12);
      }
    });

    window.addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      galleryViewport.classList.remove("is-dragging");
    });
  }

  galleryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.galleryFilter;
      galleryTabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      galleryItems.forEach((item) => {
        const matches = filter === "all" || item.dataset.galleryCat === filter;
        item.classList.toggle("is-hidden", !matches);
      });
      moveRail(0, 0.45);
    });
  });

  // Lightbox
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCaption = document.getElementById("lbCaption");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  let visibleGallery = [];
  let currentLbIndex = 0;

  function showLightboxImage(index) {
    if (!visibleGallery.length || !lbImg || !lbCaption) return;
    currentLbIndex = (index + visibleGallery.length) % visibleGallery.length;
    const item = visibleGallery[currentLbIndex];
    const img = item.querySelector("img");
    const title = item.querySelector("figcaption strong")?.textContent || img?.alt || "";
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = title;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      if (wasDragged) return;
      visibleGallery = galleryItems.filter((el) => !el.classList.contains("is-hidden"));
      const idx = visibleGallery.indexOf(item);
      showLightboxImage(idx >= 0 ? idx : 0);
      if (lightbox) {
        lightbox.hidden = false;
        document.body.style.overflow = "hidden";
      }
    });
  });

  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => showLightboxImage(currentLbIndex - 1));
  if (lbNext) lbNext.addEventListener("click", () => showLightboxImage(currentLbIndex + 1));
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showLightboxImage(currentLbIndex - 1);
    if (e.key === "ArrowRight") showLightboxImage(currentLbIndex + 1);
  });

  /* ================= DATES, QUICK BOOK & ENQUIRY FORM ================= */
  function formatDateInput(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const todayStr = formatDateInput(today);
  const tomorrowStr = formatDateInput(tomorrow);

  const datePairs = [
    { inEl: document.getElementById("qbCheckIn"), outEl: document.getElementById("qbCheckOut") },
    { inEl: document.getElementById("checkInDate"), outEl: document.getElementById("checkOutDate") },
  ];

  datePairs.forEach(({ inEl, outEl }) => {
    if (!inEl || !outEl) return;
    inEl.min = todayStr;
    inEl.value = todayStr;
    outEl.min = tomorrowStr;
    outEl.value = tomorrowStr;

    inEl.addEventListener("change", () => {
      if (!inEl.value) return;
      const nextDay = new Date(inEl.value);
      nextDay.setDate(nextDay.getDate() + 1);
      const nextStr = formatDateInput(nextDay);
      outEl.min = nextStr;
      if (!outEl.value || outEl.value <= inEl.value) outEl.value = nextStr;
    });
  });

  const quickBookForm = document.getElementById("quickBookForm");
  const bookingForm = document.getElementById("bookingForm");
  const enquirySuccess = document.getElementById("enquirySuccess");
  const roomSelect = document.getElementById("roomSelect");
  const guestCount = document.getElementById("guestCount");
  const checkInDate = document.getElementById("checkInDate");
  const checkOutDate = document.getElementById("checkOutDate");
  const guestName = document.getElementById("guestName");
  const formError = document.getElementById("formError");
  const enquirySummaryText = document.getElementById("enquirySummaryText");
  const waConfirmBtn = document.getElementById("waConfirmBtn");
  const resetEnquiryBtn = document.getElementById("resetEnquiryBtn");

  function scrollToBookingForm(selectedRoom) {
    if (enquirySuccess && bookingForm) {
      enquirySuccess.hidden = true;
      bookingForm.hidden = false;
    }
    if (selectedRoom && roomSelect) roomSelect.value = selectedRoom;
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    setTimeout(() => guestName?.focus({ preventScroll: true }), 450);
  }

  document.querySelectorAll(".select-room-btn").forEach((btn) => {
    btn.addEventListener("click", () => scrollToBookingForm(btn.dataset.room));
  });

  if (quickBookForm) {
    quickBookForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (checkInDate && document.getElementById("qbCheckIn")?.value) {
        checkInDate.value = document.getElementById("qbCheckIn").value;
      }
      if (checkOutDate && document.getElementById("qbCheckOut")?.value) {
        checkOutDate.value = document.getElementById("qbCheckOut").value;
      }
      if (guestCount && document.getElementById("qbGuests")?.value) {
        guestCount.value = document.getElementById("qbGuests").value;
      }
      scrollToBookingForm(document.getElementById("qbRoomType")?.value);
    });
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (formError) formError.hidden = true;

      const name = guestName?.value.trim() || "";
      const phone = document.getElementById("guestPhone")?.value.trim() || "";
      const cIn = checkInDate?.value || "";
      const cOut = checkOutDate?.value || "";
      const room = roomSelect?.value || "2 Bed AC Room (Attached Bath)";
      const guests = guestCount?.value || "1-2 Guests";
      const notes = document.getElementById("specialNotes")?.value.trim() || "None";

      if (name.length < 2) {
        if (formError) {
          formError.textContent = "Please enter your full name.";
          formError.hidden = false;
        }
        guestName?.focus();
        return;
      }

      if (phone.replace(/\D/g, "").length < 10) {
        if (formError) {
          formError.textContent = "Please enter a valid 10-digit phone or WhatsApp number.";
          formError.hidden = false;
        }
        document.getElementById("guestPhone")?.focus();
        return;
      }

      if (!cIn || !cOut || cOut <= cIn) {
        if (formError) {
          formError.textContent = "Check-out date must be after check-in date.";
          formError.hidden = false;
        }
        return;
      }

      const waMessage = [
        "Namaste Shree Ram Hotel & Lodge,",
        "I would like to make a room booking enquiry:",
        `• Name: ${name}`,
        `• Phone: ${phone}`,
        `• Room Type: ${room}`,
        `• Check-in: ${cIn}`,
        `• Check-out: ${cOut}`,
        `• Guests: ${guests}`,
        `• Special Request: ${notes}`,
      ].join("\n");

      if (enquirySummaryText) {
        enquirySummaryText.textContent = `${name} (${phone}) — ${room} for ${guests} from ${cIn} to ${cOut}. Click below to send this enquiry straight to our reception on WhatsApp.`;
      }
      if (waConfirmBtn) {
        waConfirmBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;
      }

      bookingForm.hidden = true;
      if (enquirySuccess) enquirySuccess.hidden = false;
    });
  }

  if (resetEnquiryBtn && bookingForm && enquirySuccess) {
    resetEnquiryBtn.addEventListener("click", () => {
      enquirySuccess.hidden = true;
      bookingForm.hidden = false;
    });
  }
})();
