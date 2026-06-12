/* ============================================================
   NOVA Creative Studio — main.js
   Navigation, GSAP animations, interactions.
   Everything degrades gracefully without GSAP / with reduced motion.
   ============================================================ */
(() => {
  "use strict";

  const docEl = document.documentElement;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined";
  const useGsap = hasGsap && !prefersReduced;

  if (useGsap) {
    docEl.classList.add("gsap-on");
    if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  }

  /* ---------- Header scroll state ---------- */
  const header = document.querySelector(".site-header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 12);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.getElementById("navToggle");
  if (navToggle) {
    navToggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
  }

  /* ---------- Services dropdown ---------- */
  const dd = document.querySelector(".has-dropdown");
  if (dd) {
    const toggle = dd.querySelector(".dropdown-toggle");
    const menu = dd.querySelector(".dropdown");
    const items = menu ? menu.querySelectorAll("li") : [];
    const isDesktop = () => window.matchMedia("(min-width: 961px)").matches;
    let hoverTimer;

    const openMenu = () => {
      if (dd.classList.contains("open")) return;
      dd.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
      if (useGsap && isDesktop()) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.38, stagger: 0.035, ease: "power3.out", overwrite: true, clearProps: "opacity,transform" }
        );
      }
    };
    const closeMenu = () => {
      dd.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      dd.classList.contains("open") ? closeMenu() : openMenu();
    });

    dd.addEventListener("mouseenter", () => {
      if (!isDesktop()) return;
      clearTimeout(hoverTimer);
      openMenu();
    });
    dd.addEventListener("mouseleave", () => {
      if (!isDesktop()) return;
      hoverTimer = setTimeout(closeMenu, 180);
    });
    dd.addEventListener("focusout", (e) => {
      if (!dd.contains(e.relatedTarget)) closeMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && dd.classList.contains("open")) {
        closeMenu();
        toggle.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (!dd.contains(e.target)) closeMenu();
    });
  }

  /* ---------- Scroll reveals ---------- */
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if (prefersReduced) {
    revealEls.forEach((el) => el.classList.add("revealed"));
  } else if (useGsap && window.ScrollTrigger) {
    ScrollTrigger.batch(revealEls, {
      start: "top 94%",
      once: true,
      onEnter: (batch) => {
        batch.forEach((el) => el.classList.add("revealed"));
        // Cap the total stagger so a jump-scroll (footer links) that batches
        // many elements at once never leaves content hidden for seconds.
        const each = Math.min(0.08, 0.6 / batch.length);
        gsap.fromTo(
          batch,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, stagger: each, ease: "power3.out", overwrite: true, clearProps: "transform" }
        );
      },
    });
    window.addEventListener("load", () => ScrollTrigger.refresh());
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("revealed"));
  }

  /* ---------- Hero intro timeline ---------- */
  const heroInner = document.querySelector(".hero-inner");
  if (heroInner && useGsap) {
    gsap.from(heroInner.children, {
      opacity: 0,
      y: 40,
      duration: 1.1,
      stagger: 0.14,
      delay: 0.15,
      ease: "power3.out",
      clearProps: "all",
    });
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (prefersReduced || !useGsap) {
      el.textContent = target + suffix;
      return;
    }
    const obj = { v: 0 };
    gsap.to(obj, {
      v: target,
      duration: 1.8,
      ease: "power2.out",
      onUpdate: () => (el.textContent = Math.round(obj.v) + suffix),
    });
  };
  if (counters.length) {
    if ("IntersectionObserver" in window && !prefersReduced) {
      const cio = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              runCounter(entry.target);
              cio.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      counters.forEach((el) => cio.observe(el));
    } else {
      counters.forEach((el) => (el.textContent = el.dataset.count + (el.dataset.suffix || "")));
    }
  }

  /* ---------- Portfolio filter ---------- */
  const filterBar = document.querySelector(".filter-bar");
  if (filterBar) {
    const buttons = filterBar.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".work-card[data-cat]");
    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-btn");
      if (!btn) return;
      buttons.forEach((b) => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      const filter = btn.dataset.filter;
      const showing = [];
      cards.forEach((card) => {
        const show = filter === "all" || card.dataset.cat.split(" ").includes(filter);
        card.classList.toggle("is-hidden", !show);
        if (show) {
          card.classList.add("revealed");
          showing.push(card);
        }
      });
      if (useGsap) {
        gsap.fromTo(
          showing,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.55, stagger: 0.06, ease: "power3.out", overwrite: true, clearProps: "all" }
        );
      }
    });
  }

  /* ---------- Card tilt (desktop, fine pointers only) ---------- */
  if (useGsap && finePointer) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      const setRX = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
      const setRY = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
      gsap.set(card, { transformPerspective: 800 });
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        setRX(-((e.clientY - r.top) / r.height - 0.5) * 7);
        setRY(((e.clientX - r.left) / r.width - 0.5) * 7);
      });
      card.addEventListener("mouseleave", () => {
        setRX(0);
        setRY(0);
      });
    });
  }

  /* ---------- Contact form ---------- */
  const form = document.getElementById("contactForm");
  if (form) {
    const fields = form.querySelectorAll("[required]");
    const validate = (input) => {
      const wrap = input.closest(".form-field");
      let ok = input.value.trim().length > 0;
      if (ok && input.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
      wrap.classList.toggle("invalid", !ok);
      input.setAttribute("aria-invalid", String(!ok));
      return ok;
    };
    fields.forEach((input) => {
      input.addEventListener("blur", () => validate(input));
      // Re-validate as the user types so the error clears (and the layout
      // settles) before they reach for the submit button.
      input.addEventListener("input", () => {
        if (input.closest(".form-field").classList.contains("invalid")) validate(input);
      });
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let allOk = true;
      fields.forEach((input) => {
        if (!validate(input)) allOk = false;
      });
      if (!allOk) {
        form.querySelector(".form-field.invalid input, .form-field.invalid textarea, .form-field.invalid select")?.focus();
        return;
      }
      const success = form.querySelector(".form-success");
      form.reset();
      success.classList.add("show");
      if (useGsap) gsap.from(success, { opacity: 0, y: 10, duration: 0.5, ease: "power3.out" });
      setTimeout(() => success.classList.remove("show"), 7000);
    });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll(".js-year").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
