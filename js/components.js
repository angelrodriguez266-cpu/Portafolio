/**
 * ====================================================================
 * COMPONENTES DINÁMICOS & RENDERIZADO
 * Genera el marcado de proyectos, habilidades, educación y experiencia
 * a partir de la estructura de datos editable en data.js
 * ====================================================================
 */

const PortfolioComponents = {
  escapeHtml: function(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  // 1. Renderizar tarjetas de proyectos
  renderProjects: function(containerId = "projects-grid") {
    const container = document.getElementById(containerId);
    if (!container || !PORTFOLIO_DATA.projects) return;
    const esc = this.escapeHtml;

    container.innerHTML = PORTFOLIO_DATA.projects.map((project, index) => {
      const safeTitle = esc(project.title);
      const safeSub = esc(project.subtitle);
      const safeCat = esc(project.category);
      const safeImg = esc(project.image);
      const safeId = esc(project.id);
      let previewContent = `<img src="${safeImg}" alt="${safeTitle}${safeSub ? " - " + safeSub : ""}" loading="lazy" decoding="async" />`;

      if (project.isLogoHero) {
        previewContent = `
          <div class="project-preview-logo-hero">
            <img src="${safeImg}" alt="${safeTitle} Logo" loading="lazy" decoding="async" />
          </div>
        `;
      }

      return `
        <article class="project-card" data-aos="zoom-in-up" data-aos-delay="${index * 130}" data-aos-duration="900" data-project-id="${safeId}" role="button" tabindex="0" aria-label="Ver detalles de ${safeTitle}">
          <div class="project-preview">
            ${previewContent}
          </div>
          <div class="project-info">
            <div class="project-meta">
              <h3 class="project-title">${safeTitle}</h3>
              <span class="project-category">${safeCat}</span>
            </div>
            <div class="project-arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M7 17L17 7M17 7H7M17 7V17" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
        </article>
      `;
    }).join("");
  },

  // 2. Renderizar tarjetas del carrusel de habilidades
  renderSkills: function(containerId = "skills-track") {
    const container = document.getElementById(containerId);
    if (!container || !PORTFOLIO_DATA.skills) return;

    container.innerHTML = PORTFOLIO_DATA.skills.map((skill, index) => {
      let iconContent = `<span>${skill.badgeText}</span>`;
      if (skill.iconType === "web") {
        iconContent = `
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <path d="M10 3v18M10 12h11" />
          </svg>
        `;
      }

      return `
        <div class="skill-card" data-aos="flip-left" data-aos-delay="${(index % 5) * 100}" data-aos-duration="850" data-skill-id="${skill.id}">
          <div class="skill-icon-badge ${skill.iconType}">
            ${iconContent}
          </div>
          <h3 class="skill-name">${skill.name}</h3>
          <span class="skill-level">${skill.level}</span>
        </div>
      `;
    }).join("");
  },

  // 3. Renderizar lista de estudios (sección clara)
  renderEducation: function(containerId = "education-list") {
    const container = document.getElementById(containerId);
    if (!container || !PORTFOLIO_DATA.education) return;

    container.innerHTML = PORTFOLIO_DATA.education.map((item, index) => {
      return `
        <div class="education-item" data-aos="fade-right" data-aos-delay="${index * 120}" data-aos-duration="900">
          <h3 class="education-title">${item.title}</h3>
          <span class="education-meta">${item.institution} · ${item.period}</span>
          ${item.description ? `<p class="education-desc">${item.description}</p>` : ''}
        </div>
      `;
    }).join("");
  },

  // 4. Renderizar tarjetas del carrusel de experiencia
  renderExperience: function(containerId = "experience-track") {
    const container = document.getElementById(containerId);
    if (!container || !PORTFOLIO_DATA.experience) return;

    container.innerHTML = PORTFOLIO_DATA.experience.map((item, index) => {
      return `
        <article class="experience-card" data-aos="flip-up" data-aos-delay="${(index % 4) * 120}" data-aos-duration="900" data-exp-id="${item.id}" role="button" tabindex="0" aria-label="Ver detalles de experiencia en ${item.company}">
          <div class="exp-logo-badge">
            <span class="exp-logo-label">${item.company}</span>
          </div>
          <div class="exp-details">
            <h3 class="exp-role">${item.role}</h3>
            <span class="exp-period">${item.period}</span>
          </div>
          <span class="exp-more-hint" aria-hidden="true">
            <span>Ver detalle</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14M13 5l7 7-7 7"/>
            </svg>
          </span>
        </article>
      `;
    }).join("");
  },

  // 5. Configurar fotografías o placeholders de Hero y Acerca de mí
  setupPhotos: function() {
    const profile = PORTFOLIO_DATA.profile;
    
    // Foto Hero
    const heroImg = document.getElementById("hero-photo-img");
    const heroPlaceholder = document.querySelector("#hero-photo-box .photo-placeholder-content");
    if (heroImg) {
      if (profile.heroPhoto && profile.heroPhoto.src) {
        heroImg.src = profile.heroPhoto.src;
        heroImg.classList.add("active");
        if (heroPlaceholder) heroPlaceholder.style.display = "none";
      } else {
        heroImg.src = "";
        heroImg.classList.remove("active");
        if (heroPlaceholder) heroPlaceholder.style.display = "";
      }
    }

    // Foto Acerca de mí
    const aboutImg = document.getElementById("about-photo-img");
    const aboutPlaceholder = document.querySelector("#about-photo-box .photo-placeholder-content");
    if (aboutImg) {
      if (profile.aboutPhoto && profile.aboutPhoto.src) {
        aboutImg.src = profile.aboutPhoto.src;
        aboutImg.classList.add("active");
        if (aboutPlaceholder) aboutPlaceholder.style.display = "none";
      } else {
        aboutImg.src = "";
        aboutImg.classList.remove("active");
        if (aboutPlaceholder) aboutPlaceholder.style.display = "";
      }
    }
  },

  // 5.1 Renderizar estados de carga (Skeletons) mientras responde Supabase
  renderHomeSkeletons: function() {
    const pGrid = document.getElementById("projects-grid");
    if (pGrid) {
      pGrid.innerHTML = Array.from({ length: 4 })
        .map(() => `<div class="cms-skeleton-box" style="height:330px;width:100%;"></div>`)
        .join("");
    }
    const sTrack = document.getElementById("skills-track");
    if (sTrack) {
      sTrack.innerHTML = Array.from({ length: 4 })
        .map(() => `<div class="cms-skeleton-box" style="height:175px;min-width:220px;flex:1;"></div>`)
        .join("");
    }
    const eList = document.getElementById("education-list");
    if (eList) {
      eList.innerHTML = Array.from({ length: 3 })
        .map(() => `<div class="cms-skeleton-box light" style="height:105px;width:100%;margin-bottom:1rem;"></div>`)
        .join("");
    }
    const exTrack = document.getElementById("experience-track");
    if (exTrack) {
      exTrack.innerHTML = Array.from({ length: 4 })
        .map(() => `<div class="cms-skeleton-box" style="height:210px;min-width:220px;flex:1;"></div>`)
        .join("");
    }
  },

  // 5.2 Aplicar configuración global de Supabase (site_settings) al DOM de index.html
  applySiteSettings: function(s) {
    if (!s) return;
    if (typeof window !== "undefined") {
      window.__LATEST_SITE_SETTINGS__ = s;
    }

    const toHtmlLines = (txt) =>
      String(txt || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/\n/g, "<br>");

    // Pantalla de Bienvenida (Intro 100vh)
    const introScreen = document.getElementById("intro-screen");
    if (introScreen && s.intro_enabled === false) {
      introScreen.classList.add("is-hidden");
      introScreen.setAttribute("aria-hidden", "true");
      document.documentElement.classList.remove("intro-locked");
      document.body.classList.remove("intro-active");
      if (window.PortfolioMotion && window.PortfolioMotion.initAOS) {
        window.PortfolioMotion.initAOS();
      }
    } else if (introScreen) {
      const badgeSpan = introScreen.querySelector(".intro-badge span:last-child");
      const introTitle = introScreen.querySelector(".intro-title");
      const introRole = introScreen.querySelector(".intro-role");
      const introSub = introScreen.querySelector(".intro-subtitle");
      const introBtnSpan = introScreen.querySelector("#intro-start-btn span");

      if (badgeSpan && s.intro_badge) badgeSpan.textContent = s.intro_badge;
      if (introTitle && s.intro_title) introTitle.innerHTML = toHtmlLines(s.intro_title);
      if (introRole && s.intro_role) {
        if (s.intro_role.includes("|")) {
          const parts = s.intro_role.split("|");
          introRole.innerHTML = `${toHtmlLines(parts[0].trim())} <span class="intro-role-sep" aria-hidden="true">|</span> ${toHtmlLines(parts.slice(1).join("|").trim())}`;
        } else {
          introRole.textContent = s.intro_role;
        }
      }
      if (introSub && s.intro_subtitle) introSub.innerHTML = toHtmlLines(s.intro_subtitle);
      if (introBtnSpan && s.intro_button_text) introBtnSpan.textContent = s.intro_button_text;
    }

    // Marca en Navbar
    const brandSpan = document.querySelector("#navbar .nav-brand span:first-child");
    if (brandSpan && s.brand_name) brandSpan.textContent = s.brand_name;

    // Hero Principal + CV PDF Descargable
    const heroName = document.getElementById("hero-full-name");
    const heroRole = document.getElementById("hero-role-title");
    const heroSpec = document.getElementById("hero-specialties");
    if (heroName && s.full_name) heroName.innerHTML = toHtmlLines(s.full_name);
    if (heroRole && s.role_title) heroRole.textContent = s.role_title;
    if (heroSpec && s.specialties) heroSpec.innerHTML = toHtmlLines(s.specialties);

    if (s.hero_photo_url !== undefined) {
      PORTFOLIO_DATA.profile.heroPhoto.src = s.hero_photo_url || "";
    }
    if (s.about_photo_url !== undefined) {
      PORTFOLIO_DATA.profile.aboutPhoto.src = s.about_photo_url || "";
    }
    this.setupPhotos();

    const cvBtn = document.getElementById("hero-cv-download-btn");
    const cvBtnText = document.getElementById("hero-cv-btn-text");
    if (cvBtn) {
      if (s.cv_pdf_url && s.cv_pdf_url.trim() !== "") {
        cvBtn.href = s.cv_pdf_url.trim();
        if (cvBtnText) cvBtnText.textContent = s.cv_button_text || "Ver PDF adjunto";
        cvBtn.style.display = "inline-flex";
      } else {
        cvBtn.style.display = "none";
      }
    }

    // Acerca de mí
    const aboutLabel = document.querySelector("#acerca .section-label");
    const aboutHeading = document.querySelector("#acerca .about-heading");
    const aboutBio = document.querySelector("#acerca .about-text");
    if (aboutLabel && s.about_label) aboutLabel.textContent = s.about_label;
    if (aboutHeading && s.about_heading) aboutHeading.textContent = s.about_heading;
    if (aboutBio && s.about_bio) aboutBio.innerHTML = toHtmlLines(s.about_bio);

    // CTA & Footer
    const ctaTitle = document.querySelector("#cta .cta-title");
    const footerText = document.querySelector(".footer .footer-text");
    if (ctaTitle && s.home_cta_title) ctaTitle.innerHTML = toHtmlLines(s.home_cta_title);
    if (footerText && s.footer_copyright) footerText.textContent = s.footer_copyright;

    // Contacto y Redes Sociales
    if (s.contact_email) PORTFOLIO_DATA.contact.email = s.contact_email;
    if (s.whatsapp_number) PORTFOLIO_DATA.contact.whatsapp.number = s.whatsapp_number;
    if (s.whatsapp_raw) PORTFOLIO_DATA.contact.whatsapp.raw = s.whatsapp_raw;
    if (s.whatsapp_message !== undefined) PORTFOLIO_DATA.contact.whatsapp.message = s.whatsapp_message;
    if (s.instagram_handle) PORTFOLIO_DATA.contact.instagram.handle = s.instagram_handle;
    if (s.instagram_url) PORTFOLIO_DATA.contact.instagram.url = s.instagram_url;
    this.setupContactLinks();

    // Redes adicionales opcionales (LinkedIn / Behance)
    const extraContainer = document.getElementById("contact-extra-socials");
    if (extraContainer) {
      const esc = this.escapeHtml;
      let extraHtml = "";
      if (s.linkedin_url && s.linkedin_url.trim()) {
        const label = s.linkedin_handle && s.linkedin_handle.trim() ? s.linkedin_handle.trim() : "LinkedIn";
        extraHtml += `
          <a href="${esc(s.linkedin_url.trim())}" target="_blank" rel="noopener noreferrer" class="contact-item-row" title="Perfil de LinkedIn">
            <div class="contact-icon-circle" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
            </div>
            <span>${toHtmlLines(label)}</span>
          </a>
        `;
      }
      if (s.behance_url && s.behance_url.trim()) {
        const label = s.behance_handle && s.behance_handle.trim() ? s.behance_handle.trim() : "Behance";
        extraHtml += `
          <a href="${esc(s.behance_url.trim())}" target="_blank" rel="noopener noreferrer" class="contact-item-row" title="Portafolio en Behance">
            <div class="contact-icon-circle" aria-hidden="true">
              <span style="font-weight:800;font-size:0.9rem;">Bē</span>
            </div>
            <span>${toHtmlLines(label)}</span>
          </a>
        `;
      }
      extraContainer.innerHTML = extraHtml;
    }
  },

  // 6. Configurar enlaces funcionales de contacto
  setupContactLinks: function() {
    const emailLink = document.getElementById("contact-email-link");
    const emailText = document.getElementById("contact-email-text");
    const waLink = document.getElementById("contact-whatsapp-link");
    const igLink = document.getElementById("contact-instagram-link");

    if (emailLink && PORTFOLIO_DATA.contact.email) {
      emailLink.href = `mailto:${PORTFOLIO_DATA.contact.email}`;
      if (emailText) emailText.textContent = PORTFOLIO_DATA.contact.email;
    }

    if (waLink && PORTFOLIO_DATA.contact.whatsapp) {
      const wa = PORTFOLIO_DATA.contact.whatsapp;
      const textParam = encodeURIComponent(wa.message || "");
      waLink.href = `https://wa.me/${wa.raw}?text=${textParam}`;
      const waText = document.getElementById("contact-whatsapp-text");
      if (waText) waText.textContent = wa.number;
    }

    if (igLink && PORTFOLIO_DATA.contact.instagram) {
      igLink.href = PORTFOLIO_DATA.contact.instagram.url;
      const igText = document.getElementById("contact-instagram-text");
      if (igText) igText.textContent = PORTFOLIO_DATA.contact.instagram.handle;
    }
  },

  // 7. Abrir modal con detalles del proyecto
  openProjectModal: function(projectId) {
    const project = PORTFOLIO_DATA.projects.find(p => p.id === projectId);
    if (!project) return;

    const modal = document.getElementById("project-modal");
    const modalMedia = document.getElementById("modal-media");
    const modalCategory = document.getElementById("modal-category");
    const modalTitle = document.getElementById("modal-title");
    const modalDesc = document.getElementById("modal-desc");
    const modalTags = document.getElementById("modal-tags");
    const modalActions = document.getElementById("modal-actions");

    if (!modal) return;

    const esc = this.escapeHtml;
    if (project.collageImages && project.collageImages.length) {
      modalMedia.innerHTML = `
        <div class="modal-collage-gallery">
          ${project.collageImages.map((src, i) => `
            <div class="modal-collage-item ${i === 0 ? 'modal-collage-main' : ''}">
              <img src="${esc(src)}" alt="${esc(project.title)} pieza ${i + 1}" />
            </div>
          `).join('')}
        </div>
      `;
    } else if (project.isLogoHero) {
      modalMedia.innerHTML = `
        <div class="modal-logo-hero-preview">
          <img src="${esc(project.image)}" alt="${esc(project.title)} Logo" />
        </div>
      `;
    } else {
      modalMedia.innerHTML = `<img src="${esc(project.image)}" alt="${esc(project.title)}" />`;
    }

    modalCategory.textContent = [project.category, project.year].filter(Boolean).join(" · ");
    modalTitle.textContent = project.subtitle ? `${project.title}: ${project.subtitle}` : project.title;
    modalDesc.innerHTML = esc(project.description || "").replace(/\n/g, '<br>');

    const tagsHtml = (project.tags || []).map(tag => `<span class="modal-tag">${esc(tag)}</span>`).join("");
    modalTags.innerHTML = tagsHtml;

    let actionsHtml = "";
    if (project.portfolioLink) {
      actionsHtml += `
        <a href="${esc(project.portfolioLink)}" class="modal-link-btn modal-link-portfolio">
          <span>Ver en Portafolio</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </a>
      `;
    }

    if (project.externalLink) {
      actionsHtml += `
        <a href="${esc(project.externalLink)}" target="_blank" rel="noopener noreferrer" class="modal-link-btn">
          <span>Visitar sitio web</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M10 14L21 3"/>
          </svg>
        </a>
      `;
    }

    if (modalActions) {
      modalActions.innerHTML = actionsHtml;
    } else if (actionsHtml) {
      modalTags.innerHTML += actionsHtml;
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  },

  // 8. Cerrar modal de proyecto
  closeProjectModal: function() {
    const modal = document.getElementById("project-modal");
    if (!modal) return;

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  },

  // 9. Abrir modal con detalles de experiencia laboral
  openExperienceModal: function(expId) {
    const item = (PORTFOLIO_DATA.experience || []).find(e => e.id === expId);
    if (!item) return;

    const modal = document.getElementById("experience-modal");
    const modalInitials = document.getElementById("exp-modal-initials");
    const modalPeriod = document.getElementById("exp-modal-period");
    const modalCompany = document.getElementById("exp-modal-company");
    const modalRole = document.getElementById("exp-modal-role");
    const modalDesc = document.getElementById("exp-modal-desc");

    if (!modal) return;

    if (modalInitials) modalInitials.textContent = item.initials || item.company.slice(0, 2).toUpperCase();
    if (modalPeriod) modalPeriod.textContent = item.period;
    if (modalCompany) modalCompany.textContent = item.company;
    if (modalRole) modalRole.textContent = item.role;

    if (modalDesc) {
      const esc = this.escapeHtml;
      const paragraphs = (item.description || "")
        .split(/\n\s*\n/)
        .map(p => p.trim())
        .filter(Boolean);
      modalDesc.innerHTML = paragraphs.map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join("");
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  },

  // 10. Cerrar modal de experiencia laboral
  closeExperienceModal: function() {
    const modal = document.getElementById("experience-modal");
    if (!modal) return;

    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
};
