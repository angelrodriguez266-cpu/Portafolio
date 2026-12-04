/**
 * ============================================================================
 * PANEL DE ADMINISTRACIÓN CMS (/admin) — MOTOR COMPLETO CRUD + STORAGE
 * Angel Antonio Rodríguez Urbina | Supabase Auth + PostgreSQL + Storage
 * ============================================================================
 */

(function () {
  let sbClient = null;
  let currentUser = null;
  let activeTab = "overview";
  let siteSettingsCache = null;
  const collectionsCache = {};

  // Estado temporal de archivos seleccionados en el modal/formulario antes de guardar
  let pendingFilesMap = {};
  let pendingUrlsToDelete = [];

  const COLLECTION_SCHEMAS = {
    featured_projects: {
      table: "featured_projects",
      title: "Proyectos Destacados (Home)",
      subtitle: "Tarjetas principales de la cuadrícula en la Hoja de Vida y su galería modal.",
      thumbField: "image_url",
      containField: "is_logo_hero",
      titleField: "title",
      subField: "category",
      storageFolder: "home-projects",
      fields: [
        { name: "title", label: "Título del proyecto", type: "text", required: true },
        { name: "subtitle", label: "Subtítulo", type: "text" },
        { name: "category", label: "Categoría visible", type: "text", placeholder: "Branding & Streetwear" },
        { name: "year", label: "Año", type: "text", default: "2026" },
        { name: "color_accent", label: "Color de acento", type: "color", default: "#5B1FE8" },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Descripción completa (Modal)", type: "textarea", full: true },
        { name: "tags", label: "Etiquetas (separadas por coma)", type: "tags", full: true, placeholder: "Branding, Identidad Visual, Web" },
        { name: "portfolio_link", label: "Enlace interno al Portafolio", type: "text", placeholder: "portafolio.html#logos" },
        { name: "external_link", label: "Enlace externo (Sitio en vivo)", type: "text", placeholder: "https://..." },
        { name: "image_url", label: "Imagen de portada / Logo principal", type: "media", mediaKind: "image", bucket: "portfolio-media", folder: "home-projects", full: true },
        { name: "is_logo_hero", label: "Mostrar portada como Logo centrado (contain sin recorte)", type: "boolean", default: false, full: true },
        { name: "collage_images", label: "Imágenes del collage en el modal (opcional)", type: "string_gallery", bucket: "portfolio-media", folder: "home-projects/collage", full: true },
        { name: "is_published", label: "Publicado (visible para visitantes)", type: "boolean", default: true, full: true }
      ]
    },

    experiences: {
      table: "experiences",
      title: "Experiencia Laboral",
      subtitle: "Tarjetas del carrusel de experiencia y descripciones completas al hacer clic.",
      thumbField: "logo_url",
      badgeField: "initials",
      titleField: "company",
      subField: "period",
      storageFolder: "experiences",
      fields: [
        { name: "company", label: "Empresa / Marca", type: "text", required: true },
        { name: "role", label: "Cargo desempeñado", type: "text", required: true },
        { name: "period", label: "Periodo", type: "text", required: true, placeholder: "2025 - Actualmente" },
        { name: "initials", label: "Iniciales (insignia del modal)", type: "text", placeholder: "GL" },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Descripción detallada (separa párrafos con doble salto de línea)", type: "textarea", full: true },
        { name: "is_published", label: "Publicado (visible en la hoja de vida)", type: "boolean", default: true, full: true }
      ]
    },

    education: {
      table: "education",
      title: "Estudios / Educación",
      subtitle: "Formación académica, cursos y certificaciones en la sección Estudios.",
      titleField: "title",
      subField: "institution",
      fields: [
        { name: "title", label: "Título / Programa académico", type: "text", required: true, full: true },
        { name: "institution", label: "Institución educativa", type: "text", required: true },
        { name: "period", label: "Periodo", type: "text", required: true, placeholder: "2021 - 2024" },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Descripción breve", type: "textarea", full: true },
        { name: "is_published", label: "Publicado (visible en la hoja de vida)", type: "boolean", default: true, full: true }
      ]
    },

    skills: {
      table: "skills",
      title: "Habilidades y Herramientas",
      subtitle: "Tarjetas del carrusel horizontal de habilidades técnicas y creativas.",
      badgeField: "badge_text",
      titleField: "name",
      subField: "level",
      fields: [
        { name: "name", label: "Nombre de la habilidad / software", type: "text", required: true },
        { name: "level", label: "Nivel de dominio", type: "select", options: ["Avanzado", "Intermedio", "Experto", "Básico"], default: "Avanzado" },
        { name: "badge_text", label: "Texto corto del ícono (2-3 letras)", type: "text", required: true, placeholder: "Ai" },
        { name: "category", label: "Categoría", type: "text", placeholder: "Software" },
        {
          name: "icon_type",
          label: "Estilo visual del badge",
          type: "select",
          options: ["ai", "ps", "ae", "web", "figma", "canva", "branding", "ui"],
          default: "branding"
        },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "is_published", label: "Publicado (visible en la hoja de vida)", type: "boolean", default: true, full: true }
      ]
    },

    portfolio_logos: {
      table: "portfolio_logos",
      title: "Portafolio · Logos & Identidad Visual",
      subtitle: "Proyectos completos de marca con logo principal, mockups, sellos y piezas de campaña.",
      thumbField: "main_image_url",
      containAlways: true,
      titleField: "title",
      subField: "subtitle",
      storageFolder: "logos",
      fields: [
        { name: "title", label: "Título de marca (usa Enter para salto de línea)", type: "textarea", required: true },
        { name: "subtitle", label: "Subtítulo", type: "text" },
        { name: "external_link", label: "Enlace externo (opcional)", type: "text", placeholder: "https://..." },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Descripción editorial de la marca", type: "textarea", full: true },
        { name: "main_image_url", label: "Logo principal (cápsula editorial)", type: "media", mediaKind: "image", bucket: "portfolio-media", folder: "logos", full: true },
        { name: "mosaic", label: "Mosaico Visual de Identidad (Hero Mockup, Sub-tarjetas, Sellos y Campaña)", type: "logo_mosaic", bucket: "portfolio-media", folder: "logos/mosaic", full: true },
        { name: "is_published", label: "Publicado en el portafolio", type: "boolean", default: true, full: true }
      ]
    },

    portfolio_social: {
      table: "portfolio_social",
      title: "Portafolio · Redes Sociales",
      subtitle: "Gestión estratégica de redes, identidad digital y cuadrículas de posts/historias.",
      thumbField: "image_url",
      containField: "logo_contain",
      titleField: "title",
      subField: "subtitle",
      storageFolder: "social",
      fields: [
        { name: "title", label: "Título del proyecto (usa Enter para salto de línea)", type: "textarea", required: true },
        { name: "subtitle", label: "Subtítulo", type: "text" },
        { name: "external_link", label: "Enlace externo (opcional)", type: "text", placeholder: "https://..." },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Descripción estratégica", type: "textarea", full: true },
        { name: "image_url", label: "Imagen o Logo principal de vista previa", type: "media", mediaKind: "image", bucket: "portfolio-media", folder: "social", full: true },
        { name: "logo_contain", label: "Ajustar preview como Logo completo (contain)", type: "boolean", default: false, full: true },
        { name: "gallery", label: "Galería de publicaciones e historias", type: "object_gallery", bucket: "portfolio-media", folder: "social/gallery", full: true },
        { name: "is_published", label: "Publicado en el portafolio", type: "boolean", default: true, full: true }
      ]
    },

    portfolio_posters: {
      table: "portfolio_posters",
      title: "Portafolio · Posters 50×70 cm",
      subtitle: "Colección de cartelería formato B2 (proporción 5:7) con vista previa flotante y lightbox.",
      thumbField: "image_url",
      titleField: "title",
      subField: "category",
      storageFolder: "posters",
      fields: [
        { name: "title", label: "Título del póster", type: "text", required: true },
        { name: "subtitle", label: "Subtítulo", type: "text" },
        { name: "category", label: "Categoría", type: "text", default: "Diseño Editorial" },
        { name: "year", label: "Año", type: "text", default: "2026" },
        { name: "dimensions", label: "Dimensiones", type: "text", default: "50 × 70 cm" },
        { name: "format", label: "Formato técnico", type: "text", default: "B2 Estándar (500 × 700 mm)" },
        { name: "accent_color", label: "Color de acento", type: "color", default: "#FF0033" },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Descripción conceptual de la pieza", type: "textarea", full: true },
        { name: "image_url", label: "Archivo de imagen del póster (proporción 5:7)", type: "media", mediaKind: "image", required: true, bucket: "portfolio-media", folder: "posters", full: true },
        { name: "is_published", label: "Publicado en el portafolio", type: "boolean", default: true, full: true }
      ]
    },

    portfolio_videos: {
      table: "portfolio_videos",
      title: "Portafolio · Edición de Video",
      subtitle: "Reels y piezas audiovisuales verticales en el carrusel de edición de video.",
      thumbField: "video_url",
      isVideoThumb: true,
      titleField: "title",
      subField: "category",
      storageFolder: "videos",
      fields: [
        { name: "title", label: "Título del video", type: "text", required: true },
        { name: "category", label: "Categoría", type: "text", default: "Edición de Video" },
        { name: "duration", label: "Duración / Etiqueta", type: "text", default: "0:30" },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Descripción", type: "textarea", full: true },
        { name: "video_url", label: "Archivo de video (.mp4 / .webm)", type: "media", mediaKind: "video", required: true, bucket: "portfolio-media", folder: "videos", full: true },
        { name: "is_published", label: "Publicado en el portafolio", type: "boolean", default: true, full: true }
      ]
    },

    portfolio_animations: {
      table: "portfolio_animations",
      title: "Portafolio · Animaciones & Motion Graphics",
      subtitle: "Piezas de motion branding, animación 2D y tipografía cinética.",
      thumbField: "video_url",
      isVideoThumb: true,
      titleField: "title",
      subField: "tool",
      storageFolder: "animations",
      fields: [
        { name: "title", label: "Título de la animación", type: "text", required: true },
        { name: "category", label: "Categoría", type: "text", default: "Animaciones & Motion Graphics" },
        { name: "tool", label: "Herramienta / Técnica", type: "text", default: "Motion Graphics / After Effects" },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Descripción", type: "textarea", full: true },
        { name: "video_url", label: "Archivo de video (.mp4 / .webm)", type: "media", mediaKind: "video", required: true, bucket: "portfolio-media", folder: "animations", full: true },
        { name: "is_published", label: "Publicado en el portafolio", type: "boolean", default: true, full: true }
      ]
    },

    portfolio_web: {
      table: "portfolio_web",
      title: "Portafolio · Maquetación Web",
      subtitle: "Sitios web desplegados, diseño UX/UI y experiencias interactivas.",
      thumbField: "preview_url",
      containField: "preview_contain",
      titleField: "title",
      subField: "subtitle",
      storageFolder: "web",
      fields: [
        { name: "title", label: "Título del proyecto web", type: "textarea", required: true },
        { name: "subtitle", label: "Subtítulo / Roles", type: "text", placeholder: "Diseño UX/UI · Maquetación Web" },
        { name: "button_text", label: "Texto del botón", type: "text", default: "Visitar sitio web" },
        { name: "external_link", label: "URL del sitio web en vivo", type: "text", placeholder: "https://..." },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Descripción del proyecto web", type: "textarea", full: true },
        { name: "preview_url", label: "Imagen o Logo de vista previa", type: "media", mediaKind: "image", bucket: "portfolio-media", folder: "web", full: true },
        { name: "preview_contain", label: "Mostrar vista previa como Logo centrado (contain)", type: "boolean", default: false, full: true },
        { name: "is_published", label: "Publicado en el portafolio", type: "boolean", default: true, full: true }
      ]
    },

    portfolio_photography: {
      table: "portfolio_photography",
      title: "Portafolio · Fotografía Original",
      subtitle: "Galería de fotografías tomadas por ti con vista ampliada en Lightbox.",
      thumbField: "image_url",
      titleField: "title",
      subField: "category",
      storageFolder: "photography",
      fields: [
        { name: "title", label: "Título de la fotografía", type: "text", required: true },
        { name: "category", label: "Categoría / Serie", type: "text", default: "Fotografía" },
        { name: "display_order", label: "Orden de visualización", type: "number", default: 1 },
        { name: "description", label: "Nota o descripción (opcional)", type: "textarea", full: true },
        { name: "image_url", label: "Archivo fotográfico", type: "media", mediaKind: "image", bucket: "portfolio-media", folder: "photography", full: true },
        { name: "is_published", label: "Publicado en el portafolio", type: "boolean", default: true, full: true }
      ]
    }
  };

  // ============================================================================
  // UTILIDADES GENERALES Y TOASTS
  // ============================================================================
  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resolvePreviewUrl(src) {
    if (!src) return "";
    if (/^(https?:|blob:|data:|\/)/i.test(src)) return src;
    return "/" + src.replace(/^\/+/, "");
  }

  function showToast(message, type = "success") {
    const stack = document.getElementById("admin-toast-stack");
    if (!stack) return;
    const toast = document.createElement("div");
    toast.className = `admin-toast ${type}`;
    toast.textContent = message;
    stack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function resetPendingUploads() {
    Object.values(pendingFilesMap).forEach((entry) => {
      if (entry && entry.previewUrl) {
        URL.revokeObjectURL(entry.previewUrl);
      }
    });
    pendingFilesMap = {};
    pendingUrlsToDelete = [];
  }

  // ============================================================================
  // CARGA INICIAL Y AUTENTICACIÓN
  // ============================================================================
  document.addEventListener("DOMContentLoaded", async () => {
    const authResult = await window.PortfolioAuthGuard.requireAdminSession();
    if (!authResult) return;

    sbClient = authResult.client;
    currentUser = authResult.user;

    document.body.classList.remove("admin-auth-checking");
    const emailEl = document.getElementById("admin-user-email");
    if (emailEl && currentUser.email) {
      emailEl.textContent = currentUser.email;
      emailEl.title = currentUser.email;
    }

    setupSidebarAndLogout();
    setupModals();

    await refreshAllCountsAndSettings();
    renderActiveTab();
  });

  function setupSidebarAndLogout() {
    const sidebar = document.getElementById("admin-sidebar");
    const backdrop = document.getElementById("admin-sidebar-backdrop");
    const burger = document.getElementById("admin-sidebar-toggle");
    const nav = document.getElementById("admin-nav");
    const logoutBtn = document.getElementById("admin-logout-btn");

    const closeMobileSidebar = () => {
      if (sidebar) sidebar.classList.remove("open");
      if (backdrop) backdrop.classList.remove("open");
    };

    if (burger && sidebar && backdrop) {
      burger.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        backdrop.classList.toggle("open");
      });
      backdrop.addEventListener("click", closeMobileSidebar);
    }

    if (nav) {
      nav.addEventListener("click", (e) => {
        const btn = e.target.closest(".admin-nav-btn");
        if (!btn) return;
        const tab = btn.getAttribute("data-tab");
        if (!tab) return;
        switchTab(tab);
        closeMobileSidebar();
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", async () => {
        logoutBtn.disabled = true;
        logoutBtn.textContent = "Cerrando sesión...";
        try {
          await sbClient.auth.signOut();
        } finally {
          window.location.replace("/login?reason=signed_out");
        }
      });
    }
  }

  function switchTab(tabKey) {
    activeTab = tabKey;
    document.querySelectorAll(".admin-nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-tab") === tabKey);
    });
    renderActiveTab();
  }

  async function refreshAllCountsAndSettings() {
    try {
      const tableKeys = Object.keys(COLLECTION_SCHEMAS);
      const queries = [
        sbClient.from("site_settings").select("*").eq("id", 1).maybeSingle(),
        ...tableKeys.map((k) =>
          sbClient
            .from(COLLECTION_SCHEMAS[k].table)
            .select("*")
            .order("display_order", { ascending: true })
            .order("created_at", { ascending: true })
        )
      ];

      const results = await Promise.all(queries);
      const settingsRes = results[0];
      let firstQueryError = settingsRes.error || null;
      if (!settingsRes.error && settingsRes.data) {
        siteSettingsCache = settingsRes.data;
      } else if (!settingsRes.data) {
        siteSettingsCache = { id: 1 };
      }

      tableKeys.forEach((key, idx) => {
        const res = results[idx + 1];
        if (res.error && !firstQueryError) firstQueryError = res.error;
        collectionsCache[key] = (!res.error && Array.isArray(res.data)) ? res.data : [];
        const pill = document.querySelector(`[data-count-for="${key}"]`);
        if (pill) pill.textContent = String(collectionsCache[key].length);
      });

      if (firstQueryError) {
        showToast(
          `Aviso de Supabase: ${firstQueryError.message || "verifica que ejecutaste supabase/schema.sql completo."}`,
          "error"
        );
      }
    } catch (err) {
      showToast("Error al consultar Supabase. Verifica que ejecutaste supabase/schema.sql.", "error");
    }
  }

  async function reloadSingleCollection(sectionKey) {
    const schema = COLLECTION_SCHEMAS[sectionKey];
    if (!schema) return;
    const { data, error } = await sbClient
      .from(schema.table)
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      showToast(`Error cargando ${schema.title}: ${error.message}`, "error");
      return;
    }
    collectionsCache[sectionKey] = data || [];
    const pill = document.querySelector(`[data-count-for="${sectionKey}"]`);
    if (pill) pill.textContent = String(collectionsCache[sectionKey].length);
  }

  // ============================================================================
  // RENDERIZADO DE PESTAÑAS
  // ============================================================================
  function renderActiveTab() {
    const titleEl = document.getElementById("admin-view-title");
    const subEl = document.getElementById("admin-view-subtitle");
    const actionsEl = document.getElementById("admin-topbar-actions");
    const contentEl = document.getElementById("admin-content-area");

    if (!contentEl) return;
    actionsEl.innerHTML = "";

    if (activeTab === "overview") {
      titleEl.textContent = "Resumen general";
      subEl.textContent = "Estado global del contenido almacenado en Supabase PostgreSQL y Storage.";
      renderOverview(contentEl);
      return;
    }

    if (activeTab === "settings_profile") {
      titleEl.textContent = "Perfil, Intro & CV (PDF)";
      subEl.textContent = "Edita tu pantalla de bienvenida, Hero, biografía, fotos y el archivo PDF descargable de tu Hoja de Vida.";
      renderProfileSettingsForm(contentEl);
      return;
    }

    if (activeTab === "settings_contact") {
      titleEl.textContent = "Contacto & Enlaces Sociales";
      subEl.textContent = "Actualiza tu correo, WhatsApp directo y perfiles de redes sociales.";
      renderContactSettingsForm(contentEl);
      return;
    }

    const schema = COLLECTION_SCHEMAS[activeTab];
    if (schema) {
      titleEl.textContent = schema.title;
      subEl.textContent = schema.subtitle;

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "admin-btn admin-btn-primary";
      addBtn.innerHTML = `<span>+ Nuevo elemento</span>`;
      addBtn.addEventListener("click", () => openEditorModal(activeTab, null));
      actionsEl.appendChild(addBtn);

      renderCollectionList(activeTab, contentEl);
    }
  }

  // 1. RESUMEN GENERAL
  function renderOverview(container) {
    const keys = Object.keys(COLLECTION_SCHEMAS);
    const cvReady = Boolean(siteSettingsCache && siteSettingsCache.cv_pdf_url);

    const cardsHtml = keys
      .map((key) => {
        const schema = COLLECTION_SCHEMAS[key];
        const rows = collectionsCache[key] || [];
        const pubCount = rows.filter((r) => r.is_published !== false).length;
        const draftCount = rows.length - pubCount;
        return `
          <div class="admin-stat-card" data-goto-tab="${key}">
            <span class="admin-stat-label">${escapeHtml(schema.title)}</span>
            <strong class="admin-stat-value">${rows.length}</strong>
            <span class="admin-stat-sub">${pubCount} publicados · ${draftCount} en borrador</span>
          </div>
        `;
      })
      .join("");

    container.innerHTML = `
      <div class="admin-stats-grid">
        <div class="admin-stat-card" data-goto-tab="settings_profile">
          <span class="admin-stat-label">Hoja de Vida PDF</span>
          <strong class="admin-stat-value" style="font-size:1.25rem;color:${cvReady ? '#34D399' : '#FCD34D'}">
            ${cvReady ? "PDF Activo" : "Sin subir"}
          </strong>
          <span class="admin-stat-sub">Haz clic para gestionar tu CV descargable</span>
        </div>
        ${cardsHtml}
      </div>

      <div class="admin-panel-card">
        <h3 class="admin-panel-heading">Accesos rápidos</h3>
        <p class="admin-panel-sub">Todos los cambios que guardes aquí se reflejan de inmediato en tu sitio público desplegado en Vercel.</p>
        <div style="display:flex;gap:0.75rem;flex-wrap:wrap;">
          <a href="/" target="_blank" rel="noopener noreferrer" class="admin-btn admin-btn-primary">Abrir Hoja de Vida Pública ↗</a>
          <a href="/portafolio" target="_blank" rel="noopener noreferrer" class="admin-btn admin-btn-ghost">Abrir Portafolio Completo ↗</a>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-goto-tab]").forEach((card) => {
      card.addEventListener("click", () => switchTab(card.getAttribute("data-goto-tab")));
    });
  }

  // 2. CONFIGURACIÓN DE PERFIL, INTRO Y CV PDF
  function renderProfileSettingsForm(container) {
    resetPendingUploads();
    const s = siteSettingsCache || {};

    container.innerHTML = `
      <form id="settings-profile-form">
        <div class="admin-panel-card">
          <h3 class="admin-panel-heading">Pantalla de Bienvenida (Intro 100vh)</h3>
          <p class="admin-panel-sub">Vista inicial que recibe a los visitantes antes de revelar tu hoja de vida.</p>
          <div class="admin-form-grid">
            <div class="admin-field full">
              <label class="admin-switch-row">
                <input type="checkbox" name="intro_enabled" ${s.intro_enabled !== false ? "checked" : ""} />
                <span>Mostrar pantalla de bienvenida inicial al entrar a la página</span>
              </label>
            </div>
            <div class="admin-field">
              <label class="admin-label">Insignia superior</label>
              <input class="admin-input" type="text" name="intro_badge" value="${escapeHtml(s.intro_badge || "Hoja de Vida & Portafolio")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Texto del botón principal</label>
              <input class="admin-input" type="text" name="intro_button_text" value="${escapeHtml(s.intro_button_text || "Empezar")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Título principal (Nombre)</label>
              <textarea class="admin-textarea" style="min-height:76px" name="intro_title">${escapeHtml(s.intro_title || "Angel Antonio\nRodríguez Urbina")}</textarea>
            </div>
            <div class="admin-field">
              <label class="admin-label">Rol / Especialidad</label>
              <input class="admin-input" type="text" name="intro_role" value="${escapeHtml(s.intro_role || "Diseñador Gráfico | Branding")}" />
            </div>
            <div class="admin-field full">
              <label class="admin-label">Frase de bienvenida (1-2 líneas)</label>
              <textarea class="admin-textarea" style="min-height:76px" name="intro_subtitle">${escapeHtml(s.intro_subtitle || "")}</textarea>
            </div>
          </div>
        </div>

        <div class="admin-panel-card">
          <h3 class="admin-panel-heading">Hero Principal y Archivo Descargable de CV (PDF)</h3>
          <p class="admin-panel-sub">Información principal de tu Hoja de Vida y documento PDF en el bucket <code>documents</code>.</p>
          <div class="admin-form-grid">
            <div class="admin-field">
              <label class="admin-label">Marca en el Navbar</label>
              <input class="admin-input" type="text" name="brand_name" value="${escapeHtml(s.brand_name || "Angel Rodríguez")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Rol principal en Hero</label>
              <input class="admin-input" type="text" name="role_title" value="${escapeHtml(s.role_title || "Diseñador Gráfico | Branding")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Nombre completo (Hero)</label>
              <textarea class="admin-textarea" style="min-height:84px" name="full_name">${escapeHtml(s.full_name || "Angel Antonio\nRodríguez\nUrbina")}</textarea>
            </div>
            <div class="admin-field">
              <label class="admin-label">Especialidades debajo del rol</label>
              <textarea class="admin-textarea" style="min-height:84px" name="specialties">${escapeHtml(s.specialties || "Identidad Visual · Diseño Digital · Maquetación Web")}</textarea>
            </div>

            <div class="admin-field full" data-uploader-slot="hero_photo_url"></div>

            <div class="admin-field">
              <label class="admin-label">Texto del botón de descarga de CV</label>
              <input class="admin-input" type="text" name="cv_button_text" value="${escapeHtml(s.cv_button_text || "Descargar CV")}" />
            </div>
            <div class="admin-field full" data-uploader-slot="cv_pdf_url"></div>
          </div>
        </div>

        <div class="admin-panel-card">
          <h3 class="admin-panel-heading">Sección Acerca de mí</h3>
          <p class="admin-panel-sub">Biografía profesional y retrato vertical.</p>
          <div class="admin-form-grid">
            <div class="admin-field">
              <label class="admin-label">Etiqueta de sección</label>
              <input class="admin-input" type="text" name="about_label" value="${escapeHtml(s.about_label || "Acerca de mí")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Encabezado</label>
              <input class="admin-input" type="text" name="about_heading" value="${escapeHtml(s.about_heading || "¿Quién soy?")}" />
            </div>
            <div class="admin-field full">
              <label class="admin-label">Biografía</label>
              <textarea class="admin-textarea" name="about_bio">${escapeHtml(s.about_bio || "")}</textarea>
            </div>
            <div class="admin-field full" data-uploader-slot="about_photo_url"></div>
          </div>
        </div>

        <div class="admin-panel-card">
          <h3 class="admin-panel-heading">Portafolio Completo, CTAs y Footer</h3>
          <p class="admin-panel-sub">Hero de la página de Portafolio, textos introductorios y pie de página.</p>
          <div class="admin-form-grid">
            <div class="admin-field">
              <label class="admin-label">Título Hero Portafolio</label>
              <input class="admin-input" type="text" name="portfolio_hero_title" value="${escapeHtml(s.portfolio_hero_title || "Portafolio")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Texto Copyright (Footer)</label>
              <input class="admin-input" type="text" name="footer_copyright" value="${escapeHtml(s.footer_copyright || "")}" />
            </div>
            <div class="admin-field full" data-uploader-slot="portfolio_hero_photo_url"></div>
            <div class="admin-field">
              <label class="admin-label">Título CTA en Hoja de Vida</label>
              <textarea class="admin-textarea" style="min-height:74px" name="home_cta_title">${escapeHtml(s.home_cta_title || "¿Tienes una idea?\nHagámosla real")}</textarea>
            </div>
            <div class="admin-field">
              <label class="admin-label">Título CTA en Portafolio</label>
              <textarea class="admin-textarea" style="min-height:74px" name="portfolio_cta_title">${escapeHtml(s.portfolio_cta_title || "¿Tienes una idea?\nHagámosla realidad")}</textarea>
            </div>
            <div class="admin-field full">
              <label class="admin-label">Texto introductorio de Posters</label>
              <textarea class="admin-textarea" style="min-height:80px" name="posters_intro">${escapeHtml(s.posters_intro || "")}</textarea>
            </div>
            <div class="admin-field full">
              <label class="admin-switch-row">
                <input type="checkbox" name="photography_enabled" ${s.photography_enabled !== false ? "checked" : ""} />
                <span>Mostrar la sección de Fotografía en el Portafolio público</span>
              </label>
            </div>
            <div class="admin-field full">
              <label class="admin-label">Texto introductorio de Fotografía</label>
              <textarea class="admin-textarea" style="min-height:80px" name="photography_intro">${escapeHtml(s.photography_intro || "")}</textarea>
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="submit" class="admin-btn admin-btn-primary" id="save-profile-settings-btn">
            Guardar configuración de Perfil y CV
          </button>
        </div>
      </form>
    `;

    mountSingleMediaWidget(container.querySelector('[data-uploader-slot="hero_photo_url"]'), {
      key: "hero_photo_url",
      label: "Fotografía circular del Hero",
      currentUrl: s.hero_photo_url || "",
      mediaKind: "image",
      bucket: "portfolio-media",
      folder: "profile"
    });

    mountSingleMediaWidget(container.querySelector('[data-uploader-slot="cv_pdf_url"]'), {
      key: "cv_pdf_url",
      label: "Archivo PDF de tu Hoja de Vida / CV (se mostrará botón Descargar CV en la web)",
      currentUrl: s.cv_pdf_url || "",
      mediaKind: "pdf",
      bucket: "documents",
      folder: "cv"
    });

    mountSingleMediaWidget(container.querySelector('[data-uploader-slot="about_photo_url"]'), {
      key: "about_photo_url",
      label: "Fotografía vertical de Acerca de mí",
      currentUrl: s.about_photo_url || "",
      mediaKind: "image",
      bucket: "portfolio-media",
      folder: "profile"
    });

    mountSingleMediaWidget(container.querySelector('[data-uploader-slot="portfolio_hero_photo_url"]'), {
      key: "portfolio_hero_photo_url",
      label: "Fotografía principal del Hero en Portafolio Completo",
      currentUrl: s.portfolio_hero_photo_url || "",
      mediaKind: "image",
      bucket: "portfolio-media",
      folder: "profile"
    });

    const form = document.getElementById("settings-profile-form");
    const saveBtn = document.getElementById("save-profile-settings-btn");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      saveBtn.disabled = true;
      saveBtn.textContent = "Subiendo archivos y guardando...";

      try {
        const fd = new FormData(form);
        const payload = {
          id: 1,
          intro_enabled: form.querySelector('[name="intro_enabled"]').checked,
          intro_badge: fd.get("intro_badge") || "",
          intro_button_text: fd.get("intro_button_text") || "Empezar",
          intro_title: fd.get("intro_title") || "",
          intro_role: fd.get("intro_role") || "",
          intro_subtitle: fd.get("intro_subtitle") || "",
          brand_name: fd.get("brand_name") || "Angel Rodríguez",
          role_title: fd.get("role_title") || "",
          full_name: fd.get("full_name") || "",
          specialties: fd.get("specialties") || "",
          cv_button_text: fd.get("cv_button_text") || "Descargar CV",
          about_label: fd.get("about_label") || "Acerca de mí",
          about_heading: fd.get("about_heading") || "¿Quién soy?",
          about_bio: fd.get("about_bio") || "",
          portfolio_hero_title: fd.get("portfolio_hero_title") || "Portafolio",
          footer_copyright: fd.get("footer_copyright") || "",
          home_cta_title: fd.get("home_cta_title") || "",
          portfolio_cta_title: fd.get("portfolio_cta_title") || "",
          posters_intro: fd.get("posters_intro") || "",
          photography_enabled: form.querySelector('[name="photography_enabled"]').checked,
          photography_intro: fd.get("photography_intro") || "",
          is_published: true
        };

        for (const mediaKey of ["hero_photo_url", "cv_pdf_url", "about_photo_url", "portfolio_hero_photo_url"]) {
          payload[mediaKey] = await resolveMediaSlotValue(form, mediaKey, s[mediaKey] || "");
        }

        const { data, error } = await sbClient
          .from("site_settings")
          .upsert(payload, { onConflict: "id" })
          .select()
          .single();

        if (error) throw error;

        for (const oldUrl of pendingUrlsToDelete) {
          await window.PortfolioSupabase.deleteStorageFileByUrl(oldUrl);
        }

        siteSettingsCache = data;
        resetPendingUploads();
        showToast("Perfil, Intro y CV actualizados correctamente.", "success");
        renderProfileSettingsForm(container);
      } catch (err) {
        showToast(`Error al guardar: ${err.message || err}`, "error");
        saveBtn.disabled = false;
        saveBtn.textContent = "Guardar configuración de Perfil y CV";
      }
    });
  }

  // 3. CONFIGURACIÓN DE CONTACTO Y REDES SOCIALES
  function renderContactSettingsForm(container) {
    const s = siteSettingsCache || {};

    container.innerHTML = `
      <form id="settings-contact-form">
        <div class="admin-panel-card">
          <h3 class="admin-panel-heading">Correo y WhatsApp Directo</h3>
          <p class="admin-panel-sub">Datos funcionales de contacto directo en tu página.</p>
          <div class="admin-form-grid">
            <div class="admin-field full">
              <label class="admin-label">Correo electrónico de contacto</label>
              <input class="admin-input" type="email" name="contact_email" value="${escapeHtml(s.contact_email || "")}" required />
            </div>
            <div class="admin-field">
              <label class="admin-label">Número WhatsApp visible</label>
              <input class="admin-input" type="text" name="whatsapp_number" value="${escapeHtml(s.whatsapp_number || "+57 3234913672")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Número WhatsApp limpio (código de país + dígitos, sin +)</label>
              <input class="admin-input" type="text" name="whatsapp_raw" value="${escapeHtml(s.whatsapp_raw || "573234913672")}" />
            </div>
            <div class="admin-field full">
              <label class="admin-label">Mensaje predeterminado al abrir WhatsApp</label>
              <input class="admin-input" type="text" name="whatsapp_message" value="${escapeHtml(s.whatsapp_message || "")}" />
            </div>
          </div>
        </div>

        <div class="admin-panel-card">
          <h3 class="admin-panel-heading">Redes Sociales y Perfiles Creativos</h3>
          <p class="admin-panel-sub">Si agregas LinkedIn o Behance, aparecerán automáticamente en tu sección de Contacto.</p>
          <div class="admin-form-grid">
            <div class="admin-field">
              <label class="admin-label">Usuario de Instagram</label>
              <input class="admin-input" type="text" name="instagram_handle" value="${escapeHtml(s.instagram_handle || "@Angel_r03")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">URL de Instagram</label>
              <input class="admin-input" type="url" name="instagram_url" value="${escapeHtml(s.instagram_url || "https://www.instagram.com/angel_r03/")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Etiqueta LinkedIn (opcional)</label>
              <input class="admin-input" type="text" name="linkedin_handle" placeholder="LinkedIn · Angel Rodríguez" value="${escapeHtml(s.linkedin_handle || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">URL de LinkedIn (opcional)</label>
              <input class="admin-input" type="url" name="linkedin_url" placeholder="https://www.linkedin.com/in/..." value="${escapeHtml(s.linkedin_url || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">Etiqueta Behance (opcional)</label>
              <input class="admin-input" type="text" name="behance_handle" placeholder="Behance · Angel Rodríguez" value="${escapeHtml(s.behance_handle || "")}" />
            </div>
            <div class="admin-field">
              <label class="admin-label">URL de Behance (opcional)</label>
              <input class="admin-input" type="url" name="behance_url" placeholder="https://www.behance.net/..." value="${escapeHtml(s.behance_url || "")}" />
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;">
          <button type="submit" class="admin-btn admin-btn-primary" id="save-contact-settings-btn">
            Guardar datos de Contacto y Redes
          </button>
        </div>
      </form>
    `;

    const form = document.getElementById("settings-contact-form");
    const saveBtn = document.getElementById("save-contact-settings-btn");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      saveBtn.disabled = true;
      saveBtn.textContent = "Guardando...";

      try {
        const fd = new FormData(form);
        const payload = {
          id: 1,
          contact_email: (fd.get("contact_email") || "").trim(),
          whatsapp_number: (fd.get("whatsapp_number") || "").trim(),
          whatsapp_raw: (fd.get("whatsapp_raw") || "").replace(/[^0-9]/g, ""),
          whatsapp_message: (fd.get("whatsapp_message") || "").trim(),
          instagram_handle: (fd.get("instagram_handle") || "").trim(),
          instagram_url: (fd.get("instagram_url") || "").trim(),
          linkedin_handle: (fd.get("linkedin_handle") || "").trim(),
          linkedin_url: (fd.get("linkedin_url") || "").trim(),
          behance_handle: (fd.get("behance_handle") || "").trim(),
          behance_url: (fd.get("behance_url") || "").trim()
        };

        const { data, error } = await sbClient
          .from("site_settings")
          .upsert(payload, { onConflict: "id" })
          .select()
          .single();

        if (error) throw error;
        siteSettingsCache = data;
        showToast("Contacto y redes sociales guardados con éxito.", "success");
      } catch (err) {
        showToast(`Error al guardar: ${err.message || err}`, "error");
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Guardar datos de Contacto y Redes";
      }
    });
  }

  // ============================================================================
  // 4. LISTADO DE COLECCIONES CRUD (ORDENAR, PUBLICAR/BORRADOR, EDITAR, ELIMINAR)
  // ============================================================================
  function renderSectionVisibilityBanner(sectionKey) {
    if (sectionKey !== "portfolio_photography") return "";
    const isEnabled = !siteSettingsCache || siteSettingsCache.photography_enabled !== false;
    return `
      <div class="admin-section-toggle-card ${isEnabled ? "" : "is-disabled"}" id="photography-visibility-card">
        <div class="admin-section-toggle-info">
          <div class="admin-section-toggle-title">
            <span>Visibilidad de la sección Fotografía</span>
            <span class="admin-status-badge ${isEnabled ? "published" : "draft"}" id="photography-visibility-badge">
              ${isEnabled ? "Activa en el portafolio" : "Desactivada (oculta)"}
            </span>
          </div>
          <p class="admin-section-toggle-desc" id="photography-visibility-desc">
            ${
              isEnabled
                ? "La sección de Fotografía se muestra actualmente a los visitantes en tu portafolio público."
                : "La sección de Fotografía está oculta en tu portafolio público. Activa el interruptor cuando quieras mostrarla."
            }
          </p>
        </div>
        <label class="admin-toggle-switch" title="Activar o desactivar la sección de Fotografía">
          <input type="checkbox" id="toggle-photography-section" ${isEnabled ? "checked" : ""} aria-label="Activar o desactivar sección de Fotografía" />
          <span class="admin-toggle-slider"></span>
        </label>
      </div>
    `;
  }

  function bindSectionVisibilityToggle(container) {
    const toggle = container.querySelector("#toggle-photography-section");
    if (!toggle) return;

    toggle.addEventListener("change", async () => {
      const nextValue = toggle.checked;
      toggle.disabled = true;

      try {
        const { data, error } = await sbClient
          .from("site_settings")
          .upsert({ id: 1, photography_enabled: nextValue }, { onConflict: "id" })
          .select()
          .single();

        if (error) throw error;
        siteSettingsCache = data;

        const card = container.querySelector("#photography-visibility-card");
        const badge = container.querySelector("#photography-visibility-badge");
        const desc = container.querySelector("#photography-visibility-desc");

        if (card) card.classList.toggle("is-disabled", !nextValue);
        if (badge) {
          badge.className = `admin-status-badge ${nextValue ? "published" : "draft"}`;
          badge.textContent = nextValue ? "Activa en el portafolio" : "Desactivada (oculta)";
        }
        if (desc) {
          desc.textContent = nextValue
            ? "La sección de Fotografía se muestra actualmente a los visitantes en tu portafolio público."
            : "La sección de Fotografía está oculta en tu portafolio público. Activa el interruptor cuando quieras mostrarla.";
        }

        showToast(
          nextValue
            ? "Sección de Fotografía activada en el portafolio."
            : "Sección de Fotografía ocultada del portafolio.",
          "success"
        );
      } catch (err) {
        toggle.checked = !nextValue;
        showToast(
          `Error al actualizar visibilidad: ${err.message || err}. Asegúrate de haber añadido la columna photography_enabled en Supabase.`,
          "error"
        );
      } finally {
        toggle.disabled = false;
      }
    });
  }

  function renderCollectionList(sectionKey, container) {
    const schema = COLLECTION_SCHEMAS[sectionKey];
    const rows = collectionsCache[sectionKey] || [];
    const visibilityBannerHtml = renderSectionVisibilityBanner(sectionKey);

    if (!rows.length) {
      container.innerHTML = `
        ${visibilityBannerHtml}
        <div class="admin-empty-state">
          <p>Aún no hay registros en <strong>${escapeHtml(schema.title)}</strong>.</p>
          <p style="margin-top:0.5rem;font-size:0.84rem;">Usa el botón "+ Nuevo elemento" arriba a la derecha para crear el primero.</p>
        </div>
      `;
      bindSectionVisibilityToggle(container);
      return;
    }

    container.innerHTML = `
      ${visibilityBannerHtml}
      <div class="admin-records-list">
        ${rows
          .map((row, idx) => {
            const isPub = row.is_published !== false;
            const rawTitle = String(row[schema.titleField] || "Sin título").replace(/\n/g, " ");
            const rawSub = schema.subField ? String(row[schema.subField] || "") : "";
            const thumbSrc = schema.thumbField ? resolvePreviewUrl(row[schema.thumbField]) : "";
            const isContain = Boolean(schema.containAlways || (schema.containField && row[schema.containField]));
            const badgeText = schema.badgeField ? row[schema.badgeField] : rawTitle.slice(0, 2).toUpperCase();

            let thumbHtml = `<span>${escapeHtml(badgeText || "#")}</span>`;
            if (thumbSrc) {
              if (schema.isVideoThumb) {
                thumbHtml = `<video src="${escapeHtml(thumbSrc)}" muted playsinline preload="metadata"></video>`;
              } else {
                thumbHtml = `<img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(rawTitle)}" loading="lazy" />`;
              }
            }

            return `
              <article class="admin-record-row ${isPub ? "" : "is-draft"}" data-row-id="${escapeHtml(row.id)}">
                <div class="admin-record-thumb ${isContain ? "contain" : ""}">
                  ${thumbHtml}
                </div>
                <div class="admin-record-info">
                  <div class="admin-record-title-row">
                    <span class="admin-order-tag">#${idx + 1}</span>
                    <strong class="admin-record-title">${escapeHtml(rawTitle)}</strong>
                    <span class="admin-status-badge ${isPub ? "published" : "draft"}">
                      ${isPub ? "Publicado" : "Borrador"}
                    </span>
                  </div>
                  ${rawSub ? `<span class="admin-record-sub">${escapeHtml(rawSub)}</span>` : ""}
                </div>
                <div class="admin-record-actions">
                  <button type="button" class="admin-icon-btn" data-action="move-up" data-index="${idx}" title="Subir posición" ${idx === 0 ? "disabled" : ""}>↑</button>
                  <button type="button" class="admin-icon-btn" data-action="move-down" data-index="${idx}" title="Bajar posición" ${idx === rows.length - 1 ? "disabled" : ""}>↓</button>
                  <button type="button" class="admin-btn admin-btn-ghost admin-btn-sm" data-action="toggle-pub" data-id="${escapeHtml(row.id)}">
                    ${isPub ? "Ocultar" : "Publicar"}
                  </button>
                  <button type="button" class="admin-btn admin-btn-cyan admin-btn-sm" data-action="edit" data-id="${escapeHtml(row.id)}">
                    Editar
                  </button>
                  <button type="button" class="admin-btn admin-btn-danger admin-btn-sm" data-action="delete" data-id="${escapeHtml(row.id)}">
                    Eliminar
                  </button>
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;

    bindSectionVisibilityToggle(container);

    container.querySelectorAll("[data-action]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const action = btn.getAttribute("data-action");
        const id = btn.getAttribute("data-id");
        const idx = Number(btn.getAttribute("data-index"));

        if (action === "edit") {
          const item = rows.find((r) => String(r.id) === String(id));
          if (item) openEditorModal(sectionKey, item);
        } else if (action === "delete") {
          const item = rows.find((r) => String(r.id) === String(id));
          if (item) confirmAndDeleteRecord(sectionKey, item);
        } else if (action === "toggle-pub") {
          const item = rows.find((r) => String(r.id) === String(id));
          if (item) await toggleRecordPublish(sectionKey, item);
        } else if (action === "move-up") {
          await moveRecordOrder(sectionKey, idx, -1);
        } else if (action === "move-down") {
          await moveRecordOrder(sectionKey, idx, 1);
        }
      });
    });
  }

  async function toggleRecordPublish(sectionKey, item) {
    const schema = COLLECTION_SCHEMAS[sectionKey];
    const nextState = item.is_published === false;
    const { error } = await sbClient
      .from(schema.table)
      .update({ is_published: nextState })
      .eq("id", item.id);

    if (error) {
      showToast(`No se pudo cambiar el estado: ${error.message}`, "error");
      return;
    }
    showToast(nextState ? "Elemento publicado en vivo." : "Elemento pasado a borrador (oculto).", "info");
    await reloadSingleCollection(sectionKey);
    renderCollectionList(sectionKey, document.getElementById("admin-content-area"));
  }

  async function moveRecordOrder(sectionKey, index, delta) {
    const schema = COLLECTION_SCHEMAS[sectionKey];
    const rows = [...(collectionsCache[sectionKey] || [])];
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= rows.length) return;

    // Normalizar orden secuencial 1..N y hacer swap limpio
    const temp = rows[index];
    rows[index] = rows[targetIdx];
    rows[targetIdx] = temp;

    try {
      const responses = await Promise.all(
        rows.map((r, i) =>
          sbClient
            .from(schema.table)
            .update({ display_order: i + 1 })
            .eq("id", r.id)
        )
      );
      const failed = responses.find((res) => res && res.error);
      if (failed) throw failed.error;
      showToast("Orden de visualización actualizado.", "success");
      await reloadSingleCollection(sectionKey);
      renderCollectionList(sectionKey, document.getElementById("admin-content-area"));
    } catch (err) {
      showToast(`Error al actualizar el orden: ${err.message || err}`, "error");
    }
  }

  // ============================================================================
  // 5. WIDGETS DE SUBIDA DE ARCHIVOS CON VISTA PREVIA Y LIMPIEZA DE STORAGE
  // ============================================================================
  function mountSingleMediaWidget(wrapper, opts) {
    if (!wrapper) return;
    const { key, label, currentUrl = "", mediaKind = "image", bucket = "portfolio-media", folder = "general" } = opts;

    pendingFilesMap[key] = {
      file: null,
      previewUrl: "",
      bucket,
      folder,
      cleared: false
    };

    const renderPreviewBox = (urlToShow, isLocalBlob) => {
      if (!urlToShow) {
        return `<span class="admin-hint">Sin archivo seleccionado</span>`;
      }
      const resolved = resolvePreviewUrl(urlToShow);
      if (mediaKind === "pdf") {
        return `
          <a href="${escapeHtml(resolved)}" target="_blank" rel="noopener noreferrer" class="admin-pdf-badge">
            <span>📄 Documento PDF listo ${isLocalBlob ? "(Vista previa antes de guardar)" : "(Ver PDF actual ↗)"}</span>
          </a>
        `;
      }
      if (mediaKind === "video") {
        return `<video src="${escapeHtml(resolved)}" controls muted playsinline></video>`;
      }
      return `<img src="${escapeHtml(resolved)}" alt="Vista previa" />`;
    };

    const acceptAttr =
      mediaKind === "pdf"
        ? "application/pdf"
        : mediaKind === "video"
        ? "video/mp4,video/webm,video/quicktime"
        : "image/jpeg,image/png,image/webp,image/gif,image/svg+xml";

    wrapper.innerHTML = `
      <label class="admin-label">${escapeHtml(label)}</label>
      <div class="admin-uploader-box">
        <div class="admin-uploader-preview" data-preview-for="${escapeHtml(key)}">
          ${renderPreviewBox(currentUrl, false)}
        </div>
        <div class="admin-uploader-controls">
          <label class="admin-file-label">
            <span>Subir ${mediaKind === "pdf" ? "PDF" : mediaKind === "video" ? "video" : "imagen"} desde tu equipo</span>
            <input type="file" accept="${acceptAttr}" data-file-input="${escapeHtml(key)}" />
          </label>
          <button type="button" class="admin-btn admin-btn-ghost admin-btn-sm" data-clear-media="${escapeHtml(key)}">
            Quitar archivo
          </button>
        </div>
        <input
          type="text"
          class="admin-input"
          data-url-input="${escapeHtml(key)}"
          placeholder="O pega una ruta / URL directa..."
          value="${escapeHtml(currentUrl)}"
        />
      </div>
    `;

    const fileInput = wrapper.querySelector(`[data-file-input="${key}"]`);
    const urlInput = wrapper.querySelector(`[data-url-input="${key}"]`);
    const previewBox = wrapper.querySelector(`[data-preview-for="${key}"]`);
    const clearBtn = wrapper.querySelector(`[data-clear-media="${key}"]`);

    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;

      if (pendingFilesMap[key].previewUrl) {
        URL.revokeObjectURL(pendingFilesMap[key].previewUrl);
      }
      const blobUrl = URL.createObjectURL(file);
      pendingFilesMap[key].file = file;
      pendingFilesMap[key].previewUrl = blobUrl;
      pendingFilesMap[key].cleared = false;

      previewBox.innerHTML = renderPreviewBox(blobUrl, true);
    });

    urlInput.addEventListener("input", () => {
      if (!pendingFilesMap[key].file) {
        previewBox.innerHTML = renderPreviewBox(urlInput.value.trim(), false);
      }
    });

    clearBtn.addEventListener("click", () => {
      if (pendingFilesMap[key].previewUrl) {
        URL.revokeObjectURL(pendingFilesMap[key].previewUrl);
      }
      pendingFilesMap[key].file = null;
      pendingFilesMap[key].previewUrl = "";
      pendingFilesMap[key].cleared = true;
      fileInput.value = "";
      urlInput.value = "";
      previewBox.innerHTML = renderPreviewBox("", false);
    });
  }

  async function resolveMediaSlotValue(container, key, previousUrl) {
    const state = pendingFilesMap[key];
    const urlInput = container.querySelector(`[data-url-input="${key}"]`);
    const typedUrl = urlInput ? urlInput.value.trim() : "";

    if (state && state.file) {
      const uploadedUrl = await window.PortfolioSupabase.uploadFile(state.file, {
        bucket: state.bucket,
        folder: state.folder
      });
      if (previousUrl && previousUrl !== uploadedUrl) {
        pendingUrlsToDelete.push(previousUrl);
      }
      return uploadedUrl;
    }

    if (previousUrl && previousUrl !== typedUrl) {
      pendingUrlsToDelete.push(previousUrl);
    }

    return typedUrl;
  }

  // Galería multi-imagen (para collage_images y social.gallery)
  function mountMultiGalleryWidget(wrapper, opts) {
    const { key, label, initialItems = [], isObjectGallery = false, bucket = "portfolio-media", folder = "gallery" } = opts;

    const itemsState = (Array.isArray(initialItems) ? initialItems : []).map((it) => {
      if (typeof it === "string") {
        return { src: it, alt: "", file: null, previewUrl: "" };
      }
      return { src: (it && it.src) || "", alt: (it && it.alt) || "", file: null, previewUrl: "" };
    });

    pendingFilesMap[key] = {
      isGallery: true,
      isObjectGallery,
      bucket,
      folder,
      items: itemsState,
      originalUrls: itemsState.map((i) => i.src).filter(Boolean)
    };

    const renderGrid = () => {
      const grid = wrapper.querySelector(`[data-gallery-grid="${key}"]`);
      if (!grid) return;

      if (!itemsState.length) {
        grid.innerHTML = `<span class="admin-hint">No hay imágenes en la galería todavía.</span>`;
        return;
      }

      grid.innerHTML = itemsState
        .map((item, idx) => {
          const displaySrc = resolvePreviewUrl(item.previewUrl || item.src);
          return `
            <div class="admin-gallery-item">
              <button type="button" class="admin-gallery-remove" data-remove-idx="${idx}" title="Quitar imagen">×</button>
              <img src="${escapeHtml(displaySrc)}" alt="Pieza ${idx + 1}" />
              ${
                isObjectGallery
                  ? `<input type="text" class="admin-input" style="padding:0.35rem 0.5rem;font-size:0.75rem" placeholder="Descripción corta" value="${escapeHtml(item.alt)}" data-alt-idx="${idx}" />`
                  : ""
              }
            </div>
          `;
        })
        .join("");

      grid.querySelectorAll("[data-remove-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.getAttribute("data-remove-idx"));
          const removed = itemsState.splice(idx, 1)[0];
          if (removed && removed.previewUrl) URL.revokeObjectURL(removed.previewUrl);
          if (removed && removed.src) pendingUrlsToDelete.push(removed.src);
          renderGrid();
        });
      });

      grid.querySelectorAll("[data-alt-idx]").forEach((inp) => {
        inp.addEventListener("input", () => {
          const idx = Number(inp.getAttribute("data-alt-idx"));
          if (itemsState[idx]) itemsState[idx].alt = inp.value;
        });
      });
    };

    wrapper.innerHTML = `
      <label class="admin-label">${escapeHtml(label)}</label>
      <div class="admin-uploader-box">
        <div class="admin-gallery-grid" data-gallery-grid="${escapeHtml(key)}"></div>
        <div class="admin-uploader-controls">
          <label class="admin-file-label">
            <span>+ Subir una o varias imágenes</span>
            <input type="file" accept="image/*" multiple data-gallery-input="${escapeHtml(key)}" />
          </label>
        </div>
      </div>
    `;

    renderGrid();

    const fileInput = wrapper.querySelector(`[data-gallery-input="${key}"]`);
    fileInput.addEventListener("change", () => {
      const files = Array.from(fileInput.files || []);
      files.forEach((f) => {
        itemsState.push({
          src: "",
          alt: f.name.replace(/\.[^.]+$/, ""),
          file: f,
          previewUrl: URL.createObjectURL(f)
        });
      });
      fileInput.value = "";
      renderGrid();
    });
  }

  async function resolveGalleryValue(key) {
    const state = pendingFilesMap[key];
    if (!state || !state.isGallery) return [];

    const output = [];
    for (const item of state.items) {
      let finalSrc = item.src;
      if (item.file) {
        finalSrc = await window.PortfolioSupabase.uploadFile(item.file, {
          bucket: state.bucket,
          folder: state.folder
        });
      }
      if (!finalSrc) continue;
      if (state.isObjectGallery) {
        output.push({ src: finalSrc, alt: item.alt || "Imagen de galería" });
      } else {
        output.push(finalSrc);
      }
    }
    return output;
  }

  // Constructor Visual del Mosaico para Logos e Identidad Visual
  function mountLogoMosaicWidget(wrapper, opts) {
    const { key, label, initialMosaic = {}, bucket = "portfolio-media", folder = "logos/mosaic" } = opts;
    const m = initialMosaic && typeof initialMosaic === "object" ? initialMosaic : {};

    const heroCard = m.heroCard && typeof m.heroCard === "object" ? m.heroCard : { src: "", alt: "", title: "" };
    const sub0 = (Array.isArray(m.subCards) && m.subCards[0]) || { src: "", alt: "", title: "", contain: true };
    const sub1 = (Array.isArray(m.subCards) && m.subCards[1]) || { src: "", alt: "", title: "", contain: false };

    wrapper.innerHTML = `
      <div class="admin-panel-card" style="margin-bottom:0;background:rgba(255,255,255,0.02)">
        <h4 class="admin-panel-heading" style="font-size:0.98rem">${escapeHtml(label)}</h4>
        <p class="admin-panel-sub">Configura visualmente el mockup principal, las tarjetas secundarias, variantes/sellos y campaña.</p>
        <div class="admin-form-grid">
          <div class="admin-field full" data-mosaic-hero-slot></div>
          <div class="admin-field">
            <label class="admin-label">Título Mockup Principal</label>
            <input type="text" class="admin-input" data-mosaic-field="heroTitle" value="${escapeHtml(heroCard.title || "")}" />
          </div>
          <div class="admin-field">
            <label class="admin-label">Texto alternativo Mockup</label>
            <input type="text" class="admin-input" data-mosaic-field="heroAlt" value="${escapeHtml(heroCard.alt || "")}" />
          </div>

          <div class="admin-field full" data-mosaic-sub0-slot></div>
          <div class="admin-field">
            <label class="admin-label">Título Sub-tarjeta 1</label>
            <input type="text" class="admin-input" data-mosaic-field="sub0Title" value="${escapeHtml(sub0.title || "")}" />
          </div>
          <div class="admin-field">
            <label class="admin-switch-row" style="margin-top:1.4rem">
              <input type="checkbox" data-mosaic-field="sub0Contain" ${sub0.contain ? "checked" : ""} />
              <span>Ajustar Sub-tarjeta 1 sin recorte (contain)</span>
            </label>
          </div>

          <div class="admin-field full" data-mosaic-sub1-slot></div>
          <div class="admin-field">
            <label class="admin-label">Título Sub-tarjeta 2 (Moodboard / Tarjetas)</label>
            <input type="text" class="admin-input" data-mosaic-field="sub1Title" value="${escapeHtml(sub1.title || "")}" />
          </div>
          <div class="admin-field">
            <label class="admin-switch-row" style="margin-top:1.4rem">
              <input type="checkbox" data-mosaic-field="sub1Contain" ${sub1.contain ? "checked" : ""} />
              <span>Ajustar Sub-tarjeta 2 sin recorte (contain)</span>
            </label>
          </div>

          <div class="admin-field full">
            <label class="admin-label">Título sección Sellos / Variantes (opcional)</label>
            <input type="text" class="admin-input" data-mosaic-field="sealsHeading" value="${escapeHtml(m.sealsHeading || "Sellos & Variantes de Marca")}" />
          </div>
          <div class="admin-field full" data-mosaic-seals-slot></div>

          <div class="admin-field full">
            <label class="admin-label">Título sección Piezas / Campaña (opcional)</label>
            <input type="text" class="admin-input" data-mosaic-field="postsHeading" value="${escapeHtml(m.postsHeading || "Serie Editorial & Campaña Digital")}" />
          </div>
          <div class="admin-field full" data-mosaic-posts-slot></div>
        </div>
      </div>
    `;

    mountSingleMediaWidget(wrapper.querySelector("[data-mosaic-hero-slot]"), {
      key: `${key}_hero`,
      label: "Mockup Hero Principal (columna grande izquierda)",
      currentUrl: heroCard.src || "",
      mediaKind: "image",
      bucket,
      folder
    });

    mountSingleMediaWidget(wrapper.querySelector("[data-mosaic-sub0-slot]"), {
      key: `${key}_sub0`,
      label: "Sub-tarjeta Derecha Superior",
      currentUrl: sub0.src || "",
      mediaKind: "image",
      bucket,
      folder
    });

    mountSingleMediaWidget(wrapper.querySelector("[data-mosaic-sub1-slot]"), {
      key: `${key}_sub1`,
      label: "Sub-tarjeta Derecha Inferior",
      currentUrl: sub1.src || "",
      mediaKind: "image",
      bucket,
      folder
    });

    mountMultiGalleryWidget(wrapper.querySelector("[data-mosaic-seals-slot]"), {
      key: `${key}_seals`,
      label: "Sellos y Variantes de Marca (opcional)",
      initialItems: (Array.isArray(m.seals) ? m.seals : []).map((s) => ({ src: s.src, alt: s.title || s.alt || "" })),
      isObjectGallery: true,
      bucket,
      folder: `${folder}/seals`
    });

    mountMultiGalleryWidget(wrapper.querySelector("[data-mosaic-posts-slot]"), {
      key: `${key}_posts`,
      label: "Aplicaciones, Fotografía y Piezas de Campaña",
      initialItems: (Array.isArray(m.posts) ? m.posts : []).map((p) => ({ src: p.src, alt: p.title || p.alt || "" })),
      isObjectGallery: true,
      bucket,
      folder: `${folder}/posts`
    });

    pendingFilesMap[key] = {
      isLogoMosaic: true,
      prevHero: heroCard.src || "",
      prevSub0: sub0.src || "",
      prevSub1: sub1.src || ""
    };
  }

  async function resolveLogoMosaicValue(container, key) {
    const meta = pendingFilesMap[key];
    if (!meta || !meta.isLogoMosaic) return {};

    const heroSrc = await resolveMediaSlotValue(container, `${key}_hero`, meta.prevHero);
    const sub0Src = await resolveMediaSlotValue(container, `${key}_sub0`, meta.prevSub0);
    const sub1Src = await resolveMediaSlotValue(container, `${key}_sub1`, meta.prevSub1);
    const sealsRaw = await resolveGalleryValue(`${key}_seals`);
    const postsRaw = await resolveGalleryValue(`${key}_posts`);

    const getVal = (name) => {
      const el = container.querySelector(`[data-mosaic-field="${name}"]`);
      return el ? el.value.trim() : "";
    };
    const getChk = (name) => {
      const el = container.querySelector(`[data-mosaic-field="${name}"]`);
      return Boolean(el && el.checked);
    };

    const subCards = [];
    if (sub0Src) {
      const t0 = getVal("sub0Title") || "Variante de Marca";
      subCards.push({ src: sub0Src, alt: t0, title: t0, contain: getChk("sub0Contain") });
    }
    if (sub1Src) {
      const t1 = getVal("sub1Title") || "Moodboard & Concepto";
      subCards.push({ src: sub1Src, alt: t1, title: t1, contain: getChk("sub1Contain") });
    }

    if (!heroSrc && !subCards.length && !sealsRaw.length && !postsRaw.length) {
      return {};
    }

    return {
      heroCard: {
        src: heroSrc,
        title: getVal("heroTitle") || "Mockup de Identidad",
        alt: getVal("heroAlt") || getVal("heroTitle") || "Mockup de Identidad"
      },
      subCards,
      sealsHeading: getVal("sealsHeading"),
      seals: sealsRaw.map((s) => ({ src: s.src, alt: s.alt, title: s.alt })),
      postsHeading: getVal("postsHeading"),
      posts: postsRaw.map((p) => ({ src: p.src, alt: p.alt, title: p.alt }))
    };
  }

  // ============================================================================
  // 6. MODAL CREAR / EDITAR Y ELIMINACIÓN CON LIMPIEZA DE STORAGE
  // ============================================================================
  let editingSectionKey = null;
  let editingRecord = null;
  let confirmDeleteCallback = null;

  function setupModals() {
    const editorModal = document.getElementById("admin-editor-modal");
    const closeBtn = document.getElementById("admin-modal-close");
    const cancelBtn = document.getElementById("admin-modal-cancel");
    const form = document.getElementById("admin-editor-form");

    const closeEditor = () => {
      editorModal.classList.remove("open");
      editorModal.setAttribute("aria-hidden", "true");
      resetPendingUploads();
    };

    closeBtn.addEventListener("click", closeEditor);
    cancelBtn.addEventListener("click", closeEditor);
    editorModal.addEventListener("click", (e) => {
      if (e.target === editorModal) closeEditor();
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      await saveEditorModal(closeEditor);
    });

    const confirmModal = document.getElementById("admin-confirm-modal");
    const confirmCancel = document.getElementById("admin-confirm-cancel");
    const confirmAccept = document.getElementById("admin-confirm-accept");

    const closeConfirm = () => {
      confirmModal.classList.remove("open");
      confirmModal.setAttribute("aria-hidden", "true");
      confirmDeleteCallback = null;
    };

    confirmCancel.addEventListener("click", closeConfirm);
    confirmModal.addEventListener("click", (e) => {
      if (e.target === confirmModal) closeConfirm();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (confirmModal.classList.contains("open")) {
        closeConfirm();
      } else if (editorModal.classList.contains("open")) {
        closeEditor();
      }
    });

    confirmAccept.addEventListener("click", async () => {
      if (typeof confirmDeleteCallback === "function") {
        confirmAccept.disabled = true;
        confirmAccept.textContent = "Eliminando...";
        try {
          await confirmDeleteCallback();
        } finally {
          confirmAccept.disabled = false;
          confirmAccept.textContent = "Sí, eliminar";
          confirmModal.classList.remove("open");
          confirmModal.setAttribute("aria-hidden", "true");
          confirmDeleteCallback = null;
        }
      }
    });
  }

  function openEditorModal(sectionKey, record) {
    resetPendingUploads();
    editingSectionKey = sectionKey;
    editingRecord = record || null;

    const schema = COLLECTION_SCHEMAS[sectionKey];
    const modal = document.getElementById("admin-editor-modal");
    const modalTitle = document.getElementById("admin-modal-title");
    const modalBody = document.getElementById("admin-modal-body");

    modalTitle.textContent = record ? `Editar · ${schema.title}` : `Crear · ${schema.title}`;

    const rows = collectionsCache[sectionKey] || [];
    const nextOrder = rows.length + 1;

    modalBody.innerHTML = `<div class="admin-form-grid" id="editor-fields-grid"></div>`;
    const grid = document.getElementById("editor-fields-grid");

    schema.fields.forEach((f) => {
      const wrap = document.createElement("div");
      wrap.className = `admin-field ${f.full ? "full" : ""}`;

      const rawVal =
        record && record[f.name] !== undefined && record[f.name] !== null
          ? record[f.name]
          : f.name === "display_order"
          ? nextOrder
          : f.default !== undefined
          ? f.default
          : "";

      if (f.type === "media") {
        grid.appendChild(wrap);
        mountSingleMediaWidget(wrap, {
          key: f.name,
          label: f.label,
          currentUrl: String(rawVal || ""),
          mediaKind: f.mediaKind || "image",
          bucket: f.bucket || "portfolio-media",
          folder: f.folder || schema.storageFolder || "general"
        });
        return;
      }

      if (f.type === "string_gallery" || f.type === "object_gallery") {
        grid.appendChild(wrap);
        mountMultiGalleryWidget(wrap, {
          key: f.name,
          label: f.label,
          initialItems: Array.isArray(rawVal) ? rawVal : [],
          isObjectGallery: f.type === "object_gallery",
          bucket: f.bucket || "portfolio-media",
          folder: f.folder || "gallery"
        });
        return;
      }

      if (f.type === "logo_mosaic") {
        grid.appendChild(wrap);
        mountLogoMosaicWidget(wrap, {
          key: f.name,
          label: f.label,
          initialMosaic: rawVal && typeof rawVal === "object" ? rawVal : {},
          bucket: f.bucket || "portfolio-media",
          folder: f.folder || "logos/mosaic"
        });
        return;
      }

      if (f.type === "boolean") {
        const checked = Boolean(rawVal);
        wrap.innerHTML = `
          <label class="admin-switch-row">
            <input type="checkbox" name="${escapeHtml(f.name)}" ${checked ? "checked" : ""} />
            <span>${escapeHtml(f.label)}</span>
          </label>
        `;
        grid.appendChild(wrap);
        return;
      }

      if (f.type === "textarea") {
        wrap.innerHTML = `
          <label class="admin-label">${escapeHtml(f.label)}</label>
          <textarea class="admin-textarea" name="${escapeHtml(f.name)}" ${f.required ? "required" : ""}>${escapeHtml(rawVal)}</textarea>
        `;
        grid.appendChild(wrap);
        return;
      }

      if (f.type === "select") {
        const optsHtml = (f.options || [])
          .map((opt) => `<option value="${escapeHtml(opt)}" ${String(rawVal) === String(opt) ? "selected" : ""}>${escapeHtml(opt)}</option>`)
          .join("");
        wrap.innerHTML = `
          <label class="admin-label">${escapeHtml(f.label)}</label>
          <select class="admin-select" name="${escapeHtml(f.name)}">${optsHtml}</select>
        `;
        grid.appendChild(wrap);
        return;
      }

      if (f.type === "tags") {
        const strTags = Array.isArray(rawVal) ? rawVal.join(", ") : String(rawVal || "");
        wrap.innerHTML = `
          <label class="admin-label">${escapeHtml(f.label)}</label>
          <input type="text" class="admin-input" name="${escapeHtml(f.name)}" placeholder="${escapeHtml(f.placeholder || "")}" value="${escapeHtml(strTags)}" />
        `;
        grid.appendChild(wrap);
        return;
      }

      if (f.type === "color") {
        wrap.innerHTML = `
          <label class="admin-label">${escapeHtml(f.label)}</label>
          <input type="color" class="admin-input" style="height:44px;padding:4px" name="${escapeHtml(f.name)}" value="${escapeHtml(rawVal || "#5B1FE8")}" />
        `;
        grid.appendChild(wrap);
        return;
      }

      wrap.innerHTML = `
        <label class="admin-label">${escapeHtml(f.label)}</label>
        <input
          type="${f.type === "number" ? "number" : "text"}"
          class="admin-input"
          name="${escapeHtml(f.name)}"
          placeholder="${escapeHtml(f.placeholder || "")}"
          value="${escapeHtml(rawVal)}"
          ${f.required ? "required" : ""}
        />
      `;
      grid.appendChild(wrap);
    });

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  async function saveEditorModal(closeCallback) {
    const schema = COLLECTION_SCHEMAS[editingSectionKey];
    if (!schema) return;

    const form = document.getElementById("admin-editor-form");
    const saveBtn = document.getElementById("admin-modal-save");
    saveBtn.disabled = true;
    saveBtn.textContent = "Subiendo y guardando...";

    try {
      const fd = new FormData(form);
      const payload = {};

      for (const f of schema.fields) {
        if (f.type === "media") {
          const prevUrl = editingRecord ? editingRecord[f.name] || "" : "";
          const finalUrl = await resolveMediaSlotValue(form, f.name, prevUrl);
          if (f.required && !finalUrl) {
            throw new Error(`El archivo en "${f.label}" es obligatorio.`);
          }
          payload[f.name] = finalUrl;
        } else if (f.type === "string_gallery" || f.type === "object_gallery") {
          payload[f.name] = await resolveGalleryValue(f.name);
        } else if (f.type === "logo_mosaic") {
          payload[f.name] = await resolveLogoMosaicValue(form, f.name);
        } else if (f.type === "boolean") {
          const chk = form.querySelector(`[name="${f.name}"]`);
          payload[f.name] = Boolean(chk && chk.checked);
        } else if (f.type === "number") {
          payload[f.name] = Number(fd.get(f.name) || 0);
        } else if (f.type === "tags") {
          payload[f.name] = String(fd.get(f.name) || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean);
        } else {
          payload[f.name] = String(fd.get(f.name) || "").trim();
        }
      }

      let dbError = null;
      if (editingRecord && editingRecord.id) {
        const { error } = await sbClient.from(schema.table).update(payload).eq("id", editingRecord.id);
        dbError = error;
      } else {
        const { error } = await sbClient.from(schema.table).insert(payload);
        dbError = error;
      }

      if (dbError) throw dbError;

      // Limpiar de Supabase Storage cualquier archivo anterior reemplazado o quitado
      for (const oldUrl of pendingUrlsToDelete) {
        await window.PortfolioSupabase.deleteStorageFileByUrl(oldUrl);
      }

      showToast(editingRecord ? "Cambios guardados con éxito." : "Nuevo elemento creado con éxito.", "success");
      await reloadSingleCollection(editingSectionKey);
      renderCollectionList(editingSectionKey, document.getElementById("admin-content-area"));
      closeCallback();
    } catch (err) {
      showToast(`Error: ${err.message || err}`, "error");
    } finally {
      saveBtn.disabled = false;
      saveBtn.textContent = "Guardar cambios";
    }
  }

  function collectRecordStorageUrls(record) {
    const urls = [];
    if (!record || typeof record !== "object") return urls;

    ["image_url", "main_image_url", "video_url", "preview_url", "logo_url", "icon_url"].forEach((k) => {
      if (record[k]) urls.push(record[k]);
    });

    if (Array.isArray(record.collage_images)) {
      record.collage_images.forEach((u) => {
        if (typeof u === "string") urls.push(u);
      });
    }

    if (Array.isArray(record.gallery)) {
      record.gallery.forEach((g) => {
        if (g && g.src) urls.push(g.src);
      });
    }

    if (record.mosaic && typeof record.mosaic === "object") {
      const m = record.mosaic;
      if (m.heroCard && m.heroCard.src) urls.push(m.heroCard.src);
      (m.subCards || []).forEach((c) => c && c.src && urls.push(c.src));
      (m.seals || []).forEach((s) => s && s.src && urls.push(s.src));
      (m.posts || []).forEach((p) => p && p.src && urls.push(p.src));
    }

    return urls;
  }

  function confirmAndDeleteRecord(sectionKey, record) {
    const schema = COLLECTION_SCHEMAS[sectionKey];
    const confirmModal = document.getElementById("admin-confirm-modal");
    const confirmText = document.getElementById("admin-confirm-text");
    const label = String(record[schema.titleField] || "este registro").replace(/\n/g, " ");

    confirmText.textContent = `¿Deseas eliminar permanentemente "${label}"? Si tiene imágenes o videos alojados en Supabase Storage, también se limpiarán.`;

    confirmDeleteCallback = async () => {
      const { error } = await sbClient.from(schema.table).delete().eq("id", record.id);
      if (error) {
        showToast(`No se pudo eliminar: ${error.message}`, "error");
        return;
      }

      const storageUrls = collectRecordStorageUrls(record);
      for (const u of storageUrls) {
        await window.PortfolioSupabase.deleteStorageFileByUrl(u);
      }

      showToast("Elemento eliminado correctamente.", "info");
      await reloadSingleCollection(sectionKey);
      renderCollectionList(sectionKey, document.getElementById("admin-content-area"));
    };

    confirmModal.classList.add("open");
    confirmModal.setAttribute("aria-hidden", "false");
  }
})();
