/**
 * ============================================================================
 * CLIENTE CENTRAL DE SUPABASE, STORAGE LIFECYCLE & SINCRONIZACIÓN PÚBLICA
 * Angel Antonio Rodríguez Urbina — Full-Stack CMS Layer
 * ============================================================================
 */

(function () {
  let supabaseInstance = null;

  function getEnv() {
    return (typeof window !== "undefined" && window.__ENV__) || {};
  }

  function isConfigured() {
    const env = getEnv();
    const url = (env.SUPABASE_URL || "").trim();
    const key = (env.SUPABASE_ANON_KEY || "").trim();
    if (!url || !key) return false;
    if (url.includes("tu-proyecto-id.supabase.co") || key.startsWith("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...")) {
      return false;
    }
    return /^https?:\/\/.+/i.test(url);
  }

  function getClient() {
    if (supabaseInstance) return supabaseInstance;
    if (!isConfigured()) return null;

    const sdk = typeof window !== "undefined" ? window.supabase : null;
    if (!sdk || typeof sdk.createClient !== "function") {
      console.error("[Supabase] SDK @supabase/supabase-js no está disponible.");
      return null;
    }

    const env = getEnv();
    supabaseInstance = sdk.createClient(env.SUPABASE_URL.trim(), env.SUPABASE_ANON_KEY.trim(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: "angel-portfolio-admin-auth"
      }
    });

    return supabaseInstance;
  }

  /**
   * Extrae { bucket, path } de una URL pública de Supabase Storage.
   * Ignora rutas relativas locales (images/..., assets/...) para no borrar recursos base del repo.
   */
  function extractStorageTarget(publicUrl) {
    if (!publicUrl || typeof publicUrl !== "string") return null;
    const marker = "/storage/v1/object/public/";
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) return null;

    const rest = publicUrl.slice(idx + marker.length).split("?")[0];
    const slashIdx = rest.indexOf("/");
    if (slashIdx === -1) return null;

    const bucket = decodeURIComponent(rest.slice(0, slashIdx));
    const objectPath = decodeURIComponent(rest.slice(slashIdx + 1));
    if (!bucket || !objectPath) return null;

    return { bucket, path: objectPath };
  }

  async function deleteStorageFileByUrl(publicUrl) {
    const client = getClient();
    if (!client || !publicUrl) return false;

    const target = extractStorageTarget(publicUrl);
    if (!target) return false;

    try {
      const { error } = await client.storage.from(target.bucket).remove([target.path]);
      if (error) {
        console.warn("[Storage] No se pudo eliminar el archivo anterior:", error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.warn("[Storage] Aviso al eliminar archivo anterior:", err);
      return false;
    }
  }

  function sanitizeFileName(name) {
    const extMatch = (name || "file").match(/(\.[a-zA-Z0-9]+)$/);
    const ext = extMatch ? extMatch[1].toLowerCase() : "";
    const base = (name || "archivo")
      .replace(/(\.[a-zA-Z0-9]+)$/, "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "archivo";
    const rand = Math.random().toString(36).slice(2, 8);
    return `${Date.now()}-${rand}-${base}${ext}`;
  }

  /**
   * Sube un archivo a Supabase Storage y elimina automáticamente el archivo anterior si se reemplaza.
   */
  async function uploadFile(file, options = {}) {
    const client = getClient();
    if (!client) throw new Error("Supabase no está configurado.");
    if (!file) throw new Error("No se seleccionó ningún archivo.");

    const env = getEnv();
    const bucket = options.bucket || env.STORAGE_MEDIA_BUCKET || "portfolio-media";
    const folder = (options.folder || "general").replace(/^\/+|\/+$/g, "");
    const safeName = sanitizeFileName(file.name);
    const objectPath = folder ? `${folder}/${safeName}` : safeName;

    const { error: uploadError } = await client.storage.from(bucket).upload(objectPath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type || undefined
    });

    if (uploadError) {
      throw new Error(uploadError.message || "Error al subir el archivo a Supabase Storage.");
    }

    const { data: urlData } = client.storage.from(bucket).getPublicUrl(objectPath);
    const newPublicUrl = urlData && urlData.publicUrl ? urlData.publicUrl : "";

    if (options.replaceUrl && options.replaceUrl !== newPublicUrl) {
      await deleteStorageFileByUrl(options.replaceUrl);
    }

    return newPublicUrl;
  }

  /**
   * Obtiene todos los datos publicados de la Hoja de Vida (index.html)
   */
  async function fetchHomeData() {
    const client = getClient();
    if (!client) return null;

    const [settingsRes, projectsRes, skillsRes, eduRes, expRes] = await Promise.all([
      client.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      client.from("featured_projects").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
      client.from("skills").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
      client.from("education").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
      client.from("experiences").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true })
    ]);

    const firstError =
      settingsRes.error || projectsRes.error || skillsRes.error || eduRes.error || expRes.error;
    if (firstError) throw firstError;

    const s = settingsRes.data || null;

    return {
      settings: s,
      projects: (projectsRes.data || []).map((p, idx) => ({
        id: p.id,
        number: String(idx + 1).padStart(2, "0"),
        title: p.title,
        subtitle: p.subtitle || "",
        category: p.category || "",
        description: p.description || "",
        image: p.image_url || "",
        isLogoHero: Boolean(p.is_logo_hero),
        colorAccent: p.color_accent || "#5B1FE8",
        tags: Array.isArray(p.tags) ? p.tags : [],
        year: p.year || "2026",
        portfolioLink: p.portfolio_link || "",
        externalLink: p.external_link || "",
        collageImages: Array.isArray(p.collage_images) ? p.collage_images : []
      })),
      skills: (skillsRes.data || []).map((sk) => ({
        id: sk.id,
        name: sk.name,
        level: sk.level || "Avanzado",
        badgeText: sk.badge_text || sk.name.slice(0, 2),
        category: sk.category || "Software",
        iconType: sk.icon_type || "branding",
        iconUrl: sk.icon_url || ""
      })),
      education: (eduRes.data || []).map((ed) => ({
        id: ed.id,
        title: ed.title,
        institution: ed.institution,
        period: ed.period,
        description: ed.description || ""
      })),
      experience: (expRes.data || []).map((ex) => ({
        id: ex.id,
        company: ex.company,
        role: ex.role,
        period: ex.period,
        initials: ex.initials || ex.company.slice(0, 2).toUpperCase(),
        logoUrl: ex.logo_url || "",
        description: ex.description || ""
      }))
    };
  }

  /**
   * Obtiene todos los datos publicados de la vista Portafolio Completo (portafolio.html)
   */
  async function fetchPortfolioPageData() {
    const client = getClient();
    if (!client) return null;

    const [
      settingsRes,
      logosRes,
      socialRes,
      postersRes,
      videosRes,
      animsRes,
      webRes,
      photosRes
    ] = await Promise.all([
      client.from("site_settings").select("*").eq("id", 1).maybeSingle(),
      client.from("portfolio_logos").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
      client.from("portfolio_social").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
      client.from("portfolio_posters").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
      client.from("portfolio_videos").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
      client.from("portfolio_animations").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
      client.from("portfolio_web").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true }),
      client.from("portfolio_photography").select("*").eq("is_published", true).order("display_order", { ascending: true }).order("created_at", { ascending: true })
    ]);

    const firstError =
      settingsRes.error ||
      logosRes.error ||
      socialRes.error ||
      postersRes.error ||
      videosRes.error ||
      animsRes.error ||
      webRes.error ||
      photosRes.error;

    if (firstError) throw firstError;

    return {
      settings: settingsRes.data || null,
      projectsLogos: (logosRes.data || []).map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle || "",
        description: item.description || "",
        mainImage: item.main_image_url || "",
        link: item.external_link || "#",
        mosaic: item.mosaic && typeof item.mosaic === "object" && Object.keys(item.mosaic).length > 0 ? item.mosaic : null
      })),
      projectsSocial: (socialRes.data || []).map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle || "",
        description: item.description || "",
        image: item.image_url || "",
        logoContain: Boolean(item.logo_contain),
        gallery: Array.isArray(item.gallery) ? item.gallery : [],
        link: item.external_link || "#"
      })),
      posters: (postersRes.data || []).map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle || "",
        dimensions: item.dimensions || "50 × 70 cm",
        format: item.format || "B2 Estándar (500 × 700 mm)",
        year: item.year || "2026",
        category: item.category || "Diseño Editorial",
        description: item.description || "",
        image: item.image_url || "",
        tag: item.dimensions || "50 × 70 cm",
        accentColor: item.accent_color || "#FF0033"
      })),
      videoProjects: (videosRes.data || []).map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category || "Edición de Video",
        duration: item.duration || "Redes",
        description: item.description || "",
        video: item.video_url || "",
        preview: item.preview_url || "",
        link: item.external_link || "#"
      })),
      animationProjects: (animsRes.data || []).map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category || "Animaciones & Motion Graphics",
        tool: item.tool || "After Effects",
        description: item.description || "",
        video: item.video_url || "",
        preview: item.preview_url || "",
        link: item.external_link || "#"
      })),
      webProjects: (webRes.data || []).map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle || "",
        description: item.description || "",
        preview: item.preview_url || "",
        previewContain: Boolean(item.preview_contain),
        buttonText: item.button_text || "Visitar sitio web",
        link: item.external_link || "#"
      })),
      photography: (photosRes.data || []).map((item) => ({
        id: item.id,
        title: item.title,
        category: item.category || "Fotografía",
        description: item.description || "",
        image: item.image_url || ""
      }))
    };
  }

  /**
   * Suscripción Realtime con debounce para reflejar cambios del CMS al instante
   */
  function subscribeToRealtime(tables, onRefresh) {
    const client = getClient();
    if (!client || typeof onRefresh !== "function") return null;

    let timer = null;
    const channel = client.channel("portfolio-cms-live-" + Math.random().toString(36).slice(2, 7));

    tables.forEach((tbl) => {
      channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table: tbl },
        () => {
          clearTimeout(timer);
          timer = setTimeout(() => {
            onRefresh();
          }, 450);
        }
      );
    });

    channel.subscribe();
    return channel;
  }

  window.PortfolioSupabase = {
    getEnv,
    isConfigured,
    getClient,
    extractStorageTarget,
    deleteStorageFileByUrl,
    uploadFile,
    fetchHomeData,
    fetchPortfolioPageData,
    subscribeToRealtime
  };
})();
