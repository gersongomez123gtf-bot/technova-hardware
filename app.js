import { SITE_CONFIG, CATEGORIES, PRODUCTS, SERVICES } from "./data.js";

const STORAGE_KEY = "technova-quote-v1";
const SVG_NS = "http://www.w3.org/2000/svg";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ==========================================================================
   Utilidades DOM y formato
   ========================================================================== */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function appendChildren(parent, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    parent.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

/**
 * Crea elementos con textContent y atributos explícitos.
 * Nunca interpreta cadenas como HTML.
 */
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key === "dataset") Object.assign(node.dataset, value);
    else if (key === "on") {
      for (const [eventName, handler] of Object.entries(value)) {
        node.addEventListener(eventName, handler);
      }
    } else if (key === "attrs") {
      for (const [attr, attrValue] of Object.entries(value)) {
        if (attrValue === null || attrValue === undefined || attrValue === false) continue;
        node.setAttribute(attr, attrValue === true ? "" : String(attrValue));
      }
    } else {
      node.setAttribute(key, value === true ? "" : String(value));
    }
  }
  appendChildren(node, children);
  return node;
}

function icon(name) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#icon-${name}`);
  svg.append(use);
  return svg;
}

const priceFormatter = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 0 });
const CURRENCY = String(SITE_CONFIG.currency || "USD").toUpperCase();
const formatMoney = (value) => `$${priceFormatter.format(value)} ${CURRENCY}`;

function normalizeText(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function cleanText(value, maxLength) {
  return String(value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/[ \t]+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/* ==========================================================================
   Datos derivados
   ========================================================================== */

const CATEGORY_LABELS = new Map(CATEGORIES.map((category) => [category.id, category.label]));
const PRODUCT_SEARCH = new Map(
  PRODUCTS.map((product) => {
    const base = normalizeText(
      [
        product.name,
        product.description,
        product.badge ?? "",
        ...product.specs,
        CATEGORY_LABELS.get(product.category) ?? "",
      ].join(" "),
    );
    // Segunda variante sin guiones para que "wifi" encuentre "Wi-Fi" y "usbc" encuentre "USB-C".
    return [product.id, `${base} ${base.replace(/[-_/]+/g, "")}`];
  }),
);

// Expansión de términos coloquiales en español para la búsqueda del catálogo.
const SEARCH_SYNONYMS = {
  memoria: ["memoria", "ram"],
  memorias: ["memoria", "ram"],
  disco: ["disco", "ssd", "almacenamiento"],
  discos: ["disco", "ssd", "almacenamiento"],
  portatil: ["portatil", "laptop"],
  computadora: ["computadora", "pc"],
  raton: ["raton", "mouse"],
  audifono: ["audifono", "audifonos", "headset"],
  audifonos: ["audifono", "audifonos", "headset"],
};

const VISUAL_CONFIG = {
  laptop: { icon: "laptop", labels: ["CPU", "RAM", "ALMACENAMIENTO"] },
  desktop: { icon: "desktop", labels: ["CPU", "RAM", "ALMACENAMIENTO"] },
  monitor: { icon: "monitor", labels: ["TAMAÑO", "RESOLUCIÓN", "TASA"] },
  ssd: { icon: "ssd", labels: ["CAPACIDAD", "TIPO", "INTERFAZ"] },
  ram: { icon: "ram", labels: ["CAPACIDAD", "TIPO", "FRECUENCIA"] },
  gpu: { icon: "gpu", labels: ["MEMORIA", "SALIDA 1", "SALIDA 2"] },
  cpu: { icon: "cpu", labels: ["NÚCLEOS", "HILOS", "GPU"] },
  keyboard: { icon: "keyboard", labels: ["TIPO", "FORMATO", "CONEXIÓN"] },
  mouse: { icon: "mouse", labels: ["SENSOR", "BOTONES", "CONEXIÓN"] },
  headset: { icon: "headset", labels: ["CONEXIÓN", "INCLUYE", "CONFORT"] },
  router: { icon: "router", labels: ["ESTÁNDAR", "BANDAS", "CONEXIONES"] },
  printer: { icon: "printer", labels: ["FUNCIÓN", "CONECTIVIDAD", "PAPEL"] },
};

const BADGE_VARIANTS = {
  "Más solicitada": "accent",
  Oferta: "offer",
  "Upgrade fácil": "success",
  "Últimas piezas": "warning",
  "Wi-Fi 6": "data",
};

const state = {
  category: "all",
  query: "",
  sort: "featured",
  quote: loadQuote(),
};

/* ==========================================================================
   Cotización (estado + localStorage validado)
   ========================================================================== */

function findProduct(id) {
  return PRODUCTS.find((product) => product.id === id) ?? null;
}

function categoryValue(category) {
  return normalizeText(category.id) === "todos" ? "all" : category.id;
}

function loadQuote() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const items = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== "object" || typeof entry.id !== "string") continue;
      if (items.some((item) => item.id === entry.id)) continue;
      const product = findProduct(entry.id);
      const qtyNumber = Number(entry.qty);
      if (!product || !Number.isFinite(qtyNumber)) continue;
      items.push({ id: product.id, qty: Math.min(99, Math.max(1, Math.trunc(qtyNumber))) });
    }
    return items;
  } catch {
    return [];
  }
}

