-- ============================================================================
-- PORTAFOLIO & HOJA DE VIDA DIGITAL — ANGEL ANTONIO RODRÍGUEZ URBINA
-- ARQUITECTURA COMPLETA EN SUPABASE (PostgreSQL + Storage + RLS + Seed Data)
-- ============================================================================
-- Instrucciones:
-- 1. Abre tu proyecto en https://supabase.com/dashboard
-- 2. Ve a "SQL Editor" -> "New query"
-- 3. Pega TODO este archivo y haz clic en "Run"
-- (Este script es 100% idempotente: puedes ejecutarlo varias veces de forma segura)
-- ============================================================================

-- 1. EXTENSIONES Y FUNCIÓN AUTOMÁTICA DE UPDATED_AT
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 2. TABLAS NORMALIZADAS PARA TODAS LAS SECCIONES DEL SITIO
-- ============================================================================

-- 2.1 CONFIGURACIÓN GLOBAL, PERFIL, HERO, SOBRE MÍ, CONTACTO Y CV DESCARGABLE
CREATE TABLE IF NOT EXISTS public.site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  -- Pantalla de Bienvenida (Intro 100vh)
  intro_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  intro_badge TEXT NOT NULL DEFAULT 'Hoja de Vida & Portafolio',
  intro_title TEXT NOT NULL DEFAULT E'Angel Antonio\nRodríguez Urbina',
  intro_role TEXT NOT NULL DEFAULT 'Diseñador Gráfico | Branding',
  intro_subtitle TEXT NOT NULL DEFAULT 'Transformando ideas en identidades visuales, experiencias digitales y soluciones gráficas con propósito.',
  intro_button_text TEXT NOT NULL DEFAULT 'Empezar',
  -- Marca y Hero Principal (Hoja de Vida)
  brand_name TEXT NOT NULL DEFAULT 'Angel Rodríguez',
  full_name TEXT NOT NULL DEFAULT E'Angel Antonio\nRodríguez\nUrbina',
  role_title TEXT NOT NULL DEFAULT 'Diseñador Gráfico | Branding',
  specialties TEXT NOT NULL DEFAULT 'Identidad Visual · Diseño Digital · Maquetación Web',
  hero_photo_url TEXT DEFAULT 'images/fotohojadevida.jpeg',
  hero_photo_alt TEXT DEFAULT 'Fotografía de perfil de Angel Antonio Rodríguez Urbina',
  -- Archivo descargable de Hoja de Vida (PDF en bucket "documents")
  cv_pdf_url TEXT DEFAULT '',
  cv_button_text TEXT NOT NULL DEFAULT 'Descargar CV',
  -- Sección Acerca de mí
  about_label TEXT NOT NULL DEFAULT 'Acerca de mí',
  about_heading TEXT NOT NULL DEFAULT '¿Quién soy?',
  about_bio TEXT NOT NULL DEFAULT 'Soy diseñador gráfico enfocado en la creación de identidades visuales, contenido digital y experiencias visuales. Me interesa transformar ideas en soluciones gráficas claras, funcionales y atractivas, combinando creatividad, estrategia y comunicación.',
  about_photo_url TEXT DEFAULT 'images/fotohojadevida2.jpeg',
  about_photo_alt TEXT DEFAULT 'Retrato de Angel Antonio Rodríguez Urbina',
  -- Hero de Portafolio Completo y Textos Introductorios
  portfolio_hero_title TEXT NOT NULL DEFAULT 'Portafolio',
  portfolio_hero_subtitle TEXT DEFAULT 'Selección de proyectos de diseño gráfico, identidad visual, contenido digital y desarrollo.',
  portfolio_hero_photo_url TEXT DEFAULT 'images/fotoportafolio.jpeg',
  posters_badge TEXT DEFAULT 'Formato 50 × 70 cm · Proporción 5:7',
  posters_intro TEXT DEFAULT 'Colección de pósteres que fusiona música, anime y cultura urbana mediante una estética underground. A través de collages, texturas desgastadas, colores intensos y tipografías experimentales, cada pieza expresa la identidad y actitud de sus protagonistas con un estilo visual único.',
  photography_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  photography_badge TEXT DEFAULT 'Archivo Visual · Captura Original',
  photography_intro TEXT DEFAULT 'Selección de fotografías originales capturadas por mí, explorando luz, composición, narrativa urbana y retratos con una mirada estética personal.',
  -- Llamados a la Acción (CTA) y Footer
  home_cta_title TEXT NOT NULL DEFAULT E'¿Tienes una idea?\nHagámosla real',
  portfolio_cta_title TEXT NOT NULL DEFAULT E'¿Tienes una idea?\nHagámosla realidad',
  footer_copyright TEXT NOT NULL DEFAULT '© Copyright 2026 Angel Antonio Rodríguez Urbina. Todos los derechos reservados.',
  -- Contacto y Enlaces Sociales
  contact_email TEXT NOT NULL DEFAULT 'angelrodriguezurbina@gmail.com',
  whatsapp_number TEXT NOT NULL DEFAULT '+57 3234913672',
  whatsapp_raw TEXT NOT NULL DEFAULT '573234913672',
  whatsapp_message TEXT NOT NULL DEFAULT 'Hola Angel, vi tu portafolio y me gustaría hablar de un proyecto.',
  instagram_handle TEXT NOT NULL DEFAULT '@Angel_r03',
  instagram_url TEXT NOT NULL DEFAULT 'https://www.instagram.com/angel_r03/',
  linkedin_handle TEXT DEFAULT '',
  linkedin_url TEXT DEFAULT '',
  behance_handle TEXT DEFAULT '',
  behance_url TEXT DEFAULT '',
  -- Control de estado
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migración idempotente para bases ya creadas
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS photography_enabled BOOLEAN NOT NULL DEFAULT TRUE;

-- 2.2 PROYECTOS DESTACADOS EN HOME (Cuadrícula principal + modal con collage)
CREATE TABLE IF NOT EXISTS public.featured_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  category TEXT DEFAULT '',
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  is_logo_hero BOOLEAN NOT NULL DEFAULT FALSE,
  color_accent TEXT DEFAULT '#5B1FE8',
  tags TEXT[] NOT NULL DEFAULT '{}',
  year TEXT DEFAULT '2026',
  portfolio_link TEXT DEFAULT 'portafolio.html',
  external_link TEXT DEFAULT '',
  collage_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.3 HABILIDADES Y HERRAMIENTAS (Carrusel en Home)
