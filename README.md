# TechNova Hardware — Sitio web de venta de hardware y mantenimiento

Sitio estático (HTML + CSS + JavaScript nativo, sin frameworks ni build) para una tienda de hardware y servicio técnico. Es una **demo**: los productos, precios y datos de contacto son ejemplos y el distintivo `DEMO` permanece visible en la marca.

- **Sitio en línea:** https://gersongomez123gtf-bot.github.io/technova-hardware/
- **Repositorio:** https://github.com/gersongomez123gtf-bot/technova-hardware
- Diseño: **Taller técnico nocturno** (paleta azul noche, lima eléctrico y cian de dato; tipografías Archivo variable, IBM Plex Sans e IBM Plex Mono).
- Referencia de diseño aprobada en Stitch: `.stitch/designs/home-desktop.html` y `.stitch/designs/home-desktop.png` (ver `.stitch/metadata.json` y `.stitch/DESIGN.md`).
- La portada de escritorio se generó y aprobó en Stitch. Las vistas móviles se adaptaron en código (no se generaron pantallas adicionales en Stitch).

## Cómo verlo en local

No requiere instalar dependencias. Desde esta carpeta (`Web_Development/technova-hardware`):

```powershell
python -m http.server 4317 --bind 127.0.0.1
```

Abre `http://127.0.0.1:4317/` en el navegador. Usa un servidor local (no abras `index.html` con `file://`) porque el sitio carga `app.js` como módulo ES y los módulos no funcionan desde el sistema de archivos.

## Estructura

```
technova-hardware/
├── index.html            Página única: hero, catálogo, servicios, proceso, nosotros, FAQ, contacto, footer, drawer y sprite SVG
├── styles.css            Tokens y estilos completos (responsive, estados, drawer, toast, reduced-motion)
├── app.js                Módulo ES: catálogo, búsqueda, filtros, cotizador, formulario, navegación y accesibilidad
├── data.js               Datos editables: SITE_CONFIG, CATEGORIES, PRODUCTS y SERVICES
├── assets/
│   ├── favicon.svg
│   └── hero-workstation.svg   Ilustración isométrica del bay de diagnóstico (ya usa los colores del tema)
├── .stitch/
│   ├── DESIGN.md         Sistema de diseño aprobado
│   ├── metadata.json     IDs del proyecto, design system y pantalla de Stitch
│   └── designs/          HTML y PNG de la referencia aprobada (solo consulta; no se enlazan desde el sitio)
└── README.md
```

## Funcionalidad

- **Catálogo**: 12 productos y 5 filtros de categoría renderizados desde `data.js`.
- **Búsqueda**: sin distinguir mayúsculas ni acentos; tolera "wifi" por "Wi-Fi" y sinónimos coloquiales (`memoria` → RAM, `disco` → SSD/almacenamiento, `computadora` → PC, `ratón` → mouse, etc.). Los sinónimos viven en `SEARCH_SYNONYMS` en `app.js`.
- **Orden**: destacados, precio menor a mayor, precio mayor a menor y nombre A–Z.
- **Cotización**: agregar productos, cambiar cantidades (1–99), quitar partidas, vaciar y ver subtotal. Se guarda en `localStorage` bajo la clave `technova-quote-v1` como `[{ id, qty }]`; al cargar se valida contra el catálogo y se sanea.
- **WhatsApp**: la cotización y el formulario de contacto abren WhatsApp con el mensaje ya redactado. Si `SITE_CONFIG.whatsappNumber` está vacío se usa `https://wa.me/?text=...` (WhatsApp pide elegir contacto). Si se configura, se usa `https://wa.me/<número>?text=...`.
- **Formulario de contacto**: solo nombre y servicio son obligatorios; no envía datos a ningún servidor propio ni los guarda. El teléfono y los detalles son opcionales.
- **Accesibilidad y UX**: enlace "Saltar al contenido", drawer con `role="dialog"`, `aria-modal`, trampa de foco, cierre con `Escape` y retorno de foco; menú móvil con `aria-expanded`; `aria-live` en contador y toast; foco visible; estilos `prefers-reduced-motion`; contraste alto sobre fondo oscuro.

