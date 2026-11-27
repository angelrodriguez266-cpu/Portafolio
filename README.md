# Portafolio & Hoja de Vida Digital — Angel Antonio Rodríguez Urbina

Sitio web profesional modular y de alta fidelidad que consta de **dos vistas complementarias e independientes**:

1. **Hoja de Vida Digital (`index.html`):** Presentación personal, perfil profesional, resumen de proyectos destacados, habilidades de software, formación académica en contraste editorial (Estudios) con birrete 3D, experiencia laboral y contacto funcional.
2. **Página de Portafolio Completo (`portafolio.html` / `/portafolio`):** Vista dedicada exclusivamente a la exhibición de trabajos, construida con la dirección de arte y composición de la referencia *Portafolio.png*:
   - Hero con título editorial *Portafolio* en tipografía display cursiva y wireframe vertical de fotografía.
   - **Sección Logos:** Bloques con foto ovalada + descripción y grilla de 3 imágenes arriba + 1 imagen horizontal ancha abajo (ritmo alternado).
   - **Sección Redes:** Ritmo alternado continuo de 3 bloques `[Texto][Foto]`, `[Foto][Texto]`, `[Texto][Foto]`.
   - **Sección Edición de Video:** Transición a fondo oscuro con carrusel horizontal interactivo de tarjetas verticales de video.
   - **Sección Animaciones:** Carrusel horizontal independiente para proyectos de motion graphics y animación.
   - **Sección Maquetación Web:** 3 bloques alternados con mockups web, textos explicativos y botones funcionales *«Ver proyecto»*.
   - **Llamado a la Acción y Retorno:** Botones *«Trabajemos juntos»* (vuelve a la sección de contacto de la página principal) y *«Volver a la hoja de vida»*.

---

## 🧭 Navegación entre Páginas

- En **`index.html`**:
  - El botón **«Ver Proyectos»** (en la sección de Proyectos y en el CTA) y el enlace **«Proyectos»** del Navbar dirigen hacia **`portafolio.html`**.
- En **`portafolio.html`**:
  - El enlace **«Home»** del Navbar y el botón **«Volver a la hoja de vida»** devuelven fluidamente al inicio de la Hoja de Vida.
  - Los enlaces como **«Acerca de mí»**, **«Experiencia»** y **«Contacto»** enlazan de vuelta a sus respectivas secciones ancla de la página principal (`index.html#acerca`, `index.html#experiencia`, `index.html#contacto`).

---

## 📁 Estructura del Proyecto

```text
portfolio-angel-rodriguez/
├── index.html                   # Página 1: Hoja de Vida Digital (Diseño original intacto)
├── portafolio.html              # Página 2: Portafolio Completo (Inspirado en Portafolio.png)
├── portafolio/
│   └── index.html               # Soporte directo para routing web (/portafolio)
├── css/
│   ├── style.css                # Sistema de diseño, paleta cromática e iluminación
│   ├── animations.css           # Microinteracciones, scroll reveal y flotación
│   ├── responsive.css           # Reglas responsive globales
│   └── portfolio.css            # Estilos específicos de la vista Portafolio
├── js/
│   ├── data.js                  # Datos de la Hoja de Vida (Perfil, Educación, Experiencia)
│   ├── components.js            # Componentes dinámicos de la Hoja de Vida
│   ├── main.js                  # Lógica de la Hoja de Vida
│   ├── portfolio-data.js        # DATOS EDITABLES DEL PORTAFOLIO (Logos, Redes, Video, Web...)
│   └── portfolio.js             # Lógica y carruseles independientes del Portafolio
└── assets/
    └── images/                  # Gráficos vectoriales e ilustraciones 3D
```

---

## ✏️ Cómo Editar y Añadir Proyectos al Portafolio

Toda la información del Portafolio está centralizada en **`js/portfolio-data.js`**. Puedes reemplazar los placeholders por tus trabajos reales modificando este archivo:

- `projectsLogos`: Modifica títulos, descripciones e imágenes de tus identidades visuales.
- `projectsSocial`: Agrega piezas y campañas para redes sociales.
- `videoProjects`: Administra tus reels y proyectos audiovisuales (controlados por el carrusel de video).
- `animationProjects`: Agrega tus animaciones y piezas de motion graphics (controlados por su propio carrusel).
- `webProjects`: Configura tus proyectos web, descripciones y enlaces finales hacia sitios web externos o Behance.
