/**
 * ====================================================================
 * MOTION DESIGN ENGINE — AOS (Animate On Scroll) + Micro-interacciones
 * Angel Antonio Rodríguez Urbina | Senior UI/UX Motion Architecture
 * ====================================================================
 * - Inicialización coordinada de AOS (fade, zoom, flip) tras render DOM
 * - Barra de progreso de lectura GPU (scaleX)
 * - Glow reactivo al cursor en tarjetas y botones magnéticos sutiles
 * - Parallax ambiental en halos de fondo (sin interferir con AOS)
 * - 100% respetuoso con prefers-reduced-motion
 */

const PortfolioMotion = {
  initialized: false,
  aosInitialized: false,

  initAOS: function () {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (typeof window.AOS === "undefined") return;

    if (!this.aosInitialized) {
      this.aosInitialized = true;
      window.AOS.init({
        duration: 850,
        easing: "ease-out-cubic",
        once: true,
        mirror: false,
        offset: 50,
        throttleDelay: 99,
        debounceDelay: 50,
        anchorPlacement: "top-bottom",
        disable: prefersReducedMotion
      });

      window.addEventListener("load", () => {
        if (window.AOS && window.AOS.refresh) window.AOS.refresh();
      });

      setTimeout(() => {
        if (window.AOS && window.AOS.refresh) window.AOS.refresh();
      }, 300);
    } else if (window.AOS.refreshHard) {
      window.AOS.refreshHard();
    } else if (window.AOS.refresh) {
      window.AOS.refresh();
    }
  },

  init: function (options = {}) {
    if (this.initialized) return;
    this.initialized = true;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 1. Inicializar AOS (Animate On Scroll) salvo que esté diferido por la pantalla de bienvenida
    if (!options.deferAOS) {
      this.initAOS();
    }

    if (prefersReducedMotion) return;

    // 2. Barra de progreso superior GPU (funciona con o sin GSAP)
    this.setupScrollProgressBar();

    // 3. Glow reactivo al puntero en tarjetas
    this.setupCardCursorGlow();

    // 4. Micro-interacciones complementarias con GSAP (sin tocar elementos data-aos)
    if (typeof window.gsap !== "undefined") {
      const gsap = window.gsap;
      gsap.config({ force3D: true, nullTargetWarn: false });

      if (typeof window.ScrollTrigger !== "undefined") {
        gsap.registerPlugin(window.ScrollTrigger);
        this.setupAmbientParallax(gsap, window.ScrollTrigger);
      }

      this.setupMagneticButtons(gsap);
      this.setupMobileMenuMotion(gsap);
    }
  },

  /**
   * 1. Barra de progreso de lectura superior (GPU scaleX)
   */
  setupScrollProgressBar: function () {
    if (document.querySelector(".scroll-progress-bar")) return;

    const bar = document.createElement("div");
    bar.className = "scroll-progress-bar";
    bar.setAttribute("aria-hidden", "true");
    document.body.prepend(bar);

    let ticking = false;
    const updateBar = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${progress})`;
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(updateBar);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateBar();
  },

  /**
   * 2. Parallax sutil únicamente en halos ambientales de fondo (sin conflicto con AOS)
   */
  setupAmbientParallax: function (gsap, ScrollTrigger) {
    const mm = gsap.matchMedia();

    mm.add("(min-width: 769px)", () => {
      const glows = document.querySelectorAll(".ambient-glow");
      glows.forEach((glow, idx) => {
        const direction = idx % 2 === 0 ? -45 : 45;
        gsap.to(glow, {
          y: direction,
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: 1.5
          }
        });
      });
    });
  },

  /**
   * 3. Micro-interacción: Brillo sutil reactivo al cursor en tarjetas (Sin layout thrashing)
   */
  setupCardCursorGlow: function () {
    const supportsHover =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!supportsHover) return;

    const cards = document.querySelectorAll(
      ".project-card, .skill-card, .experience-card, .media-vertical-card, .poster-card"
    );

    cards.forEach((card) => {
      if (card.dataset.glowBound === "1") return;
      card.dataset.glowBound = "1";
      card.classList.add("motion-glow-card");
      let rafId = null;
      let cachedRect = null;

      card.addEventListener("mouseenter", () => {
        cachedRect = card.getBoundingClientRect();
      });

      card.addEventListener("mousemove", (e) => {
        if (!cachedRect) cachedRect = card.getBoundingClientRect();
        const x = e.clientX - cachedRect.left;
        const y = e.clientY - cachedRect.top;

        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          card.style.setProperty("--mouse-x", `${x}px`);
          card.style.setProperty("--mouse-y", `${y}px`);
          rafId = null;
        });
      });

      card.addEventListener("mouseleave", () => {
        cachedRect = null;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      });
    });
  },

  /**
   * 4. Micro-interacción: Efecto magnético sutil en botones CTA (Desktop, rect en caché)
   */
  setupMagneticButtons: function (gsap) {
    const supportsHover =
      window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!supportsHover) return;

    const buttons = document.querySelectorAll(".btn-white, .btn-cta, .carousel-btn");

    buttons.forEach((btn) => {
      let btnRect = null;

      btn.addEventListener("mouseenter", () => {
        btnRect = btn.getBoundingClientRect();
      });

      btn.addEventListener("mousemove", (e) => {
        if (btn.disabled) return;
        if (!btnRect) btnRect = btn.getBoundingClientRect();
        const relX = (e.clientX - btnRect.left - btnRect.width / 2) * 0.16;
        const relY = (e.clientY - btnRect.top - btnRect.height / 2) * 0.16;
        gsap.to(btn, {
          x: Math.max(-7, Math.min(7, relX)),
          y: Math.max(-5, Math.min(5, relY)),
          duration: 0.28,
          ease: "power2.out",
          overwrite: "auto"
        });
      });

      btn.addEventListener("mouseleave", () => {
        btnRect = null;
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto"
        });
      });
    });
  },

  /**
   * 5. Micro-interacción: Stagger elegante al abrir el menú móvil
   */
  setupMobileMenuMotion: function (gsap) {
    const menuToggle = document.getElementById("menu-toggle");
    const navMenu = document.getElementById("nav-menu");
    if (!menuToggle || !navMenu) return;

    menuToggle.addEventListener("click", () => {
      requestAnimationFrame(() => {
        if (navMenu.classList.contains("open")) {
          const links = navMenu.querySelectorAll("li");
          gsap.fromTo(
            links,
            { opacity: 0, x: 18 },
            {
              opacity: 1,
              x: 0,
              duration: 0.38,
              stagger: 0.055,
              ease: "power3.out",
              clearProps: "transform"
            }
          );
        }
      });
    });
  }
};

if (typeof window !== "undefined") {
  window.PortfolioMotion = PortfolioMotion;
}
