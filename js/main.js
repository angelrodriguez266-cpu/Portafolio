/**
 * ====================================================================
 * PORTAFOLIO & HOJA DE VIDA DIGITAL - LÓGICA PRINCIPAL (MAIN.JS)
 * Experiencia de movimiento, scroll cinematográfico, stagger y parallax sutil
 * ====================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  // Función auxiliar para ejecución segura y resiliente de componentes
  const safeRun = (fn, label) => {
    try {
      if (typeof fn === "function") fn();
    } catch (err) {
      console.warn(`[Init] Aviso al inicializar ${label}:`, err);
    }
  };

  // 0. PANTALLA DE BIENVENIDA (INTRO SCREEN 100vh)
  const isIntroVisible = setupIntroScreen();

  // 1. TRANSICIÓN CINEMATOGRÁFICA DE PÁGINA
  safeRun(setupPageTransitions, "setupPageTransitions");

  // 2. RENDERIZAR CONTENIDO DINÁMICO (SUPABASE EN TIEMPO REAL O RESPALDO LOCAL)
  const renderAllHomeSections = () => {
    safeRun(() => PortfolioComponents.renderProjects(), "renderProjects");
    safeRun(() => PortfolioComponents.renderSkills(), "renderSkills");
    safeRun(() => PortfolioComponents.renderEducation(), "renderEducation");
    safeRun(() => PortfolioComponents.renderExperience(), "renderExperience");
    safeRun(() => PortfolioComponents.setupPhotos(), "setupPhotos");
    safeRun(() => PortfolioComponents.setupContactLinks(), "setupContactLinks");
  };

  // Renderizar contenido base de inmediato para que NUNCA aparezca vacío
  renderAllHomeSections();

  const hasSupabase =
    typeof window.PortfolioSupabase !== "undefined" && window.PortfolioSupabase.isConfigured();

  // 3. NAVBAR DINÁMICO Y SCROLLSPY
  safeRun(setupNavbar, "setupNavbar");

  // 4. SCROLL SUAVE FLUIDO CON INTERPOLACIÓN CINEMATOGRÁFICA
  safeRun(setupSmoothAnchorScroll, "setupSmoothAnchorScroll");

  // 5. MOTOR DE MOTION DESIGN (AOS diferido si la Intro está activa)
  if (typeof window.PortfolioMotion !== "undefined") {
    safeRun(() => window.PortfolioMotion.init({ deferAOS: isIntroVisible }), "PortfolioMotion.init");
  }
  if (typeof window.AOS === "undefined") {
    safeRun(setupScrollReveal, "setupScrollReveal");
  }

  // 7. MICRO-INTERACCIONES TÁCTILES EN BOTONES Y TARJETAS
  safeRun(setupTactileButtons, "setupTactileButtons");

  // 8. CARRUSELES CON FÍSICA FLUIDA
  safeRun(() => {
    setupCarousel({
      trackWrapperId: "skills-track-wrapper",
      prevBtnId: "skills-prev-btn",
      nextBtnId: "skills-next-btn",
      step: 280
    });
  }, "setupCarousel (skills)");

  safeRun(() => {
    setupCarousel({
      trackWrapperId: "exp-track-wrapper",
      prevBtnId: "exp-prev-btn",
      nextBtnId: "exp-next-btn",
      step: 300
    });
  }, "setupCarousel (experience)");

  // 9. MODALES DE PROYECTOS Y EXPERIENCIA + COPIAR EMAIL + DESCARGA CV PDF INTERACTIVO
  safeRun(setupProjectModalEvents, "setupProjectModalEvents");
  safeRun(setupExperienceModalEvents, "setupExperienceModalEvents");
  safeRun(setupEmailCopy, "setupEmailCopy");
  safeRun(setupInteractiveCVDownload, "setupInteractiveCVDownload");

  // 10. HIDRATACIÓN EN TIEMPO REAL DESDE SUPABASE
  if (hasSupabase) {
    const syncHomeFromSupabase = async () => {
      try {
        const liveData = await window.PortfolioSupabase.fetchHomeData();
        if (liveData) {
          const dbInitialized = Boolean(liveData.settings);
          if (Array.isArray(liveData.projects) && (dbInitialized || liveData.projects.length > 0)) {
            PORTFOLIO_DATA.projects = liveData.projects;
          }
          if (Array.isArray(liveData.skills) && (dbInitialized || liveData.skills.length > 0)) {
            PORTFOLIO_DATA.skills = liveData.skills;
          }
          if (Array.isArray(liveData.education) && (dbInitialized || liveData.education.length > 0)) {
            PORTFOLIO_DATA.education = liveData.education;
          }
          if (Array.isArray(liveData.experience) && (dbInitialized || liveData.experience.length > 0)) {
            PORTFOLIO_DATA.experience = liveData.experience;
          }
          renderAllHomeSections();
          if (liveData.settings) {
            PortfolioComponents.applySiteSettings(liveData.settings);
          }
          const existingBanner = document.getElementById("cms-sync-error");
          if (existingBanner) existingBanner.remove();
        }
      } catch (err) {
        console.warn("[Supabase Home] Usando respaldo local:", err);
      } finally {
        if (window.PortfolioMotion && window.PortfolioMotion.setupCardCursorGlow) {
          window.PortfolioMotion.setupCardCursorGlow();
        }
        if (window.AOS && window.PortfolioMotion && window.PortfolioMotion.aosInitialized) {
          window.AOS.refresh();
        }
        window.dispatchEvent(new Event("resize"));
      }
    };

    syncHomeFromSupabase();
    window.PortfolioSupabase.subscribeToRealtime(
      ["site_settings", "featured_projects", "skills", "education", "experiences"],
      syncHomeFromSupabase
    );
  }
});

/**
 * Pantalla de bienvenida inicial (100vh) con transición fluida al portafolio
 * Retorna true si la intro permanece activa al cargar, false si se omitió por hash
 */
