/**
 * ============================================================================
 * GENERADOR DE CV INTERACTIVO EN PDF NATIVO / VECTORIAL (CV-PDF-GENERATOR.JS)
 * Angel Antonio Rodríguez Urbina | Diseño Editorial Digital + ATS-Friendly
 * ============================================================================
 * - 100% vectorial (pdfmake) — NO rasteriza texto ni usa html2canvas
 * - Fuentes reales Plus Jakarta Sans embebidas en el PDF
 * - Alimentado en vivo desde PORTFOLIO_DATA + site_settings (Supabase / Local)
 * - Formato Carta (US Letter: 612 x 792 pt) con paginación limpia sin cortes
 * - Enlaces nativos clickeables (mailto:, tel:, WhatsApp, redes, portafolio y proyectos)
 * - Carga diferida (lazy load): 0 KB en la carga inicial de la página
 */

(function () {
  let pdfMakeLoadPromise = null;
  let fontsLoaded = false;

  const THEME = {
    bgPrimary: "#0B071F",
    bgSecondary: "#120B2E",
    bgDarkCard: "#18113A",
    purple: "#5B1FE8",
    purpleSoft: "#EDE9FE",
    purpleText: "#4C1D95",
    cyan: "#00A9C7",
    cyanLight: "#67E8F9",
    cyanSoft: "#ECFEFF",
    cyanText: "#0E7490",
    white: "#FFFFFF",
    surfaceLight: "#F6F9FB",
    surfaceAlt: "#EEF4F9",
    borderLight: "#DCE5EE",
    textDark: "#0D0E15",
    textBody: "#374151",
    textMuted: "#64748B",
    textLightSub: "#C8C5DB"
  };

  const FONT_FILES = [
    { key: "PlusJakartaSans-Regular.ttf", url: "/assets/fonts/PlusJakartaSans-Regular.ttf" },
    { key: "PlusJakartaSans-Medium.ttf", url: "/assets/fonts/PlusJakartaSans-Medium.ttf" },
    { key: "PlusJakartaSans-SemiBold.ttf", url: "/assets/fonts/PlusJakartaSans-SemiBold.ttf" },
    { key: "PlusJakartaSans-Bold.ttf", url: "/assets/fonts/PlusJakartaSans-Bold.ttf" },
    { key: "PlusJakartaSans-ExtraBold.ttf", url: "/assets/fonts/PlusJakartaSans-ExtraBold.ttf" },
    { key: "PlusJakartaSans-Italic.ttf", url: "/assets/fonts/PlusJakartaSans-Italic.ttf" }
  ];

  const SKILL_BADGE_COLORS = {
    ai: { bg: "#330000", text: "#FF9A00", border: "#FF9A00" },
    ps: { bg: "#001E36", text: "#31A8FF", border: "#31A8FF" },
    ae: { bg: "#140A3D", text: "#9999FF", border: "#9999FF" },
    web: { bg: "#083344", text: "#22D3EE", border: "#00A9C7" },
    figma: { bg: "#1E1B4B", text: "#C4B5FD", border: "#7C3AED" },
    canva: { bg: "#083344", text: "#38BDF8", border: "#00C4CC" },
    branding: { bg: "#2E1065", text: "#DDD6FE", border: "#5B1FE8" },
    ui: { bg: "#0B2545", text: "#67E8F9", border: "#00A9C7" }
  };

  /**
   * Carga bajo demanda el motor pdfmake.min.js (local en /js/vendor con respaldo CDN)
   */
  function loadPdfMakeEngine() {
    if (typeof window.pdfMake !== "undefined") {
      return Promise.resolve(window.pdfMake);
    }
    if (pdfMakeLoadPromise) return pdfMakeLoadPromise;

    pdfMakeLoadPromise = new Promise((resolve, reject) => {
      const injectScript = (src, onFail) => {
        const script = document.createElement("script");
        script.src = src;
        script.async = true;
        script.onload = () => {
          if (typeof window.pdfMake !== "undefined") {
            resolve(window.pdfMake);
          } else if (onFail) {
            onFail();
          } else {
            reject(new Error("pdfMake no se inicializó correctamente."));
          }
        };
        script.onerror = () => {
          if (onFail) onFail();
          else reject(new Error("No se pudo cargar el motor pdfmake."));
        };
        document.head.appendChild(script);
      };

      injectScript("/js/vendor/pdfmake.min.js", () => {
        injectScript(
          "https://cdn.jsdelivr.net/npm/pdfmake@0.3.16/build/pdfmake.min.js",
          null
        );
      });
    }).catch((err) => {
      pdfMakeLoadPromise = null;
      throw err;
    });

    return pdfMakeLoadPromise;
  }

  /**
   * Convierte ArrayBuffer a base64 sin desbordar la pila de llamadas
   */
  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    const chunkSize = 0x8000;
    let binary = "";
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
      binary += String.fromCharCode.apply(null, slice);
    }
    return btoa(binary);
  }

  /**
   * Descarga e inyecta las fuentes TrueType reales de Plus Jakarta Sans en pdfmake
   */
  async function ensureFontsLoaded(pdfMake) {
    if (fontsLoaded) return;

    const vfsPayload = {};
    await Promise.all(
      FONT_FILES.map(async (f) => {
        const res = await fetch(f.url, { cache: "force-cache" });
        if (!res.ok) {
          throw new Error(`No se pudo cargar la fuente tipográfica (${f.key}).`);
        }
        const buf = await res.arrayBuffer();
        vfsPayload[f.key] = arrayBufferToBase64(buf);
      })
    );

    if (typeof pdfMake.addVirtualFileSystem === "function") {
      pdfMake.addVirtualFileSystem(vfsPayload);
    } else {
      pdfMake.vfs = Object.assign(pdfMake.vfs || {}, vfsPayload);
    }

    const fontMap = {
      PlusJakartaSans: {
        normal: "PlusJakartaSans-Regular.ttf",
        bold: "PlusJakartaSans-Bold.ttf",
        italics: "PlusJakartaSans-Italic.ttf",
        bolditalics: "PlusJakartaSans-ExtraBold.ttf"
      },
      PlusJakartaSansMedium: {
        normal: "PlusJakartaSans-Medium.ttf",
        bold: "PlusJakartaSans-SemiBold.ttf",
        italics: "PlusJakartaSans-Italic.ttf",
        bolditalics: "PlusJakartaSans-ExtraBold.ttf"
      },
      PlusJakartaSansDisplay: {
        normal: "PlusJakartaSans-Bold.ttf",
        bold: "PlusJakartaSans-ExtraBold.ttf",
        italics: "PlusJakartaSans-Italic.ttf",
        bolditalics: "PlusJakartaSans-ExtraBold.ttf"
      }
    };

    if (typeof pdfMake.addFonts === "function") {
      pdfMake.addFonts(fontMap);
    } else {
      pdfMake.fonts = Object.assign(pdfMake.fonts || {}, fontMap);
    }

    fontsLoaded = true;
  }

  /**
   * Convierte la foto de perfil en un retrato circular PNG nítido con anillo cyan/violeta.
   * Nota: únicamente la fotografía pasa por canvas para el recorte circular; todo el texto y
   * geometría del CV son 100% vectoriales en el PDF.
   */
  async function buildCircularAvatarDataUrl(imageUrl, initialsFallback) {
    const size = 320;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    const drawRingAndBackground = () => {
      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, THEME.purple);
      grad.addColorStop(1, THEME.cyan);

      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 2, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 10, 0, Math.PI * 2);
      ctx.fillStyle = THEME.bgSecondary;
      ctx.fill();
    };

    const drawFallbackInitials = () => {
      ctx.clearRect(0, 0, size, size);
      drawRingAndBackground();
      ctx.fillStyle = THEME.white;
      ctx.font = "800 108px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(initialsFallback || "AR", size / 2, size / 2 + 4);
      return canvas.toDataURL("image/png");
    };

    if (!imageUrl || !imageUrl.trim()) {
      return drawFallbackInitials();
    }

    const resolvedUrl = /^(https?:|data:|blob:|\/)/i.test(imageUrl)
      ? imageUrl
      : "/" + imageUrl.replace(/^\/+/, "");

    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("No se pudo cargar imagen de perfil"));
        el.src = resolvedUrl;
      });

      ctx.clearRect(0, 0, size, size);
      drawRingAndBackground();

      const innerRadius = size / 2 - 12;
      ctx.save();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, innerRadius, 0, Math.PI * 2);
      ctx.clip();

      // Recorte cover centrado (priorizando zona superior para retratos)
      const imgRatio = img.width / img.height;
      let drawW = size;
      let drawH = size;
      let offsetX = 0;
      let offsetY = 0;

      if (imgRatio > 1) {
        drawH = size;
        drawW = size * imgRatio;
        offsetX = -(drawW - size) / 2;
      } else {
        drawW = size;
        drawH = size / imgRatio;
        offsetY = -(drawH - size) * 0.22;
      }

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      ctx.restore();

      return canvas.toDataURL("image/png");
    } catch (_) {
      return drawFallbackInitials();
    }
  }

  /**
   * Normaliza URLs relativas a absolutas para que sean clickeables desde cualquier visor PDF
   */
  function toAbsoluteUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    if (!trimmed || trimmed === "#") return "";
    if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;

    const origin =
      typeof window !== "undefined" &&
      window.location &&
      /^https?:/i.test(window.location.origin)
        ? window.location.origin
        : "https://portafolio.vercel.app";

    const normalized = trimmed
      .replace(/^\/?portafolio\.html/i, "/portafolio")
      .replace(/^\/?index\.html/i, "/");
    return `${origin}${normalized.startsWith("/") ? "" : "/"}${normalized}`;
  }

  /**
   * Construye el nombre de archivo profesional (ej: CV_Angel_Antonio_Rodriguez_Urbina.pdf)
   */
  function buildPdfFilename(fullName) {
    const clean = String(fullName || "Angel Antonio Rodriguez Urbina")
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-zA-Z0-9 ]+/g, "")
      .trim()
      .replace(/\s+/g, "_");
    return `CV_${clean || "Hoja_de_Vida"}.pdf`;
  }

  /**
   * Recopila los datos vivos de la hoja de vida (Supabase sincronizado + respaldo local)
   */
  function collectLiveResumeData() {
    const local = (typeof window !== "undefined" && window.PORTFOLIO_DATA) || {};
    const s = (typeof window !== "undefined" && window.__LATEST_SITE_SETTINGS__) || null;

    const rawFullName =
      (s && s.full_name) ||
      (local.profile && local.profile.fullName) ||
      "Angel Antonio\nRodríguez\nUrbina";
    const fullNameOneLine = String(rawFullName).replace(/\s*\n+\s*/g, " ").trim();
    const nameTokens = fullNameOneLine.split(" ").filter(Boolean);
    const initials =
      nameTokens.length >= 2
        ? (nameTokens[0][0] + nameTokens[nameTokens.length - 1][0]).toUpperCase()
        : fullNameOneLine.slice(0, 2).toUpperCase();

    const roleTitle =
      (s && s.role_title) ||
      (local.profile && local.profile.roleTitle) ||
      "Diseñador Gráfico | Branding";

    const specialties = String(
      (s && s.specialties) ||
        (local.profile && local.profile.specialties) ||
        "Identidad Visual · Diseño Digital · Maquetación Web"
    )
      .replace(/\s*\n+\s*/g, " ")
      .trim();

    const aboutHeading =
      (s && s.about_heading) ||
      (local.profile && local.profile.aboutMe && local.profile.aboutMe.heading) ||
      "¿Quién soy?";

    const aboutBio =
      (s && s.about_bio) ||
      (local.profile && local.profile.aboutMe && local.profile.aboutMe.bio) ||
      "";

    const heroPhotoUrl =
      s && s.hero_photo_url !== undefined
        ? s.hero_photo_url
        : (local.profile && local.profile.heroPhoto && local.profile.heroPhoto.src) || "";

    const email =
      (s && s.contact_email) || (local.contact && local.contact.email) || "";
    const waNumber =
      (s && s.whatsapp_number) ||
      (local.contact && local.contact.whatsapp && local.contact.whatsapp.number) ||
      "";
    const waRaw = String(
      (s && s.whatsapp_raw) ||
        (local.contact && local.contact.whatsapp && local.contact.whatsapp.raw) ||
        waNumber
    ).replace(/[^0-9]/g, "");
    const waMessage =
      (s && s.whatsapp_message !== undefined && s.whatsapp_message) ||
      (local.contact && local.contact.whatsapp && local.contact.whatsapp.message) ||
      "Hola, vi tu CV interactivo y me gustaría conversar sobre una oportunidad.";

    const igHandle =
      (s && s.instagram_handle) ||
      (local.contact && local.contact.instagram && local.contact.instagram.handle) ||
      "";
    const igUrl =
      (s && s.instagram_url) ||
      (local.contact && local.contact.instagram && local.contact.instagram.url) ||
      "";

    const linkedinUrl = (s && s.linkedin_url && s.linkedin_url.trim()) || "";
    const linkedinHandle =
      (s && s.linkedin_handle && s.linkedin_handle.trim()) || "LinkedIn";
    const behanceUrl = (s && s.behance_url && s.behance_url.trim()) || "";
    const behanceHandle =
      (s && s.behance_handle && s.behance_handle.trim()) || "Behance";

    const siteUrl = toAbsoluteUrl("/");
    const portfolioUrl = toAbsoluteUrl("/portafolio");

    return {
      fullName: fullNameOneLine,
      initials,
      roleTitle,
      specialties,
      aboutHeading,
      aboutBio,
      heroPhotoUrl,
      contact: {
        email,
        waNumber,
        waRaw,
        waUrl: waRaw
          ? `https://wa.me/${waRaw}?text=${encodeURIComponent(waMessage)}`
          : "",
        telUrl: waRaw ? `tel:+${waRaw}` : "",
        igHandle,
        igUrl,
        linkedinUrl,
        linkedinHandle,
        behanceUrl,
        behanceHandle,
        siteUrl,
        portfolioUrl
      },
      experience: Array.isArray(local.experience) ? local.experience : [],
      education: Array.isArray(local.education) ? local.education : [],
      skills: Array.isArray(local.skills) ? local.skills : [],
      projects: Array.isArray(local.projects) ? local.projects : []
    };
  }

  /**
   * Construye un título de sección editorial con acento vertical violeta/cyan y línea divisoria
   */
  function buildSectionHeader(title, rightLinkObj) {
    const leftBlock = {
      columns: [
        {
          width: 4,
          canvas: [
            {
              type: "rect",
              x: 0,
              y: 1,
              w: 3.5,
              h: 12,
              r: 1.5,
              color: THEME.purple
            }
          ]
        },
        {
          width: "*",
          text: title.toUpperCase(),
          font: "PlusJakartaSansDisplay",
          fontSize: 9.5,
          bold: true,
          color: THEME.bgPrimary,
          characterSpacing: 1.2,
          margin: [6, 1, 0, 0]
        }
      ]
    };

    const headerRow = rightLinkObj
      ? {
          columns: [
            { width: "*", stack: [leftBlock] },
            {
              width: "auto",
              text: rightLinkObj.text,
              link: rightLinkObj.link,
              font: "PlusJakartaSansMedium",
              fontSize: 8,
              bold: true,
              color: THEME.cyan,
              decoration: "underline",
              margin: [0, 2, 0, 0]
            }
          ]
        }
      : leftBlock;

    return {
      stack: [
        headerRow,
        {
          canvas: [
            {
              type: "line",
              x1: 0,
              y1: 5,
              x2: 536,
              y2: 5,
              lineWidth: 0.75,
              lineColor: THEME.borderLight
            },
            {
              type: "line",
              x1: 0,
              y1: 5,
              x2: 52,
              y2: 5,
              lineWidth: 1.6,
              lineColor: THEME.cyan
            }
          ]
        }
      ],
      margin: [0, 10, 0, 7]
    };
  }

  /**
   * Construye la barra interactiva de enlaces de contacto dentro del Hero oscuro
   */
  function buildHeroContactLinks(contact) {
    const items = [];

    if (contact.email) {
      items.push({ label: "Email", text: contact.email, link: `mailto:${contact.email}` });
    }
    if (contact.waNumber && contact.telUrl) {
      items.push({ label: "Tel", text: contact.waNumber, link: contact.telUrl });
    }
    if (contact.waUrl) {
      items.push({ label: "WhatsApp", text: "Mensaje directo ↗", link: contact.waUrl });
    }
    if (contact.igUrl) {
      items.push({
        label: "Instagram",
        text: `${contact.igHandle || "@Instagram"} ↗`,
        link: contact.igUrl
      });
    }
    if (contact.portfolioUrl) {
      items.push({
        label: "Portafolio",
        text: "Ver portafolio web ↗",
        link: contact.portfolioUrl
      });
    }
    if (contact.linkedinUrl) {
      items.push({
        label: "LinkedIn",
        text: `${contact.linkedinHandle} ↗`,
        link: contact.linkedinUrl
      });
    }
    if (contact.behanceUrl) {
      items.push({
        label: "Behance",
        text: `${contact.behanceHandle} ↗`,
        link: contact.behanceUrl
      });
    }

    // Organizar enlaces en filas de 2 para una lectura limpia y zonas clickeables amplias
    const rows = [];
    for (let i = 0; i < items.length; i += 2) {
      const a = items[i];
      const b = items[i + 1];
      const formatCell = (item) => {
        if (!item) return { text: "" };
        return {
          text: [
            { text: "● ", color: THEME.cyan, fontSize: 6.5 },
            { text: `${item.label}: `, color: THEME.textLightSub, fontSize: 8 },
            {
              text: item.text,
              link: item.link,
              color: THEME.white,
              font: "PlusJakartaSansMedium",
              bold: true,
              fontSize: 8,
              decoration: "underline",
              decorationColor: THEME.cyan
            }
          ],
          margin: [0, 1.5, 6, 1.5]
        };
      };
      rows.push([formatCell(a), formatCell(b)]);
    }

    if (!rows.length) return { text: "" };

    return {
      table: {
        widths: ["52%", "48%"],
        body: rows
      },
      layout: "noBorders",
      margin: [0, 8, 0, 0]
    };
  }

  /**
   * Construye la sección Experiencia Laboral con tarjetas editoriales sin cortes entre páginas
   */
  function buildExperienceBlocks(experiences) {
    if (!experiences.length) return [];

    return experiences.map((exp, idx) => {
      const initials = (exp.initials || String(exp.company || "EX").slice(0, 2)).toUpperCase();
      const paragraphs = String(exp.description || "")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);

      const descStack = paragraphs.map((p, pIdx) => ({
        text: p.replace(/\n/g, " "),
        font: "PlusJakartaSans",
        fontSize: 8.6,
        color: THEME.textBody,
        lineHeight: 1.44,
        alignment: "justify",
        margin: [0, pIdx === 0 ? 6 : 4, 0, 0]
      }));

      return {
        unbreakable: true,
        margin: [0, 0, 0, idx === experiences.length - 1 ? 4 : 9],
        table: {
          widths: ["*"],
          body: [
            [
              {
                fillColor: THEME.surfaceLight,
                margin: [11, 9, 11, 9],
                stack: [
                  {
                    columns: [
                      {
                        width: 28,
                        table: {
                          widths: [24],
                          body: [
                            [
                              {
                                text: initials,
                                font: "PlusJakartaSansDisplay",
                                fontSize: 8.5,
                                bold: true,
                                color: THEME.cyanLight,
                                alignment: "center",
                                fillColor: THEME.bgSecondary,
                                margin: [0, 4, 0, 4]
                              }
                            ]
                          ]
                        },
                        layout: {
                          hLineWidth: () => 0.75,
                          vLineWidth: () => 0.75,
                          hLineColor: () => THEME.purple,
                          vLineColor: () => THEME.purple,
                          paddingLeft: () => 1,
                          paddingRight: () => 1,
                          paddingTop: () => 1,
                          paddingBottom: () => 1
                        }
                      },
                      {
                        width: "*",
                        margin: [7, 0, 6, 0],
                        stack: [
                          {
                            text: exp.company || "",
                            font: "PlusJakartaSansDisplay",
                            fontSize: 10.4,
                            bold: true,
                            color: THEME.textDark
                          },
                          {
                            text: exp.role || "",
                            font: "PlusJakartaSansMedium",
                            fontSize: 8.8,
                            bold: true,
                            color: THEME.purple,
                            margin: [0, 1, 0, 0]
                          }
                        ]
                      },
                      {
                        width: "auto",
                        table: {
                          body: [
                            [
                              {
                                text: exp.period || "",
                                font: "PlusJakartaSansMedium",
                                fontSize: 7.8,
                                bold: true,
                                color: THEME.purpleText,
                                fillColor: THEME.purpleSoft,
                                margin: [6, 2.5, 6, 2.5]
                              }
                            ]
                          ]
                        },
                        layout: "noBorders"
                      }
                    ]
                  },
                  ...descStack
                ]
              }
            ]
          ]
        },
        layout: {
          hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 0.6 : 0),
          vLineWidth: (i) => (i === 0 ? 2.8 : 0.6),
          hLineColor: () => THEME.borderLight,
          vLineColor: (i) => (i === 0 ? THEME.purple : THEME.borderLight),
          paddingLeft: () => 0,
          paddingRight: () => 0,
          paddingTop: () => 0,
          paddingBottom: () => 0
        }
      };
    });
  }

  /**
   * Construye la sección Habilidades & Herramientas en retícula limpia de 4 columnas
   */
  function buildSkillsGrid(skills) {
    if (!skills.length) return [];

    const colsPerRow = 4;
    const rows = [];

    for (let i = 0; i < skills.length; i += colsPerRow) {
      const rowCells = [];
      for (let c = 0; c < colsPerRow; c++) {
        const sk = skills[i + c];
        if (!sk) {
          rowCells.push({ text: "", fillColor: THEME.white });
          continue;
        }
        const badgeStyle = SKILL_BADGE_COLORS[sk.iconType] || SKILL_BADGE_COLORS.branding;
        rowCells.push({
          fillColor: THEME.surfaceLight,
          margin: [6, 6, 6, 6],
          stack: [
            {
              columns: [
                {
                  width: 24,
                  table: {
                    widths: [22],
                    body: [
                      [
                        {
                          text: sk.badgeText || String(sk.name || "SK").slice(0, 2),
                          font: "PlusJakartaSansDisplay",
                          fontSize: 7.8,
                          bold: true,
                          color: badgeStyle.text,
                          fillColor: badgeStyle.bg,
                          alignment: "center",
                          margin: [0, 3, 0, 3]
                        }
                      ]
                    ]
                  },
                  layout: {
                    hLineWidth: () => 0.7,
                    vLineWidth: () => 0.7,
                    hLineColor: () => badgeStyle.border,
                    vLineColor: () => badgeStyle.border,
                    paddingLeft: () => 0,
                    paddingRight: () => 0,
                    paddingTop: () => 0,
                    paddingBottom: () => 0
                  }
                },
                {
                  width: "*",
                  margin: [5, 0, 0, 0],
                  stack: [
                    {
                      text: sk.name || "",
                      font: "PlusJakartaSansMedium",
                      fontSize: 8.2,
                      bold: true,
                      color: THEME.textDark,
                      lineHeight: 1.18
                    },
                    {
                      text: sk.level || "",
                      font: "PlusJakartaSans",
                      fontSize: 7.3,
                      color: THEME.cyanText,
                      margin: [0, 1.5, 0, 0]
                    }
                  ]
                }
              ]
            }
          ]
        });
      }
      rows.push(rowCells);
    }

    return [
      {
        unbreakable: true,
        table: {
          widths: ["25%", "25%", "25%", "25%"],
          body: rows
        },
        layout: {
          hLineWidth: () => 3,
          vLineWidth: () => 3,
          hLineColor: () => THEME.white,
          vLineColor: () => THEME.white,
          paddingLeft: () => 0,
          paddingRight: () => 0,
          paddingTop: () => 0,
          paddingBottom: () => 0
        },
        margin: [0, 0, 0, 4]
      }
    ];
  }

  /**
   * Construye la sección Estudios / Formación Académica (contraste editorial claro)
   */
  function buildEducationBlocks(education) {
    if (!education.length) return [];

    return education.map((ed, idx) => ({
      unbreakable: true,
      margin: [0, 0, 0, idx === education.length - 1 ? 2 : 5],
      table: {
        widths: ["*"],
        body: [
          [
            {
              fillColor: THEME.surfaceAlt,
              margin: [10, 6.5, 10, 6.5],
              stack: [
                {
                  columns: [
                    {
                      width: "*",
                      text: ed.title || "",
                      font: "PlusJakartaSansDisplay",
                      fontSize: 9.8,
                      bold: true,
                      color: THEME.textDark
                    },
                    {
                      width: "auto",
                      text: ed.period || "",
                      font: "PlusJakartaSansMedium",
                      fontSize: 8,
                      bold: true,
                      color: THEME.cyanText,
                      margin: [8, 1, 0, 0]
                    }
                  ]
                },
                {
                  text: ed.institution || "",
                  font: "PlusJakartaSansMedium",
                  fontSize: 8.5,
                  bold: true,
                  color: THEME.purple,
                  margin: [0, 2, 0, 0]
                },
                ...(ed.description
                  ? [
                      {
                        text: ed.description,
                        font: "PlusJakartaSans",
                        fontSize: 8.4,
                        color: THEME.textBody,
                        lineHeight: 1.4,
                        margin: [0, 3.5, 0, 0]
                      }
                    ]
                  : [])
              ]
            }
          ]
        ]
      },
      layout: {
        hLineWidth: (i, node) => (i === 0 || i === node.table.body.length ? 0.5 : 0),
        vLineWidth: (i) => (i === 0 ? 2.5 : 0.5),
        hLineColor: () => THEME.borderLight,
        vLineColor: (i) => (i === 0 ? THEME.cyan : THEME.borderLight),
        paddingLeft: () => 0,
        paddingRight: () => 0,
        paddingTop: () => 0,
        paddingBottom: () => 0
      }
    }));
  }

  /**
   * Trunca un texto respetando límites de palabra (sin cortar palabras a la mitad)
   */
  function truncateAtWord(text, maxChars) {
    const clean = String(text || "").replace(/\s*\n+\s*/g, " ").trim();
    if (clean.length <= maxChars) return clean;
    const cut = clean.slice(0, maxChars);
    const lastSpace = cut.lastIndexOf(" ");
    const safe = lastSpace > maxChars * 0.65 ? cut.slice(0, lastSpace) : cut;
    return safe.replace(/[,;:\-–—]+$/, "").trim() + "…";
  }

  /**
   * Agrupa el encabezado de sección con su primer bloque para evitar títulos huérfanos al final de página
   */
  function buildSectionWithItems(headerNode, itemNodes) {
    if (!itemNodes || !itemNodes.length) return [];
    return [
      {
        unbreakable: true,
        stack: [headerNode, itemNodes[0]]
      },
      ...itemNodes.slice(1)
    ];
  }

  /**
   * Construye la cuadrícula 2x2 de Proyectos Destacados con enlaces clickeables reales
   */
  function buildProjectsGrid(projects) {
    if (!projects.length) return [];

    const rows = [];
    for (let i = 0; i < projects.length; i += 2) {
      const pair = [projects[i], projects[i + 1]];
      const cells = pair.map((proj) => {
        if (!proj) {
          return { text: "", fillColor: THEME.white };
        }

        const shortDesc = truncateAtWord(proj.description, 168);

        const tagsText =
          Array.isArray(proj.tags) && proj.tags.length
            ? proj.tags.slice(0, 4).join("  ·  ")
            : "";

        const linkFragments = [];
        const extUrl = toAbsoluteUrl(proj.externalLink);
        const pfUrl = toAbsoluteUrl(proj.portfolioLink);

        if (extUrl) {
          linkFragments.push({
            text: "Visitar sitio web ↗",
            link: extUrl,
            font: "PlusJakartaSansMedium",
            fontSize: 8,
            bold: true,
            color: THEME.purple,
            decoration: "underline"
          });
        }
        if (extUrl && pfUrl) {
          linkFragments.push({ text: "    |    ", color: THEME.textMuted, fontSize: 8 });
        }
        if (pfUrl) {
          linkFragments.push({
            text: "Ver en portafolio ↗",
            link: pfUrl,
            font: "PlusJakartaSansMedium",
            fontSize: 8,
            bold: true,
            color: THEME.cyanText,
            decoration: "underline"
          });
        }

        return {
          fillColor: THEME.surfaceLight,
          margin: [9, 7, 9, 7],
          stack: [
            {
              columns: [
                {
                  width: "*",
                  text: proj.title || "",
                  font: "PlusJakartaSansDisplay",
                  fontSize: 10.2,
                  bold: true,
                  color: THEME.textDark
                },
                {
                  width: "auto",
                  text: proj.year || "",
                  font: "PlusJakartaSansMedium",
                  fontSize: 7.8,
                  color: THEME.textMuted,
                  margin: [4, 1.5, 0, 0]
                }
              ]
            },
            {
              text: proj.category || proj.subtitle || "",
              font: "PlusJakartaSansMedium",
              fontSize: 8,
              bold: true,
              color: THEME.cyanText,
              margin: [0, 1.5, 0, 4]
            },
            {
              text: shortDesc,
              font: "PlusJakartaSans",
              fontSize: 8.2,
              color: THEME.textBody,
              lineHeight: 1.38
            },
            ...(tagsText
              ? [
                  {
                    text: tagsText,
                    font: "PlusJakartaSansMedium",
                    fontSize: 7.4,
                    color: THEME.purpleText,
                    margin: [0, 5, 0, 0]
                  }
                ]
              : []),
            ...(linkFragments.length
              ? [
                  {
                    text: linkFragments,
                    margin: [0, 6, 0, 0]
                  }
                ]
              : [])
          ]
        };
      });

      rows.push({
        unbreakable: true,
        margin: [0, 0, 0, 7],
        table: {
          widths: ["49%", "2%", "49%"],
          body: [[cells[0], { text: "", fillColor: THEME.white }, cells[1]]]
        },
        layout: {
          hLineWidth: (idxRow, node) =>
            idxRow === 0 || idxRow === node.table.body.length ? 0.6 : 0,
          vLineWidth: (idxCol) => (idxCol === 0 || idxCol === 2 ? 0.6 : 0),
          hLineColor: () => THEME.borderLight,
          vLineColor: () => THEME.borderLight,
          paddingLeft: () => 0,
          paddingRight: () => 0,
          paddingTop: () => 0,
          paddingBottom: () => 0
        }
      });
    }

    return rows;
  }

  /**
   * Genera la definición completa del documento PDF (Formato Carta US Letter)
   */
  async function createResumeDocDefinition() {
    const data = collectLiveResumeData();
    const avatarDataUrl = await buildCircularAvatarDataUrl(
      data.heroPhotoUrl,
      data.initials
    );

    const heroHeaderHeight = 178;

    const docDefinition = {
      pageSize: "LETTER",
      pageMargins: [38, 32, 38, 42],

      info: {
        title: `Hoja de Vida — ${data.fullName}`,
        author: data.fullName,
        subject: `${data.roleTitle} | ${data.specialties}`,
        keywords: [
          data.fullName,
          data.roleTitle,
          ...data.skills.map((s) => s.name)
        ]
          .filter(Boolean)
          .join(", "),
        creator: "Portafolio Digital Interactivo"
      },

      defaultStyle: {
        font: "PlusJakartaSans",
        fontSize: 9,
        color: THEME.textBody
      },

      background: function (currentPage, pageSize) {
        const w = pageSize.width;
        if (currentPage === 1) {
          return {
            canvas: [
              // Banner superior oscuro principal (#0B071F)
              {
                type: "rect",
                x: 0,
                y: 0,
                w: w,
                h: heroHeaderHeight,
                color: THEME.bgPrimary
              },
              // Acentos geométricos vectoriales estrictamente contenidos dentro del banner oscuro
              {
                type: "ellipse",
                x: w - 85,
                y: 88,
                r1: 110,
                r2: 84,
                color: THEME.purple,
                fillOpacity: 0.22
              },
              {
                type: "ellipse",
                x: 88,
                y: 118,
                r1: 92,
                r2: 52,
                color: THEME.cyan,
                fillOpacity: 0.12
              },
              // Recorte limpio inferior para asegurar borde quirúrgico sobre el cuerpo blanco
              {
                type: "rect",
                x: 0,
                y: heroHeaderHeight + 3.5,
                w: w,
                h: 60,
                color: THEME.white
              },
              // Banda divisoria inferior bicromática (Violeta + Cyan)
              {
                type: "rect",
                x: 0,
                y: heroHeaderHeight,
                w: w * 0.62,
                h: 3.5,
                color: THEME.purple
              },
              {
                type: "rect",
                x: w * 0.62,
                y: heroHeaderHeight,
                w: w * 0.38,
                h: 3.5,
                color: THEME.cyan
              }
            ]
          };
        }

        // Páginas siguientes: cintillo superior elegante de identidad de marca
        return {
          canvas: [
            { type: "rect", x: 0, y: 0, w: w * 0.68, h: 4, color: THEME.bgPrimary },
            { type: "rect", x: w * 0.68, y: 0, w: w * 0.18, h: 4, color: THEME.purple },
            { type: "rect", x: w * 0.86, y: 0, w: w * 0.14, h: 4, color: THEME.cyan }
          ]
        };
      },

      footer: function (currentPage, pageCount) {
        return {
          margin: [38, 6, 38, 0],
          stack: [
            {
              canvas: [
                {
                  type: "line",
                  x1: 0,
                  y1: 0,
                  x2: 536,
                  y2: 0,
                  lineWidth: 0.6,
                  lineColor: THEME.borderLight
                }
              ],
              margin: [0, 0, 0, 5]
            },
            {
              columns: [
                {
                  width: "*",
                  text: [
                    {
                      text: `${data.fullName}  ·  `,
                      font: "PlusJakartaSansMedium",
                      fontSize: 7.6,
                      color: THEME.textMuted
                    },
                    {
                      text: "Ver Hoja de Vida y Portafolio Online ↗",
                      link: data.contact.siteUrl,
                      font: "PlusJakartaSansMedium",
                      fontSize: 7.6,
                      bold: true,
                      color: THEME.purple,
                      decoration: "underline"
                    }
                  ]
                },
                {
                  width: "auto",
                  text: `Página ${currentPage} de ${pageCount}`,
                  font: "PlusJakartaSans",
                  fontSize: 7.6,
                  color: THEME.textMuted
                }
              ]
            }
          ]
        };
      },

      content: [
        // ====================================================================
        // 1. HERO EDITORIAL (SOBRE BANNER OSCURO #0B071F)
        // ====================================================================
        {
          margin: [0, -8, 0, 22],
          columns: [
            {
              width: "*",
              margin: [0, 0, 14, 0],
              stack: [
                {
                  text: [
                    { text: "●  ", color: THEME.cyan, fontSize: 7 },
                    {
                      text: "HOJA DE VIDA INTERACTIVA & PORTAFOLIO",
                      font: "PlusJakartaSansDisplay",
                      fontSize: 7.3,
                      bold: true,
                      color: THEME.cyanLight,
                      characterSpacing: 1.3
                    }
                  ],
                  margin: [0, 0, 0, 5]
                },
                {
                  text: data.fullName,
                  font: "PlusJakartaSansDisplay",
                  fontSize: 21,
                  bold: true,
                  color: THEME.white,
                  lineHeight: 1.12
                },
                {
                  text: data.roleTitle,
                  font: "PlusJakartaSansMedium",
                  fontSize: 10.6,
                  bold: true,
                  color: THEME.cyanLight,
                  margin: [0, 4, 0, 2]
                },
                {
                  text: data.specialties,
                  font: "PlusJakartaSans",
                  fontSize: 8.6,
                  color: THEME.textLightSub
                },
                buildHeroContactLinks(data.contact)
              ]
            },
            {
              width: 92,
              alignment: "right",
              margin: [0, 6, 0, 0],
              stack: [
                {
                  image: avatarDataUrl,
                  width: 88,
                  height: 88,
                  alignment: "right"
                }
              ]
            }
          ]
        },

        // ====================================================================
        // 2. ACERCA DE MÍ / PERFIL PROFESIONAL
        // ====================================================================
        ...(data.aboutBio
          ? [
              buildSectionHeader("Acerca de mí · Perfil Profesional"),
              {
                unbreakable: true,
                table: {
                  widths: ["*"],
                  body: [
                    [
                      {
                        fillColor: THEME.surfaceLight,
                        margin: [12, 9, 12, 9],
                        text: data.aboutBio.replace(/\n+/g, " "),
                        font: "PlusJakartaSans",
                        fontSize: 9,
                        color: THEME.textBody,
                        lineHeight: 1.48,
                        alignment: "justify"
                      }
                    ]
                  ]
                },
                layout: {
                  hLineWidth: () => 0.5,
                  vLineWidth: (i) => (i === 0 ? 3 : 0.5),
                  hLineColor: () => THEME.borderLight,
                  vLineColor: (i) => (i === 0 ? THEME.cyan : THEME.borderLight),
                  paddingLeft: () => 0,
                  paddingRight: () => 0,
                  paddingTop: () => 0,
                  paddingBottom: () => 0
                },
                margin: [0, 0, 0, 4]
              }
            ]
          : []),

        // ====================================================================
        // 3. EXPERIENCIA LABORAL
        // ====================================================================
        ...buildSectionWithItems(
          buildSectionHeader("Experiencia Laboral"),
          buildExperienceBlocks(data.experience)
        ),

        // ====================================================================
        // 4. HABILIDADES Y HERRAMIENTAS
        // ====================================================================
        ...buildSectionWithItems(
          buildSectionHeader("Habilidades & Herramientas"),
          buildSkillsGrid(data.skills)
        ),

        // ====================================================================
        // 5. ESTUDIOS / FORMACIÓN ACADÉMICA
        // ====================================================================
        ...buildSectionWithItems(
          buildSectionHeader("Estudios & Formación Académica"),
          buildEducationBlocks(data.education)
        ),

        // ====================================================================
        // 6. PROYECTOS DESTACADOS (CON ENLACES INTERACTIVOS)
        // ====================================================================
        ...buildSectionWithItems(
          buildSectionHeader("Proyectos Destacados", {
            text: "Explorar portafolio completo ↗",
            link: data.contact.portfolioUrl
          }),
          buildProjectsGrid(data.projects)
        )
      ]
    };

    return {
      docDefinition,
      filename: buildPdfFilename(data.fullName)
    };
  }

  /**
   * Genera y descarga el PDF interactivo bajo demanda
   */
  async function generateAndDownloadInteractiveCV() {
    const pdfMake = await loadPdfMakeEngine();
    await ensureFontsLoaded(pdfMake);
    const { docDefinition, filename } = await createResumeDocDefinition();

    const pdfDoc = pdfMake.createPdf(docDefinition);
    const maybePromise = pdfDoc.download(filename);
    if (maybePromise && typeof maybePromise.then === "function") {
      await maybePromise;
    }
    return filename;
  }

  /**
   * Devuelve el Blob del PDF (útil para vista previa o verificaciones automatizadas)
   */
  async function generateInteractiveCVBlob() {
    const pdfMake = await loadPdfMakeEngine();
    await ensureFontsLoaded(pdfMake);
    const { docDefinition, filename } = await createResumeDocDefinition();
    const pdfDoc = pdfMake.createPdf(docDefinition);
    const blob = await pdfDoc.getBlob();
    return { blob, filename };
  }

  window.PortfolioCVPdf = {
    generateAndDownloadInteractiveCV,
    generateInteractiveCVBlob,
    collectLiveResumeData,
    buildPdfFilename
  };
})();
