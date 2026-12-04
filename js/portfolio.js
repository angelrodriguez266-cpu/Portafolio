/**
 * ====================================================================
 * PORTAFOLIO COMPLETO - LÓGICA & RENDERIZADO (PORTFOLIO.JS)
 * Transiciones fluidas, animaciones cinematográficas y carruseles
 * ====================================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  const safeRun = (fn, label) => {
    try {
      if (typeof fn === "function") fn();
    } catch (err) {
      console.warn(`[Init] Aviso al inicializar ${label}:`, err);
    }
  };

  // 1. TRANSICIÓN SUAVE DE ENTRADA DE PÁGINA
  safeRun(setupPageTransitions, "setupPageTransitions");

  const renderAllPortfolioSections = () => {
    safeRun(setupHeroPhoto, "setupHeroPhoto");
    safeRun(renderLogosSection, "renderLogosSection");
    safeRun(renderSocialSection, "renderSocialSection");
    safeRun(renderPostersSection, "renderPostersSection");
    safeRun(renderVideoCarousel, "renderVideoCarousel");
    safeRun(renderAnimationCarousel, "renderAnimationCarousel");
    safeRun(renderWebSection, "renderWebSection");
    safeRun(renderPhotographySection, "renderPhotographySection");
    safeRun(setupSmartVideoObserver, "setupSmartVideoObserver");
    safeRun(setupPosterPreview, "setupPosterPreview");
  };

  // Renderizar contenido base de inmediato para que NUNCA aparezca la pantalla vacía
  renderAllPortfolioSections();

  const hasSupabase =
    typeof window.PortfolioSupabase !== "undefined" && window.PortfolioSupabase.isConfigured();

  // 2.1b CONFIGURAR LIGHTBOX GENERAL PARA TODAS LAS IMÁGENES (LOGOS, REDES, MOCKUPS)
  safeRun(setupGeneralImageLightbox, "setupGeneralImageLightbox");

  // 2.2 CONFIGURAR CARRUSEL DE PÓSTERS (AUTOPLAY CONTINUO + CONTROL MANUAL)
  safeRun(setupPostersCarousel, "setupPostersCarousel");

  // 3. CONFIGURAR NAVBAR Y SCROLL SUAVE CON EASING
  safeRun(setupPortfolioNavbar, "setupPortfolioNavbar");
  safeRun(setupSmoothAnchorScroll, "setupSmoothAnchorScroll");

  // 4. CONFIGURAR CARRUSEL DE EDICIÓN DE VIDEO (INDEPENDIENTE)
  safeRun(() => {
    setupIndependentCarousel({
      trackWrapperId: "video-track-wrapper",
      prevBtnId: "video-prev-btn",
      nextBtnId: "video-next-btn",
      step: 320
    });
  }, "setupIndependentCarousel (video)");

  // 5. CONFIGURAR CARRUSEL DE ANIMACIONES (INDEPENDIENTE)
  safeRun(() => {
    setupIndependentCarousel({
      trackWrapperId: "anim-track-wrapper",
      prevBtnId: "anim-prev-btn",
      nextBtnId: "anim-next-btn",
      step: 320
    });
  }, "setupIndependentCarousel (animaciones)");

  // 6. ANIMACIONES AL HACER SCROLL (AOS + Micro-interacciones, fallback nativo si offline)
  if (typeof window.PortfolioMotion !== "undefined") {
    safeRun(() => window.PortfolioMotion.init(), "PortfolioMotion.init");
  } else {
    safeRun(setupPortfolioScrollReveal, "setupPortfolioScrollReveal");
  }

  // 8. MICRO-INTERACCIONES TÁCTILES Y BOTONES
  safeRun(setupTactileButtons, "setupTactileButtons");

  // 9. SINCRONIZACIÓN EN TIEMPO REAL CON SUPABASE
  if (hasSupabase) {
    const syncPortfolioFromSupabase = async () => {
      try {
        const live = await window.PortfolioSupabase.fetchPortfolioPageData();
        if (live) {
          const dbInitialized = Boolean(live.settings);
          if (Array.isArray(live.projectsLogos) && (dbInitialized || live.projectsLogos.length > 0)) {
            PORTFOLIO_PAGE_DATA.projectsLogos = live.projectsLogos;
          }
          if (Array.isArray(live.projectsSocial) && (dbInitialized || live.projectsSocial.length > 0)) {
            PORTFOLIO_PAGE_DATA.projectsSocial = live.projectsSocial;
          }
          if (Array.isArray(live.posters) && (dbInitialized || live.posters.length > 0)) {
            PORTFOLIO_PAGE_DATA.posters = live.posters;
          }
          if (Array.isArray(live.videoProjects) && (dbInitialized || live.videoProjects.length > 0)) {
            PORTFOLIO_PAGE_DATA.videoProjects = live.videoProjects;
          }
          if (Array.isArray(live.animationProjects) && (dbInitialized || live.animationProjects.length > 0)) {
            PORTFOLIO_PAGE_DATA.animationProjects = live.animationProjects;
          }
          if (Array.isArray(live.webProjects) && (dbInitialized || live.webProjects.length > 0)) {
            PORTFOLIO_PAGE_DATA.webProjects = live.webProjects;
          }
          if (Array.isArray(live.photography) && (dbInitialized || live.photography.length > 0)) {
            PORTFOLIO_PAGE_DATA.photography = live.photography;
          }
          if (live.settings) applyPortfolioSettings(live.settings);
          renderAllPortfolioSections();
          const errBanner = document.getElementById("cms-portfolio-sync-error");
          if (errBanner) errBanner.remove();
        }
      } catch (err) {
        console.warn("[Supabase Portfolio] Usando respaldo local:", err);
      } finally {
        if (window.PortfolioMotion && window.PortfolioMotion.setupCardCursorGlow) {
          window.PortfolioMotion.setupCardCursorGlow();
        }
        if (window.AOS && window.AOS.refresh) {
          window.AOS.refresh();
        }
        window.dispatchEvent(new Event("resize"));
      }
    };

    syncPortfolioFromSupabase();
    window.PortfolioSupabase.subscribeToRealtime(
      [
        "site_settings",
        "portfolio_logos",
        "portfolio_social",
        "portfolio_posters",
        "portfolio_videos",
        "portfolio_animations",
        "portfolio_web",
        "portfolio_photography"
      ],
      syncPortfolioFromSupabase
    );
  }
});

function renderPortfolioSkeletons() {
  const logos = document.getElementById("logos-container");
  if (logos) logos.innerHTML = `<div class="cms-skeleton-box light" style="height:360px;width:100%;"></div>`;
  const social = document.getElementById("social-container");
  if (social) social.innerHTML = `<div class="cms-skeleton-box light" style="height:320px;width:100%;"></div>`;
  const posters = document.getElementById("posters-track");
  if (posters) {
    posters.innerHTML = Array.from({ length: 4 })
      .map(() => `<div class="cms-skeleton-box" style="height:390px;min-width:260px;"></div>`)
      .join("");
  }
  const vTrack = document.getElementById("video-track");
  if (vTrack) {
    vTrack.innerHTML = Array.from({ length: 3 })
      .map(() => `<div class="cms-skeleton-box" style="height:420px;min-width:260px;"></div>`)
      .join("");
  }
  const aTrack = document.getElementById("anim-track");
  if (aTrack) {
    aTrack.innerHTML = Array.from({ length: 3 })
      .map(() => `<div class="cms-skeleton-box" style="height:420px;min-width:260px;"></div>`)
      .join("");
  }
  const web = document.getElementById("web-projects-container");
  if (web) web.innerHTML = `<div class="cms-skeleton-box" style="height:300px;width:100%;"></div>`;
}

function applyPortfolioSettings(s) {
  if (!s) return;
  const toHtmlLines = (txt) =>
    String(txt || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br>");

  const brandSpan = document.querySelector("#navbar .nav-brand span:first-child");
  if (brandSpan && s.brand_name) brandSpan.textContent = s.brand_name;

  const heroTitle = document.querySelector(".portfolio-hero-title");
  if (heroTitle && s.portfolio_hero_title) heroTitle.textContent = s.portfolio_hero_title;

  if (s.portfolio_hero_photo_url !== undefined && PORTFOLIO_PAGE_DATA.hero && PORTFOLIO_PAGE_DATA.hero.photoPlaceholder) {
    PORTFOLIO_PAGE_DATA.hero.photoPlaceholder.src = s.portfolio_hero_photo_url || "";
  }

  const postersBadge = document.querySelector("#posters .badge-pill-cyan");
  if (postersBadge && s.posters_badge) postersBadge.textContent = s.posters_badge;

  const postersIntro = document.querySelector("#posters .section-intro-desc");
  if (postersIntro && s.posters_intro) postersIntro.innerHTML = toHtmlLines(s.posters_intro);

  const photoSection = document.getElementById("fotografia");
  if (photoSection && typeof s.photography_enabled === "boolean") {
    photoSection.style.display = s.photography_enabled ? "" : "none";
    photoSection.setAttribute("aria-hidden", s.photography_enabled ? "false" : "true");
  }

  const photoBadge = document.querySelector("#fotografia .badge-pill-cyan");
  if (photoBadge && s.photography_badge) photoBadge.textContent = s.photography_badge;

  const photoIntro = document.querySelector("#fotografia .section-intro-desc");
  if (photoIntro && s.photography_intro) photoIntro.innerHTML = toHtmlLines(s.photography_intro);

  const ctaTitle = document.querySelector(".portfolio-cta-title");
  if (ctaTitle && s.portfolio_cta_title) ctaTitle.innerHTML = toHtmlLines(s.portfolio_cta_title);

  const footerText = document.querySelector(".footer .footer-text");
  if (footerText && s.footer_copyright) footerText.textContent = s.footer_copyright;
}

function showPortfolioSyncErrorBanner(retryFn) {
  if (document.getElementById("cms-portfolio-sync-error")) return;
  const banner = document.createElement("div");
  banner.id = "cms-portfolio-sync-error";
  banner.className = "cms-sync-banner";
  banner.innerHTML = `
    <span>No se pudo sincronizar con Supabase. Mostrando portafolio de respaldo.</span>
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

/**
 * Transición cinematográfica entre páginas (Fade In / Fade Out)
 */