function persistQuote() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.quote));
  } catch {
    // El almacenamiento local puede no estar disponible; la cotización sigue en memoria.
  }
}

function quoteCount() {
  return state.quote.reduce((total, item) => total + item.qty, 0);
}

function quoteSubtotal() {
  return state.quote.reduce((total, item) => {
    const product = findProduct(item.id);
    return total + (product ? product.price * item.qty : 0);
  }, 0);
}

/* ==========================================================================
   Toast
   ========================================================================== */

let toastTimer = 0;

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  const label = $("span", toast);
  if (label) label.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
}

/* ==========================================================================
   Catálogo
   ========================================================================== */

function syncCategoryButtons() {
  const filters = $("#category-filters");
  if (!filters) return;
  for (const button of $$(".filter-tab", filters)) {
    button.setAttribute("aria-pressed", button.dataset.filter === state.category ? "true" : "false");
  }
}

function renderCategories() {
  const filters = $("#category-filters");
  if (!filters) return;
  const buttons = CATEGORIES.map((category) => {
    const value = categoryValue(category);
    return h("button", {
      class: "filter-tab",
      type: "button",
      dataset: { filter: value },
      attrs: { "aria-pressed": state.category === value ? "true" : "false" },
      text: category.label,
      on: {
        click: () => {
          state.category = value;
          syncCategoryButtons();
          renderProducts();
        },
      },
    });
  });
  filters.replaceChildren(...buttons);
}

