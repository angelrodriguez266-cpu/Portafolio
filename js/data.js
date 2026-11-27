/**
 * ====================================================================
 * PORTAFOLIO Y HOJA DE VIDA DIGITAL - DATOS EDITABLES
 * Angel Antonio Rodríguez Urbina | Diseñador Gráfico
 * ====================================================================
 * Puedes modificar fácilmente cualquier dato, añadir proyectos,
 * cambiar imágenes, enlaces de contacto y textos desde este archivo.
 */

const PORTFOLIO_DATA = {
  // INFORMACIÓN GENERAL Y HERO
  profile: {
    fullName: "Angel Antonio\nRodríguez\nUrbina",
    roleTitle: "Diseñador Gráfico | Branding",
    specialties: "Identidad Visual · Diseño Digital · Maquetación Web",
    heroPhoto: {
      src: "images/fotohojadevida.jpeg", // Primera foto de la hoja de vida
      alt: "Fotografía de perfil de Angel Antonio Rodríguez Urbina"
    },
    aboutPhoto: {
      src: "images/fotohojadevida2.jpeg", // Segunda foto (se mostrará tan pronto agregues el archivo)
      alt: "Retrato de Angel Antonio Rodríguez Urbina"
    },
    aboutMe: {
      label: "Acerca de mí",
      heading: "¿Quién soy?",
      bio: "Soy diseñador gráfico enfocado en la creación de identidades visuales, contenido digital y experiencias visuales. Me interesa transformar ideas en soluciones gráficas claras, funcionales y atractivas, combinando creatividad, estrategia y comunicación."
    }
  },

  // SECCIÓN PROYECTOS (Cuadrícula 2x2 en desktop)
  projects: [
    {
      id: "proj-01",
      number: "01",
      title: "NØCTURNA®",
      subtitle: "Streetwear & Cultura Underground",
      category: "Branding & Streetwear",
      description: "NØCTURNA® es una marca de streetwear que fusiona moda, música y cultura urbana. Inspirada en el universo underground, crea prendas y piezas gráficas para quienes encuentran en la autenticidad y la expresión individual su propia identidad.\n\nCULTURE AFTER DARK.",
      image: "images/mockuplogo.jpg",
      colorAccent: "#FF0033",
      tags: ["Branding", "Streetwear", "Identidad Visual", "Dirección de Arte"],
      year: "2026",
      portfolioLink: "portafolio.html#logos",
      externalLink: "https://nocturna-ruby.vercel.app/",
      collageImages: [
        "images/Mockupcamisa.jpg",
        "images/mockuplogo.jpg",
        "images/Mood.jpg",
        "images/Post-1.jpg",
        "images/Post-2.jpg"
      ]
    },
    {
      id: "proj-02",
      number: "02",
      title: "Credit2Max",
      subtitle: "Gestión de Redes Sociales & Contenido",
      category: "Diseño digital & Redes",
      description: "Estrategia y creación de contenido para redes sociales, enfocada en fortalecer la identidad de marca, aumentar la visibilidad y conectar con la audiencia mediante publicaciones, carruseles e historias con contenido educativo y promocional.",
      image: "images/logocredit.png",
      colorAccent: "#00A9C7",
      tags: ["Redes Sociales", "Contenido Digital", "Motion", "Estrategia"],
      year: "2026",
      portfolioLink: "portafolio.html#redes",
      collageImages: [
        "images/post1.jpg",
        "images/post2.jpg",
        "images/postprecios.jpg",
        "images/psothalloween.jpg",
        "images/historia1.jpg"
      ]
    },
    {
      id: "proj-03",
      number: "03",
      title: "DEL PANA",
      subtitle: "Barbería & Cuidado Masculino Premium",
      category: "Branding & Identidad Visual",
      description: "DEL PANA es una barbería que combina estilo, carácter y tradición con una visión moderna y premium del cuidado masculino. Inspirada en la cercanía y autenticidad de la cultura venezolana, busca ofrecer mucho más que un buen corte: una experiencia donde la confianza, la atención al detalle y la personalidad se encuentran.\n\nUn espacio para sentirse cómodo, cuidar la imagen y estar siempre donde el pana.",
      image: "images/Logo-mockup.jpg",
      colorAccent: "#D4AF37",
      tags: ["Branding", "Identidad Visual", "Dirección de Arte", "Diseño Web"],
      year: "2026",
      portfolioLink: "portafolio.html#logos",
      externalLink: "https://del-pana.vercel.app/",
      collageImages: [
        "images/Logo-mockup.jpg",
        "images/Del-Pana-Mood.jpg",
        "images/Barbero-uniforme-con-logo.jpg",
        "images/Corte-clásico-en-barbería-de-lujo.jpg",
        "images/Poster-cliente.jpg",
        "images/Retrato-cinematográfico-en-la-barbería.jpg",
        "images/Tarjetas-de-presentacion.jpg"
      ]
    },
    {
      id: "proj-04",
      number: "04",
      title: "SONORA LAB",
      subtitle: "Diseño UX/UI & Experiencia Musical",
      category: "Diseño UX/UI · Web",
      description: "Propuesta digital desarrollada en colaboración conceptual con Filarmed (Filarmónica de Medellín), cuyo propósito es acercar la música clásica y sinfónica a niños y jóvenes mediante experiencias interactivas que conectan la música con las emociones.\n\nA través del diseño de una plataforma dinámica, lúdica y visualmente atractiva, transforma la percepción de la música sinfónica invitando a descubrir, sentir y experimentar el sonido desde una perspectiva innovadora.",
      image: "images/LogoSonora.svg",
      isLogoHero: true,
      colorAccent: "#F9CC3A",
      tags: ["Diseño UX/UI", "Diseño Web", "Identidad Visual", "Interactividad"],
      year: "2026",
      portfolioLink: "portafolio.html#web",
      externalLink: "https://sonoralab.vercel.app"
    }
  ],

  // SECCIÓN HABILIDADES (Carrusel horizontal)
  skills: [
    {
      id: "ai",
      name: "Adobe Illustrator",
      level: "Avanzado",
      badgeText: "Ai",
      category: "Software",
      iconType: "ai"
    },
    {
      id: "ps",
      name: "Adobe Photoshop",
      level: "Avanzado",
      badgeText: "Ps",
      category: "Software",
      iconType: "ps"
    },
    {
      id: "ae",
      name: "Adobe After Effects",
      level: "Intermedio",
      badgeText: "Ae",
      category: "Motion",
      iconType: "ae"
    },
    {
      id: "web",
      name: "Maquetación Web",
      level: "Intermedio",
      badgeText: "Web",
      category: "Desarrollo",
      iconType: "web"
    },
    {
      id: "figma",
      name: "Figma",
      level: "Avanzado",
      badgeText: "Fg",
      category: "UI / Prototipado",
      iconType: "figma"
    },
    {
      id: "canva",
      name: "Canva",
      level: "Avanzado",
      badgeText: "Cv",
      category: "Diseño Rápido",
      iconType: "canva"
    },
    {
      id: "branding",
      name: "Branding",
      level: "Avanzado",
      badgeText: "Br",
      category: "Estrategia",
      iconType: "branding"
    },
    {
      id: "ui",
      name: "Diseño UI",
      level: "Intermedio",
      badgeText: "UI",
      category: "Digital",
      iconType: "ui"
    }
  ],

  // SECCIÓN ESTUDIOS (Fondo claro de contraste)
  education: [
    {
      title: "Profesional en gestión de diseño gráfico",
      institution: "Institución Universitaria Pascual Bravo",
      period: "2026 - Actualmente",
      description: "Formación superior enfocada en liderazgo de proyectos de diseño, gestión estratégica de marca y desarrollo integral de soluciones visuales."
    },
    {
      title: "Gerencia en marketing digital",
      institution: "Institución Universitaria Pascual Bravo",
      period: "2024",
      description: "Especialización en análisis de audiencias, posicionamiento de marcas en entornos digitales y planeación estratégica de contenidos."
    },
    {
      title: "Tecnología en gestión de diseño gráfico",
      institution: "Institución Universitaria Pascual Bravo",
      period: "2021 - 2024",
      description: "Fundamentos sólidos de composición, teoría del color, comunicación visual, tipografía y producción de piezas gráficas multiformato."
    },
    {
      title: "Énfasis en inglés",
      institution: "Institución Educativa",
      period: "2020 - 2021",
      description: "Profundización en competencias comunicativas y comprensión lectora orientada a entornos globales y colaborativos."
    },
    {
      title: "Curso de inglés - Nivel B1",
      institution: "The National Academy",
      period: "2015 - 2017",
      description: "Formación orientada a comunicación profesional fluida, terminología de diseño e interacción con clientes internacionales."
    }
  ],

  // SECCIÓN EXPERIENCIA (Carrusel tarjetas claras)
  experience: [
    {
      id: "exp-1",
      company: "Saer Online",
      role: "Diseñador gráfico",
      period: "2022 - 2023",
      initials: "SO",
      description: "Durante mi experiencia en Saer Online, participé en el desarrollo y mantenimiento de la identidad visual de la marca, trabajando en la creación de contenidos gráficos y la gestión de sus canales digitales. Mi labor estuvo enfocada en construir una comunicación visual coherente, atractiva y alineada con las necesidades de la empresa y su público objetivo.\n\nEntre mis responsabilidades se encontraba el diseño de piezas gráficas para redes sociales, la adaptación de contenidos a diferentes formatos digitales y el desarrollo de propuestas visuales que permitieran comunicar los servicios, productos y mensajes de la marca de manera efectiva. También participé en la organización y gestión de publicaciones, procurando mantener una línea gráfica consistente y una presencia digital activa.\n\nEsta experiencia me permitió fortalecer mis habilidades en diseño de comunicación, construcción de identidad visual, creación de contenido digital y gestión de redes sociales, comprendiendo la importancia de integrar el diseño gráfico con los objetivos de comunicación y posicionamiento de una marca."
    },
    {
      id: "exp-2",
      company: "Comfama",
      role: "Practicante de diseño",
      period: "2024",
      initials: "CF",
      description: "Durante mi vinculación con Comfama, brindé apoyo al equipo en diferentes procesos de diseño gráfico y comunicación visual, participando en la producción de recursos gráficos y audiovisuales para sus canales de comunicación. Mi trabajo estuvo orientado a desarrollar piezas que respondieran a las necesidades de comunicación de la organización, manteniendo coherencia con sus lineamientos visuales y su identidad de marca.\n\nDentro de mis actividades principales se encontraba el diseño y adaptación de piezas gráficas para redes sociales, la edición de videos para contenidos digitales, la elaboración de presentaciones y el apoyo en la actualización y evolución de la línea gráfica de marca. También participé en la adaptación visual de campañas publicitarias, trabajando con diferentes formatos y necesidades comunicativas.\n\nEsta experiencia me permitió acercarme a dinámicas de trabajo colaborativo, comprender los procesos de comunicación visual de una organización de gran alcance y fortalecer mi capacidad para desarrollar soluciones gráficas versátiles, adaptables y alineadas con sistemas de identidad establecidos."
    },
    {
      id: "exp-3",
      company: "Freelancer",
      role: "Diseñador gráfico",
      period: "2024 - 2025",
      initials: "FL",
      description: "Como diseñador gráfico independiente, he desarrollado proyectos para diferentes necesidades de comunicación e identidad visual, acompañando procesos creativos desde la conceptualización de ideas hasta la elaboración de soluciones gráficas y digitales. Mi trabajo se centra en comprender las necesidades de cada proyecto, interpretar su esencia y transformarla en propuestas visuales funcionales, coherentes y con personalidad propia.\n\nMi experiencia abarca el diseño de logotipos, creación de identidad corporativa, desarrollo de branding, diseño de piezas para redes sociales, creación de portadas musicales y miniaturas para YouTube. También he trabajado en edición y animación de video, diseño de presentaciones y desarrollo de estrategias de comunicación visual.\n\nCada proyecto representa una oportunidad para explorar diferentes lenguajes gráficos, experimentar con recursos visuales y construir propuestas que respondan a objetivos específicos. Este trabajo independiente me ha permitido desarrollar autonomía creativa, capacidad de adaptación, pensamiento conceptual y habilidades para gestionar proyectos de diseño desde la interpretación del brief hasta la entrega de las piezas finales."
    },
    {
      id: "exp-4",
      company: "Global Link",
      role: "Diseñador gráfico",
      period: "2025 - Actualmente",
      initials: "GL",
      description: "Desarrollo de piezas visuales, diseño publicitario y soluciones gráficas estratégicas para canales digitales y corporativos."
    }
  ],

  // SECCIÓN CONTACTO Y REDES
  contact: {
    email: "angelrodriguezurbina@gmail.com",
    whatsapp: {
      number: "+57 3234913672",
      raw: "573234913672",
      message: "Hola Angel, vi tu portafolio y me gustaría hablar de un proyecto."
    },
    instagram: {
      handle: "@Angel_r03",
      url: "https://www.instagram.com/angel_r03/"
    }
  },

  // FOOTER
  footer: {
    copyright: "© Copyright 2026 Angel Antonio Rodríguez Urbina. Todos los derechos reservados."
  }
};

// Exportar globalmente para que funcione tanto en vanilla script como en módulos
if (typeof module !== "undefined" && module.exports) {
  module.exports = PORTFOLIO_DATA;
}

if (typeof window !== 'undefined') window.PORTFOLIO_DATA = PORTFOLIO_DATA;