function setupIntroScreen() {
  const introScreen = document.getElementById("intro-screen");
  const startBtn = document.getElementById("intro-start-btn");

  if (!introScreen) {
    document.documentElement.classList.remove("intro-locked");
    document.body.classList.remove("intro-active");
    return false;
  }

  // Si se llega desde portafolio.html con un ancla específica (ej: #acerca, #contacto, #home),
  // mostrar directamente la sección solicitada sin bloquear la navegación de retorno.
  const currentHash = window.location.hash;
  if (currentHash && currentHash.length > 1 && document.querySelector(currentHash)) {
    introScreen.classList.add("is-hidden");
    introScreen.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("intro-locked");
    document.body.classList.remove("intro-active");
    return false;
  }

  // Asegurar posición inicial limpia en la parte superior
  window.scrollTo(0, 0);

  let isDismissing = false;

  const dismissIntro = () => {
    if (isDismissing) return;
    isDismissing = true;

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      introScreen.classList.add("is-hidden");
      introScreen.setAttribute("aria-hidden", "true");
      document.documentElement.classList.remove("intro-locked");
      document.body.classList.remove("intro-active");
      if (window.PortfolioMotion && window.PortfolioMotion.initAOS) {
        window.PortfolioMotion.initAOS();
      }
      return;
    }

    // 1. Iniciar transición elegante de salida en la pantalla de bienvenida
    introScreen.classList.add("is-exiting");

    // 2. Revelar contenido principal con solapamiento suave para evitar pantallazo vacío
    setTimeout(() => {
      document.body.classList.add("intro-revealing");
      requestAnimationFrame(() => {
        document.documentElement.classList.remove("intro-locked");
        document.body.classList.remove("intro-active");
        window.scrollTo(0, 0);

        // Disparar animaciones de entrada del Hero y recalcular ScrollTrigger / carruseles
        if (window.PortfolioMotion && window.PortfolioMotion.initAOS) {
          window.PortfolioMotion.initAOS();
        }
        if (typeof window.ScrollTrigger !== "undefined") {
          window.ScrollTrigger.refresh();
        }
        window.dispatchEvent(new Event("resize"));
      });
    }, 100);

    // 3. Ocultar completamente del flujo de renderizado una vez terminada la animación
    setTimeout(() => {
      introScreen.classList.add("is-hidden");
      introScreen.setAttribute("aria-hidden", "true");
      document.body.classList.remove("intro-revealing");
    }, 820);
  };

  if (startBtn) {
    startBtn.addEventListener("click", dismissIntro);
  }

  return true;
}