function setupPageTransitions() {
  document.body.classList.add("page-entering");
  requestAnimationFrame(() => {
    setTimeout(() => {
      document.body.classList.remove("page-entering");
    }, 50);
  });

  // Interceptar clics que regresen al Home o cambien de página
  document.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;

    const href = link.getAttribute("href");
    if (!href) return;

    if (href === "/" || href.startsWith("/#") || href.includes("index.html")) {
      e.preventDefault();
      document.body.classList.add("page-leaving");
      setTimeout(() => {
        window.location.href = href;
      }, 260);
    }
  });
}

/**
 * Scroll suave con compensación de altura del navbar (Acelerado por GPU nativa)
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

    const navbar = document.getElementById("navbar");
    const navOffset = navbar ? navbar.offsetHeight + 18 : 80;
    const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navOffset;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth"
    });

    if (history.pushState) {
      history.pushState(null, null, hash);
    }
  });
}

/**
 * Parallax sutil en elementos de portafolio (GPU)
 */
function setupPortfolioParallax() {
  if (window.innerWidth < 768) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ambientGlows = document.querySelectorAll(".ambient-glow");
  const heroWireframe = document.getElementById("hero-wireframe");

  let isTicking = false;

  function onScroll() {
    const scrollY = window.pageYOffset;

    ambientGlows.forEach((glow, idx) => {
      const direction = idx % 2 === 0 ? 0.035 : -0.025;
      const shift = Math.max(-22, Math.min(22, scrollY * direction));
      glow.style.transform = `translate3d(0, ${shift}px, 0)`;
    });

    if (heroWireframe) {
      const shift = Math.max(-15, Math.min(15, scrollY * 0.035));
      heroWireframe.style.transform = `translate3d(0, ${shift}px, 0)`;
    }

    isTicking = false;
  }

  window.addEventListener("scroll", () => {
    if (!isTicking) {
      requestAnimationFrame(onScroll);
      isTicking = true;
    }
  }, { passive: true });
}