CREATE TABLE IF NOT EXISTS public.skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'Avanzado',
  badge_text TEXT NOT NULL DEFAULT 'Sk',
  category TEXT DEFAULT 'Software',
  icon_type TEXT NOT NULL DEFAULT 'branding',
  icon_url TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.4 EDUCACIÓN Y ESTUDIOS (Sección clara en Home)
CREATE TABLE IF NOT EXISTS public.education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  period TEXT NOT NULL,
  description TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.5 EXPERIENCIA LABORAL (Tarjetas + modal de descripción completa en Home)
CREATE TABLE IF NOT EXISTS public.experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  period TEXT NOT NULL,
  initials TEXT DEFAULT '',
  logo_url TEXT DEFAULT '',
  description TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.6 PORTAFOLIO — SECCIÓN LOGOS E IDENTIDAD VISUAL (Mosaicos completos)
CREATE TABLE IF NOT EXISTS public.portfolio_logos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  description TEXT DEFAULT '',
  main_image_url TEXT DEFAULT '',
  external_link TEXT DEFAULT '',
  mosaic JSONB NOT NULL DEFAULT '{}'::jsonb,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.7 PORTAFOLIO — SECCIÓN REDES SOCIALES (Bloques editoriales + galerías)
CREATE TABLE IF NOT EXISTS public.portfolio_social (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  logo_contain BOOLEAN NOT NULL DEFAULT FALSE,
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  external_link TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.8 PORTAFOLIO — SECCIÓN POSTERS (Formato 50 x 70 cm / Proporción 5:7)
CREATE TABLE IF NOT EXISTS public.portfolio_posters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  dimensions TEXT DEFAULT '50 × 70 cm',
  format TEXT DEFAULT 'B2 Estándar (500 × 700 mm)',
  year TEXT DEFAULT '2026',
  category TEXT DEFAULT 'Diseño Editorial',
  description TEXT DEFAULT '',
  image_url TEXT NOT NULL,
  accent_color TEXT DEFAULT '#FF0033',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.9 PORTAFOLIO — SECCIÓN EDICIÓN DE VIDEO (Carrusel vertical)
CREATE TABLE IF NOT EXISTS public.portfolio_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Edición de Video',
  duration TEXT DEFAULT 'Redes',
  description TEXT DEFAULT '',
  video_url TEXT NOT NULL,
  preview_url TEXT DEFAULT '',
  external_link TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.10 PORTAFOLIO — SECCIÓN ANIMACIONES & MOTION GRAPHICS
CREATE TABLE IF NOT EXISTS public.portfolio_animations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Animaciones & Motion Graphics',
  tool TEXT DEFAULT 'After Effects',
  description TEXT DEFAULT '',
  video_url TEXT NOT NULL,
  preview_url TEXT DEFAULT '',
  external_link TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.11 PORTAFOLIO — SECCIÓN MAQUETACIÓN WEB
CREATE TABLE IF NOT EXISTS public.portfolio_web (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  description TEXT DEFAULT '',
  preview_url TEXT DEFAULT '',
  preview_contain BOOLEAN NOT NULL DEFAULT FALSE,
  button_text TEXT DEFAULT 'Visitar sitio web',
  external_link TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2.12 PORTAFOLIO — SECCIÓN FOTOGRAFÍA ORIGINAL
CREATE TABLE IF NOT EXISTS public.portfolio_photography (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT DEFAULT 'Fotografía',
  description TEXT DEFAULT '',
  image_url TEXT DEFAULT '',
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. ÍNDICES DE RENDIMIENTO Y TRIGGERS UPDATED_AT
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_featured_projects_order ON public.featured_projects (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_skills_order ON public.skills (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_education_order ON public.education (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_experiences_order ON public.experiences (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_portfolio_logos_order ON public.portfolio_logos (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_portfolio_social_order ON public.portfolio_social (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_portfolio_posters_order ON public.portfolio_posters (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_portfolio_videos_order ON public.portfolio_videos (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_portfolio_animations_order ON public.portfolio_animations (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_portfolio_web_order ON public.portfolio_web (is_published, display_order);
CREATE INDEX IF NOT EXISTS idx_portfolio_photography_order ON public.portfolio_photography (is_published, display_order);

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'site_settings', 'featured_projects', 'skills', 'education', 'experiences',
    'portfolio_logos', 'portfolio_social', 'portfolio_posters',
    'portfolio_videos', 'portfolio_animations', 'portfolio_web', 'portfolio_photography'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END;
$$;

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) ESTRICTO EN TODAS LAS TABLAS
-- Lectura pública SOLO de registros publicados (el admin autenticado ve borradores).
-- Escritura (INSERT, UPDATE, DELETE) exclusiva para el administrador autenticado.
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'site_settings', 'featured_projects', 'skills', 'education', 'experiences',
    'portfolio_logos', 'portfolio_social', 'portfolio_posters',
    'portfolio_videos', 'portfolio_animations', 'portfolio_web', 'portfolio_photography'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);

    EXECUTE format('DROP POLICY IF EXISTS "Public read published %I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Public read published %I" ON public.%I FOR SELECT USING (is_published = TRUE OR auth.uid() IS NOT NULL);',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS "Admin insert %I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Admin insert %I" ON public.%I FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL);',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS "Admin update %I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Admin update %I" ON public.%I FOR UPDATE TO authenticated USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);',
      tbl, tbl
    );

    EXECUTE format('DROP POLICY IF EXISTS "Admin delete %I" ON public.%I;', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "Admin delete %I" ON public.%I FOR DELETE TO authenticated USING (auth.uid() IS NOT NULL);',
      tbl, tbl
    );
  END LOOP;
END;
$$;

-- ============================================================================
-- 5. SUPABASE STORAGE BUCKETS Y POLÍTICAS DE ACCESO
-- - "portfolio-media": imágenes, SVGs y videos de proyectos (hasta 50 MB)
-- - "documents": archivo PDF descargable de Hoja de Vida / CV (hasta 20 MB)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'portfolio-media',
    'portfolio-media',
    TRUE,
    52428800,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'image/svg+xml', 'video/mp4', 'video/webm', 'video/quicktime']
  ),
  (
    'documents',
    'documents',
    TRUE,
    20971520,
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public read portfolio storage" ON storage.objects;
CREATE POLICY "Public read portfolio storage"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('portfolio-media', 'documents'));

DROP POLICY IF EXISTS "Admin upload portfolio storage" ON storage.objects;
CREATE POLICY "Admin upload portfolio storage"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id IN ('portfolio-media', 'documents') AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin update portfolio storage" ON storage.objects;
CREATE POLICY "Admin update portfolio storage"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id IN ('portfolio-media', 'documents') AND auth.uid() IS NOT NULL)
  WITH CHECK (bucket_id IN ('portfolio-media', 'documents') AND auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Admin delete portfolio storage" ON storage.objects;
CREATE POLICY "Admin delete portfolio storage"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id IN ('portfolio-media', 'documents') AND auth.uid() IS NOT NULL);

-- ============================================================================
-- 6. PUBLICACIÓN REALTIME (Para actualización en vivo en el portafolio público)
-- ============================================================================
DO $$
DECLARE
  tbl TEXT;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH tbl IN ARRAY ARRAY[
      'site_settings', 'featured_projects', 'skills', 'education', 'experiences',
      'portfolio_logos', 'portfolio_social', 'portfolio_posters',
      'portfolio_videos', 'portfolio_animations', 'portfolio_web', 'portfolio_photography'
    ]
    LOOP
      IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = tbl
      ) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I;', tbl);
      END IF;
    END LOOP;
  END IF;
END;
$$;

-- ============================================================================
-- 7. DATOS INICIALES (MIGRACIÓN COMPLETA DE TODO EL CONTENIDO ACTUAL)
-- ============================================================================

-- 7.1 Site Settings
INSERT INTO public.site_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

-- 7.2 Proyectos Destacados (Home)
INSERT INTO public.featured_projects (
  id, title, subtitle, category, description, image_url, is_logo_hero,
  color_accent, tags, year, portfolio_link, external_link, collage_images, display_order, is_published
) VALUES
(
  '10000000-0000-4000-8000-000000000001',
  'NØCTURNA®',
  'Streetwear & Cultura Underground',
  'Branding & Streetwear',
  $txt$NØCTURNA® es una marca de streetwear que fusiona moda, música y cultura urbana. Inspirada en el universo underground, crea prendas y piezas gráficas para quienes encuentran en la autenticidad y la expresión individual su propia identidad.

CULTURE AFTER DARK.$txt$,
  'images/mockuplogo.jpg',
  FALSE,
  '#FF0033',
  ARRAY['Branding', 'Streetwear', 'Identidad Visual', 'Dirección de Arte'],
  '2026',
  'portafolio.html#logos',
  'https://nocturna-ruby.vercel.app/',
  '["images/Mockupcamisa.jpg","images/mockuplogo.jpg","images/Mood.jpg","images/Post-1.jpg","images/Post-2.jpg"]'::jsonb,
  1,
  TRUE
),
(
  '10000000-0000-4000-8000-000000000002',
  'Credit2Max',
  'Gestión de Redes Sociales & Contenido',
  'Diseño digital & Redes',
  $txt$Estrategia y creación de contenido para redes sociales, enfocada en fortalecer la identidad de marca, aumentar la visibilidad y conectar con la audiencia mediante publicaciones, carruseles e historias con contenido educativo y promocional.$txt$,
  'images/logocredit.png',
  FALSE,
  '#00A9C7',
  ARRAY['Redes Sociales', 'Contenido Digital', 'Motion', 'Estrategia'],
  '2026',
  'portafolio.html#redes',
  '',
  '["images/post1.jpg","images/post2.jpg","images/postprecios.jpg","images/psothalloween.jpg","images/historia1.jpg"]'::jsonb,
  2,
  TRUE
),
(
  '10000000-0000-4000-8000-000000000003',
  'DEL PANA',
  'Barbería & Cuidado Masculino Premium',
  'Branding & Identidad Visual',
  $txt$DEL PANA es una barbería que combina estilo, carácter y tradición con una visión moderna y premium del cuidado masculino. Inspirada en la cercanía y autenticidad de la cultura venezolana, busca ofrecer mucho más que un buen corte: una experiencia donde la confianza, la atención al detalle y la personalidad se encuentran.

Un espacio para sentirse cómodo, cuidar la imagen y estar siempre donde el pana.$txt$,
  'images/Logo-mockup.jpg',
  FALSE,
  '#D4AF37',
  ARRAY['Branding', 'Identidad Visual', 'Dirección de Arte', 'Diseño Web'],
  '2026',
  'portafolio.html#logos',
  'https://del-pana.vercel.app/',
  '["images/Logo-mockup.jpg","images/Del-Pana-Mood.jpg","images/Barbero-uniforme-con-logo.jpg","images/Corte-clásico-en-barbería-de-lujo.jpg","images/Poster-cliente.jpg","images/Retrato-cinematográfico-en-la-barbería.jpg","images/Tarjetas-de-presentacion.jpg"]'::jsonb,
  3,
  TRUE
),
(
  '10000000-0000-4000-8000-000000000004',
  'SONORA LAB',
  'Diseño UX/UI & Experiencia Musical',
  'Diseño UX/UI · Web',
  $txt$Propuesta digital desarrollada en colaboración conceptual con Filarmed (Filarmónica de Medellín), cuyo propósito es acercar la música clásica y sinfónica a niños y jóvenes mediante experiencias interactivas que conectan la música con las emociones.

A través del diseño de una plataforma dinámica, lúdica y visualmente atractiva, transforma la percepción de la música sinfónica invitando a descubrir, sentir y experimentar el sonido desde una perspectiva innovadora.$txt$,
  'images/LogoSonora.svg',
  TRUE,
  '#F9CC3A',
  ARRAY['Diseño UX/UI', 'Diseño Web', 'Identidad Visual', 'Interactividad'],
  '2026',
  'portafolio.html#web',
  'https://sonoralab.vercel.app',
  '[]'::jsonb,
  4,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 7.3 Habilidades
INSERT INTO public.skills (id, name, level, badge_text, category, icon_type, display_order, is_published) VALUES
('20000000-0000-4000-8000-000000000001', 'Adobe Illustrator', 'Avanzado', 'Ai', 'Software', 'ai', 1, TRUE),
('20000000-0000-4000-8000-000000000002', 'Adobe Photoshop', 'Avanzado', 'Ps', 'Software', 'ps', 2, TRUE),
('20000000-0000-4000-8000-000000000003', 'Adobe After Effects', 'Intermedio', 'Ae', 'Motion', 'ae', 3, TRUE),
('20000000-0000-4000-8000-000000000004', 'Maquetación Web', 'Intermedio', 'Web', 'Desarrollo', 'web', 4, TRUE),
('20000000-0000-4000-8000-000000000005', 'Figma', 'Avanzado', 'Fg', 'UI / Prototipado', 'figma', 5, TRUE),
('20000000-0000-4000-8000-000000000006', 'Canva', 'Avanzado', 'Cv', 'Diseño Rápido', 'canva', 6, TRUE),
('20000000-0000-4000-8000-000000000007', 'Branding', 'Avanzado', 'Br', 'Estrategia', 'branding', 7, TRUE),
('20000000-0000-4000-8000-000000000008', 'Diseño UI', 'Intermedio', 'UI', 'Digital', 'ui', 8, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 7.4 Educación / Estudios
INSERT INTO public.education (id, title, institution, period, description, display_order, is_published) VALUES
('30000000-0000-4000-8000-000000000001', 'Profesional en gestión de diseño gráfico', 'Institución Universitaria Pascual Bravo', '2026 - Actualmente', 'Formación superior enfocada en liderazgo de proyectos de diseño, gestión estratégica de marca y desarrollo integral de soluciones visuales.', 1, TRUE),
('30000000-0000-4000-8000-000000000002', 'Gerencia en marketing digital', 'Institución Universitaria Pascual Bravo', '2024', 'Especialización en análisis de audiencias, posicionamiento de marcas en entornos digitales y planeación estratégica de contenidos.', 2, TRUE),
('30000000-0000-4000-8000-000000000003', 'Tecnología en gestión de diseño gráfico', 'Institución Universitaria Pascual Bravo', '2021 - 2024', 'Fundamentos sólidos de composición, teoría del color, comunicación visual, tipografía y producción de piezas gráficas multiformato.', 3, TRUE),
('30000000-0000-4000-8000-000000000004', 'Énfasis en inglés', 'Institución Educativa', '2020 - 2021', 'Profundización en competencias comunicativas y comprensión lectora orientada a entornos globales y colaborativos.', 4, TRUE),
('30000000-0000-4000-8000-000000000005', 'Curso de inglés - Nivel B1', 'The National Academy', '2015 - 2017', 'Formación orientada a comunicación profesional fluida, terminología de diseño e interacción con clientes internacionales.', 5, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 7.5 Experiencia Laboral
INSERT INTO public.experiences (id, company, role, period, initials, description, display_order, is_published) VALUES
(
  '40000000-0000-4000-8000-000000000001',
  'Saer Online',
  'Diseñador gráfico',
  '2022 - 2023',
  'SO',
  $txt$Durante mi experiencia en Saer Online, participé en el desarrollo y mantenimiento de la identidad visual de la marca, trabajando en la creación de contenidos gráficos y la gestión de sus canales digitales. Mi labor estuvo enfocada en construir una comunicación visual coherente, atractiva y alineada con las necesidades de la empresa y su público objetivo.

Entre mis responsabilidades se encontraba el diseño de piezas gráficas para redes sociales, la adaptación de contenidos a diferentes formatos digitales y el desarrollo de propuestas visuales que permitieran comunicar los servicios, productos y mensajes de la marca de manera efectiva. También participé en la organización y gestión de publicaciones, procurando mantener una línea gráfica consistente y una presencia digital activa.

Esta experiencia me permitió fortalecer mis habilidades en diseño de comunicación, construcción de identidad visual, creación de contenido digital y gestión de redes sociales, comprendiendo la importancia de integrar el diseño gráfico con los objetivos de comunicación y posicionamiento de una marca.$txt$,
  1,
  TRUE
),
(
  '40000000-0000-4000-8000-000000000002',
  'Comfama',
  'Practicante de diseño',
  '2024',
  'CF',
  $txt$Durante mi vinculación con Comfama, brindé apoyo al equipo en diferentes procesos de diseño gráfico y comunicación visual, participando en la producción de recursos gráficos y audiovisuales para sus canales de comunicación. Mi trabajo estuvo orientado a desarrollar piezas que respondieran a las necesidades de comunicación de la organización, manteniendo coherencia con sus lineamientos visuales y su identidad de marca.

Dentro de mis actividades principales se encontraba el diseño y adaptación de piezas gráficas para redes sociales, la edición de videos para contenidos digitales, la elaboración de presentaciones y el apoyo en la actualización y evolución de la línea gráfica de marca. También participé en la adaptación visual de campañas publicitarias, trabajando con diferentes formatos y necesidades comunicativas.

Esta experiencia me permitió acercarme a dinámicas de trabajo colaborativo, comprender los procesos de comunicación visual de una organización de gran alcance y fortalecer mi capacidad para desarrollar soluciones gráficas versátiles, adaptables y alineadas con sistemas de identidad establecidos.$txt$,
  2,
  TRUE
),
(
  '40000000-0000-4000-8000-000000000003',
  'Freelancer',
  'Diseñador gráfico',
  '2024 - 2025',
  'FL',
  $txt$Como diseñador gráfico independiente, he desarrollado proyectos para diferentes necesidades de comunicación e identidad visual, acompañando procesos creativos desde la conceptualización de ideas hasta la elaboración de soluciones gráficas y digitales. Mi trabajo se centra en comprender las necesidades de cada proyecto, interpretar su esencia y transformarla en propuestas visuales funcionales, coherentes y con personalidad propia.

Mi experiencia abarca el diseño de logotipos, creación de identidad corporativa, desarrollo de branding, diseño de piezas para redes sociales, creación de portadas musicales y miniaturas para YouTube. También he trabajado en edición y animación de video, diseño de presentaciones y desarrollo de estrategias de comunicación visual.

Cada proyecto representa una oportunidad para explorar diferentes lenguajes gráficos, experimentar con recursos visuales y construir propuestas que respondan a objetivos específicos. Este trabajo independiente me ha permitido desarrollar autonomía creativa, capacidad de adaptación, pensamiento conceptual y habilidades para gestionar proyectos de diseño desde la interpretación del brief hasta la entrega de las piezas finales.$txt$,
  3,
  TRUE
),
(
  '40000000-0000-4000-8000-000000000004',
  'Global Link',
  'Diseñador gráfico',
  '2025 - Actualmente',
  'GL',
  $txt$Desarrollo de piezas visuales, diseño publicitario y soluciones gráficas estratégicas para canales digitales y corporativos.$txt$,
  4,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 7.6 Portafolio — Logos e Identidad Visual
INSERT INTO public.portfolio_logos (id, title, subtitle, description, main_image_url, external_link, mosaic, display_order, is_published) VALUES
(
  '50000000-0000-4000-8000-000000000001',
  E'NØCTURNA®\nStreetwear',
  'Identidad Visual & Sistema de Marca',
  $txt$NØCTURNA® es una marca de streetwear que fusiona moda, música y cultura urbana. Inspirada en el universo underground, crea prendas y piezas gráficas para quienes encuentran en la autenticidad y la expresión individual su propia identidad.

CULTURE AFTER DARK.$txt$,
  'images/Logo 1.png',
  'https://nocturna-ruby.vercel.app/',
  $json${
    "heroCard": { "src": "images/mockuplogo.jpg", "alt": "Mockup Identidad NØCTURNA", "title": "Mockup Aplicación de Identidad & Branding" },
    "subCards": [
      { "src": "images/Logo 2.png", "alt": "Emblema Gráfico NØCTURNA", "title": "NØCTURNA® Emblema Gráfico", "contain": true },
      { "src": "images/Mood.jpg", "alt": "Moodboard NØCTURNA", "title": "NØCTURNA® Moodboard & Concepto", "contain": false }
    ],
    "sealsHeading": "",
    "seals": [],
    "postsHeading": "Serie Editorial & Campaña Digital",
    "posts": [
      { "src": "images/Mockupcamisa.jpg", "alt": "Mockup Camisa Streetwear", "title": "Mockup Camisa Streetwear" },
      { "src": "images/Post-2.jpg", "alt": "Post Editorial 02 NØCTURNA", "title": "NØCTURNA® Pieza Editorial 02" },
      { "src": "images/Post-3.jpg", "alt": "Post Editorial 03 NØCTURNA", "title": "NØCTURNA® Pieza Editorial 03" },
      { "src": "images/Post-4.jpg", "alt": "Post Editorial 04 NØCTURNA", "title": "NØCTURNA® Pieza Editorial 04" }
    ]
  }$json$::jsonb,
  1,
  TRUE
),
(
  '50000000-0000-4000-8000-000000000002',
  E'DEL PANA\nBarbería',
  'Identidad Visual & Branding Premium',
  $txt$DEL PANA es una barbería que combina estilo, carácter y tradición con una visión moderna y premium del cuidado masculino. Inspirada en la cercanía y autenticidad de la cultura venezolana, busca ofrecer mucho más que un buen corte: una experiencia donde la confianza, la atención al detalle y la personalidad se encuentran. Un espacio para sentirse cómodo, cuidar la imagen y estar siempre donde el pana.$txt$,
  'images/Logo principal.png',
  'https://del-pana.vercel.app/',
  $json${
    "heroCard": { "src": "images/Logo-mockup.jpg", "alt": "Mockup Logo DEL PANA", "title": "DEL PANA — Mockup de Identidad" },
    "subCards": [
      { "src": "images/Del-Pana-Mood.jpg", "alt": "Moodboard DEL PANA", "title": "DEL PANA — Moodboard & Concepto", "contain": false },
      { "src": "images/Tarjetas-de-presentacion.jpg", "alt": "Tarjetas de presentación DEL PANA", "title": "DEL PANA — Tarjetas de Presentación", "contain": false }
    ],
    "sealsHeading": "Sellos & Variantes de Marca",
    "seals": [
      { "src": "images/Logo sello.png", "alt": "DEL PANA Logo Sello 01", "title": "DEL PANA — Sello de Marca 01" },
      { "src": "images/Logo sello 2.png", "alt": "DEL PANA Logo Sello 02", "title": "DEL PANA — Sello de Marca 02" }
    ],
    "postsHeading": "Aplicaciones, Fotografía & Campaña",
    "posts": [
      { "src": "images/Barbero-uniforme-con-logo.jpg", "alt": "Barbero con uniforme DEL PANA", "title": "Uniforme con Logo DEL PANA" },
      { "src": "images/Corte-clásico-en-barbería-de-lujo.jpg", "alt": "Corte clásico en barbería de lujo", "title": "Corte Clásico — Experiencia Premium" },
      { "src": "images/Retrato-cinematográfico-en-la-barbería.jpg", "alt": "Retrato cinematográfico en barbería DEL PANA", "title": "Retrato Cinematográfico en Barbería" },
      { "src": "images/Poster-cliente.jpg", "alt": "Póster cliente DEL PANA", "title": "DEL PANA — Póster de Campaña" }
    ]
  }$json$::jsonb,
  2,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 7.7 Portafolio — Redes Sociales
INSERT INTO public.portfolio_social (id, title, subtitle, description, image_url, logo_contain, gallery, external_link, display_order, is_published) VALUES
(
  '60000000-0000-4000-8000-000000000001',
  E'Redes sociales\nNØCTURNA®',
  'Estrategia Visual & Streetwear Underground',
  $txt$Diseño y gestión de contenido digital para fortalecer la identidad de marca, conectar con la comunidad y transmitir la esencia streetwear de NØCTURNA a través de una estética urbana y underground.$txt$,
  'images/Post-1.jpg',
  FALSE,
  '[]'::jsonb,
  'https://nocturna-ruby.vercel.app/',
  1,
  TRUE
),
(
  '60000000-0000-4000-8000-000000000002',
  E'Gestión de redes sociales –\nCredit2Max',
  'Estrategia Digital & Contenido',
  $txt$Estrategia y creación de contenido para redes sociales, enfocada en fortalecer la identidad de marca, aumentar la visibilidad y conectar con la audiencia mediante publicaciones, carruseles e historias con contenido educativo y promocional.$txt$,
  'images/logocredit.png',
  FALSE,
  $json$[
    { "src": "images/post1.jpg", "alt": "Credit2Max Post 1" },
    { "src": "images/post2.jpg", "alt": "Credit2Max Post 2" },
    { "src": "images/postprecios.jpg", "alt": "Credit2Max Post Precios" },
    { "src": "images/psothalloween.jpg", "alt": "Credit2Max Post Halloween" },
    { "src": "images/historia1.jpg", "alt": "Credit2Max Historia" }
  ]$json$::jsonb,
  '',
  2,
  TRUE
),
(
  '60000000-0000-4000-8000-000000000003',
  E'PraDa Law |\nSocial Media Management',
  'Gestión Estratégica & Contenido Legal',
  $txt$Gestión estratégica de redes sociales, creación de contenido gráfico y desarrollo de publicaciones e historias para Instagram. Diseño de identidad visual consistente, comunicación legal educativa y creación de contenido orientado a fortalecer la presencia digital y conectar con potenciales clientes.$txt$,
  'images/logopradala.svg',
  TRUE,
  $json$[
    { "src": "images/posts1.jpg", "alt": "PraDa Law Post 1" },
    { "src": "images/posts3.jpg", "alt": "PraDa Law Post 3" },
    { "src": "images/posts4.jpg", "alt": "PraDa Law Post 4" },
    { "src": "images/posts5.jpg", "alt": "PraDa Law Post 5" },
    { "src": "images/historis1.jpg", "alt": "PraDa Law Historia 1" },
    { "src": "images/historis2.png", "alt": "PraDa Law Historia 2" }
  ]$json$::jsonb,
  '',
  3,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 7.8 Portafolio — Posters 50x70 cm
INSERT INTO public.portfolio_posters (id, title, subtitle, dimensions, format, year, category, description, image_url, accent_color, display_order, is_published) VALUES
('70000000-0000-4000-8000-000000000001', 'PERREO ARCHIVE 001', 'NØCTURNA — Cultura urbana latina', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Diseño Gráfico Musical', $txt$Póster editorial inspirado en la evolución del reguetón y su influencia en la cultura urbana. A través de un collage de artistas, fotografías en blanco y negro, texturas desgastadas y tipografía 3D roja, la pieza transmite la energía, la rebeldía y la identidad del género. La composición combina nostalgia y estética underground para crear un archivo visual que celebra el legado del reguetón y su conexión con nuevas generaciones.$txt$, 'assets/images/posters/poster-reggaeton.jpg', '#FF0033', 1, TRUE),
('70000000-0000-4000-8000-000000000002', 'NØCTURNA — VISUAL SYSTEM 2026', 'Diseño de moda urbana / Streetwear', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Branding & Streetwear', $txt$Póster publicitario que presenta la identidad visual de NØCTURNA a través de una propuesta de streetwear con estética underground. La composición combina fotografía editorial, texturas desgastadas, contrastes en negro, rojo y blanco, y elementos gráficos inspirados en la cultura callejera. La camiseta es la protagonista de la pieza, destacando su diseño como una expresión de individualidad, rebeldía y autenticidad bajo el concepto "Create Your Own Disorder".$txt$, 'assets/images/posters/poster-camisa-nocturna.jpg', '#FF0033', 2, TRUE),
('70000000-0000-4000-8000-000000000003', 'NØCTURNA — THE CITY NEVER SLEEPS', 'Diseño editorial / Cultura underground', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Diseño Editorial', $txt$Póster editorial que representa la energía de la cultura urbana nocturna de Medellín a través de una estética underground. Combina fotografía en blanco y negro, texturas desgastadas, recortes de papel y acentos verde neón sobre un fondo oscuro. La composición transmite rebeldía, autenticidad y libertad creativa, bajo el concepto "The City Never Sleeps", que celebra una ciudad donde el arte y la cultura permanecen vivos después del anochecer.$txt$, 'assets/images/posters/poster-nocturna.jpg', '#00FF66', 3, TRUE),
('70000000-0000-4000-8000-000000000004', 'SYLPHIETTE GREYRAT — NØCTURNA', 'Diseño editorial / Cultura anime underground', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Anime & Cultura Pop', $txt$Póster inspirado en Sylphiette Greyrat, del anime Mushoku Tensei, que fusiona la estética anime con la identidad underground de NØCTURNA. La composición combina ilustraciones en tonos monocromáticos, texturas desgastadas y acentos verde neón, junto con tipografía 3D que aporta volumen y contraste. La pieza reinterpreta al personaje desde una perspectiva urbana y alternativa, creando una propuesta visual que conecta la cultura del anime con el lenguaje gráfico de la calle.$txt$, 'assets/images/posters/poster-anime.jpg', '#00FF66', 4, TRUE),
('70000000-0000-4000-8000-000000000005', 'ANUEL AA — NØCTURNA', 'Diseño editorial / Cultura urbana', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Branding Musical', $txt$Póster editorial inspirado en la identidad visual de Anuel AA y la estética del trap latino. Combina retratos en blanco y negro, texturas desgastadas, grafismos urbanos y acentos rojos que transmiten rebeldía, fuerza y actitud. La tipografía 3D de formas afiladas se convierte en el eje visual de la composición, reforzando el carácter agresivo y contundente del artista bajo la identidad underground de NØCTURNA.$txt$, 'assets/images/posters/poster-anuel.jpg', '#FF0033', 5, TRUE),
('70000000-0000-4000-8000-000000000006', 'DE LA ROSE — NØCTURNA', 'Diseño editorial / Reguetón underground', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Cartelería Editorial', $txt$Póster editorial inspirado en la personalidad atrevida y auténtica de De La Rose, que fusiona la estética urbana con elementos gráficos de influencia gótica. La composición combina fotografías de la artista, texturas desgastadas, rosas, espinas y tipografía 3D cromada en rojo sobre un fondo blanco. El contraste transmite fuerza, sensualidad y rebeldía, reinterpretando la identidad del reguetón femenino desde la visión underground de NØCTURNA.$txt$, 'assets/images/posters/poster-la-rose.jpg', '#FF0033', 6, TRUE),
('70000000-0000-4000-8000-000000000007', 'RAUW ALEJANDRO — NØCTURNA', 'Diseño editorial / Reguetón y cultura underground', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Diseño Musical', $txt$Póster editorial inspirado en la identidad artística de Rauw Alejandro, que combina la estética urbana con una atmósfera nocturna, futurista y experimental. La composición integra retratos monocromáticos, texturas desgastadas y acentos azul eléctrico, junto con una tipografía 3D cromada de formas afiladas y fluidas. El diseño transmite actitud, innovación y libertad creativa, conectando la evolución del reguetón con la identidad visual underground de NØCTURNA.$txt$, 'assets/images/posters/poster-rauw.jpg', '#0088FF', 7, TRUE),
('70000000-0000-4000-8000-000000000008', 'FERXXO ARCHIVE 001 — NØCTURNA', 'Diseño editorial / Reguetón y cultura urbana', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Diseño Gráfico Musical', $txt$Póster editorial inspirado en la identidad visual de Feid, conocido como Ferxxo, y su conexión con la cultura urbana de Medellín. La composición combina retratos monocromáticos, paisajes urbanos, texturas desgastadas y acentos verde neón, acompañados de tipografía 3D que aporta volumen y protagonismo. El diseño transmite autenticidad, nostalgia y energía callejera, integrando la esencia del reguetón colombiano con la estética underground de NØCTURNA.$txt$, 'assets/images/posters/poster-ferxxo.jpg', '#00FF66', 8, TRUE),
('70000000-0000-4000-8000-000000000009', 'KARMA AKABANE — NØCTURNA', 'Diseño editorial / Cultura anime underground', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Anime & Cultura Urbana', $txt$Póster editorial inspirado en Karma Akabane, del anime Assassination Classroom, que fusiona la estética anime con la cultura underground. La composición combina ilustraciones del personaje, texturas desgastadas, salpicaduras rojas y tipografía 3D de apariencia brillante. El contraste entre el fondo claro, el rojo y los tonos oscuros transmite rebeldía, inteligencia y una actitud impredecible, reinterpretando al personaje desde el lenguaje visual urbano de NØCTURNA.$txt$, 'assets/images/posters/poster-karma.jpg', '#FF0033', 9, TRUE),
('70000000-0000-4000-8000-000000000010', 'MARTIN GARRIX — NØCTURNA', 'Diseño editorial / Música electrónica underground', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Diseño Audiovisual', $txt$Póster editorial inspirado en la identidad visual de Martin Garrix y la energía de la música electrónica. La composición combina retratos monocromáticos, texturas desgastadas y acentos verde neón que evocan la intensidad de los escenarios y la cultura nocturna. Los elementos gráficos y la tipografía de estilo urbano aportan dinamismo y una estética alternativa, conectando la música electrónica con el universo underground de NØCTURNA.$txt$, 'assets/images/posters/poster-martin-garrix.jpg', '#00FF66', 10, TRUE),
('70000000-0000-4000-8000-000000000011', 'ÑENGO FLOW — NØCTURNA', 'Diseño editorial / Trap latino y cultura underground', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Cartelería Musical', $txt$Póster editorial inspirado en la identidad de Ñengo Flow y la esencia del movimiento Real G4 Life. La composición combina retratos monocromáticos, texturas agrietadas, grafismos urbanos y acentos verde neón sobre un fondo claro. La tipografía 3D cromada, con formas afiladas y detalles metálicos, transmite fuerza y actitud, reinterpretando la estética del trap y el reguetón callejero desde el lenguaje visual underground de NØCTURNA.$txt$, 'assets/images/posters/poster-nengo-flow.jpg', '#00FF66', 11, TRUE),
('70000000-0000-4000-8000-000000000012', 'ÑENGO FLOW — NØCTURNA — EDICION ROJA', 'Diseño editorial / Trap latino y cultura underground', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Edición Especial', $txt$Póster editorial inspirado en la identidad de Ñengo Flow y la esencia del movimiento Real G4 Life. La composición combina retratos monocromáticos, texturas desgastadas, grafismos urbanos y acentos rojos sobre un fondo oscuro. La tipografía 3D cromada, con formas afiladas y detalles metálicos, aporta fuerza y protagonismo, transmitiendo rebeldía, autenticidad y la crudeza del trap latino desde la estética underground de NØCTURNA.$txt$, 'assets/images/posters/poster-nengo-flow-rojo.jpg', '#FF0033', 12, TRUE),
('70000000-0000-4000-8000-000000000013', 'RYAN CASTRO — NØCTURNA', 'Diseño editorial / Cultura urbana colombiana', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Diseño Musical', $txt$Póster editorial inspirado en la identidad artística de Ryan Castro y su conexión con la cultura urbana de Medellín. La composición integra retratos monocromáticos, paisajes de ciudad, texturas desgastadas y elementos gráficos que capturan la esencia del reguetón colombiano contemporáneo. El diseño transmite autenticidad, energía callejera y la identidad underground de NØCTURNA.$txt$, 'assets/images/posters/poster-ryan-castro.jpg', '#FF9A00', 13, TRUE),
('70000000-0000-4000-8000-000000000014', 'MONDAY — HADES 66 × WESTCOL', 'NØCTURNA / W SOUND / MUSIC ARCHIVE 001', '50 × 70 cm', 'B2 Estándar (500 × 700 mm)', '2026', 'Diseño Gráfico Musical', $txt$Una exploración visual inspirada en MONDAY, lanzamiento de W SOUND junto a Hades 66 y Westcol, abordado desde la estética del reguetón underground y la cultura urbana contemporánea.

La propuesta combina referencias visuales de los mixtapes urbanos de los años 2000 con recursos del diseño gráfico experimental: fotografía intervenida, collage analógico, texturas desgastadas, tipografía gótica tridimensional y contrastes intensos en naranja y negro.

Una composición que busca representar la energía, la actitud y la identidad de la escena urbana a través de un lenguaje gráfico crudo, provocador y experimental.$txt$, 'assets/images/posters/poster-monday.jpg', '#FF6600', 14, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 7.9 Portafolio — Edición de Video
INSERT INTO public.portfolio_videos (id, title, category, duration, description, video_url, display_order, is_published) VALUES
('80000000-0000-4000-8000-000000000001', 'Credit2Max — Redes Sociales', 'Edición de Video', 'Redes', 'Edición de video promocional para Credit2Max optimizado para redes sociales, con ritmo dinámico y enfoque visual de alto impacto.', 'assets/videos/video-credit2max.mp4', 1, TRUE),
('80000000-0000-4000-8000-000000000002', 'Ameriglobal — Etapa Productiva', 'Reel Corporativo', '0:22', 'Video vertical de reclutamiento para Ameriglobal SAS con cortes dinámicos en oficina, subtítulos sincronizados de alto contraste y cierre institucional animado.', 'assets/videos/video-ameriglobal-talento.mp4', 2, TRUE),
('80000000-0000-4000-8000-000000000003', 'Credit2Max — Puntaje de Crédito', 'Reel Educativo', '0:19', 'Cápsula educativa para redes sociales con tipografía animada estilo typewriter, material de apoyo corporativo y llamado a la acción para asesoría crediticia.', 'assets/videos/video-credit2max-puntaje.mp4', 3, TRUE),
('80000000-0000-4000-8000-000000000004', 'Credit2Max — Crédito 750 Aprobado', 'Reel Viral / Meme', '0:14', 'Pieza de alto enganche para Instagram Reels y TikTok que combina humor cinematográfico con el beneficio de alcanzar un puntaje de crédito aprobado.', 'assets/videos/video-credit2max-viral.mp4', 4, TRUE),
('80000000-0000-4000-8000-000000000005', 'Credit2Max — Tipografía Cinética', 'Kinetic Typography', '0:37', 'Edición rítmica basada en tipografía cinética en alto contraste rojo y blanco sobre fondos bokeh, concientizando sobre el impacto de las deudas en el historial crediticio.', 'assets/videos/video-credit2max-kinetico.mp4', 5, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 7.10 Portafolio — Animaciones & Motion Graphics
INSERT INTO public.portfolio_animations (id, title, category, tool, description, video_url, display_order, is_published) VALUES
('90000000-0000-4000-8000-000000000001', 'NØCTURNA® Logo Reveal', 'Animaciones & Motion Branding', 'Motion Graphics / After Effects', 'Animación de identidad y revelación del logo de NØCTURNA® con estética urbana underground, ritmo visual y efectos de impacto.', 'assets/videos/Animacion NOC.mp4', 1, TRUE),
('90000000-0000-4000-8000-000000000002', 'Ameriglobal', 'Animaciones & Motion Graphics', 'Motion Graphics / After Effects', 'Animación de identidad corporativa y gráficos en movimiento para Ameriglobal con ritmo dinámico y transiciones fluidas.', 'assets/videos/Ameriglobal.mp4', 2, TRUE),
('90000000-0000-4000-8000-000000000003', 'Comfama Empleo', 'Animaciones & Storytelling', 'Animación 2D / After Effects', 'Pieza audiovisual animada para campaña de empleo de Comfama con narrativa visual clara y personajes estilizados.', 'assets/videos/Comfama Empleo.mp4', 3, TRUE),
('90000000-0000-4000-8000-000000000004', 'Credit2Max', 'Animaciones & Branding', 'Motion Branding', 'Animación publicitaria y presentación visual de marca para Credit2Max con énfasis en microinteracciones y dinamismo.', 'assets/videos/Credit2Max.mp4', 4, TRUE),
('90000000-0000-4000-8000-000000000005', 'Conexión Senior', 'Animaciones & Motion Graphics', 'Animación 2D / After Effects', 'Pieza audiovisual animada para Conexión Senior con narrativa clara, transiciones fluidas y diseño enfocado en cercanía y comunicación efectiva.', 'assets/videos/ConexionSenior.mp4', 5, TRUE),
('90000000-0000-4000-8000-000000000006', 'ParShift Studio', 'Animaciones & Motion Graphics', 'Tipografía Cinética / After Effects', 'Reel promocional y de presentación de identidad para ParShift Studio. Animación en formato vertical con tipografía cinética rítmica, paleta cromática de alto impacto y animación de marca.', 'assets/videos/Rell ParShif.mp4', 6, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 7.11 Portafolio — Maquetación Web
INSERT INTO public.portfolio_web (id, title, subtitle, description, preview_url, preview_contain, button_text, external_link, display_order, is_published) VALUES
(
  'a0000000-0000-4000-8000-000000000001',
  E'NØCTURNA®\nStreetwear',
  'E-Commerce & Brand Experience',
  $txt$NØCTURNA® es una marca de streetwear que fusiona moda, música y cultura urbana. Inspirada en el universo underground, crea prendas y piezas gráficas para quienes encuentran en la autenticidad y la expresión individual su propia identidad.

CULTURE AFTER DARK.$txt$,
  'assets/images/posters/poster-nocturna.jpg',
  FALSE,
  'Visitar sitio web',
  'https://nocturna-ruby.vercel.app/',
  1,
  TRUE
),
(
  'a0000000-0000-4000-8000-000000000002',
  'SONORA LAB — ¿A qué suena lo que sientes?',
  'Diseño UX/UI · Diseño web · Identidad visual · Experiencia interactiva',
  $txt$Sonora Lab es una propuesta digital desarrollada en colaboración conceptual con Filarmed (Filarmónica de Medellín), cuyo propósito es acercar la música clásica y sinfónica a niños y adolescentes mediante experiencias interactivas que conectan la música con las emociones.

A través del diseño de una plataforma web dinámica y visualmente atractiva, se busca transformar la percepción tradicional de la música clásica, convirtiéndola en una experiencia accesible, cercana y estimulante para las nuevas generaciones.

El proyecto integra exploración musical, contenido interactivo y recursos audiovisuales en una experiencia digital que invita a descubrir, sentir y experimentar la música desde una perspectiva diferente.$txt$,
  'images/LogoSonora.svg',
  TRUE,
  'Visitar sitio web',
  'https://sonoralab.vercel.app',
  2,
  TRUE
),
(
  'a0000000-0000-4000-8000-000000000003',
  E'DEL PANA\nBarbería',
  'Diseño UX/UI · Maquetación Web · Branding Premium',
  $txt$Sitio web oficial de DEL PANA, una barbería que combina estilo, carácter y tradición con una visión moderna y premium del cuidado masculino. Inspirada en la cercanía y autenticidad de la cultura venezolana, ofrece una experiencia digital elegante donde la identidad de marca, los servicios y la atención al detalle se conectan para estar siempre donde el pana.$txt$,
  'images/Logo-mockup.jpg',
  FALSE,
  'Visitar sitio web',
  'https://del-pana.vercel.app/',
  3,
  TRUE
),
(
  'a0000000-0000-4000-8000-000000000004',
  'URRAN FUEL — Rinde Más, Muévete Mejor',
  'Diseño UX/UI · Maquetación Web · E-Commerce Deportivo',
  $txt$URRAN FUEL es una plataforma e-commerce de nutrición deportiva y suplementación de alto rendimiento orientada a atletas y deportistas de alto nivel. La arquitectura visual presenta un diseño dinámico en dark mode con acentos verde volt neón y transiciones a bloques clínicos claros que transmiten pureza, potencia y respaldo científico.

El sitio cuenta con un catálogo interactivo con selectores de sabores y modales de ficha técnica, la sección destacada de fórmula estrella con métricas por pestañas, carrito lateral («Mi Stack») y un asistente inteligente en dos pasos («Arma tu Stack») que calcula packs personalizados con descuento automático en tiempo real. Una interfaz moderna, completamente responsive y concebida para maximizar la conversión.$txt$,
  'images/Logo urran.png',
  TRUE,
  'Visitar sitio web',
  'https://urran-fuel.vercel.app/',
  4,
  TRUE
)
ON CONFLICT (id) DO NOTHING;

-- 7.12 Portafolio — Fotografía (Espacios iniciales listos para subir fotos desde /admin)
INSERT INTO public.portfolio_photography (id, title, category, description, image_url, display_order, is_published) VALUES
('b0000000-0000-4000-8000-000000000001', 'Fotografía 01', 'Fotografía', '', '', 1, TRUE),
('b0000000-0000-4000-8000-000000000002', 'Fotografía 02', 'Fotografía', '', '', 2, TRUE),
('b0000000-0000-4000-8000-000000000003', 'Fotografía 03', 'Fotografía', '', '', 3, TRUE),
('b0000000-0000-4000-8000-000000000004', 'Fotografía 04', 'Fotografía', '', '', 4, TRUE),
('b0000000-0000-4000-8000-000000000005', 'Fotografía 05', 'Fotografía', '', '', 5, TRUE),
('b0000000-0000-4000-8000-000000000006', 'Fotografía 06', 'Fotografía', '', '', 6, TRUE)
ON CONFLICT (id) DO NOTHING;