## Editar el contenido

Todo el contenido de negocio está en `data.js`:

1. **`SITE_CONFIG.currency`**: código de la moneda que se muestra junto a los precios (actualmente `USD`). Los montos numéricos de `PRODUCTS` se interpretan en esa moneda.
2. **`SITE_CONFIG.whatsappNumber`**: número real con código de país y solo dígitos (por ejemplo, `5215512345678`). Déjalo vacío para conservar el selector de contacto de WhatsApp.
3. **`CATEGORIES`**: el primer elemento debe ser `{ id: "Todos", label: "Todos" }` (se normaliza a `all` como filtro activo). Las demás categorías deben coincidir con `product.category`.
4. **`PRODUCTS`**: cada producto usa `id` (único), `name`, `category`, `description`, `specs` (3 datos), `price`, `oldPrice` (o `null`), `stock`, `visual` y `badge` (o `null`).
   - `visual` elige icono y etiquetas de especificaciones: `laptop`, `desktop`, `monitor`, `ssd`, `ram`, `gpu`, `cpu`, `keyboard`, `mouse`, `headset`, `router`, `printer`.
   - Los estilos de insignia se asignan en `BADGE_VARIANTS` (`app.js`): `Más solicitada`, `Oferta`, `Upgrade fácil`, `Últimas piezas`, `Wi-Fi 6`; cualquier otra se muestra en estilo neutro.
5. **`SERVICES`**: nombre, descripción, lista de características, precio orientativo (`priceLabel`), icono del sprite (`sparkles`, `wrench`, `cpu`, `headset`, etc.).
6. **Datos de contacto demo**: teléfono `(55) 0000-0000` y correo `hola@technova.example` están en `index.html` (contacto y footer). El aviso legal del pie también indica que el sitio es una demostración.

Los iconos son símbolos SVG en `index.html` (`#icon-*`) y se usan con `<use>`. Los precios se formatean con `Intl.NumberFormat('es-MX')` y el código de `SITE_CONFIG.currency` (en esta demo, `USD`), mostrándose como `$12,490 USD`. La referencia descargada de Stitch (`.stitch/designs/`) se generó con `MXN`; el sitio implementado usa `USD`.

> Nota: el idioma del sitio es español (`es-MX`) y los precios están en dólares estadounidenses (`USD`).

## Verificación realizada

Con Playwright y el Chromium 1255 ya instalado en el equipo (sin descargar navegadores ni dependencias al proyecto) se ejecutaron **102 comprobaciones** con el servidor local:

- **Escritorio 1280×720**: sin desbordamiento horizontal, titular en 2 líneas, 12 productos, 4 servicios, 5 filtros, fuentes reales cargadas (Archivo, IBM Plex Sans, IBM Plex Mono), colores y radios del sistema, búsqueda/filtros/orden, estado vacío, alta y edición de cotización, persistencia tras recarga, subtotal, foco atrapado y devuelto, `Escape`, overlay, WhatsApp con mensaje codificado, formulario, scroll spy, enlaces y ausencia de errores de consola/red.
- **Móvil 390×844** (táctil, DPR 2): menú móvil, cierre al navegar, catálogo en una columna, drawer a ancho completo, formulario en una columna y sin overflow horizontal.
- **Móvil estrecho 360×800**: sin overflow y sin solapamiento entre marca, botón de cotización y menú.
- **Seguridad funcional**: `localStorage` manipulado con IDs inexistentes, cantidades negativas, decimales y >99 se descarta/sanea sin inyectar HTML; búsqueda con etiquetas HTML no se interpreta y no ejecuta scripts; el formulario no escribe datos en `localStorage`.

Capturas de las pruebas en `%TEMP%\opencode\technova-shots` (no forman parte del proyecto).