/**
 * Transición suave al entrar y salir de la página
 */
function setupPageTransitions() {
  document.body.classList.add("page-entering");
  requestAnimationFrame(() => {
    setTimeout(() => {
      document.body.classList.remove("page-entering");
    }, 50);
  });

  // Salida suave al navegar hacia el portafolio
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;

    const href = link.getAttribute("href");
    if (!href) return;

    if (
      href === "/portafolio" ||
      href.startsWith("/portafolio#") ||
      href.includes("portafolio.html") ||
      (href.endsWith(".html") && !href.startsWith("http"))
    ) {
      e.preventDefault();
      document.body.classList.add("page-leaving");
      setTimeout(() => {
        window.location.href = href;
      }, 260);
    }
  });
}

/**
 * Desplazamiento continuo y fluido entre secciones con aceleración por hardware
 */
function setupSmoothAnchorScroll() {
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a[href^='#']");
    if (!link) return;

    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    const targetElement = document.querySelector(hash);
    if (!targetElement) return;

    e.preventDefault();

    // Altura del navbar fijo para encuadre visual perfecto
    const navbar = document.getElementById("navbar");
    const navOffset = navbar ? navbar.offsetHeight + 18 : 80;
    const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navOffset;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth"
    });

    // Actualizar historial URL limpiamente
    if (history.pushState) {
      history.pushState(null, null, hash);
    }
  });
}

/**
 * Parallax sutil en elementos decorativos, orbes de luz y fotografías (60 FPS)
 */
function setupSubtleParallax() {
  if (window.innerWidth < 768) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ambientGlows = document.querySelectorAll(".ambient-glow");
  const heroPhoto = document.getElementById("hero-photo-box");
  const aboutPhoto = document.getElementById("about-photo-box");
  const eduCap = document.querySelector(".education-cap-img");

  let isTicking = false;

  function onScrollParallax() {
    const scrollY = window.pageYOffset;
    const vh = window.innerHeight;

    // Desplazamiento sutil de halos ambientales (-20px a +20px)
    ambientGlows.forEach((glow, idx) => {
      const direction = idx % 2 === 0 ? 0.035 : -0.025;
      const shift = Math.max(-22, Math.min(22, scrollY * direction));
      glow.style.transform = `translate3d(0, ${shift}px, 0)`;
    });

    // Desplazamiento muy sutil en fotografía de Hero
    if (heroPhoto) {
      const heroShift = Math.max(-15, Math.min(15, scrollY * 0.035));
      heroPhoto.style.transform = `translate3d(0, ${heroShift}px, 0)`;
    }

    // Fotografía de Acerca de mí
    if (aboutPhoto) {
      const rect = aboutPhoto.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        const offsetFromCenter = rect.top - (vh / 2);
        const shift = Math.max(-14, Math.min(14, offsetFromCenter * -0.025));
        aboutPhoto.style.transform = `translate3d(0, ${shift}px, 0)`;
      }
    }

    // Birrete 3D
    if (eduCap) {
      const rect = eduCap.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > 0) {
        const offsetFromCenter = rect.top - (vh / 2);
        const shift = Math.max(-12, Math.min(12, offsetFromCenter * -0.02));
        eduCap.style.transform = `translate3d(0, ${shift}px, 0)`;
      }
    }

    isTicking = false;
  }

  window.addEventListener("scroll", () => {
    if (!isTicking) {
      requestAnimationFrame(onScrollParallax);
      isTicking = true;
    }
  }, { passive: true });
}

/**
 * Revelación progresiva al hacer scroll con Intersection Observer
 */