function getVisibleProducts() {
  const tokens = normalizeText(state.query).split(/\s+/).filter(Boolean);
  const filtered = PRODUCTS.filter((product) => {
    if (state.category !== "all" && product.category !== state.category) return false;
    if (tokens.length === 0) return true;
    const haystack = PRODUCT_SEARCH.get(product.id) ?? "";
    return tokens.every((token) => {
      const alternatives = SEARCH_SYNONYMS[token] ?? [token];
      return alternatives.some((alternative) => haystack.includes(alternative));
    });
  });

  const sorted = [...filtered];
  if (state.sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
  else if (state.sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
  else if (state.sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "es-MX"));
  return sorted;
}

function productCard(product) {
  const config = VISUAL_CONFIG[product.visual] ?? { icon: "box", labels: ["DATO 1", "DATO 2", "DATO 3"] };
  const badge = product.badge
    ? h("span", {
        class: `product-badge is-${BADGE_VARIANTS[product.badge] ?? "neutral"}`,
        text: product.badge,
      })
    : null;

  const specs = h(
    "dl",
    { class: "product-specs" },
    product.specs.map((spec, index) =>
      h(
        "div",
        { class: "spec-row" },
        h("dt", { text: config.labels[index] ?? `DATO ${index + 1}` }),
        h("dd", { text: spec }),
      ),
    ),
  );

  const pricing = h(
    "div",
    { class: "product-pricing" },
    product.oldPrice ? h("s", { class: "old-price", text: formatMoney(product.oldPrice) }) : null,
    h("span", { class: "price", text: formatMoney(product.price) }),
  );

  const addButton = h(
    "button",
    {
      class: "add-quote-btn",
      type: "button",
      dataset: { addProduct: product.id },
      attrs: { "aria-label": `Agregar ${product.name} a la cotización` },
    },
    icon("plus"),
    h("span", { text: "Agregar" }),
  );

  return h(
    "article",
    { class: "product-card", dataset: { category: product.category, productId: product.id } },
    h("div", { class: "product-top" }, h("span", { class: "product-icon" }, icon(config.icon)), badge),
    h("h3", { class: "product-title", text: product.name }),
    h("p", { class: "product-description", text: product.description }),
    specs,
    h("div", { class: "product-footer" }, pricing, addButton),
  );
}

function renderProducts() {
  const grid = $("#product-grid");
  if (!grid) return;
  const products = getVisibleProducts();
  grid.replaceChildren(...products.map(productCard));
  grid.hidden = products.length === 0;
  const empty = $("#empty-results");
  if (empty) empty.hidden = products.length > 0;
  const count = $("#results-count");
  if (count) count.textContent = `${products.length} ${products.length === 1 ? "producto" : "productos"}`;
}

function clearFilters() {
  state.category = "all";
  state.query = "";
  state.sort = "featured";
  const search = $("#product-search");
  const sort = $("#product-sort");
  if (search) search.value = "";
  if (sort) sort.value = "featured";
  syncCategoryButtons();
  renderProducts();
  if (search) search.focus();
}

/* ==========================================================================
   Mantenimiento
   ========================================================================== */

function renderServices() {
  const grid = $("#service-grid");
  if (!grid) return;
  const cards = SERVICES.map((service) =>
    h(
      "article",
      { class: "service-card" },
      h(
        "div",
        { class: "service-head" },
        h(
          "div",
          { class: "service-title" },
          h("span", { class: "service-icon" }, icon(service.icon)),
          h("h3", { text: service.name }),
        ),
        h("span", { class: "service-price", text: service.priceLabel }),
      ),
      h("p", { class: "service-description", text: service.description }),
      h(
        "ul",
        { class: "service-features", attrs: { "aria-label": `Incluye ${service.name}` } },
        service.features.map((feature) => h("li", {}, icon("check"), h("span", { text: feature }))),
      ),
    ),
  );
  grid.replaceChildren(...cards);
}

/* ==========================================================================
   Drawer de cotización
   ========================================================================== */

function updateQuoteIndicators(bump = false) {
  const count = quoteCount();
  for (const el of $$("[data-quote-count]")) el.textContent = String(count);
  for (const button of $$(".quote-button")) {
    button.setAttribute("aria-label", `Abrir cotización, ${count} ${count === 1 ? "artículo" : "artículos"}`);
  }
  if (bump) {
    for (const el of $$(".quote-count")) {
      el.classList.remove("is-bumped");
      void el.offsetWidth;
      el.classList.add("is-bumped");
    }
  }
}

function quoteEmptyNode() {
  return h(
    "div",
    { class: "quote-empty" },
    h("span", { class: "quote-empty-icon" }, icon("cart")),
    h("h3", { text: "Tu cotización está vacía" }),
    h("p", { text: "Agrega productos del catálogo para armar tu solicitud." }),
    h(
      "a",
      {
        class: "button button-secondary",
        href: "#hardware",
        dataset: { closeDrawer: "true" },
      },
      "Explorar hardware",
    ),
  );
}

function quoteItemNode(item) {
  const product = findProduct(item.id);
  if (!product) return null;
  const category = CATEGORY_LABELS.get(product.category) ?? "Producto";
  const minus = h(
    "button",
    {
      type: "button",
      dataset: { action: "decrease" },
      attrs: {
        "aria-label": `Quitar una unidad de ${product.name}`,
        disabled: item.qty <= 1,
      },
    },
    icon("minus"),
  );
  const plus = h(
    "button",
    {
      type: "button",
      dataset: { action: "increase" },
      attrs: {
        "aria-label": `Agregar una unidad de ${product.name}`,
        disabled: item.qty >= 99,
      },
    },
    icon("plus"),
  );
  const remove = h(
    "button",
    {
      class: "quote-remove",
      type: "button",
      dataset: { action: "remove" },
      attrs: { "aria-label": `Quitar ${product.name} de la cotización` },
    },
    icon("trash"),
  );

  return h(
    "article",
    { class: "quote-item", dataset: { itemId: product.id } },
    h("div", { class: "quote-item-head" }, h("h3", { text: product.name }), remove),
    h("p", { class: "quote-item-meta", text: `${category} · ${formatMoney(product.price)} c/u` }),
    h(
      "div",
      { class: "quote-item-foot" },
      h(
        "div",
        {
          class: "qty-control",
          attrs: { role: "group", "aria-label": `Cantidad de ${product.name}` },
        },
        minus,
        h("span", { text: String(item.qty), attrs: { "aria-live": "polite" } }),
        plus,
      ),
      h("strong", { class: "quote-line-total", text: formatMoney(product.price * item.qty) }),
    ),
  );
}

function renderQuote() {
  const body = $("#quote-items");
  if (!body) return;
  const isEmpty = state.quote.length === 0;
  if (isEmpty) {
    body.replaceChildren(quoteEmptyNode());
  } else {
    const nodes = state.quote.map(quoteItemNode).filter(Boolean);
    body.replaceChildren(...nodes);
  }
  const footer = $("#quote-footer");
  if (footer) footer.hidden = isEmpty;
  const subtotal = $("#quote-subtotal");
  if (subtotal) subtotal.textContent = formatMoney(quoteSubtotal());
  const send = $("#send-quote");
  if (send) send.disabled = isEmpty;
}

function commitQuote({ bump = false } = {}) {
  persistQuote();
  renderQuote();
  updateQuoteIndicators(bump);
}

function addToQuote(id, triggerButton) {
  const product = findProduct(id);
  if (!product) return;
  const existing = state.quote.find((item) => item.id === id);
  if (existing) existing.qty = Math.min(99, existing.qty + 1);
  else state.quote.push({ id, qty: 1 });
  commitQuote({ bump: true });
  showToast(`${product.name} agregado a tu cotización`);

  if (triggerButton instanceof HTMLButtonElement) {
    const label = $("span", triggerButton);
    if (label) {
      label.textContent = "Agregado";
      triggerButton.classList.add("is-added");
      window.clearTimeout(Number(triggerButton.dataset.resetTimer || 0));
      const timer = window.setTimeout(() => {
        label.textContent = "Agregar";
        triggerButton.classList.remove("is-added");
      }, 1200);
      triggerButton.dataset.resetTimer = String(timer);
    }
  }
}

function restoreQuoteFocus(id, action) {
  const body = $("#quote-items");
  if (!body) return;
  const item = $$(".quote-item", body).find((el) => el.dataset.itemId === id);
  if (!item) {
    $("#close-quote")?.focus();
    return;
  }
  let target = $(`button[data-action="${action}"]`, item);
  if (!target || target.disabled) {
    target =
      $('button[data-action="increase"]', item) ??
      $('button[data-action="decrease"]', item) ??
      $(".quote-remove", item);
  }
  target?.focus();
}

function changeQty(id, delta) {
  const item = state.quote.find((entry) => entry.id === id);
  if (!item) return;
  const next = Math.min(99, Math.max(1, item.qty + delta));
  if (next === item.qty) return;
  item.qty = next;
  commitQuote();
  restoreQuoteFocus(id, delta > 0 ? "increase" : "decrease");
}

function removeQuoteItem(id) {
  const index = state.quote.findIndex((entry) => entry.id === id);
  if (index < 0) return;
  const [removed] = state.quote.splice(index, 1);
  const product = findProduct(removed.id);
  commitQuote();
  showToast(`${product?.name ?? "Producto"} se quitó de tu cotización`);
  const body = $("#quote-items");
  const remaining = body ? $$(".quote-remove", body) : [];
  const target = remaining[Math.min(index, remaining.length - 1)] ?? $("#close-quote");
  target?.focus();
}

function clearQuote() {
  if (state.quote.length === 0) return;
  state.quote = [];
  commitQuote();
  showToast("Cotización vaciada");
  $("#close-quote")?.focus();
}

/* ==========================================================================
   WhatsApp
   ========================================================================== */

function whatsappUrl(message) {
  const digits = String(SITE_CONFIG.whatsappNumber ?? "").replace(/\D/g, "");
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

function openWhatsApp(message) {
  const link = document.createElement("a");
  link.href = whatsappUrl(message);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  document.body.append(link);
  link.click();
  link.remove();
}

function buildQuoteMessage() {
  const lines = ["Hola TechNova Hardware, quiero solicitar una cotización:"];
  for (const item of state.quote) {
    const product = findProduct(item.id);
    if (!product) continue;
    lines.push(`• ${item.qty} × ${product.name} — ${formatMoney(product.price * item.qty)}`);
  }
  lines.push(
    "",
    `Subtotal estimado: ${formatMoney(quoteSubtotal())}`,
    "¿Me confirman disponibilidad y precio final? Gracias.",
  );
  return lines.join("\n");
}

function sendQuote() {
  if (state.quote.length === 0) return;
  openWhatsApp(buildQuoteMessage());
  showToast("Abriendo WhatsApp con tu cotización…");
}

/* ==========================================================================
   Drawer: apertura, cierre y foco
   ========================================================================== */

let lastFocusedBeforeDrawer = null;
let drawerCloseTimer = 0;

function openDrawer() {
  const drawer = $("#quote-drawer");
  const overlay = $("#drawer-overlay");
  if (!drawer || !overlay) return;
  window.clearTimeout(drawerCloseTimer);
  if (document.activeElement instanceof HTMLElement && !drawer.contains(document.activeElement)) {
    lastFocusedBeforeDrawer = document.activeElement;
  }
  overlay.hidden = false;
  drawer.hidden = false;
  document.body.classList.add("drawer-open");
  renderQuote();
  void drawer.offsetWidth;
  overlay.classList.add("is-open");
  drawer.classList.add("is-open");
  $("#close-quote")?.focus();
}

function closeDrawer({ restoreFocus = true } = {}) {
  const drawer = $("#quote-drawer");
  const overlay = $("#drawer-overlay");
  if (!drawer || !overlay || drawer.hidden) return;
  overlay.classList.remove("is-open");
  drawer.classList.remove("is-open");
  document.body.classList.remove("drawer-open");

  const finish = () => {
    overlay.hidden = true;
    drawer.hidden = true;
    const target = lastFocusedBeforeDrawer;
    lastFocusedBeforeDrawer = null;
    if (restoreFocus && target && document.contains(target)) target.focus();
  };

  window.clearTimeout(drawerCloseTimer);
  if (reducedMotion.matches) finish();
  else drawerCloseTimer = window.setTimeout(finish, 250);
}

function drawerFocusable() {
  const drawer = $("#quote-drawer");
  if (!drawer) return [];
  return $$(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    drawer,
  ).filter((el) => el.offsetParent !== null);
}

function trapFocus(event) {
  const drawer = $("#quote-drawer");
  if (!drawer || drawer.hidden || event.key !== "Tab") return;
  const focusable = drawerFocusable();
  if (focusable.length === 0) {
    event.preventDefault();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!drawer.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ==========================================================================
   Navegación móvil + scroll spy
   ========================================================================== */

function initNavigation() {
  const header = $("#site-header");
  const nav = $("#main-nav");
  const menuButton = $(".menu-button");
  if (!header || !nav || !menuButton) return;

  const setMenu = (open) => {
    header.classList.toggle("nav-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };

  menuButton.addEventListener("click", () => {
    setMenu(!header.classList.contains("nav-open"));
  });
  nav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("click", (event) => {
    if (header.classList.contains("nav-open") && event.target instanceof Node && !header.contains(event.target)) {
      setMenu(false);
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && header.classList.contains("nav-open")) setMenu(false);
  });
}

function initScrollSpy() {
  const header = $("#site-header");
  const entries = $$(".main-nav a[href^='#']")
    .map((link) => {
      const id = link.getAttribute("href")?.slice(1) ?? "";
      const section = document.getElementById(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);
  if (entries.length === 0) return;

  let ticking = false;
  const update = () => {
    ticking = false;
    header?.classList.toggle("is-scrolled", window.scrollY > 8);
    const offset = (header?.offsetHeight ?? 64) + 150;
    let active = entries[0];
    for (const entry of entries) {
      if (entry.section.getBoundingClientRect().top <= offset) active = entry;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      active = entries[entries.length - 1];
    }
    for (const entry of entries) {
      const current = entry === active;
      entry.link.classList.toggle("is-active", current);
      if (current) entry.link.setAttribute("aria-current", "location");
      else entry.link.removeAttribute("aria-current");
    }
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

/* ==========================================================================
   Formulario de contacto
   ========================================================================== */

function handleContactSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
  const data = new FormData(form);
  const name = cleanText(data.get("name"), 80);
  const phone = cleanText(data.get("phone"), 30);
  const service = cleanText(data.get("service"), 60);
  const details = cleanText(data.get("message"), 800);
  if (!name || !service) return;

  const lines = ["Hola TechNova Hardware:", `Soy ${name}. Me interesa: ${service}.`];
  if (phone) lines.push(`Teléfono: ${phone}`);
  if (details) lines.push(`Detalles: ${details}`);
  lines.push("", "¿Me pueden orientar, por favor?");

  openWhatsApp(lines.join("\n"));
  showToast("Abriendo WhatsApp con tu mensaje…");
}

/* ==========================================================================
   Inicialización
   ========================================================================== */

function init() {
  const year = $("#current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  renderCategories();
  renderServices();
  renderProducts();
  renderQuote();
  updateQuoteIndicators(false);

  const search = $("#product-search");
  if (search instanceof HTMLInputElement) {
    search.addEventListener("input", () => {
      state.query = search.value;
      renderProducts();
    });
  }

  const sort = $("#product-sort");
  if (sort instanceof HTMLSelectElement) {
    sort.addEventListener("change", () => {
      state.sort = sort.value;
      renderProducts();
    });
  }

  $("#clear-filters")?.addEventListener("click", clearFilters);

  const productGrid = $("#product-grid");
  productGrid?.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest("button[data-add-product]");
    if (!button || !productGrid.contains(button)) return;
    addToQuote(button.dataset.addProduct ?? "", button);
  });

  for (const button of $$("[data-open-quote]")) button.addEventListener("click", openDrawer);
  $("#close-quote")?.addEventListener("click", closeDrawer);
  $("#drawer-overlay")?.addEventListener("click", closeDrawer);
  $("#clear-quote")?.addEventListener("click", clearQuote);
  $("#send-quote")?.addEventListener("click", sendQuote);

  const drawerBody = $("#quote-items");
  drawerBody?.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;
    if (event.target.closest("[data-close-drawer]")) {
      closeDrawer({ restoreFocus: false });
      return;
    }
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const item = button.closest("[data-item-id]");
    if (!item) return;
    const id = item.dataset.itemId ?? "";
    const action = button.dataset.action;
    if (action === "increase") changeQty(id, 1);
    else if (action === "decrease") changeQty(id, -1);
    else if (action === "remove") removeQuoteItem(id);
  });

  document.addEventListener("keydown", (event) => {
    const drawer = $("#quote-drawer");
    const drawerOpen = drawer && !drawer.hidden;
    if (event.key === "Escape") {
      if (drawerOpen) {
        event.preventDefault();
        closeDrawer();
        return;
      }
      const header = $("#site-header");
      const menuButton = $(".menu-button");
      if (header?.classList.contains("nav-open")) {
        header.classList.remove("nav-open");
        menuButton?.setAttribute("aria-expanded", "false");
        menuButton?.setAttribute("aria-label", "Abrir menú");
        menuButton?.focus();
      }
      return;
    }
    trapFocus(event);
  });

  $("#contact-form")?.addEventListener("submit", handleContactSubmit);

  initNavigation();
  initScrollSpy();
}

init();