## Seguridad revisada

Revisión realizada con las skills `web-security-audit`, `web-security-configuration`, `web-security-injection` y `web-security-supply-chain`, adaptada a un sitio estático sin backend ni autenticación:

- **XSS / inyección DOM**: no se usa `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `eval` ni `document.write`. Todo el HTML dinámico se construye con `document.createElement`, `textContent` y atributos explícitos. Los datos de usuario solo viajan al mensaje de WhatsApp, codificados con `encodeURIComponent`; nunca se insertan en el DOM.
- **CSP**: `index.html` incluye una `Content-Security-Policy` estricta en `<meta>` (`default-src 'self'`, `script-src 'self'`, sin scripts inline, `style-src 'self' https://fonts.googleapis.com`, `font-src https://fonts.gstatic.com`, `img-src 'self' data:`, `connect-src 'none'`, `object-src 'none'`, `frame-src 'none'`, `base-uri 'none'`, `form-action 'self'`). Se verificó que no produce errores en consola.
- **Almacenamiento local**: solo se guarda la cotización (`id` y `qty`); todo dato proveniente de `localStorage` se valida contra `PRODUCTS` y se acota a enteros 1–99. No se almacenan datos personales del formulario.
- **Enlaces externos**: los enlaces a WhatsApp se abren con `target="_blank"` y `rel="noopener noreferrer"`. El número de WhatsApp se sanea a solo dígitos.
- **Secretos**: no hay claves, tokens, `.env` ni credenciales en el repositorio. La API key de Stitch vive fuera del proyecto, en `C:\Users\gerso\.config\opencode\secrets\stitch-api-key` (recomendado rotarla si se compartió fuera de ese almacén).
- **Dependencias**: cero dependencias npm y cero JavaScript de terceros. El único recurso externo son las fuentes de Google (`fonts.googleapis.com` y `fonts.gstatic.com`), limitadas por CSP; si se quiere eliminar esa petición, se pueden autoalojar los archivos de fuente y ajustar la CSP.
- **Privacidad**: el formulario no envía nada hasta que el usuario pulsa el botón y se abre WhatsApp; el mensaje queda listo para enviar y el usuario decide si lo manda.

### Publicación y pendientes para producción

El sitio demo está publicado en **GitHub Pages** con HTTPS:

- **URL:** https://gersongomez123gtf-bot.github.io/technova-hardware/
- **Repositorio:** https://github.com/gersongomez123gtf-bot/technova-hardware
- **Publicación:** rama `main`, raíz del repositorio. Cada push a `main` reconstruye el sitio automáticamente.

Pendientes antes de usarlo como sitio de producción:

1. **Cabeceras HTTP** que una `<meta>` no puede imponer (especialmente `frame-ancestors`, `X-Content-Type-Options` y `Permissions-Policy`). GitHub Pages ya aplica HTTPS y HSTS, pero no permite personalizar cabeceras; si se migra a Cloudflare Pages o Netlify, añadir:

   ```
   /*
     Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
     X-Content-Type-Options: nosniff
     Referrer-Policy: strict-origin-when-cross-origin
     Permissions-Policy: camera=(), microphone=(), geolocation=()
     Strict-Transport-Security: max-age=31536000
   ```

   (HSTS solo debe activarse cuando todo el dominio funcione por HTTPS.)
2. Reemplazar los datos demo (nombre, teléfono, correo, precios, productos, número de WhatsApp real) y retirar el distintivo `DEMO` cuando corresponda.
3. No se implementaron pagos, carrito con servidor, cuentas de usuario, base de datos ni automatizaciones n8n; cualquier integración futura debe mantener los secretos fuera del frontend (por ejemplo, a través de un backend o función serverless que hable con n8n).

Esta revisión reduce riesgos conocidos, pero ninguna auditoría puntual garantiza que el sitio sea "100 % seguro"; conviene repetirla antes de publicar y cada vez que se agreguen integraciones.