function setupScrollReveal() {
  const elementsToReveal = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");

  // Fallback visual inmediato: los elementos dentro del viewport inicial se revelan al instante
  // para evitar cualquier estado de desenfoque o espera visual.
  const vh = window.innerHeight || document.documentElement.clientHeight || 800;
  elementsToReveal.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh + 100 && rect.bottom > -50) {
      el.classList.add("is-revealed");
    }
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    });
  }, {
    root: null,
    threshold: 0.08,
    rootMargin: "0px 0px -20px 0px"
  });

  elementsToReveal.forEach(el => {
    if (!el.classList.contains("is-revealed")) {
      revealObserver.observe(el);
    }
  });
}

/**
 * Control del Navbar, scrollspy dinámico y menú móvil
 */
function setupNavbar() {
  const navbar = document.getElementById("navbar");
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  // Activar fondo de vidrio de forma eficiente sin mutaciones DOM innecesarias
  let wasScrolled = false;
  const handleNavbarScroll = () => {
    const isScrolled = window.scrollY > 20;
    if (isScrolled !== wasScrolled) {
      wasScrolled = isScrolled;
      navbar.classList.toggle("scrolled", isScrolled);
    }
  };
  window.addEventListener("scroll", handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  // Menú móvil
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      menuToggle.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", isOpen);
    });

    navLinks.forEach(link => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        menuToggle.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (navMenu.classList.contains("open") && !navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
        navMenu.classList.remove("open");
        menuToggle.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Scrollspy continuo para sección activa
  const sections = document.querySelectorAll("section[id]");
  const observerOptions = {
    root: null,
    rootMargin: "-25% 0px -65% 0px",
    threshold: 0
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute("id");
        navLinks.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      }
    });
  }, observerOptions);

  sections.forEach(sec => sectionObserver.observe(sec));
}

/**
 * Carrusel horizontal con física y actualización de botones
 */
function setupCarousel({ trackWrapperId, prevBtnId, nextBtnId, step = 260 }) {
  const trackWrapper = document.getElementById(trackWrapperId);
  const prevBtn = document.getElementById(prevBtnId);
  const nextBtn = document.getElementById(nextBtnId);

  if (!trackWrapper || !prevBtn || !nextBtn) return;

  function updateButtonStates() {
    const maxScroll = trackWrapper.scrollWidth - trackWrapper.clientWidth;
    prevBtn.disabled = trackWrapper.scrollLeft <= 5;
    nextBtn.disabled = trackWrapper.scrollLeft >= maxScroll - 5;
  }

  prevBtn.addEventListener("click", () => {
    trackWrapper.scrollBy({ left: -step, behavior: "smooth" });
  });

  nextBtn.addEventListener("click", () => {
    trackWrapper.scrollBy({ left: step, behavior: "smooth" });
  });

  trackWrapper.addEventListener("scroll", updateButtonStates, { passive: true });
  window.addEventListener("resize", updateButtonStates, { passive: true });

  updateButtonStates();
}

/**
 * Microinteracciones táctiles con feedback elástico
 */
function setupTactileButtons() {
  const buttons = document.querySelectorAll(".btn-white, .btn-cta, .carousel-btn, .email-box");

  buttons.forEach(btn => {
    btn.addEventListener("pointerdown", (e) => {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.classList.add("click-ripple");
      
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

/**
 * Modal de Proyectos
 */
function setupProjectModalEvents() {
  const modal = document.getElementById("project-modal");
  const closeBtn = document.getElementById("modal-close-btn");
  const projectsGrid = document.getElementById("projects-grid");

  if (!modal) return;

  if (projectsGrid) {
    projectsGrid.addEventListener("click", (e) => {
      const card = e.target.closest(".project-card");
      if (card) {
        const projectId = card.getAttribute("data-project-id");
        PortfolioComponents.openProjectModal(projectId);
      }
    });

    projectsGrid.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest(".project-card");
        if (card) {
          e.preventDefault();
          const projectId = card.getAttribute("data-project-id");
          PortfolioComponents.openProjectModal(projectId);
        }
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", PortfolioComponents.closeProjectModal);
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      PortfolioComponents.closeProjectModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      PortfolioComponents.closeProjectModal();
    }
  });
}

/**
 * Modal de Experiencia Laboral
 */
function setupExperienceModalEvents() {
  const modal = document.getElementById("experience-modal");
  const closeBtn = document.getElementById("exp-modal-close-btn");
  const expTrack = document.getElementById("experience-track");

  if (!modal) return;

  if (expTrack) {
    expTrack.addEventListener("click", (e) => {
      const card = e.target.closest(".experience-card");
      if (card) {
        const expId = card.getAttribute("data-exp-id");
        PortfolioComponents.openExperienceModal(expId);
      }
    });

    expTrack.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest(".experience-card");
        if (card) {
          e.preventDefault();
          const expId = card.getAttribute("data-exp-id");
          PortfolioComponents.openExperienceModal(expId);
        }
      }
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", PortfolioComponents.closeExperienceModal);
  }

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      PortfolioComponents.closeExperienceModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      PortfolioComponents.closeExperienceModal();
    }
  });
}

