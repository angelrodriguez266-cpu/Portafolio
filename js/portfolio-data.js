/**
 * ====================================================================
 * PORTAFOLIO COMPLETO - ESTRUCTURA DE DATOS INDEPENDIENTE
 * Angel Antonio Rodríguez Urbina | Diseñador Gráfico
 * ====================================================================
 * Modifica, añade o elimina proyectos fácilmente desde este archivo.
 * Cada proyecto cuenta con título, descripción, imagen, categoría y enlace.
 */

const PORTFOLIO_PAGE_DATA = {
  // 1. HERO DE PORTAFOLIO
  hero: {
    title: "Portafolio",
    subtitle: "Selección de proyectos de diseño gráfico, identidad visual, contenido digital y desarrollo.",
    photoPlaceholder: {
      text: "Foto",
      src: "images/fotoportafolio.jpeg" // Foto principal del portafolio
    }
  },

  // 2. SECCIÓN LOGOS (Fondo claro / blanco)
  projectsLogos: [
    {
      id: "logo-01",
      title: "NØCTURNA®\nStreetwear",
      subtitle: "Identidad Visual & Sistema de Marca",
      description: "NØCTURNA® es una marca de streetwear que fusiona moda, música y cultura urbana. Inspirada en el universo underground, crea prendas y piezas gráficas para quienes encuentran en la autenticidad y la expresión individual su propia identidad.\n\nCULTURE AFTER DARK.",
      mainImage: "images/Logo 1.png",
      link: "https://nocturna-ruby.vercel.app/",
      mosaic: {
        heroCard: { src: "images/mockuplogo.jpg", alt: "Mockup Identidad NØCTURNA", title: "Mockup Aplicación de Identidad & Branding" },
        subCards: [
          { src: "images/Logo 2.png", alt: "Emblema Gráfico NØCTURNA", title: "NØCTURNA® Emblema Gráfico", contain: true },
          { src: "images/Mood.jpg", alt: "Moodboard NØCTURNA", title: "NØCTURNA® Moodboard & Concepto", contain: false }
        ],
        postsHeading: "Serie Editorial & Campaña Digital",
        posts: [
          { src: "images/Mockupcamisa.jpg", alt: "Mockup Camisa Streetwear", title: "Mockup Camisa Streetwear" },
          { src: "images/Post-2.jpg", alt: "Post Editorial 02 NØCTURNA", title: "NØCTURNA® Pieza Editorial 02" },
          { src: "images/Post-3.jpg", alt: "Post Editorial 03 NØCTURNA", title: "NØCTURNA® Pieza Editorial 03" },
          { src: "images/Post-4.jpg", alt: "Post Editorial 04 NØCTURNA", title: "NØCTURNA® Pieza Editorial 04" }
        ]
      }
    },
    {
      id: "logo-02",
      title: "DEL PANA\nBarbería",
      subtitle: "Identidad Visual & Branding Premium",
      description: "DEL PANA es una barbería que combina estilo, carácter y tradición con una visión moderna y premium del cuidado masculino. Inspirada en la cercanía y autenticidad de la cultura venezolana, busca ofrecer mucho más que un buen corte: una experiencia donde la confianza, la atención al detalle y la personalidad se encuentran. Un espacio para sentirse cómodo, cuidar la imagen y estar siempre donde el pana.",
      mainImage: "images/Logo principal.png",
      link: "#",
      mosaic: {
        heroCard: { src: "images/Logo-mockup.jpg", alt: "Mockup Logo DEL PANA", title: "DEL PANA — Mockup de Identidad" },
        subCards: [
          { src: "images/Del-Pana-Mood.jpg", alt: "Moodboard DEL PANA", title: "DEL PANA — Moodboard & Concepto", contain: false },
          { src: "images/Tarjetas-de-presentacion.jpg", alt: "Tarjetas de presentación DEL PANA", title: "DEL PANA — Tarjetas de Presentación", contain: false }
        ],
        sealsHeading: "Sellos & Variantes de Marca",
        seals: [
          { src: "images/Logo sello.png", alt: "DEL PANA Logo Sello 01", title: "DEL PANA — Sello de Marca 01" },
          { src: "images/Logo sello 2.png", alt: "DEL PANA Logo Sello 02", title: "DEL PANA — Sello de Marca 02" }
        ],
        postsHeading: "Aplicaciones, Fotografía & Campaña",
        posts: [
          { src: "images/Barbero-uniforme-con-logo.jpg", alt: "Barbero con uniforme DEL PANA", title: "Uniforme con Logo DEL PANA" },
          { src: "images/Corte-clásico-en-barbería-de-lujo.jpg", alt: "Corte clásico en barbería de lujo", title: "Corte Clásico — Experiencia Premium" },
          { src: "images/Retrato-cinematográfico-en-la-barbería.jpg", alt: "Retrato cinematográfico en barbería DEL PANA", title: "Retrato Cinematográfico en Barbería" },
          { src: "images/Poster-cliente.jpg", alt: "Póster cliente DEL PANA", title: "DEL PANA — Póster de Campaña" }
        ]
      }
    }
  ],

  // 3. SECCIÓN REDES (Fondo claro / blanco, ritmo alternado)
  projectsSocial: [
    {
      id: "social-01",
      title: "Redes sociales\nNØCTURNA®",
      subtitle: "Estrategia Visual & Streetwear Underground",
      description: "Diseño y gestión de contenido digital para fortalecer la identidad de marca, conectar con la comunidad y transmitir la esencia streetwear de NØCTURNA a través de una estética urbana y underground.",
      image: "images/Post-1.jpg",
      align: "text-left",
      link: "https://nocturna-ruby.vercel.app/"
    },
    {
      id: "social-02",
      title: "Gestión de redes sociales –\nCredit2Max",
      subtitle: "Estrategia Digital & Contenido",
      description: "Estrategia y creación de contenido para redes sociales, enfocada en fortalecer la identidad de marca, aumentar la visibilidad y conectar con la audiencia mediante publicaciones, carruseles e historias con contenido educativo y promocional.",
      image: "images/logocredit.png",
      gallery: [
        { src: "images/post1.jpg", alt: "Credit2Max Post 1" },
        { src: "images/post2.jpg", alt: "Credit2Max Post 2" },
        { src: "images/postprecios.jpg", alt: "Credit2Max Post Precios" },
        { src: "images/psothalloween.jpg", alt: "Credit2Max Post Halloween" },
        { src: "images/historia1.jpg", alt: "Credit2Max Historia" }
      ],
      align: "image-left",
      link: "#"
    },
    {
      id: "social-03",
      title: "PraDa Law |\nSocial Media Management",
      subtitle: "Gestión Estratégica & Contenido Legal",
      description: "Gestión estratégica de redes sociales, creación de contenido gráfico y desarrollo de publicaciones e historias para Instagram. Diseño de identidad visual consistente, comunicación legal educativa y creación de contenido orientado a fortalecer la presencia digital y conectar con potenciales clientes.",
      image: "images/logopradala.svg",
      logoContain: true,
      gallery: [
        { src: "images/posts1.jpg", alt: "PraDa Law Post 1" },
        { src: "images/posts3.jpg", alt: "PraDa Law Post 3" },
        { src: "images/posts4.jpg", alt: "PraDa Law Post 4" },
        { src: "images/posts5.jpg", alt: "PraDa Law Post 5" },
        { src: "images/historis1.jpg", alt: "PraDa Law Historia 1" },
        { src: "images/historis2.png", alt: "PraDa Law Historia 2" }
      ],
      align: "text-left",
      link: "#"
    }
  ],

  // 4. SECCIÓN POSTERS (Formato Estándar 50 × 70 cm / Proporción 5:7)
  // Colección de 13 pósters reales en carrusel automático e interactivo
  posters: [
    {
      id: "poster-01",
      title: "PERREO ARCHIVE 001",
      subtitle: "NØCTURNA — Cultura urbana latina",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Diseño Gráfico Musical",
      description: "Póster editorial inspirado en la evolución del reguetón y su influencia en la cultura urbana. A través de un collage de artistas, fotografías en blanco y negro, texturas desgastadas y tipografía 3D roja, la pieza transmite la energía, la rebeldía y la identidad del género. La composición combina nostalgia y estética underground para crear un archivo visual que celebra el legado del reguetón y su conexión con nuevas generaciones.",
      image: "assets/images/posters/poster-reggaeton.jpg",
      tag: "50 × 70 cm",
      accentColor: "#FF0033"
    },
    {
      id: "poster-02",
      title: "NØCTURNA — VISUAL SYSTEM 2026",
      subtitle: "Diseño de moda urbana / Streetwear",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Branding & Streetwear",
      description: "Póster publicitario que presenta la identidad visual de NØCTURNA a través de una propuesta de streetwear con estética underground. La composición combina fotografía editorial, texturas desgastadas, contrastes en negro, rojo y blanco, y elementos gráficos inspirados en la cultura callejera. La camiseta es la protagonista de la pieza, destacando su diseño como una expresión de individualidad, rebeldía y autenticidad bajo el concepto \"Create Your Own Disorder\".",
      image: "assets/images/posters/poster-camisa-nocturna.jpg",
      tag: "50 × 70 cm",
      accentColor: "#FF0033"
    },
    {
      id: "poster-03",
      title: "NØCTURNA — THE CITY NEVER SLEEPS",
      subtitle: "Diseño editorial / Cultura underground",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Diseño Editorial",
      description: "Póster editorial que representa la energía de la cultura urbana nocturna de Medellín a través de una estética underground. Combina fotografía en blanco y negro, texturas desgastadas, recortes de papel y acentos verde neón sobre un fondo oscuro. La composición transmite rebeldía, autenticidad y libertad creativa, bajo el concepto \"The City Never Sleeps\", que celebra una ciudad donde el arte y la cultura permanecen vivos después del anochecer.",
      image: "assets/images/posters/poster-nocturna.jpg",
      tag: "50 × 70 cm",
      accentColor: "#00FF66"
    },
    {
      id: "poster-04",
      title: "SYLPHIETTE GREYRAT — NØCTURNA",
      subtitle: "Diseño editorial / Cultura anime underground",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Anime & Cultura Pop",
      description: "Póster inspirado en Sylphiette Greyrat, del anime Mushoku Tensei, que fusiona la estética anime con la identidad underground de NØCTURNA. La composición combina ilustraciones en tonos monocromáticos, texturas desgastadas y acentos verde neón, junto con tipografía 3D que aporta volumen y contraste. La pieza reinterpreta al personaje desde una perspectiva urbana y alternativa, creando una propuesta visual que conecta la cultura del anime con el lenguaje gráfico de la calle.",
      image: "assets/images/posters/poster-anime.jpg",
      tag: "50 × 70 cm",
      accentColor: "#00FF66"
    },
    {
      id: "poster-05",
      title: "ANUEL AA — NØCTURNA",
      subtitle: "Diseño editorial / Cultura urbana",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Branding Musical",
      description: "Póster editorial inspirado en la identidad visual de Anuel AA y la estética del trap latino. Combina retratos en blanco y negro, texturas desgastadas, grafismos urbanos y acentos rojos que transmiten rebeldía, fuerza y actitud. La tipografía 3D de formas afiladas se convierte en el eje visual de la composición, reforzando el carácter agresivo y contundente del artista bajo la identidad underground de NØCTURNA.",
      image: "assets/images/posters/poster-anuel.jpg",
      tag: "50 × 70 cm",
      accentColor: "#FF0033"
    },
    {
      id: "poster-06",
      title: "DE LA ROSE — NØCTURNA",
      subtitle: "Diseño editorial / Reguetón underground",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Cartelería Editorial",
      description: "Póster editorial inspirado en la personalidad atrevida y auténtica de De La Rose, que fusiona la estética urbana con elementos gráficos de influencia gótica. La composición combina fotografías de la artista, texturas desgastadas, rosas, espinas y tipografía 3D cromada en rojo sobre un fondo blanco. El contraste transmite fuerza, sensualidad y rebeldía, reinterpretando la identidad del reguetón femenino desde la visión underground de NØCTURNA.",
      image: "assets/images/posters/poster-la-rose.jpg",
      tag: "50 × 70 cm",
      accentColor: "#FF0033"
    },
    {
      id: "poster-07",
      title: "RAUW ALEJANDRO — NØCTURNA",
      subtitle: "Diseño editorial / Reguetón y cultura underground",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Diseño Musical",
      description: "Póster editorial inspirado en la identidad artística de Rauw Alejandro, que combina la estética urbana con una atmósfera nocturna, futurista y experimental. La composición integra retratos monocromáticos, texturas desgastadas y acentos azul eléctrico, junto con una tipografía 3D cromada de formas afiladas y fluidas. El diseño transmite actitud, innovación y libertad creativa, conectando la evolución del reguetón con la identidad visual underground de NØCTURNA.",
      image: "assets/images/posters/poster-rauw.jpg",
      tag: "50 × 70 cm",
      accentColor: "#0088FF"
    },
    {
      id: "poster-08",
      title: "FERXXO ARCHIVE 001 — NØCTURNA",
      subtitle: "Diseño editorial / Reguetón y cultura urbana",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Diseño Gráfico Musical",
      description: "Póster editorial inspirado en la identidad visual de Feid, conocido como Ferxxo, y su conexión con la cultura urbana de Medellín. La composición combina retratos monocromáticos, paisajes urbanos, texturas desgastadas y acentos verde neón, acompañados de tipografía 3D que aporta volumen y protagonismo. El diseño transmite autenticidad, nostalgia y energía callejera, integrando la esencia del reguetón colombiano con la estética underground de NØCTURNA.",
      image: "assets/images/posters/poster-ferxxo.jpg",
      tag: "50 × 70 cm",
      accentColor: "#00FF66"
    },
    {
      id: "poster-09",
      title: "KARMA AKABANE — NØCTURNA",
      subtitle: "Diseño editorial / Cultura anime underground",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Anime & Cultura Urbana",
      description: "Póster editorial inspirado en Karma Akabane, del anime Assassination Classroom, que fusiona la estética anime con la cultura underground. La composición combina ilustraciones del personaje, texturas desgastadas, salpicaduras rojas y tipografía 3D de apariencia brillante. El contraste entre el fondo claro, el rojo y los tonos oscuros transmite rebeldía, inteligencia y una actitud impredecible, reinterpretando al personaje desde el lenguaje visual urbano de NØCTURNA.",
      image: "assets/images/posters/poster-karma.jpg",
      tag: "50 × 70 cm",
      accentColor: "#FF0033"
    },
    {
      id: "poster-10",
      title: "MARTIN GARRIX — NØCTURNA",
      subtitle: "Diseño editorial / Música electrónica underground",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Diseño Audiovisual",
      description: "Póster editorial inspirado en la identidad visual de Martin Garrix y la energía de la música electrónica. La composición combina retratos monocromáticos, texturas desgastadas y acentos verde neón que evocan la intensidad de los escenarios y la cultura nocturna. Los elementos gráficos y la tipografía de estilo urbano aportan dinamismo y una estética alternativa, conectando la música electrónica con el universo underground de NØCTURNA.",
      image: "assets/images/posters/poster-martin-garrix.jpg",
      tag: "50 × 70 cm",
      accentColor: "#00FF66"
    },
    {
      id: "poster-11",
      title: "ÑENGO FLOW — NØCTURNA",
      subtitle: "Diseño editorial / Trap latino y cultura underground",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Cartelería Musical",
      description: "Póster editorial inspirado en la identidad de Ñengo Flow y la esencia del movimiento Real G4 Life. La composición combina retratos monocromáticos, texturas agrietadas, grafismos urbanos y acentos verde neón sobre un fondo claro. La tipografía 3D cromada, con formas afiladas y detalles metálicos, transmite fuerza y actitud, reinterpretando la estética del trap y el reguetón callejero desde el lenguaje visual underground de NØCTURNA.",
      image: "assets/images/posters/poster-nengo-flow.jpg",
      tag: "50 × 70 cm",
      accentColor: "#00FF66"
    },
    {
      id: "poster-12",
      title: "ÑENGO FLOW — NØCTURNA — EDICION ROJA",
      subtitle: "Diseño editorial / Trap latino y cultura underground",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Edición Especial",
      description: "Póster editorial inspirado en la identidad de Ñengo Flow y la esencia del movimiento Real G4 Life. La composición combina retratos monocromáticos, texturas desgastadas, grafismos urbanos y acentos rojos sobre un fondo oscuro. La tipografía 3D cromada, con formas afiladas y detalles metálicos, aporta fuerza y protagonismo, transmitiendo rebeldía, autenticidad y la crudeza del trap latino desde la estética underground de NØCTURNA.",
      image: "assets/images/posters/poster-nengo-flow-rojo.jpg",
      tag: "50 × 70 cm",
      accentColor: "#FF0033"
    },
    {
      id: "poster-13",
      title: "RYAN CASTRO — NØCTURNA",
      subtitle: "Diseño editorial / Cultura urbana colombiana",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Diseño Musical",
      description: "Póster editorial inspirado en la identidad artística de Ryan Castro y su conexión con la cultura urbana de Medellín. La composición integra retratos monocromáticos, paisajes de ciudad, texturas desgastadas y elementos gráficos que capturan la esencia del reguetón colombiano contemporáneo. El diseño transmite autenticidad, energía callejera y la identidad underground de NØCTURNA.",
      image: "assets/images/posters/poster-ryan-castro.jpg",
      tag: "50 × 70 cm",
      accentColor: "#FF9A00"
    },
    {
      id: "poster-14",
      title: "MONDAY — HADES 66 × WESTCOL",
      subtitle: "NØCTURNA / W SOUND / MUSIC ARCHIVE 001",
      dimensions: "50 × 70 cm",
      format: "B2 Estándar (500 × 700 mm)",
      year: "2026",
      category: "Diseño Gráfico Musical",
      description: "Una exploración visual inspirada en MONDAY, lanzamiento de W SOUND junto a Hades 66 y Westcol, abordado desde la estética del reguetón underground y la cultura urbana contemporánea.\n\nLa propuesta combina referencias visuales de los mixtapes urbanos de los años 2000 con recursos del diseño gráfico experimental: fotografía intervenida, collage analógico, texturas desgastadas, tipografía gótica tridimensional y contrastes intensos en naranja y negro.\n\nUna composición que busca representar la energía, la actitud y la identidad de la escena urbana a través de un lenguaje gráfico crudo, provocador y experimental.\n\nDirección de arte, concepto visual, composición y diseño gráfico por NØCTURNA.\n\nAn independent visual interpretation of urban music culture.",
      image: "assets/images/posters/poster-monday.jpg",
      tag: "50 × 70 cm",
      accentColor: "#FF6600"
    }
  ],

  // 5. SECCIÓN EDICIÓN DE VIDEO (Fondo oscuro, carrusel horizontal con tarjetas verticales)
  videoProjects: [
    {
      id: "video-01",
      title: "Credit2Max — Redes Sociales",
      category: "Edición de Video",
      duration: "Redes",
      description: "Edición de video promocional para Credit2Max optimizado para redes sociales, con ritmo dinámico y enfoque visual de alto impacto.",
      video: "assets/videos/video-credit2max.mp4",
      preview: "",
      link: "#"
    },
    {
      id: "video-02",
      title: "Ameriglobal — Etapa Productiva",
      category: "Reel Corporativo",
      duration: "0:22",
      description: "Video vertical de reclutamiento para Ameriglobal SAS con cortes dinámicos en oficina, subtítulos sincronizados de alto contraste y cierre institucional animado.",
      video: "assets/videos/video-ameriglobal-talento.mp4",
      preview: "",
      link: "#"
    },
    {
      id: "video-03",
      title: "Credit2Max — Puntaje de Crédito",
      category: "Reel Educativo",
      duration: "0:19",
      description: "Cápsula educativa para redes sociales con tipografía animada estilo typewriter, material de apoyo corporativo y llamado a la acción para asesoría crediticia.",
      video: "assets/videos/video-credit2max-puntaje.mp4",
      preview: "",
      link: "#"
    },
    {
      id: "video-04",
      title: "Credit2Max — Crédito 750 Aprobado",
      category: "Reel Viral / Meme",
      duration: "0:14",
      description: "Pieza de alto enganche para Instagram Reels y TikTok que combina humor cinematográfico con el beneficio de alcanzar un puntaje de crédito aprobado.",
      video: "assets/videos/video-credit2max-viral.mp4",
      preview: "",
      link: "#"
    },
    {
      id: "video-05",
      title: "Credit2Max — Tipografía Cinética",
      category: "Kinetic Typography",
      duration: "0:37",
      description: "Edición rítmica basada en tipografía cinética en alto contraste rojo y blanco sobre fondos bokeh, concientizando sobre el impacto de las deudas en el historial crediticio.",
      video: "assets/videos/video-credit2max-kinetico.mp4",
      preview: "",
      link: "#"
    }
  ],

  // 5. SECCIÓN ANIMACIONES (Fondo oscuro, carrusel horizontal independiente)
  animationProjects: [
    {
      id: "anim-01",
      title: "NØCTURNA® Logo Reveal",
      category: "Animaciones & Motion Branding",
      tool: "Motion Graphics / After Effects",
      description: "Animación de identidad y revelación del logo de NØCTURNA® con estética urbana underground, ritmo visual y efectos de impacto.",
      video: "assets/videos/Animacion NOC.mp4",
      preview: "",
      link: "#"
    },
    {
      id: "anim-02",
      title: "Ameriglobal",
      category: "Animaciones & Motion Graphics",
      tool: "Motion Graphics / After Effects",
      description: "Animación de identidad corporativa y gráficos en movimiento para Ameriglobal con ritmo dinámico y transiciones fluidas.",
      video: "assets/videos/Ameriglobal.mp4",
      preview: "",
      link: "#"
    },
    {
      id: "anim-03",
      title: "Comfama Empleo",
      category: "Animaciones & Storytelling",
      tool: "Animación 2D / After Effects",
      description: "Pieza audiovisual animada para campaña de empleo de Comfama con narrativa visual clara y personajes estilizados.",
      video: "assets/videos/Comfama Empleo.mp4",
      preview: "",
      link: "#"
    },
    {
      id: "anim-04",
      title: "Credit2Max",
      category: "Animaciones & Branding",
      tool: "Motion Branding",
      description: "Animación publicitaria y presentación visual de marca para Credit2Max con énfasis en microinteracciones y dinamismo.",
      video: "assets/videos/Credit2Max.mp4",
      preview: "",
      link: "#"
    },
    {
      id: "anim-05",
      title: "Conexión Senior",
      category: "Animaciones & Motion Graphics",
      tool: "Animación 2D / After Effects",
      description: "Pieza audiovisual animada para Conexión Senior con narrativa clara, transiciones fluidas y diseño enfocado en cercanía y comunicación efectiva.",
      video: "assets/videos/ConexionSenior.mp4",
      preview: "",
      link: "#"
    },
    {
      id: "anim-06",
      title: "ParShift Studio",
      category: "Animaciones & Motion Graphics",
      tool: "Tipografía Cinética / After Effects",
      description: "Reel promocional y de presentación de identidad para ParShift Studio. Animación en formato vertical con tipografía cinética rítmica, paleta cromática de alto impacto y animación de marca.",
      video: "assets/videos/Rell ParShif.mp4",
      preview: "",
      link: "#"
    }
  ],

  // 6. SECCIÓN MAQUETACIÓN WEB (Fondo oscuro, ritmo alternado con botones funcionales)
  webProjects: [
    {
      id: "web-01",
      title: "NØCTURNA®\nStreetwear",
      subtitle: "E-Commerce & Brand Experience",
      description: "NØCTURNA® es una marca de streetwear que fusiona moda, música y cultura urbana. Inspirada en el universo underground, crea prendas y piezas gráficas para quienes encuentran en la autenticidad y la expresión individual su propia identidad.\n\nCULTURE AFTER DARK.",
      preview: "assets/images/posters/poster-nocturna.jpg",
      buttonText: "Visitar sitio web",
      align: "image-left",
      link: "https://nocturna-ruby.vercel.app/"
    },
    {
      id: "web-02",
      title: "SONORA LAB — ¿A qué suena lo que sientes?",
      subtitle: "Diseño UX/UI · Diseño web · Identidad visual · Experiencia interactiva",
      description: "Sonora Lab es una propuesta digital desarrollada en colaboración conceptual con Filarmed (Filarmónica de Medellín), cuyo propósito es acercar la música clásica y sinfónica a niños y adolescentes mediante experiencias interactivas que conectan la música con las emociones.\n\nA través del diseño de una plataforma web dinámica y visualmente atractiva, se busca transformar la percepción tradicional de la música clásica, convirtiéndola en una experiencia accesible, cercana y estimulante para las nuevas generaciones.\n\nEl proyecto integra exploración musical, contenido interactivo y recursos audiovisuales en una experiencia digital que invita a descubrir, sentir y experimentar la música desde una perspectiva diferente.",
      preview: "images/LogoSonora.svg",
      previewContain: true,
      buttonText: "Visitar sitio web",
      align: "text-left",
      link: "https://sonoralab.vercel.app"
    },
    {
      id: "web-03",
      title: "DEL PANA\nBarbería",
      subtitle: "Diseño UX/UI · Maquetación Web · Branding Premium",
      description: "Sitio web oficial de DEL PANA, una barbería que combina estilo, carácter y tradición con una visión moderna y premium del cuidado masculino. Inspirada en la cercanía y autenticidad de la cultura venezolana, ofrece una experiencia digital elegante donde la identidad de marca, los servicios y la atención al detalle se conectan para estar siempre donde el pana.",
      preview: "images/Logo-mockup.jpg",
      buttonText: "Visitar sitio web",
      align: "image-left",
      link: "https://del-pana.vercel.app/"
    },
    {
      id: "web-04",
      title: "URRAN FUEL — Rinde Más, Muévete Mejor",
      subtitle: "Diseño UX/UI · Maquetación Web · E-Commerce Deportivo",
      description: "URRAN FUEL es una plataforma e-commerce de nutrición deportiva y suplementación de alto rendimiento orientada a atletas y deportistas de alto nivel. La arquitectura visual presenta un diseño dinámico en dark mode con acentos verde volt neón y transiciones a bloques clínicos claros que transmiten pureza, potencia y respaldo científico.\n\nEl sitio cuenta con un catálogo interactivo con selectores de sabores y modales de ficha técnica, la sección destacada de fórmula estrella con métricas por pestañas, carrito lateral («Mi Stack») y un asistente inteligente en dos pasos («Arma tu Stack») que calcula packs personalizados con descuento automático en tiempo real. Una interfaz moderna, completamente responsive y concebida para maximizar la conversión.",
      preview: "images/Logo urran.png",
      previewContain: true,
      buttonText: "Visitar sitio web",
      align: "text-left",
      link: "https://urran-fuel.vercel.app/"
    }
  ],

  // 6.5. SECCIÓN FOTOGRAFÍA (Fotografías tomadas por Angel Rodríguez)
  // Agrega tus archivos en images/fotografias/ y actualiza la ruta en "image"
  photography: [
    {
      id: "photo-01",
      title: "Fotografía 01",
      category: "Fotografía",
      image: ""
    },
    {
      id: "photo-02",
      title: "Fotografía 02",
      category: "Fotografía",
      image: ""
    },
    {
      id: "photo-03",
      title: "Fotografía 03",
      category: "Fotografía",
      image: ""
    },
    {
      id: "photo-04",
      title: "Fotografía 04",
      category: "Fotografía",
      image: ""
    },
    {
      id: "photo-05",
      title: "Fotografía 05",
      category: "Fotografía",
      image: ""
    },
    {
      id: "photo-06",
      title: "Fotografía 06",
      category: "Fotografía",
      image: ""
    }
  ],

  // 7. FINAL / CTA
  cta: {
    title: "¿Tienes una idea?\nHagámosla realidad",
    buttonWorkTogether: "Trabajemos juntos",
    buttonBackCv: "Volver a la hoja de vida"
  }
};

// Exportar para compatibilidad
if (typeof module !== "undefined" && module.exports) {
  module.exports = PORTFOLIO_PAGE_DATA;
}

if (typeof window !== 'undefined') window.PORTFOLIO_PAGE_DATA = PORTFOLIO_PAGE_DATA;
