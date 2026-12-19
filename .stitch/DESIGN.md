# Design System: TechNova Hardware
**Project ID:** 18397635422299471420

## 1. Visual Theme & Atmosphere
Taller técnico nocturno: noche azul profundo, precisión de instrumento de medición y banco de trabajo. Densidad media, alto contraste, superficies grafito con bordes finos de 1 px y una retícula técnica sutil. La identidad viene de fichas de especificaciones, etiquetas de estado y líneas de retícula, no de tarjetas genéricas. El acento lima es una señal (acción, foco, estado activo), nunca decoración de fondo. Sobrio, preciso, cercano; sin glassmorphism, sin sombras difusas y sin degradados decorativos.

## 2. Color Palette & Roles
- Azul noche (#070C16): fondo principal de la página.
- Grafito (#0E1624): tarjetas, paneles y cabecera.
- Grafito elevado (#162133): inputs, estados hover y superficies internas.
- Hueso (#F2EFE6): títulos y texto principal.
- Gris niebla (#9AA6B8): texto secundario, descripciones y metadatos.
- Lima eléctrico (#C8F04B): acento primario para CTA, foco y estado activo. Máximo 10% de la superficie.
- Cian dato (#63D7F2): especificaciones, precios, enlaces técnicos y detalles de datos.
- Línea (#1F2C40): bordes de 1 px y divisores.
- Éxito (#8FE388) y alerta (#FFB454): solo insignias y estados.

## 3. Typography Rules
- Titulares: Archivo en variante expandida, pesos 800–900, tracking cerrado (-0.02em), interlineado 1.05. Sentence case; no usar mayúsculas en titulares largos.
- Cuerpo: IBM Plex Sans, pesos 400–600, 16–18 px, interlineado 1.6, longitud máxima 68 caracteres.
- Etiquetas, especificaciones, precios, contadores y horarios: IBM Plex Mono, 12–14 px, tracking 0.06–0.08em. Las mayúsculas se reservan para etiquetas de especificación cortas.
- Escala: display 64/60 en escritorio y 40/42 en móvil; h2 40/44; h3 22/28; cuerpo 16/26; pequeño 14/20.

## 4. Component Stylings
- Botones: rectangulares, radio máximo 4 px. Primario en lima con texto azul noche, 48–52 px de alto, icono a la derecha; hover un poco más claro. Secundario transparente con borde 1 px hueso al 30% y texto hueso. Foco visible de 2 px en cian.
- Tarjetas: rectángulos con radio 4 px, fondo grafito, borde 1 px Línea, sin sombras. Cabecera tipo ficha con etiqueta en mono, línea divisoria y filas de especificaciones.
- Inputs y selects: fondo grafito elevado, borde 1 px Línea, radio 4 px, foco lima; etiqueta visible arriba en 13 px.
- Chips e insignias: rectangulares pequeños (radio 2 px), fondo grafito con borde; insignia DEMO en lima; ofertas en cian.
- Navegación: barra fija con fondo azul noche al 92% y borde inferior Línea; marca con icono de CPU dentro de un cuadro con borde lima.
- Ilustración y visuales: line-art técnico del equipo dentro de un marco tipo "bay" de diagnóstico con marcas de esquina y anotaciones en mono.

## 5. Layout Principles
- Escritorio base 1440 px, contenedor 1240 px, padding lateral 24 px, retícula de 12 columnas.
- Hero asimétrico 55/45: texto e CTAs a la izquierda, bay de diagnóstico a la derecha. Alineación a la izquierda; nunca hero centrado.
- Secciones: barra de estado; header; hero + franja de capacidades; catálogo con filtros; mantenimiento (servicios y proceso 01–03); nosotros; FAQ; contacto tipo orden de servicio; footer.
- Espaciado generoso entre secciones (96–128 px). Motivos: retícula técnica sutil, marcas de esquina y numeración solo donde hay secuencia real.
- Movimiento: una sola entrada sutil en el hero y transiciones de estado (drawer, filtros, acordeón); respetar prefers-reduced-motion.

## 6. Voice & Content
Español de México, claro y directo, sin tecnicismos innecesarios. CTAs: "Explorar hardware", "Solicitar diagnóstico", "Agregar a cotización", "Enviar por WhatsApp". Mantener visible la insignia DEMO y no afirmar certificaciones ni "100% seguro".

## 7. Anti-patterns (Avoid)
Tarjetas redondeadas idénticas, sombras suaves generalizadas, glassmorphism, degradados morados o azules, blobs, fotos de stock sonrientes, hero centrado, exceso de mayúsculas, lima en grandes superficies y animaciones en cada sección.