/**
 * Microinteracciones táctiles con feedback ripple al pulsar botones
 */
function setupTactileButtons() {
  const buttons = document.querySelectorAll(".btn-white, .btn-cta, .btn-web-project, .carousel-btn, .poster-preview-btn-pill, .poster-lightbox-close");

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
 * Configurar fotografía del Hero de Portafolio (si se añade en portfolio-data.js)
 */
function setupHeroPhoto() {
  const heroWireframe = document.getElementById("hero-wireframe");
  const heroImg = document.getElementById("hero-user-photo");

  if (!heroWireframe || !heroImg || !PORTFOLIO_PAGE_DATA.hero) return;

  const photoSrc = PORTFOLIO_PAGE_DATA.hero.photoPlaceholder?.src;
  if (photoSrc && photoSrc.trim() !== "") {
    heroImg.src = resolveAssetPath(photoSrc);
    heroWireframe.classList.add("has-photo");
  } else {
    heroImg.removeAttribute("src");
    heroWireframe.classList.remove("has-photo");
  }
}

function escapePortfolioHtml(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * 1. Renderizar Bloques de la Sección Logos & Identidad Visual NØCTURNA®
 */
function renderLogosSection() {
  const container = document.getElementById("logos-container");
  if (!container || !PORTFOLIO_PAGE_DATA.projectsLogos) return;
  const esc = escapePortfolioHtml;

  container.innerHTML = PORTFOLIO_PAGE_DATA.projectsLogos.map((proj, idx) => {
    const isInverted = idx % 2 !== 0;
    const headerClass = isInverted ? "logo-header inverted" : "logo-header";
    const mainImgSrc = resolveAssetPath(proj.mainImage);
    const mosaic = proj.mosaic && typeof proj.mosaic === "object" ? proj.mosaic : null;
    const cleanTitle = String(proj.title || "").replace(/\n/g, " ");

    let mosaicHtml = '';
    if (mosaic) {
      const heroSrc = mosaic.heroCard && mosaic.heroCard.src ? resolveAssetPath(mosaic.heroCard.src) : "";
      const validSubCards = (Array.isArray(mosaic.subCards) ? mosaic.subCards : []).filter((c) => c && c.src);
      const validSeals = (Array.isArray(mosaic.seals) ? mosaic.seals : []).filter((s) => s && s.src);
      const validPosts = (Array.isArray(mosaic.posts) ? mosaic.posts : []).filter((p) => p && p.src);

      if (heroSrc || validSubCards.length || validSeals.length || validPosts.length) {
        const subCardsHtml = validSubCards.map((card, cIdx) => {
          const cSrc = resolveAssetPath(card.src);
          const cardClass = card.contain ? "mosaic-card logo-subcard contain-fit" : "mosaic-card mood-subcard";
          return `
            <div class="${cardClass}" data-aos="zoom-in-left" data-aos-delay="${(cIdx + 1) * 110}" data-aos-duration="900" title="${esc(card.title || cleanTitle)}" data-lightbox-src="${esc(cSrc)}">
              <img src="${esc(cSrc)}" alt="${esc(card.alt || card.title || cleanTitle)}" loading="lazy" decoding="async" />
            </div>
          `;
        }).join('');

        const dualRowHtml = (heroSrc || subCardsHtml) ? `
          <div class="mosaic-row-dual">
            ${heroSrc ? `
              <div class="mosaic-card mockup-hero-card" data-aos="fade-right" data-aos-duration="950" title="${esc((mosaic.heroCard && mosaic.heroCard.title) || cleanTitle)}" data-lightbox-src="${esc(heroSrc)}">
                <img src="${esc(heroSrc)}" alt="${esc((mosaic.heroCard && mosaic.heroCard.alt) || cleanTitle)}" loading="lazy" decoding="async" />
              </div>
            ` : ''}
            ${subCardsHtml ? `<div class="mosaic-subcol">${subCardsHtml}</div>` : ''}
          </div>
        ` : '';

        const sealsHtml = validSeals.length ? `
          <div class="mosaic-subheading" data-aos="fade-up" data-aos-duration="800">
            <span class="mosaic-label">${esc(mosaic.sealsHeading || 'Variantes de Marca')}</span>
          </div>
          <div class="mosaic-grid-seals">
            ${validSeals.map((seal, sIdx) => {
              const sSrc = resolveAssetPath(seal.src);
              return `
                <div class="mosaic-card seal-card contain-fit" data-aos="zoom-in" data-aos-delay="${sIdx * 130}" data-aos-duration="850" title="${esc(seal.title || cleanTitle)}" data-lightbox-src="${esc(sSrc)}">
                  <img src="${esc(sSrc)}" alt="${esc(seal.alt || seal.title || cleanTitle)}" loading="lazy" decoding="async" />
                </div>
              `;
            }).join('')}
          </div>
        ` : '';

        const postsHtml = validPosts.length ? `
          <div class="mosaic-subheading" data-aos="fade-up" data-aos-duration="800">
            <span class="mosaic-label">${esc(mosaic.postsHeading || 'Serie Editorial & Campaña')}</span>
          </div>
          <div class="mosaic-grid-posts">
            ${validPosts.map((post, pIdx) => {
              const pSrc = resolveAssetPath(post.src);
              return `
                <div class="mosaic-card post-card" data-aos="zoom-in-up" data-aos-delay="${pIdx * 110}" data-aos-duration="850" title="${esc(post.title || cleanTitle)}" data-lightbox-src="${esc(pSrc)}">
                  <img src="${esc(pSrc)}" alt="${esc(post.alt || post.title || cleanTitle)}" loading="lazy" decoding="async" />
                </div>
              `;
            }).join('')}
          </div>
        ` : '';

        mosaicHtml = `
          <div class="nocturna-mosaic-layout">
            ${dualRowHtml}
            ${sealsHtml}
            ${postsHtml}
          </div>
        `;
      }
    }

    return `
      <article class="logo-block" data-project-id="${esc(proj.id)}">
        <!-- Encabezado con Foto y Título -->
        <div class="${headerClass}">
          <div class="oval-photo-placeholder logo-contain" data-aos="zoom-in" data-aos-duration="950" ${mainImgSrc ? `title="Ver imagen" data-lightbox-src="${esc(mainImgSrc)}"` : ''}>
            ${mainImgSrc ? `<img src="${esc(mainImgSrc)}" alt="${esc(cleanTitle)}" loading="lazy" decoding="async" />` : '<span>Foto</span>'}
          </div>
          <div class="project-editorial-info" data-aos="${isInverted ? 'fade-right' : 'fade-left'}" data-aos-delay="150" data-aos-duration="950">
            <h3 class="editorial-title">${esc(proj.title || "").replace(/\n/g, '<br>')}</h3>
            <p class="editorial-desc">${esc(proj.description || "").replace(/\n/g, '<br>')}</p>
          </div>
        </div>
        ${mosaicHtml}
      </article>
    `;
  }).join('');
}

/**
 * 2. Renderizar Bloques de la Sección Redes
 */
function renderSocialSection() {
  const container = document.getElementById("social-container");
  if (!container || !PORTFOLIO_PAGE_DATA.projectsSocial) return;
  const esc = escapePortfolioHtml;

  container.innerHTML = PORTFOLIO_PAGE_DATA.projectsSocial.map((proj, idx) => {
    const isInverted = idx % 2 === 1;
    const blockClass = isInverted ? "social-block inverted" : "social-block";
    const imgSrc = resolveAssetPath(proj.image);
    const ovalClass = proj.logoContain ? "logo-contain" : (imgSrc ? "has-image" : "");
    const cleanTitle = String(proj.title || "").replace(/\n/g, " ");
    const validGallery = (Array.isArray(proj.gallery) ? proj.gallery : []).filter((item) => item && item.src);

    const galleryColsClass = validGallery.length === 6 ? "social-gallery-grid cols-3" : "social-gallery-grid";
    const galleryHtml = validGallery.length ? `
      <div class="${galleryColsClass}">
        ${validGallery.map((item, gIdx) => {
          const gSrc = resolveAssetPath(item.src);
          return `
            <div class="mosaic-card social-gallery-card" data-aos="zoom-in-up" data-aos-delay="${gIdx * 100}" data-aos-duration="850" title="${esc(item.alt || cleanTitle)}" data-lightbox-src="${esc(gSrc)}">
              <img src="${esc(gSrc)}" alt="${esc(item.alt || cleanTitle)}" loading="lazy" decoding="async" />
            </div>
          `;
        }).join('')}
      </div>
    ` : '';

    return `
      <div class="social-project-wrapper" data-social-id="${esc(proj.id)}">
        <article class="${blockClass}" data-aos="${idx % 2 === 0 ? 'fade-right' : 'fade-left'}" data-aos-duration="950">
          <div class="project-editorial-info">
            <h3 class="editorial-title">${esc(proj.title || "").replace(/\n/g, '<br>')}</h3>
            <p class="editorial-desc">${esc(proj.description || "").replace(/\n/g, '<br>')}</p>
          </div>
          <div class="oval-photo-placeholder ${ovalClass}" ${imgSrc ? `title="Ver imagen en grande" data-lightbox-src="${esc(imgSrc)}"` : ''}>
            ${imgSrc ? `<img src="${esc(imgSrc)}" alt="${esc(cleanTitle)}" loading="lazy" decoding="async" />` : '<span>Foto</span>'}
          </div>
        </article>
        ${galleryHtml}
      </div>
    `;
  }).join('');
}

/**
 * 3. Renderizar Carrusel de Edición de Video
 */
function renderVideoCarousel() {
  const track = document.getElementById("video-track");
  if (!track || !PORTFOLIO_PAGE_DATA.videoProjects) return;

  track.innerHTML = PORTFOLIO_PAGE_DATA.videoProjects.map((proj, i) => {
    const videoSrc = proj.video ? resolveAssetPath(proj.video) : '';
    const lightboxAttr = videoSrc ? `data-lightbox-video="${videoSrc}" title="Haz clic para ver en grande"` : '';
    return `
      <div class="media-vertical-card" data-aos="flip-left" data-aos-delay="${(i % 4) * 110}" data-aos-duration="900" data-video-id="${proj.id}" ${lightboxAttr}>
        ${videoSrc ? `
          <video class="media-card-video" src="${videoSrc}" loop muted playsinline preload="metadata"></video>
        ` : ''}
        <div class="media-play-badge" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
        </div>
        <div class="media-card-info">
          <span class="media-card-cat">${proj.category} · ${proj.duration}</span>
          <h3 class="media-card-title">${proj.title}</h3>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * 4. Renderizar Carrusel de Animaciones
 */
function renderAnimationCarousel() {
  const track = document.getElementById("anim-track");
  if (!track || !PORTFOLIO_PAGE_DATA.animationProjects) return;
  const esc = escapePortfolioHtml;

  track.innerHTML = PORTFOLIO_PAGE_DATA.animationProjects.map((proj, i) => {
    const videoSrc = proj.video ? resolveAssetPath(proj.video) : '';
    const lightboxAttr = videoSrc ? `data-lightbox-video="${esc(videoSrc)}" title="Haz clic para ver en grande"` : '';
    return `
      <div class="media-vertical-card" data-aos="flip-up" data-aos-delay="${(i % 4) * 110}" data-aos-duration="900" data-anim-id="${esc(proj.id)}" ${lightboxAttr}>
        ${videoSrc ? `
          <video class="media-card-video" src="${esc(videoSrc)}" loop muted playsinline preload="metadata"></video>
        ` : ''}
        <div class="media-play-badge" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
        </div>
        <div class="media-card-info">
          <span class="media-card-cat">${esc(proj.category || "")}${proj.tool ? ` · ${esc(proj.tool)}` : ''}</span>
          <h3 class="media-card-title">${esc(proj.title || "")}</h3>
        </div>
      </div>
    `;
  }).join('');
}

let activeSmartVideoObserver = null;

/**
 * 4.1 Observador inteligente de reproducción de videos (IntersectionObserver GPU)
 * Solo reproduce y decodifica los videos visibles en el viewport o en interacción.
 * Libera de inmediato los decodificadores de hardware GPU cuando las tarjetas salen de vista.
 */
function setupSmartVideoObserver() {
  if (activeSmartVideoObserver) {
    activeSmartVideoObserver.disconnect();
    activeSmartVideoObserver = null;
  }

  const cards = document.querySelectorAll(".media-vertical-card");
  if (!cards.length) return;

  if (typeof IntersectionObserver !== "undefined") {
    activeSmartVideoObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target.querySelector(".media-card-video");
        if (!video) return;

        if (entry.isIntersecting) {
          if (video.paused) {
            const playPromise = video.play();
            if (playPromise !== undefined) {
              playPromise.catch(() => {});
            }
          }
        } else {
          if (!video.paused) {
            video.pause();
          }
        }
      });
    }, {
      root: null,
      threshold: 0.15,
      rootMargin: "100px 0px 100px 0px"
    });

    cards.forEach(card => {
      activeSmartVideoObserver.observe(card);

      // Reproducción inmediata en hover para máxima fluidez táctil
      card.addEventListener("mouseenter", () => {
        const v = card.querySelector(".media-card-video");
        if (v && v.paused) {
          v.play().catch(() => {});
        }
      });
    });
  } else {
    document.querySelectorAll(".media-card-video").forEach(v => v.play().catch(() => {}));
  }
}

/**
 * 5. Renderizar Sección Maquetación Web
 */
function renderWebSection() {
  const container = document.getElementById("web-projects-container");
  if (!container || !PORTFOLIO_PAGE_DATA.webProjects) return;
  const esc = escapePortfolioHtml;

  container.innerHTML = PORTFOLIO_PAGE_DATA.webProjects.map((proj, idx) => {
    const isInverted = idx % 2 === 1;
    const blockClass = isInverted ? "web-project-block inverted" : "web-project-block";
    const previewSrc = resolveAssetPath(proj.preview);
    const hasExternalLink = proj.link && proj.link !== "#";
    const targetAttr = hasExternalLink ? 'target="_blank" rel="noopener noreferrer"' : '';
    const cleanTitle = String(proj.title || "").replace(/\n/g, " ");

    const previewCardClass = proj.previewContain ? "web-preview-card web-preview-contain" : "web-preview-card";

    return `
      <article class="${blockClass}" data-aos="${idx % 2 === 0 ? 'fade-right' : 'fade-left'}" data-aos-duration="950" data-web-id="${esc(proj.id)}">
        <div class="${previewCardClass}" title="Preview maqueta web: ${esc(cleanTitle)}">
          ${previewSrc ? `<img src="${esc(previewSrc)}" alt="${esc(cleanTitle)}" loading="lazy" decoding="async" />` : ''}
        </div>
        <div class="web-info-col">
          <h3 class="web-title">${esc(proj.title || "").replace(/\n/g, '<br>')}</h3>
          ${proj.subtitle ? `<p class="web-subtitle">${esc(proj.subtitle)}</p>` : ''}
          <p class="web-desc">${esc(proj.description || "").replace(/\n/g, '<br>')}</p>
          <a href="${esc(proj.link || '#')}" ${targetAttr} class="btn-web-project" data-web-link-id="${esc(proj.id)}">
            ${esc(proj.buttonText || 'Ver proyecto')}
          </a>
        </div>
      </article>
    `;
  }).join('');

  if (!container.dataset.webLinksBound) {
    container.dataset.webLinksBound = "1";
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-web-project");
      if (!btn) return;
      const id = btn.getAttribute("data-web-link-id");
      handleProjectClick(e, id);
    });
  }
}

/**
 * 5.5. Renderizar Sección Fotografía (Galería editorial con Lightbox)
 */
function renderPhotographySection() {
  const container = document.getElementById("photography-grid");
  if (!container || !PORTFOLIO_PAGE_DATA.photography) return;

  container.innerHTML = PORTFOLIO_PAGE_DATA.photography.map((photo, idx) => {
    const imgSrc = photo.image ? resolveAssetPath(photo.image) : '';
    const lightboxAttr = imgSrc ? `data-lightbox-src="${imgSrc}" title="Ver fotografía en grande"` : '';
    const placeholderHtml = `
      <div class="photo-empty-placeholder">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
          <circle cx="12" cy="13" r="4"/>
        </svg>
        <span>${photo.title}</span>
      </div>
    `;

    return `
      <article class="photo-gallery-card ${imgSrc ? 'has-photo' : 'is-placeholder'}" data-aos="zoom-in-up" data-aos-delay="${(idx % 3) * 100}" data-aos-duration="850" data-photo-id="${photo.id}" ${lightboxAttr}>
        ${imgSrc ? `<img src="${imgSrc}" alt="${photo.title}" loading="lazy" decoding="async" />` : placeholderHtml}
        ${imgSrc ? `
          <div class="photo-card-overlay">
            <span class="photo-card-cat">${photo.category || 'Fotografía'}</span>
            <h3 class="photo-card-title">${photo.title}</h3>
          </div>
        ` : ''}
      </article>
    `;
  }).join('');
}

/**
 * Manejador extensible para botones de proyecto
 */
function handleProjectClick(e, id) {
  const project = PORTFOLIO_PAGE_DATA.webProjects.find(p => p.id === id);
  if (!project || project.link === "#") {
    e.preventDefault();
  }
}

/**
 * Resuelve rutas relativas dependiendo de si la página se encuentra en la raíz o en /portafolio/
 */
function resolveAssetPath(src) {
  if (!src) return '';
  if (src.startsWith('http') || src.startsWith('data:') || src.startsWith('/')) return src;
  const path = (window.location && window.location.pathname) || '';
  const href = (window.location && window.location.href) || '';
  const isSubfolder = path.endsWith('/portafolio/') || 
                      path.includes('/portafolio/index') ||
                      href.includes('/portafolio/index');
  if (isSubfolder && !src.startsWith('../')) {
    return '../' + src;
  }
  return src;
}

/**
 * 6. Renderizar Sección Posters en Carrusel (Colección de 12 pósters 50 × 70 cm con proporción exacta 5:7)
 */
function renderPostersSection() {
  const container = document.getElementById("posters-track");
  if (!container || !PORTFOLIO_PAGE_DATA.posters) return;

  container.innerHTML = PORTFOLIO_PAGE_DATA.posters.map((poster, idx) => {
    const imgSrc = resolveAssetPath(poster.image);
    return `
      <article class="poster-card" data-aos="zoom-in-up" data-aos-delay="${(idx % 4) * 90}" data-aos-duration="850" data-poster-id="${poster.id}" tabindex="0" role="button" aria-label="Ver póster ${poster.title}">
        <!-- Marco estricto 50x70 cm (aspect-ratio: 5 / 7) para evitar cualquier deformación -->
        <div class="poster-frame">
          <span class="poster-aspect-tag">${poster.dimensions || '50 × 70 cm'}</span>
          <img src="${imgSrc}" alt="${poster.title} - Póster formato 50x70 cm" class="poster-img" loading="lazy" decoding="async" />
          
          <div class="poster-overlay-preview" aria-hidden="true">
            <span class="poster-preview-btn-pill">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8"/>
                <line x1="21" y1="21" x2="16.65" y2="16.65"/>
                <line x1="11" y1="8" x2="11" y2="14"/>
                <line x1="8" y1="11" x2="14" y2="11"/>
              </svg>
              Ver preview
            </span>
          </div>
        </div>

        <div class="poster-info">
          <span class="poster-category">${poster.category || 'Póster 50 × 70 cm'}</span>
          <h3 class="poster-title">${poster.title}</h3>
          <p class="poster-desc-brief">${poster.description}</p>
        </div>
      </article>
    `;
  }).join('');
}

/**
 * 7. Preview interactivo al pasar el cursor (Hover Preview) y Lightbox al hacer clic
 */
function setupPosterPreview() {
  const floatingPreview = document.getElementById("poster-floating-preview");
  const floatingImg = document.getElementById("poster-floating-img");
  const floatingTitle = document.getElementById("poster-floating-title");
  const floatingCat = document.getElementById("poster-floating-cat");
  const posterCards = document.querySelectorAll(".poster-card");

  // Elementos del Modal Lightbox
  const lightbox = document.getElementById("poster-lightbox");
  const lightboxImg = document.getElementById("poster-lightbox-img");
  const lightboxTitle = document.getElementById("poster-lightbox-title");
  const lightboxSubtitle = document.getElementById("poster-lightbox-subtitle");
  const lightboxDesc = document.getElementById("poster-lightbox-desc");
  const lightboxClose = document.getElementById("poster-lightbox-close");
  const lightboxBackdrop = document.getElementById("poster-lightbox-backdrop");

  if (!posterCards.length) return;

  const isDesktop = window.matchMedia("(min-width: 869px)").matches;

  let currentMouseX = 0;
  let currentMouseY = 0;
  let targetX = 0;
  let targetY = 0;
  let isHovering = false;
  let animFrameId = null;

  function updateFloatingPos() {
    if (!isHovering || !floatingPreview) return;
    
    // Suavizado continuo lerp para flotar elegantemente
    currentMouseX += (targetX - currentMouseX) * 0.22;
    currentMouseY += (targetY - currentMouseY) * 0.22;

    floatingPreview.style.transform = `translate3d(${currentMouseX}px, ${currentMouseY}px, 0)`;
    animFrameId = requestAnimationFrame(updateFloatingPos);
  }

  posterCards.forEach(card => {
    const id = card.getAttribute("data-poster-id");
    const data = PORTFOLIO_PAGE_DATA.posters?.find(p => p.id === id);
    if (!data) return;

    if (isDesktop && floatingPreview) {
      card.addEventListener("mouseenter", (e) => {
        isHovering = true;
        const imgSrc = resolveAssetPath(data.image);
        if (floatingImg) floatingImg.src = imgSrc;
        if (floatingTitle) floatingTitle.textContent = data.title;
        if (floatingCat) floatingCat.textContent = `${data.category} · ${data.dimensions}`;

        // Cálculo de posición segura dentro del viewport
        const previewWidth = 265;
        const previewHeight = 390;
        let posX = e.clientX + 22;
        let posY = e.clientY - 40;

        if (posX + previewWidth > window.innerWidth) {
          posX = e.clientX - previewWidth - 22;
        }
        if (posY + previewHeight > window.innerHeight) {
          posY = window.innerHeight - previewHeight - 20;
        }
        if (posY < 20) posY = 20;

        currentMouseX = targetX = posX;
        currentMouseY = targetY = posY;

        floatingPreview.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
        floatingPreview.classList.add("active");

        if (!animFrameId) {
          animFrameId = requestAnimationFrame(updateFloatingPos);
        }
      });

      card.addEventListener("mousemove", (e) => {
        const previewWidth = 265;
        const previewHeight = 390;
        let posX = e.clientX + 22;
        let posY = e.clientY - 40;

        if (posX + previewWidth > window.innerWidth) {
          posX = e.clientX - previewWidth - 22;
        }
        if (posY + previewHeight > window.innerHeight) {
          posY = window.innerHeight - previewHeight - 20;
        }
        if (posY < 20) posY = 20;

        targetX = posX;
        targetY = posY;
      });

      card.addEventListener("mouseleave", () => {
        isHovering = false;
        if (floatingPreview) floatingPreview.classList.remove("active");
        if (animFrameId) {
          cancelAnimationFrame(animFrameId);
          animFrameId = null;
        }
      });
    }

    // Al hacer clic o presionar teclado: desplegar Lightbox en alta definición
    const openLightbox = () => {
      if (!lightbox) return;
      if (floatingPreview) floatingPreview.classList.remove("active");
      isHovering = false;
      stopPostersAutoplayExternal("Modal ampliado abierto");

      const imgSrc = resolveAssetPath(data.image);
      if (lightboxImg) lightboxImg.src = imgSrc;
      if (lightboxTitle) lightboxTitle.textContent = data.title || "";
      if (lightboxSubtitle) {
        lightboxSubtitle.textContent = [data.subtitle, data.year ? `(${data.year})` : ""].filter(Boolean).join(" ");
      }
      if (lightboxDesc) lightboxDesc.textContent = data.description || "";

      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    card.addEventListener("click", openLightbox);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox();
      }
    });
  });

  // Funciones de cierre de Lightbox
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    resumePostersAutoplayExternal();
  };

  if (lightbox && !lightbox.dataset.closeBound) {
    lightbox.dataset.closeBound = "1";
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox?.classList.contains("open")) {
        closeLightbox();
      }
    });
  }
}

/**
 * 7b. Configuración de Lightbox General para todas las imágenes y videos (Animaciones, Logos, Redes, Mockups, Posts)
 */
function setupGeneralImageLightbox() {
  const gLightbox = document.getElementById("gallery-lightbox");
  const gImg = document.getElementById("gallery-lightbox-img");
  const gVideo = document.getElementById("gallery-lightbox-video");
  const gClose = document.getElementById("gallery-lightbox-close");
  const gBackdrop = document.getElementById("gallery-lightbox-backdrop");

  if (!gLightbox) return;

  function openGeneralLightbox(src, alt) {
    if (!src || !gImg) return;
    if (gVideo) {
      gVideo.pause();
      gVideo.style.display = "none";
      gVideo.src = "";
    }
    gImg.style.display = "block";
    gImg.src = src;
    gImg.alt = alt || "Vista ampliada";
    gLightbox.classList.add("open");
    gLightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function openVideoLightbox(videoSrc) {
    if (!videoSrc || !gVideo) return;
    if (gImg) {
      gImg.style.display = "none";
      gImg.src = "";
    }
    gVideo.style.display = "block";
    gVideo.src = videoSrc;
    gVideo.currentTime = 0;
    gVideo.play().catch(() => {});
    gLightbox.classList.add("open");
    gLightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeGeneralLightbox() {
    gLightbox.classList.remove("open");
    gLightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (gImg) {
      gImg.src = "";
      gImg.style.display = "none";
    }
    if (gVideo) {
      gVideo.pause();
      gVideo.src = "";
      gVideo.style.display = "none";
    }
  }

  if (gClose) gClose.addEventListener("click", closeGeneralLightbox);
  if (gBackdrop) gBackdrop.addEventListener("click", closeGeneralLightbox);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && gLightbox.classList.contains("open")) {
      closeGeneralLightbox();
    }
  });

  // Delegación de eventos para imágenes con data-lightbox-src
  document.addEventListener("click", (e) => {
    const videoTrigger = e.target.closest("[data-lightbox-video]");
    if (videoTrigger) {
      const vSrc = videoTrigger.getAttribute("data-lightbox-video");
      if (vSrc && vSrc.trim() !== "") {
        e.preventDefault();
        openVideoLightbox(vSrc);
        return;
      }
    }

    const trigger = e.target.closest("[data-lightbox-src]");
    if (trigger) {
      const src = trigger.getAttribute("data-lightbox-src");
      const imgInside = trigger.querySelector("img");
      const alt = imgInside ? imgInside.getAttribute("alt") : "Vista ampliada";
      if (src && src.trim() !== "") {
        e.preventDefault();
        openGeneralLightbox(src, alt);
      }
    }
  });
}

/**
 * Variables globales de control para el carrusel de posters
 */
let stopPostersAutoplayExternal = () => {};
let resumePostersAutoplayExternal = () => {};

/**
 * 8. Configuración del Carrusel de Posters (Autoplay continuo + navegación manual)
 */
function setupPostersCarousel() {
  const trackWrapper = document.getElementById("posters-track-wrapper");
  const prevBtn = document.getElementById("posters-prev-btn");
  const nextBtn = document.getElementById("posters-next-btn");

  if (!trackWrapper || !prevBtn || !nextBtn) return;

  let autoplayTimer = null;
  let isPaused = false;
  let pauseTimeout = null;

  function getStep() {
    const card = trackWrapper.querySelector(".poster-card");
    if (card) {
      const gap = 28;
      return card.offsetWidth + gap;
    }
    return 300;
  }

  function advancePosters(direction = 1) {
    const step = getStep();
    const maxScroll = trackWrapper.scrollWidth - trackWrapper.clientWidth;

    // Si aún no se ha medido el ancho completo, no saltar aún
    if (maxScroll <= 15) return;

    if (direction > 0) {
      // Si está en el final o cerca, regresar al inicio suavemente
      if (trackWrapper.scrollLeft >= maxScroll - 20) {
        trackWrapper.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        trackWrapper.scrollTo({ left: trackWrapper.scrollLeft + step, behavior: "smooth" });
      }
    } else {
      // Hacia atrás
      if (trackWrapper.scrollLeft <= 20) {
        trackWrapper.scrollTo({ left: maxScroll, behavior: "smooth" });
      } else {
        trackWrapper.scrollTo({ left: trackWrapper.scrollLeft - step, behavior: "smooth" });
      }
    }
  }

  function startAutoplay() {
    if (autoplayTimer) clearInterval(autoplayTimer);
    autoplayTimer = setInterval(() => {
      const isLightboxOpen = document.getElementById("poster-lightbox")?.classList.contains("open");
      if (!isPaused && !isLightboxOpen) {
        advancePosters(1);
      }
    }, 2800);
  }

  function pauseTemporarily(ms = 4000) {
    isPaused = true;
    if (pauseTimeout) clearTimeout(pauseTimeout);
    pauseTimeout = setTimeout(() => {
      isPaused = false;
    }, ms);
  }

  // Integración con el modal lightbox
  stopPostersAutoplayExternal = () => { isPaused = true; };
  resumePostersAutoplayExternal = () => {
    setTimeout(() => { isPaused = false; }, 800);
  };

  // Botones manuales Anterior y Siguiente
  nextBtn.addEventListener("click", () => {
    advancePosters(1);
    pauseTemporarily(4000);
  });

  prevBtn.addEventListener("click", () => {
    advancePosters(-1);
    pauseTemporarily(4000);
  });

  // Pausar al pasar el cursor sobre cualquier tarjeta (usando delegación para sobrevivir re-renders de Supabase)
  trackWrapper.addEventListener("mouseover", (e) => {
    if (e.target.closest(".poster-card")) {
      isPaused = true;
    }
  });
  trackWrapper.addEventListener("mouseout", (e) => {
    const leavingCard = e.target.closest(".poster-card");
    if (leavingCard && (!e.relatedTarget || !e.relatedTarget.closest(".poster-card"))) {
      isPaused = false;
    }
  });

  // Soporte de arrastre táctil / mouse drag
  let isMouseDown = false;
  let startX = 0;
  let scrollStart = 0;
  let hasMoved = false;

  trackWrapper.addEventListener("mousedown", (e) => {
    isMouseDown = true;
    hasMoved = false;
    isPaused = true;
    startX = e.pageX - trackWrapper.offsetLeft;
    scrollStart = trackWrapper.scrollLeft;
  });

  window.addEventListener("mouseup", () => {
    if (isMouseDown) {
      isMouseDown = false;
      setTimeout(() => {
        isPaused = false;
      }, 1500);
    }
  });

  trackWrapper.addEventListener("mousemove", (e) => {
    if (!isMouseDown) return;
    const x = e.pageX - trackWrapper.offsetLeft;
    const distance = (x - startX) * 1.4;
    if (Math.abs(distance) > 5) {
      hasMoved = true;
    }
    trackWrapper.scrollLeft = scrollStart - distance;
  });

  trackWrapper.addEventListener("click", (e) => {
    if (hasMoved) {
      e.stopPropagation();
    }
  }, true);

  // Soporte de pantallas táctiles
  trackWrapper.addEventListener("touchstart", () => {
    isPaused = true;
  }, { passive: true });

  trackWrapper.addEventListener("touchend", () => {
    setTimeout(() => {
      isPaused = false;
    }, 2000);
  }, { passive: true });

  // Iniciar autoplay únicamente cuando la sección es visible en pantalla
  const postersSection = document.getElementById("posters") || trackWrapper;
  if (typeof IntersectionObserver !== "undefined") {
    const postersObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          startAutoplay();
        } else {
          if (autoplayTimer) {
            clearInterval(autoplayTimer);
            autoplayTimer = null;
          }
        }
      });
    }, { threshold: 0.1 });
    postersObserver.observe(postersSection);
  } else {
    startAutoplay();
  }
}

/**
 * Control genérico e independiente para carruseles
 */
function setupIndependentCarousel({ trackWrapperId, prevBtnId, nextBtnId, step = 320 }) {
  const trackWrapper = document.getElementById(trackWrapperId);
  const prevBtn = document.getElementById(prevBtnId);
  const nextBtn = document.getElementById(nextBtnId);

  if (!trackWrapper || !prevBtn || !nextBtn) return;

  function updateButtons() {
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

  trackWrapper.addEventListener("scroll", updateButtons, { passive: true });
  window.addEventListener("resize", updateButtons, { passive: true });

  updateButtons();
}

/**
 * Control de Navbar para la vista de Portafolio
 */
function setupPortfolioNavbar() {
  const navbar = document.getElementById("navbar");
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");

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

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("open");
      menuToggle.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", isOpen);
    });

    navMenu.querySelectorAll(".nav-link").forEach(link => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        menuToggle.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }
}

/**
 * Scroll Reveal suave con escalonado
 */
function setupPortfolioScrollReveal() {
  const reveals = document.querySelectorAll(".reveal, .reveal-left, .reveal-right");

  const vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 800;
  reveals.forEach(el => {
    if (el.getBoundingClientRect) {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 100 && rect.bottom > -50) {
        el.classList.add("is-revealed");
      }
    }
  });

  if (typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: "0px 0px -20px 0px"
    });

    reveals.forEach(el => {
      if (!el.classList.contains("is-revealed")) {
        observer.observe(el);
      }
    });
  } else {
    reveals.forEach(el => el.classList.add("is-revealed"));
  }
}