/**
 * Copiar correo con feedback toast
 */
function setupEmailCopy() {
  const emailBox = document.getElementById("contact-email-link");
  const toast = document.getElementById("toast-notice");

  if (!emailBox || !toast) return;

  emailBox.addEventListener("click", () => {
    const email = PORTFOLIO_DATA.contact.email;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).then(() => {
        showToast("¡Correo copiado al portapapeles!");
      }).catch(() => {});
    }
  });
}

/**
 * Generación y descarga bajo demanda del CV Interactivo (PDF nativo/vectorial)
 */
function setupInteractiveCVDownload() {
  const triggers = document.querySelectorAll(".cv-download-trigger");
  if (!triggers.length) return;

  let isGenerating = false;

  const setLoadingState = (loading) => {
    triggers.forEach((btn) => {
      const label = btn.querySelector(".cv-btn-label");
      if (!btn.dataset.defaultLabel && label) {
        btn.dataset.defaultLabel = label.textContent.trim();
      }
      btn.disabled = loading;
      btn.classList.toggle("is-loading", loading);
      btn.setAttribute("aria-busy", loading ? "true" : "false");
      if (label) {
        label.textContent = loading
          ? "Generando PDF..."
          : btn.dataset.defaultLabel || "Descargar CV Interactivo (PDF)";
      }
    });
  };

  triggers.forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (isGenerating) return;
      if (!window.PortfolioCVPdf || typeof window.PortfolioCVPdf.generateAndDownloadInteractiveCV !== "function") {
        showToast("El generador de PDF no está disponible en este momento.");
        return;
      }

      isGenerating = true;
      setLoadingState(true);

      try {
        const filename = await window.PortfolioCVPdf.generateAndDownloadInteractiveCV();
        showToast(`¡Descargado: ${filename}!`);
      } catch (err) {
        console.error("[CV PDF] Error al generar el PDF interactivo:", err);
        showToast("No se pudo generar el PDF. Inténtalo nuevamente.");
      } finally {
        isGenerating = false;
        setLoadingState(false);
      }
    });
  });
}

function showToast(message) {
  const toast = document.getElementById("toast-notice");
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toast.dataset.timeoutId);
  const timeoutId = setTimeout(() => {
    toast.classList.remove("show");
  }, 2800);

  toast.dataset.timeoutId = timeoutId;
}

function showCmsSyncErrorBanner(retryFn) {
  if (document.getElementById("cms-sync-error")) return;
  const banner = document.createElement("div");
  banner.id = "cms-sync-error";
  banner.className = "cms-sync-banner";
  banner.innerHTML = `
    <span>No se pudo conectar con Supabase en tiempo real. Mostrando copia de respaldo.</span>
    <button type="button" class="cms-sync-retry-btn">Reintentar</button>
  `;
  const btn = banner.querySelector("button");
  if (btn && typeof retryFn === "function") {
    btn.addEventListener("click", () => {
      banner.remove();
      retryFn();
    });
  }
  document.body.appendChild(banner);
}
