// =========================================================================
// 1. FIREBASE AUTH & EMAILJS CONFIGURATION (ZERO HARDCODED CREDENTIALS)
// =========================================================================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBfuerIaa_BEZHRHCjwj0BIo3g0gQLQH9I",
  authDomain: "online-tool-provide.firebaseapp.com",
  databaseURL: "https://online-tool-provide-default-rtdb.firebaseio.com",
  projectId: "online-tool-provide",
  storageBucket: "online-tool-provide.firebasestorage.app",
  messagingSenderId: "267135737058",
  appId: "1:267135737058:web:9236469016c6592bc712bb",
  measurementId: "G-92EXF8P3ZD"
};

if (typeof firebase !== "undefined" && !firebase.apps.length) {
  firebase.initializeApp(FIREBASE_CONFIG);
}

const EMAILJS_CONFIG = {
  publicKey: "RuX5M0ZSZP5g_PkKr",
  serviceId: "service_wskuz6i",
  templateId: "template_90v66pb"
};

if (typeof emailjs !== "undefined") {
  emailjs.init({ publicKey: EMAILJS_CONFIG.publicKey });
}

let pendingAdminOtpHash = null;
let pendingAdminOtpExpiry = 0;
let pendingAdminOtpAttempts = 0;
let isAdminOtpVerified = false;

const CATEGORY_META = {
  "AI Tools": {
    bg: "linear-gradient(135deg, #EEF2FF, #E0E7FF)",
    color: "#4F46E5",
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v4"/><path d="m16.2 7.8 2.9-2.9"/><path d="M18 12h4"/><path d="m16.2 16.2 2.9 2.9"/><path d="M12 18v4"/><path d="m4.9 19.1 2.9-2.9"/><path d="M2 12h4"/><path d="m4.9 4.9 2.9 2.9"/><circle cx="12" cy="12" r="3"/></svg>`
  },
  "Productivity": {
    bg: "linear-gradient(135deg, #ECFDF5, #D1FAE5)",
    color: "#059669",
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
  },
  "Design": {
    bg: "linear-gradient(135deg, #FFF1F2, #FFE4E6)",
    color: "#E11D48",
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>`
  },
  "Developer Tools": {
    bg: "linear-gradient(135deg, #F0F9FF, #E0F2FE)",
    color: "#0284C7",
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`
  },
  "SaaS": {
    bg: "linear-gradient(135deg, #F5F3FF, #EDE9FE)",
    color: "#7C3AED",
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`
  },
  "Marketing": {
    bg: "linear-gradient(135deg, #FFF7ED, #FFEDD5)",
    color: "#EA580C",
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`
  },
  "Mobile Apps": {
    bg: "linear-gradient(135deg, #ECFEFF, #CFFAFE)",
    color: "#0891B2",
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>`
  }
};

function getCatMeta(name) {
  return CATEGORY_META[name] || {
    bg: "linear-gradient(135deg, #EFF6FF, #DBEAFE)",
    color: "#2563EB",
    svg: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`
  };
}

const DEFAULT_PRODUCTS = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    developer: "OpenAI",
    letter: "G",
    logoUrl: "",
    color: "#10A37F",
    category: "AI Tools",
    pricing: "Free & Premium",
    priceLabel: "Free / $20 mo",
    rating: 4.8,
    isUserSubmitted: false,
    addedAt: "2026-11-01 10:00 AM",
    tagline: "Get answers, generate ideas, and automate workflows with conversational AI.",
    description: "ChatGPT is OpenAI's conversational AI assistant capable of drafting content, debugging code, analyzing files, and brainstorming complex workflows.",
    features: ["Multimodal text, image & file analysis", "Custom GPTs & API access", "Code interpreter & data analysis", "Team & Enterprise workspaces"],
    bestFor: "Creators, developers, researchers & teams",
    website: "https://chat.openai.com",
    reviews: [
      { user: "Aarav Patel", rating: 5, comment: "Essential daily tool for coding, documentation, and quick research." }
    ]
  },
  {
    id: "notion",
    name: "Notion",
    developer: "Notion Labs",
    letter: "N",
    logoUrl: "",
    color: "#111827",
    category: "Productivity",
    pricing: "Free & Premium",
    priceLabel: "Free / $10 mo",
    rating: 4.7,
    isUserSubmitted: false,
    addedAt: "2026-11-02 11:30 AM",
    tagline: "All-in-one workspace for your notes, docs, wikis, and project management.",
    description: "Notion blends everyday work apps into one connected workspace where teams write, plan, collaborate, and organize knowledge bases.",
    features: ["Connected docs, wikis & databases", "Kanban, timeline & calendar views", "Integrated Notion AI writing assistant", "Community project templates"],
    bestFor: "Startups, product teams & students",
    website: "https://notion.so",
    reviews: []
  },
  {
    id: "figma",
    name: "Figma",
    developer: "Figma Inc.",
    letter: "F",
    logoUrl: "",
    color: "#F24E1E",
    category: "Design",
    pricing: "Free & Premium",
    priceLabel: "Free / $15 mo",
    rating: 4.8,
    isUserSubmitted: false,
    addedAt: "2026-11-03 09:15 AM",
    tagline: "Collaborative interface design and interactive prototyping made simple.",
    description: "Figma is a browser-based UI/UX design platform enabling real-time multiplayer wireframing, design systems, and developer handoff.",
    features: ["Real-time multiplayer canvas", "Auto-layout & reusable components", "Dev Mode for CSS/code inspection", "FigJam online whiteboarding"],
    bestFor: "UI/UX designers & frontend teams",
    website: "https://figma.com",
    reviews: []
  },
  {
    id: "canva",
    name: "Canva",
    developer: "Canva Pty Ltd",
    letter: "C",
    logoUrl: "",
    color: "#7C3AED",
    category: "Design",
    pricing: "Free & Premium",
    priceLabel: "Free / $12.99 mo",
    rating: 4.6,
    isUserSubmitted: false,
    addedAt: "2026-11-04 02:00 PM",
    tagline: "Create stunning social graphics, presentations, and videos with ease.",
    description: "Canva empowers creators and marketing teams to produce brand-consistent visuals using drag-and-drop templates and Magic Studio AI tools.",
    features: ["Ready-to-use social & deck templates", "Magic Resize & Background Remover", "Brand Kit fonts & color palettes", "Social media content planner"],
    bestFor: "Marketers, educators & small businesses",
    website: "https://canva.com",
    reviews: []
  },
  {
    id: "grammarly",
    name: "Grammarly",
    developer: "Grammarly Inc.",
    letter: "G",
    logoUrl: "",
    color: "#059669",
    category: "Productivity",
    pricing: "Free & Premium",
    priceLabel: "Free / $12 mo",
    rating: 4.7,
    isUserSubmitted: false,
    addedAt: "2026-11-05 04:20 PM",
    tagline: "AI writing partner for clear, mistake-free communication everywhere.",
    description: "Grammarly provides real-time grammar, tone, clarity, and generative writing assistance across browsers, emails, and desktop apps.",
    features: ["Real-time grammar & tone detection", "Full-sentence clarity rewrites", "Plagiarism & citation checker", "Works across Gmail, Docs & Slack"],
    bestFor: "Writers, professionals & students",
    website: "https://grammarly.com",
    reviews: []
  },
  {
    id: "claude",
    name: "Claude",
    developer: "Anthropic",
    letter: "C",
    logoUrl: "",
    color: "#D97706",
    category: "AI Tools",
    pricing: "Free & Premium",
    priceLabel: "Free / $20 mo",
    rating: 4.9,
    isUserSubmitted: false,
    addedAt: "2026-11-06 01:10 PM",
    tagline: "Next-generation AI assistant built for deep reasoning, coding, and long docs.",
    description: "Claude excels at nuanced writing, large context window document analysis, and clean full-stack code generation with Artifacts.",
    features: ["200K+ token context window", "Interactive Artifacts live preview", "Coding & refactoring workflows", "Enterprise-grade data privacy"],
    bestFor: "Software engineers, analysts & writers",
    website: "https://claude.ai",
    reviews: []
  },
  {
    id: "gemini",
    name: "Gemini",
    developer: "Google",
    letter: "✦",
    logoUrl: "",
    color: "#2563EB",
    category: "AI Tools",
    pricing: "Free & Premium",
    priceLabel: "Free / $19.99 mo",
    rating: 4.8,
    isUserSubmitted: false,
    addedAt: "2026-11-07 03:45 PM",
    tagline: "Multimodal AI deeply integrated with Google Workspace and real-time search.",
    description: "Gemini combines reasoning across text, code, audio, and video with seamless integration into Gmail, Docs, Drive, and Android.",
    features: ["Native Google Workspace integration", "1M+ token context window", "Real-time Google Search grounding", "Multimodal audio, video & code reasoning"],
    bestFor: "Google Workspace users & researchers",
    website: "https://gemini.google.com",
    reviews: []
  },
  {
    id: "cursor",
    name: "Cursor",
    developer: "Anysphere",
    letter: "⌘",
    logoUrl: "",
    color: "#0F172A",
    category: "Developer Tools",
    pricing: "Free & Premium",
    priceLabel: "Free / $20 mo",
    rating: 4.9,
    isUserSubmitted: false,
    addedAt: "2026-11-08 05:10 PM",
    tagline: "The AI-first code editor built to make developers extraordinarily productive.",
    description: "Cursor is a VS Code fork with native codebase indexing, multi-file AI edits, and predictive tab autocomplete.",
    features: ["Full repository semantic indexing", "Multi-file Composer agent", "Smart Tab autocomplete", "Supports VS Code extensions"],
    bestFor: "Full-stack & SaaS developers",
    website: "https://cursor.com",
    reviews: []
  },
  {
    id: "perplexity",
    name: "Perplexity",
    developer: "Perplexity AI",
    letter: "P",
    logoUrl: "",
    color: "#0284C7",
    category: "AI Tools",
    pricing: "Free & Premium",
    priceLabel: "Free / $20 mo",
    rating: 4.8,
    isUserSubmitted: false,
    addedAt: "2026-11-09 06:00 PM",
    tagline: "AI-powered answer engine with real-time web citations and deep research.",
    description: "Perplexity replaces traditional link-heavy search with direct, cited answers sourced live from academic papers, news, and the web.",
    features: ["Real-time cited web answers", "Pro Deep Research mode", "File & PDF upload analysis", "Switchable AI models"],
    bestFor: "Researchers, founders & students",
    website: "https://perplexity.ai",
    reviews: []
  },
  {
    id: "midjourney",
    name: "Midjourney",
    developer: "Midjourney Inc.",
    letter: "M",
    logoUrl: "",
    color: "#4F46E5",
    category: "Design",
    pricing: "Paid",
    priceLabel: "$10 / mo",
    rating: 4.8,
    isUserSubmitted: false,
    addedAt: "2026-11-10 07:30 PM",
    tagline: "Create photorealistic artwork, brand concepts, and stunning visuals via AI.",
    description: "Midjourney generates high-detail imagery with strong artistic lighting, texture fidelity, and stylistic control.",
    features: ["High-resolution image rendering", "Style & character consistency", "Web editor with inpainting", "Commercial usage rights"],
    bestFor: "Creative directors & digital artists",
    website: "https://midjourney.com",
    reviews: []
  }
];

const STORAGE_KEY_PRODUCTS = "toolspace_real_products_v3";
const STORAGE_KEY_FAVS = "toolspace_real_favs_v3";
const STORAGE_KEY_ADMIN_SESSION = "toolspace_admin_session_v3";
const STORAGE_KEY_ACTIVE_ROUTE = "toolspace_active_route_v1";
const STORAGE_KEY_ACTIVE_DETAIL = "toolspace_active_detail_v1";

let PRODUCTS = loadProducts();
let favoriteIds = loadFavorites();
let compareIds = PRODUCTS.slice(0, 3).map(p => p.id);
let selectedDetailId = loadPersistedDetailId();
let selectedDetailTab = "overview";
let uploadedLogoDataUrl = "";
let uploadedGalleryImages = [];
let lightboxImagesList = [];
let lightboxCurrentIdx = 0;

function loadProducts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map(item => {
          let pr = item.pricing;
          if ((pr === "Premium" || pr === "Freemium") && String(item.priceLabel || "").toLowerCase().includes("free")) {
            pr = "Free & Premium";
          }
          return { ...item, pricing: pr };
        });
      }
    }
  } catch (e) { }
  return [...DEFAULT_PRODUCTS];
}

function saveProducts() {
  try {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(PRODUCTS));
  } catch (e) {
    showToast("Browser storage full — active in current session.");
  }
  pushProductsToCloud();
}

const FIREBASE_DB_URL = "https://online-tool-provide-default-rtdb.firebaseio.com";

function compressImageDataUrl(dataUrl, maxDim = 220, quality = 0.82) {
  return new Promise((resolve) => {
    if (!dataUrl || typeof dataUrl !== "string") {
      resolve("");
      return;
    }
    const trimmed = dataUrl.trim();
    if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
      resolve(trimmed);
      return;
    }
    if (!trimmed.startsWith("data:image/")) {
      resolve("");
      return;
    }
    if (trimmed.startsWith("data:image/svg+xml")) {
      resolve(trimmed);
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        let width = img.naturalWidth || img.width || maxDim;
        let height = img.naturalHeight || img.height || maxDim;
        if (width > height) {
          if (width > maxDim) {
            height = Math.max(1, Math.round((height * maxDim) / width));
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.max(1, Math.round((width * maxDim) / height));
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(trimmed);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let out = canvas.toDataURL("image/jpeg", quality);
        if (!out || out.length < 40 || out === "data:,") {
          out = canvas.toDataURL("image/png");
        }
        resolve((out && out.length >= 40 && out !== "data:,") ? out : trimmed);
      } catch (e) {
        resolve(trimmed);
      }
    };
    img.onerror = () => resolve(trimmed);
    img.src = trimmed;
  });
}

function getFirebaseSubmissionsEndpoint() {
  const base = (FIREBASE_DB_URL || "").trim().replace(/\/+$/, "");
  if (!base) return "";
  return `${base}/submissions.json`;
}

function sanitizeSingleProductForCloud(p) {
  const copy = { ...p };
  if (copy.logoUrl && copy.logoUrl.startsWith("data:") && copy.logoUrl.length > 220000) {
    copy.logoUrl = "";
  }
  if (Array.isArray(copy.images)) {
    copy.images = copy.images.filter(img => !img.startsWith("data:") || img.length <= 220000).slice(0, 2);
  }
  return copy;
}

const STORAGE_KEY_DELETED_IDS = "toolspace_deleted_ids_v1";

function getFirebaseDeletedIdsEndpoint() {
  const base = (FIREBASE_DB_URL || "").trim().replace(/\/+$/, "");
  if (!base) return "";
  return `${base}/deletedIds.json`;
}

function getDeletedProductIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DELETED_IDS);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch (e) {
    return new Set();
  }
}

async function getAdminAuthQueryParam() {
  try {
    if (typeof firebase !== "undefined" && firebase.auth().currentUser) {
      const token = await firebase.auth().currentUser.getIdToken();
      if (token) return `?auth=${encodeURIComponent(token)}`;
    }
  } catch (e) { }
  return "";
}

async function addDeletedProductId(productId) {
  if (!productId) return;
  const set = getDeletedProductIds();
  set.add(productId);
  try {
    localStorage.setItem(STORAGE_KEY_DELETED_IDS, JSON.stringify([...set]));
  } catch (e) { }
  const delEndpoint = getFirebaseDeletedIdsEndpoint();
  if (delEndpoint) {
    const authQ = await getAdminAuthQueryParam();
    fetch(`${baseSafe()}/deletedIds/${encodeURIComponent(productId)}.json${authQ}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(true)
    }).catch(() => { });
  }
}

function baseSafe() {
  return (FIREBASE_DB_URL || "").trim().replace(/\/+$/, "");
}

async function syncProductsFromCloud() {
  const subEndpoint = getFirebaseSubmissionsEndpoint();
  if (!subEndpoint) return;
  try {
    const base = baseSafe();
    const [res, delRes, logosRes] = await Promise.all([
      fetch(subEndpoint, { cache: "no-store" }),
      getFirebaseDeletedIdsEndpoint()
        ? fetch(getFirebaseDeletedIdsEndpoint(), { cache: "no-store" }).catch(() => null)
        : Promise.resolve(null),
      base
        ? fetch(`${base}/toolLogos.json`, { cache: "no-store" }).catch(() => null)
        : Promise.resolve(null)
    ]);
    if (!res.ok) return;
    const rawSubs = await res.json();
    const rawLogos = (logosRes && logosRes.ok) ? await logosRes.json().catch(() => null) : null;

    const cloudDeletedSet = new Set();
    if (delRes && delRes.ok) {
      const rawDel = await delRes.json().catch(() => null);
      if (rawDel && typeof rawDel === "object") {
        Object.entries(rawDel).forEach(([k, v]) => {
          if (v) cloudDeletedSet.add(k);
        });
      }
    }

    const activeCloudTools = (rawSubs && typeof rawSubs === "object")
      ? Object.values(rawSubs).filter(
        item => item && typeof item === "object" && item.name && item.id && !item.isDeleted && !cloudDeletedSet.has(item.id)
      )
      : [];

    const activeCloudIds = new Set(activeCloudTools.map(t => t.id));
    const localDeletedSet = getDeletedProductIds();
    const allDeletedIds = new Set([...localDeletedSet, ...cloudDeletedSet]);

    const baseProducts = PRODUCTS.filter(p => {
      if (allDeletedIds.has(p.id)) return false;
      if (p.isUserSubmitted && !activeCloudIds.has(p.id)) return false;
      return true;
    });

    const existingIds = new Set(baseProducts.map(p => p.id));
    const merged = [...baseProducts];
    activeCloudTools.forEach(tool => {
      const backupLogo = (rawLogos && typeof rawLogos === "object") ? rawLogos[tool.id] : "";
      if (!tool.logoUrl && typeof backupLogo === "string" && backupLogo.trim()) {
        tool.logoUrl = backupLogo.trim();
      }
      if (!allDeletedIds.has(tool.id) && !existingIds.has(tool.id)) {
        merged.unshift(tool);
        existingIds.add(tool.id);
      }
    });
    merged.forEach(item => {
      const backupLogo = (rawLogos && typeof rawLogos === "object") ? rawLogos[item.id] : "";
      if (!item.logoUrl && typeof backupLogo === "string" && backupLogo.trim()) {
        item.logoUrl = backupLogo.trim();
      }
    });

    PRODUCTS = merged.length > 0 ? merged : [...DEFAULT_PRODUCTS];
    try {
      localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(PRODUCTS));
    } catch (e) { }
    refreshAllViews();
    const r = getInitialRoute();
    if (r === "detail") renderProductDetail(selectedDetailId);
  } catch (err) { }
}

async function pushNewToolToCloud(newProduct) {
  const subEndpoint = getFirebaseSubmissionsEndpoint();
  const base = baseSafe();
  if (!subEndpoint || !newProduct) return false;
  try {
    const payload = sanitizeSingleProductForCloud(newProduct);
    if (base && payload.id && payload.logoUrl && payload.logoUrl.length <= 150000) {
      await fetch(`${base}/toolLogos/${encodeURIComponent(payload.id)}.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload.logoUrl)
      }).catch(() => { });
    }
    const res = await fetch(subEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return Boolean(res && res.ok);
  } catch (err) {
    return false;
  }
}

async function deleteToolFromCloud(productId, productName = "") {
  const base = (FIREBASE_DB_URL || "").trim().replace(/\/+$/, "");
  if (!base || !productId) return false;
  try {
    const authQ = await getAdminAuthQueryParam();
    const subEndpoint = `${base}/submissions.json`;
    const res = await fetch(subEndpoint, { cache: "no-store" });
    if (!res.ok) return false;
    const rawSubs = await res.json();
    if (!rawSubs || typeof rawSubs !== "object") return true;

    const matchingKeys = Object.entries(rawSubs)
      .filter(([, item]) => item && typeof item === "object" && (
        item.id === productId || (productName && item.name === productName)
      ))
      .map(([key]) => key);

    for (const key of matchingKeys) {
      const delRes = await fetch(`${base}/submissions/${encodeURIComponent(key)}.json${authQ}`, {
        method: "DELETE"
      });
      if (!delRes.ok) return false;
    }
    await fetch(`${base}/toolLogos/${encodeURIComponent(productId)}.json${authQ}`, {
      method: "DELETE"
    }).catch(() => { });
    return true;
  } catch (err) {
    return false;
  }
}

async function pushProductsToCloud() {
  // Keep catalog push safe/no-op for bulk overwrite; new tools use pushNewToolToCloud()
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FAVS);
    if (raw) return JSON.parse(raw);
  } catch (e) { }
  return [];
}

function saveFavorites() {
  localStorage.setItem(STORAGE_KEY_FAVS, JSON.stringify(favoriteIds));
}

function getAdminSession() {
  try {
    if (!isAdminOtpVerified) return null;
    if (typeof firebase !== "undefined" && !firebase.auth().currentUser) return null;
    const raw = sessionStorage.getItem(STORAGE_KEY_ADMIN_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setAdminSession(email) {
  isAdminOtpVerified = true;
  sessionStorage.setItem(STORAGE_KEY_ADMIN_SESSION, JSON.stringify({ email, verifiedAt: Date.now() }));
  updateAdminHeaderUI();
}

function clearAdminSession() {
  isAdminOtpVerified = false;
  pendingAdminOtpHash = null;
  pendingAdminOtpExpiry = 0;
  sessionStorage.removeItem(STORAGE_KEY_ADMIN_SESSION);
  if (typeof firebase !== "undefined" && firebase.auth().currentUser) {
    firebase.auth().signOut().catch(() => { });
  }
  updateAdminHeaderUI();
}


// =========================================================================
// ADMIN-MANAGED PRODUCT CATEGORIES (3-ROW MATRIX, FILTERS & SUBMIT PICKER)
// =========================================================================
const STORAGE_KEY_ADMIN_CATEGORIES = "toolspace_admin_categories_v1";
const STORAGE_KEY_DELETED_CATEGORIES = "toolspace_deleted_categories_v1";
const DEFAULT_ADMIN_CATEGORIES = [
  "AI Tools",
  "Productivity",
  "Design",
  "Developer Tools",
  "SaaS",
  "Marketing",
  "Mobile Apps",
  "360 Degree Feedback Software",
  "360 Reviews Software",
  "3d Architecture Software",
  "3D Modeling Software",
  "3D Modeling Software For Free",
  "3D Modeling Software For PC",
  "401(k) Software",
  "AB Testing Software",
  "Absence Management Software",
  "ACA Management Software",
  "Access Governance Software",
  "Account Based Marketing Software",
  "Accounting Practice Management Software",
  "Accounting Software",
  "Accounting Software For Free",
  "Accounting Software For Individuals",
  "Accounting Software For Mac",
  "Accounting Software For PC",
  "Accounting Software For Small Business",
  "Accounts Payable Automation Software",
  "Accounts Payable Software",
  "Accounts Receivable Software",
  "Ad Blocker Software",
  "Ad Server Software",
  "Address Verification Software",
  "Admissions Software",
  "Advertising Agency Software",
  "Affiliate Marketing Software",
  "Affiliate Program & Software",
  "After Sales Service Software",
  "AI Accounting Software",
  "AI Agent Builders Software",
  "AI Agent Platform",
  "AI App Builder Software",
  "AI Content Writing",
  "AI CRM Software",
  "AI Data Science",
  "AI Image Generator Software",
  "AI Marketing Tools",
  "AI Product Demo Video Maker Software",
  "AI Recruiting Tools",
  "AI video Generator",
  "AI Voice Assistants",
  "AI Workflow Automation",
  "AI Writing Assistant Software",
  "Algo Trading Software",
  "All In One Marketing Platform",
  "Alumni Management Software",
  "Animation Software",
  "Animation Software For Free",
  "Animation Software For Mac",
  "Animation Software For PC",
  "Anti-spam Software",
  "AntiVirus Software",
  "API Management Software",
  "App Builder Software",
  "App Store Optimization (ASO) Tools",
  "Apparel Management Software",
  "Applicant Tracking System",
  "Application Development Software",
  "Application Lifecycle Management Software",
  "Application Performance Monitoring (APM) Tools",
  "Appointment Reminder Software",
  "Appointment Scheduling Software",
  "Architecture Software",
  "Artificial Intelligence Software",
  "Asset Management Software",
  "Asset Tracking Software",
  "Association Management Software",
  "Astrology Software",
  "Attendance Management Software",
  "Auction Software",
  "Audience Response Software",
  "Audio Conferencing Software",
  "Audio Editing Software",
  "Audit Software",
  "Augmented Reality Software",
  "Auto Dealer Accounting Software",
  "Auto Dialer Software",
  "Auto Dialer Software For PC",
  "Auto Repair Software",
  "Automated Testing Software",
  "Background Check Software",
  "Backup Software",
  "Backup Software For Free",
  "Backup Software For Mac",
  "Backup Software For PC",
  "Bakery Software",
  "Bank Reconciliation Software",
  "Banking System Software",
  "Bar Code Billing Software",
  "Beat Plan Software",
  "Beat Planning Software",
  "Benefits Administration Software",
  "Big Data Software",
  "Bill of Materials (BOM) Software",
  "Billing And Invoicing Software",
  "BIM Software",
  "Biometric Attendance Software",
  "Biometric Authentication Software",
  "Blockchain Analysis Tools",
  "Blockchain as a Service",
  "Blockchain Payment system",
  "Blockchain Platform",
  "Blockchain Security Software",
  "Board Management Software",
  "Bookmark Managers",
  "Bot Platforms Software",
  "Brand Ambassador Software",
  "Brand Management Software",
  "Brand Protection Software",
  "Browser Security Software",
  "Bug Fixing software",
  "Bug Tracking Software",
  "Bulk SMS Software",
  "Business Banking Software",
  "Business Checking Accounts",
  "Business Continuity Management Software",
  "Business Email Software",
  "Business Instant Messaging Software",
  "Business Intelligence Software",
  "Business Intelligence Software For Mac",
  "Business Management Software",
  "Business Management Software For Mac",
  "Business Phone Number Software",
  "Business Phone System",
  "Business Plan Software",
  "Business Plan Software For Free",
  "Business Process Management Software",
  "Business Process Management Software For Mac",
  "Business Software Deals",
  "Buy Now Pay Later Platforms",
  "Calendar Software",
  "Call Center Software",
  "Call Center Software For Mac",
  "Call Monitoring Software",
  "Call tracking Software",
  "Campaign Management Software",
  "Campground Management Software",
  "Campus Management Software",
  "Candidate Assessment Software & Tools",
  "Candidate Sourcing Software",
  "Car Rental Software",
  "Career Management Software",
  "Cash Flow Management Software",
  "Catalog Management Software",
  "CEM Software",
  "Cemetery Management Software",
  "Cemetery Software",
  "Channel Management Software",
  "Chargeback Software",
  "Chatbot Software",
  "Chatbots Software",
  "Chemical Software",
  "Cheque Printing Software",
  "Child Care Software",
  "Chiropractic Software",
  "Church Management Software",
  "Claim Management Software",
  "classroom management software",
  "Click Fraud Software",
  "Client Onboarding Software",
  "Cloud Call Center Software",
  "Cloud Communication Platforms",
  "Cloud Computing Software",
  "Cloud Contact Center Software",
  "Cloud Content Collaboration Software",
  "Cloud Cost Management Software",
  "Cloud Management Platform",
  "Cloud Management Platforms",
  "Cloud security software",
  "Cloud Storage Software",
  "Cloud Telephony and IVRS Software",
  "Club management software",
  "Content Collaboration Software",
  "Content Creation Software",
  "Content Delivery Network (CDN) Software",
  "Content Management Software For Mac",
  "Content Management System & Software",
  "Content Planning Tool",
  "Contest Software",
  "Continuous Integration Software",
  "Contract Management Software",
  "Contractor Management Software",
  "Conversation Intelligence Software",
  "Conversational AI Platforms",
  "Conversational Marketing Software",
  "Conversational Support Software",
  "Core Banking Software",
  "Corporate Learning Management System",
  "Creative management software",
  "Credit Card Processing System",
  "Credit Monitoring Software",
  "Credit Repair Software",
  "CRM Software",
  "CRM Software For Free",
  "CRM Software For Individuals",
  "CRM Software For Mac",
  "CRM Software For PC",
  "CRM Software For Small Business",
  "Cryptocurrency Exchange Software",
  "Cryptocurrency Wallets",
  "Currency Exchange Software",
  "Custom Software",
  "Customer Advocacy Software",
  "Customer Data Platform (CDP)",
  "Customer Experience Management Software",
  "Customer Feedback Software",
  "Customer Identity And Access Management (CIAM) Software",
  "Customer loyalty software",
  "customer service software",
  "Customer Success Software",
  "Customer Support Software",
  "Cybersecurity Software",
  "Dashboard Software",
  "Dashboard Software For Free",
  "Dashboard Software For Mac",
  "Data Annotation Software",
  "Data Center Security Software",
  "Data Entry Software",
  "Data Extraction Software",
  "Data Fabric Software",
  "Data Governance Software",
  "Data Labeling Software",
  "Data Loss Prevention (DLP) Software",
  "Data Management Software",
  "Data Management Software For Mac",
  "Data Mining Software",
  "Data Recovery Software",
  "data visualization software",
  "Database Management Software",
  "Delivery Management Software",
  "Demand Side Platform (DSP)",
  "Dental Imaging Software",
  "Dental Practice Software",
  "Dental Software",
  "Desktop As A Service (DaaS) Software",
  "DevOps Software",
  "Diagramming Software",
  "Diagramming Software For Mac",
  "Digital Adoption Platform Software",
  "Digital Asset Management Software",
  "Digital Experience Platform (DXP)",
  "digital signage software",
  "Direct Mail Automation Software",
  "Directory Software",
  "Disk Cleanup Software",
  "Dispute Management Software",
  "Distribution ERP Software",
  "Distribution Management Software",
  "Diversity Recruiting Software",
  "Document Control Software",
  "Document Creation Software",
  "Document Management Software",
  "Document Management Software For Mac",
  "Document Workflow Software",
  "Drop Shipping Software",
  "Dry Cleaning Software",
  "E-commerce Platforms",
  "eCommerce Inventory Management Software",
  "Ecommerce Software",
  "Ecommerce Software For Mac",
  "Ecommerce Tools",
  "EDiscovery Software",
  "Education ERP Software",
  "Education Software",
  "Electrical Design Software",
  "Electronic Data Interchange EDI Software",
  "Electronic Health Records Software",
  "Electronic Signature Software",
  "Email Archiving Software",
  "Email Encryption Software",
  "Email Finder Tools",
  "Email Management Software",
  "Email Marketing Software",
  "Email Marketing Software For Free",
  "Email Marketing Software For Mac",
  "Email Marketing Software For PC",
  "Email Signature Software",
  "Email Testing Tools",
  "Email Tracking Tools & Software",
  "Email Verification Tools",
  "Email Warmup Tools",
  "Employee Advocacy Platform",
  "Employee Assistance Program",
  "Employee Branding Software",
  "Employee Database Software",
  "Employee Engagement Software",
  "Employee Experience Management Software",
  "Employee Experience Platform",
  "Employee Incentive Program",
  "Employee Management Software",
  "Employee Mental Health Software",
  "Employee Monitoring Software",
  "Employee Onboarding Software",
  "Employee Performance Software",
  "Employee Recognition Software",
  "Employee Referral Software",
  "Employee Reward Program & Software",
  "Employee Scheduling Software",
  "Employer of Record (EOR) Software",
  "EMR and Clinic Management Software",
  "Encryption Key Management Software",
  "Encryption Software",
  "Encryption Software For Mac",
  "Encryption Software For PC",
  "Encryption Software For Small Business",
  "Endpoint Protection Software",
  "Enterprise AI Chatbots Software",
  "Enterprise Architecture Software",
  "Enterprise Asset Management (EAM) Software",
  "Enterprise Content Management Software",
  "Enterprise HR software",
  "Enterprise Payroll Software",
  "Enterprise Wiki Software",
  "eProcurement Software",
  "Equity Management Software",
  "ERP Software",
  "ERP Software For Free",
  "ERP Software For Mac",
  "ETL Tools",
  "Event Management Software",
  "Event Marketing Software",
  "Event Planning Software",
  "Event Registration & Ticketing Software",
  "Expense Management Software",
  "Expense Report Software",
  "Face Recognition Attendance Software",
  "Facial Recognition Software",
  "Facility Management Software",
  "Fashion Design Software",
  "FAX Server Software",
  "Fax Software",
  "Fax Software For Free",
  "Fax Software For Mac",
  "Fax Software For PC",
  "Field Service Management Software",
  "Field Service Management Software For Mac",
  "File Converter Software",
  "File Sharing Software Products",
  "File Sync Software",
  "File Transfer Software",
  "Financial Analysis Software",
  "Financial Close Software",
  "Financial CRM Software",
  "Financial Risk Management Software",
  "Financial Wellness Software",
  "Fitness Club and Gym Automation Software",
  "Fitness Software",
  "Fixed Asset Accounting Software",
  "Fleet Maintenance Software",
  "Fleet Management Software",
  "Fleet Management Software For Mac",
  "Food Delivery Software",
  "Free 3D Modeling Software",
  "Free Accounting Software",
  "Free Applicant Tracking System",
  "Free Contact Management Software",
  "Free CRM Software",
  "Free Fire Department Software",
  "Free Graphic Design Software",
  "Free Inventory Management Software",
  "Free Network Monitoring Software",
  "Free Payroll Software",
  "Free Project Management Software",
  "Free Recruiting Software",
  "Free Remote Access Software",
  "Free Scheduling Software",
  "Free Video Interview Software",
  "Free VPN Software",
  "Free Webinar Software",
  "Freelancer Management System",
  "Freight Management Software",
  "Fuel Management Software",
  "Fund Accounting Software",
  "Game Localization Software",
  "Gamification Software",
  "GDPR Compliance Software",
  "Generative AI Software",
  "Geographic Information System Software",
  "Global Payroll Software",
  "global video editing software",
  "GPS Tracking Software",
  "Graph Database",
  "Graphic Design Software",
  "Graphic Design Software For Free",
  "Graphic Design Software For Mac",
  "Graphic Design Software For PC",
  "Grocery Store POS system",
  "Gym Management Software",
  "HCM software",
  "Headless CMS Software",
  "Health Insurance Software",
  "Healthcare CRM Software",
  "Healthcare Software",
  "Healthcare Supply Chain Software",
  "Heat Map Software",
  "Help Desk Software",
  "Help Desk Software For Free",
  "Help Desk Software For Mac",
  "Home Care Software",
  "Hospital Asset Management Software",
  "Hospital Billing Software",
  "Hospital ERP Software",
  "Hospital Management Software",
  "Hosted Status Page Software",
  "Hotel Channel Management Software",
  "Hotel Front Desk Software",
  "Hotel Management Software",
  "Hotel Management Software For Mac",
  "Housing Society and Apartments Management Software",
  "HR Analytics Software",
  "HR Chatbot Software",
  "HR Employee Mobile App",
  "HR Software",
  "HR Software For Free",
  "HR Software For Mac",
  "HR software for Startups",
  "HRIS Software",
  "HRM Software",
  "Hybrid Event Platform",
  "Hybrid Events Software",
  "Idea Management Software",
  "Identity And Access Management (IAM) Software",
  "Identity Management Software",
  "Image Optimization Software",
  "Image Recognition Software",
  "Immigration CRM Software",
  "Immigration Software",
  "Inbound Call Tracking Software",
  "Incident Management Software",
  "Influencer Marketing Software",
  "Innovation Software",
  "Inside Sales Software",
  "Instagram Scheduling Software",
  "Institute management software",
  "Insurance Agency Software",
  "Insurance Policy Software",
  "Integration Software",
  "Interior Design Software",
  "Interior Design Software For Free",
  "Interior Design Software For Mac",
  "Interior Design Software For PC",
  "Internet Security Software",
  "Interview Scheduling Software",
  "Intranet Software",
  "Inventory Management Software",
  "Inventory Management Software For Free",
  "Inventory Management Software For PC",
  "Inventory software and Stock Management Software",
  "Investment Management Software",
  "Investment Portfolio Management Software",
  "IoT Device Management Software",
  "IPaaS Software",
  "Ipad Pos Software",
  "IT Alerting Software",
  "IT Asset Management (ITAM) Software",
  "IT Asset Management Software",
  "IT Project Management Software",
  "IT Service Management (ITSM) Software",
  "Iwms Software",
  "Java CMS Software",
  "Jewelry Store Management Software",
  "Job Board Software",
  "Job Evaluation Software",
  "Key Management Software",
  "Keyword Research Tools Software",
  "Knowledge Base Software",
  "Lab Management System & Software",
  "Label Printing Software",
  "Laboratory Information Management System (LIMS)",
  "Landing Page Software",
  "Language Learning Software",
  "Law Enforcement Software",
  "Law Firm and Advocates Software",
  "Law Practice Management Software",
  "Lead Capture Software",
  "Lead Generation Software & Tools",
  "Lead Management Software",
  "Lead Scoring Software",
  "Learning Experience Platform Software",
  "Learning Management Software",
  "Lease Management Software",
  "Leave Management Software",
  "Leave Management System",
  "Legal Billing Software",
  "Library Automation Software",
  "License Management Software",
  "Link Management Tools Software",
  "Live Chat Software",
  "Live Chat Software For Free",
  "Live Chat Software For Mac",
  "Live Chat Software For PC",
  "Live Stream Software For Mac",
  "Live Stream Software For PC",
  "Live Streaming Software & Platform",
  "Load Balancing Software",
  "Load Board Software",
  "Loan Management Software",
  "Loan Origination Software",
  "Local Listing Management Software",
  "Location Intelligence Software",
  "Log Analysis Software",
  "Logistics Software",
  "Logo Design Software",
  "Low Code Development Platform Software",
  "Low Code Development Platforms (LCDP) Software",
  "Loyalty Management Software",
  "Machine Learning Software",
  "machine translation software",
  "Maid Service Software",
  "Mailroom Management Software",
  "Mandi Software",
  "Manufacturing Execution Software",
  "Market Research Software",
  "Marketing Analytics Software",
  "Marketing Attribution Software",
  "Marketing Automation Software",
  "Marketing Planning Software",
  "Marketplace Software",
  "Massage Therapy Software",
  "Master Data Management Software",
  "Medical Billing Software",
  "Medical Imaging Software",
  "Medical Practice Management Software",
  "Medical Store Software",
  "Meeting Management Tools",
  "Meeting Software",
  "Mentoring Software",
  "Microsoft Partners",
  "Mind Mapping Software",
  "Mind Mapping Software For Free",
  "Mind Mapping Software For PC",
  "MLM Software",
  "Mobile Analytics Software",
  "Mobile Backend As A Service (MBaaS)",
  "Mobile Banking Software",
  "Mobile Content Management System",
  "Mobile Device Management (MDM) Software",
  "Mobile Event Apps",
  "Mobile Forms Automation Software",
  "Mobile Marketing Software",
  "Mobility Software",
  "MR Reporting Software",
  "MRP Software",
  "Msp Software",
  "Multi Channel Ecommerce Software",
  "Multi-Country Payroll Software",
  "Multichannel Retail Software",
  "Music Production Software",
  "Natural Language Processing (NLP) Software",
  "Network Management Software",
  "Network Mapping Software",
  "Network Monitoring Software",
  "Network Monitoring Software For Mac",
  "Network Security Software",
  "NFT Creation Software",
  "No Code App Builders",
  "No Code Development Platforms",
  "No-Code Development Platforms Software",
  "Nonprofit Accounting Software",
  "Nonprofit Crm Software",
  "Note Taking Software",
  "Note Taking Software For Mac",
  "Note Taking Software For PC",
  "NPS Software",
  "Nutrition Analysis Software",
  "Observability Software",
  "Occupational Therapy Software",
  "OCR Software",
  "Odoo Partners",
  "Oil And Gas Software",
  "OKR Software",
  "Omnichannel Communication Platform",
  "On-Premise Project Management Software",
  "Online Accounting Software",
  "Online Assessment Software",
  "Online Banking Software",
  "Online CRM Software",
  "Online Form Builder Software",
  "Online HR Software",
  "Online IDE",
  "Online Marketplace Optimization Tools",
  "Online Ordering Software",
  "Online Proofing Software",
  "OPD Management Software",
  "Open Source Project Management Software",
  "Open Source Tool",
  "Operating System Software",
  "Oracle Partner",
  "Order Management Software",
  "Org Chart Software",
  "OTT Platform",
  "Packaging Software",
  "PACS Software",
  "Parcel Audit Software",
  "Parking Management Software",
  "Partner Management Software",
  "Password Management Software",
  "Password Management Software For Mac",
  "Patch Management Software",
  "Patent Research Software",
  "Patient Case Management Software",
  "Patient Engagement Software",
  "Patient Management Software",
  "Patient Portal Software",
  "Patient Scheduling Software",
  "Payment Gateway Services",
  "Payment Gateway Software",
  "Payment Management Software",
  "Payment Processing Software",
  "Payroll & Benefits Software",
  "Payroll Accounting software",
  "Payroll Outsourcing Software",
  "Payroll Software",
  "Payroll Software For Free",
  "Payroll Software For Small Business",
  "PDF Software",
  "PEO Software",
  "People Analytics Software",
  "Performance Management System",
  "Permit Software",
  "Personal Data Removal Tool",
  "Personal Finance Software",
  "Personal Finance Software For Free",
  "Personal Finance Software For PC",
  "Personal Trainer Software",
  "Personalization Software",
  "Pet Relocation Software",
  "Pharma ERP Software",
  "Pharmaceutical Industry Software",
  "Pharmacy Billing Software",
  "Photo Editing Software",
  "Photo Editing Software For Free",
  "Photo Editing Software For PC",
  "Photography Studio Software",
  "Physical Security Software",
  "Physical Therapy Software",
  "Plagiarism Checker Software",
  "Plastic Surgery Software",
  "Platform As A Service Solutions",
  "Plumbing Estimating Software",
  "Plumbing Software",
  "Podcast Hosting Platforms",
  "Podcast Hosting Software",
  "Podiatry Software",
  "Point Of Sale Software",
  "Policy Management Software",
  "Political Campaign Software",
  "Polling Software",
  "Pool Service Software",
  "Pop-Up Builder Software",
  "Portal Software",
  "POS Billing Software",
  "POS Software",
  "POS Software For Free",
  "POS Software For PC",
  "PPC Software",
  "PR Software",
  "Practice Management Software",
  "Pre Employment Testing Software",
  "Predictive Analytics Software",
  "Presentation Software",
  "Presentation Software For PC",
  "Pricing Optimization Software",
  "Print Management Software",
  "Privileged Access Management (PAM) Software",
  "PRM Software",
  "Process Orchestration Software",
  "Procure To Pay Software",
  "Product Analytics Software",
  "product demo video software",
  "Product Information Management (PIM) Software",
  "Product Lifecycle Management (PLM) Software",
  "Product Lifecycle Management Software",
  "Product Management Software",
  "Product Roadmap Software",
  "Production Scheduling Software",
  "Productivity Bots Software",
  "Productivity Software",
  "Programmatic Advertising Outplacement",
  "Project Management Software",
  "Project Management Software For Free",
  "Project Management Software For Freelancers",
  "Project Management Software For Individuals",
  "Project Management Software For Mac",
  "Project Management Software For PC",
  "Project Management Software For Small Business",
  "Project Management Software In India",
  "Project Management Software In USA",
  "Project Management Software With Microsoft Teams Integration",
  "Project Management Software With Mobile App",
  "Project Management Software With Quickbooks Integration",
  "Project Management Software With Salesforce Integration",
  "Project Management Software With Slack Integration",
  "Project Management Software With Time Tracking",
  "Project Portfolio Management Software",
  "Proofreading Software",
  "Property Management Software",
  "Property Management Software For Mac",
  "Proposal Software",
  "Prototyping Software",
  "Public Transportation Software",
  "Public Works Software",
  "Publishing And Subscriptions Software",
  "Punch List Software",
  "Purchasing Software",
  "Push Notification Software",
  "QR Code Generator Software",
  "Qualitative Data Analysis Software",
  "Quality Management Software",
  "Queue Management Software",
  "Quick Commerce Software",
  "Quotation Management Software",
  "Rank Tracking Software",
  "Real Estate Agency Software",
  "Real Estate CMA Software",
  "Real Estate CRM Software",
  "Real Estate ERP",
  "Real Estate Investment Management Software",
  "Real Estate Marketing Software",
  "Real Estate Transaction Management Software",
  "Recruiting Agency Software",
  "Recruiting Automation Software",
  "Recruiting Software",
  "Recruitment CRM Software",
  "Recruitment Marketing Platforms",
  "Recurring Billing Software",
  "Recycling Software",
  "Reference Check Software",
  "Referral Management Software",
  "Registration Software",
  "Remote Access Software",
  "Remote Access Software For Free",
  "Remote Access Software For Mac",
  "Remote Access Software For PC",
  "Remote Monitoring And Management (RMM) Software",
  "Remote Support Tools",
  "Remote Work Software",
  "Repository Management Software",
  "Reputation Management Software",
  "Requirements Management Software",
  "Reservation & Booking Software",
  "Reservation and Booking Management Software",
  "Resource Management Software",
  "Restaurant Billing Software",
  "Restaurant Management Software",
  "Restaurant POS Software",
  "Restaurant Scheduling Software",
  "Retail Accounting software",
  "Retail Billing Software",
  "Retail POS Software",
  "Retail Software",
  "Retail Software For PC",
  "Retailing Software",
  "Risk Candidate Assessment Software",
  "Risk Management Software",
  "Robotic Process Automation (RPA) Software",
  "Route Planning Software",
  "Route Planning Software For PC",
  "Saas Management Software",
  "SaaS Spend Management Software",
  "Sales Coaching Software",
  "Sales Commission Software",
  "Sales CRM Software",
  "Sales Enablement Software",
  "Sales Engagement Software",
  "Sales Forecasting Software",
  "Sales Intelligence Software",
  "Sales Management Software",
  "Sales Pipeline Management Software",
  "Sales Prospecting Tools",
  "Sales Tracking Software",
  "Salesforce Automation Software",
  "Salon and Spa Software",
  "School ERP Software",
  "School Management Software",
  "School Management Software For Free",
  "School Management Software For Mac",
  "School Management Software For PC",
  "Screen Recording Software",
  "Screen Recording Software For Mac",
  "Screen Recording Software For PC",
  "Security Management System",
  "Seed To Sale Cannabis Software",
  "SEO Software",
  "SEO Software For Free",
  "Service Desk Software",
  "Shopping Cart Software",
  "Shopping Cart Software For Mac",
  "Simulation Software",
  "Single Sign On Software",
  "Single Sign-on (SSO) Platforms",
  "Site Search Software",
  "Skill Assessment Software",
  "Small Business HR Software",
  "SMS Marketing Software",
  "Social Media Advertising Tools",
  "Social Media Analytics Tools",
  "Social Media Management Software",
  "Social Media Marketing Software",
  "Social Networking Software",
  "Social Proof Marketing Software",
  "Software Development Analytics Tools",
  "Software Supply Chain Security",
  "Software Testing Tools",
  "Space Management Software",
  "Spa And Salon Management Software",
  "Speech Analytics Software",
  "Spend Management Software",
  "Spreadsheets Software",
  "Staffing Software",
  "Static Code Analysis Tools",
  "Statistical Analysis Software",
  "Stock Portfolio Management Software",
  "Student Information System Software",
  "Subscription Analytics Software",
  "Subscription Billing Software",
  "Subscription Management Software",
  "Supermarket Billing Software",
  "Supply Chain Business Networks Software",
  "Supply Chain Management Software",
  "Supply Chain Planning Software",
  "Supply Chain Suite",
  "Supply Chain Visibility Software",
  "Survey/ User Feedback Software",
  "Tag Management Software",
  "Takeoff Software",
  "Talent Management Software",
  "Talent Sourcing Software",
  "Task Management Software",
  "Task Management Software For Individuals",
  "Task Management Software For Mac",
  "Task Management Software For PC",
  "Tax Preparation Software",
  "Team Collaboration Software",
  "Team Management Software",
  "Tech Assessment Software",
  "Telemarketing Software",
  "Telemedicine Software",
  "Text Mining Software",
  "Text To Speech Software",
  "Ticketing Software",
  "Time & Attendance Software",
  "Time & Expense Management Software",
  "Time Clock Software",
  "Time Management Software",
  "Time Tracking App & Software",
  "Time Tracking Software For PC",
  "Trading Tools",
  "Training Management Systems",
  "Transactional Email Software",
  "Transcription Software",
  "Translation Management System",
  "Travel Agency Software",
  "Travel Management Software",
  "Trend Tracking Tools",
  "Trucking Payroll Software",
  "Trust Accounting Software",
  "ui ux design software",
  "Unified Endpoint Management (UEM) Software",
  "University Management Software",
  "URL Shorteners",
  "Utility Billing Software",
  "UX Software",
  "Vacation Rental Software",
  "vehicle tracking system",
  "Vertical Industry Software",
  "Veterinary Software",
  "Video Conferencing Software",
  "Video Conferencing Software For Free",
  "Video Conferencing Software For Mac",
  "Video Conferencing Software For PC",
  "Video Editing Software",
  "Video Editing Software For Free",
  "Video Editing Software For Mac",
  "Video Editing Software For PC",
  "Video Hosting Software",
  "Video Interview Software",
  "Video Interviewing Software",
  "Video Management Software",
  "Video Survey Software",
  "Virtual Call Center Software",
  "Virtual Career Fairs Platform",
  "Virtual Classroom Software",
  "Virtual Event Platforms",
  "Virtual Phone System Software",
  "Virtual Private Servers (VPS) Providers",
  "Virtual Receptionist Services Providers",
  "Visitor Identification Software",
  "Visitor Management Software",
  "VoIP Providers",
  "Volunteer Management Software",
  "VPN Service & Software",
  "VPN Software",
  "VPN Software For Free",
  "Vulnerability Management Software",
  "Warehouse Management Software",
  "Warranty Management Software",
  "Web Analytics Software",
  "Web Conferencing Software",
  "Web Content Management Software",
  "Web Hosting Software",
  "Webinar Software",
  "Webinar Software For Free",
  "Webinar Software For Mac",
  "Webinar Software For PC",
  "Website Builder Software",
  "Website Builder Software For Free",
  "Website Builder Software For Mac",
  "Website Builder Software For PC",
  "Website Development & Management Software",
  "Website Monitoring Software",
  "Website Screenshot Software",
  "Website Security Software",
  "WhatsApp Business API Providers",
  "Whatsapp Marketing Software",
  "Whiteboard Software",
  "Whiteboard Software For Mac",
  "Whiteboard Software For PC",
  "Wholesale Billing Software",
  "Wireframe Tools",
  "Wireframe Tools For Mac",
  "Work Operating System",
  "Workflow Automation Software",
  "Workflow Management Software",
  "Workforce Management Software",
  "Workforce Planning Software",
  "Yoga Studio Software"
];

let ADMIN_CATEGORIES = sortCategoriesAZLineWise(loadAdminCategories());
window.ADMIN_CATEGORIES = ADMIN_CATEGORIES;
console.log('[ToolSpace v21] Categories loaded count:', ADMIN_CATEGORIES.length);
let categoryMatrixSearchQuery = "";

function getFirebaseCategoriesEndpoint() {
  const base = baseSafe();
  if (!base) return "";
  return `${base}/adminCategories.json`;
}

function getFirebaseDeletedCategoriesEndpoint() {
  const base = baseSafe();
  if (!base) return "";
  return `${base}/deletedCategories.json`;
}

function loadDeletedCategorySet() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DELETED_CATEGORIES);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr.map(x => String(x || "").trim().toLowerCase()).filter(Boolean) : []);
  } catch (e) {
    return new Set();
  }
}

function saveDeletedCategorySet(setObj) {
  try {
    localStorage.setItem(STORAGE_KEY_DELETED_CATEGORIES, JSON.stringify([...setObj]));
  } catch (e) { }
}

const STORAGE_KEY_MASTER_CAT_SEED = "toolspace_master_cat_seed_936_v19";

function loadAdminCategories() {
  const deletedSet = loadDeletedCategorySet();
  const cleaned = [];
  const seen = new Set();

  try {
    const raw = localStorage.getItem(STORAGE_KEY_ADMIN_CATEGORIES);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        parsed.forEach(item => {
          const name = String(item || "").trim();
          const key = name.toLowerCase();
          if (name && !seen.has(key) && !deletedSet.has(key)) {
            seen.add(key);
            cleaned.push(name);
          }
        });
      }
    }
  } catch (e) { }

  DEFAULT_ADMIN_CATEGORIES.forEach(dc => {
    const name = String(dc || "").trim();
    const key = name.toLowerCase();
    if (name && !seen.has(key) && !deletedSet.has(key)) {
      seen.add(key);
      cleaned.push(name);
    }
  });

  const sorted = sortCategoriesAZLineWise(cleaned);
  try {
    localStorage.setItem(STORAGE_KEY_ADMIN_CATEGORIES, JSON.stringify(sorted));
  } catch (e) { }
  return sorted;
}

function saveAdminCategoriesLocal() {
  ADMIN_CATEGORIES = sortCategoriesAZLineWise(ADMIN_CATEGORIES);
  try {
    localStorage.setItem(STORAGE_KEY_ADMIN_CATEGORIES, JSON.stringify(ADMIN_CATEGORIES));
  } catch (e) { }
}

async function syncCategoriesFromCloud() {
  const ep = getFirebaseCategoriesEndpoint();
  const delEp = getFirebaseDeletedCategoriesEndpoint();
  if (!ep) return;
  try {
    const [res, delRes] = await Promise.all([
      fetch(ep, { cache: "no-store" }),
      delEp ? fetch(delEp, { cache: "no-store" }).catch(() => null) : Promise.resolve(null)
    ]);
    if (!res.ok) return;
    const cloudData = await res.json().catch(() => null);
    const cloudDel = (delRes && delRes.ok) ? await delRes.json().catch(() => null) : null;

    const deletedSet = loadDeletedCategorySet();
    if (cloudDel && typeof cloudDel === "object") {
      Object.entries(cloudDel).forEach(([k, v]) => {
        if (v) deletedSet.add(decodeURIComponent(String(k || "")).toLowerCase());
      });
    }
    saveDeletedCategorySet(deletedSet);

    if (cloudData && typeof cloudData === "object") {
      const merged = [];
      const seen = new Set();
      Object.values(cloudData).forEach(entry => {
        const name = typeof entry === "string"
          ? entry.trim()
          : (entry && typeof entry === "object" ? String(entry.name || "").trim() : "");
        const key = name.toLowerCase();
        if (name && !seen.has(key) && !deletedSet.has(key)) {
          seen.add(key);
          merged.push(name);
        }
      });
      if (merged.length > 0) {
        const allSeen = new Set(merged.map(n => n.toLowerCase()));
        const combineList = [...ADMIN_CATEGORIES, ...DEFAULT_ADMIN_CATEGORIES];
        combineList.forEach(catItem => {
          const lk = String(catItem || "").trim().toLowerCase();
          if (lk && !allSeen.has(lk) && !deletedSet.has(lk)) {
            allSeen.add(lk);
            merged.push(String(catItem).trim());
          }
        });
        ADMIN_CATEGORIES = sortCategoriesAZLineWise(merged);
        saveAdminCategoriesLocal();
        refreshAllViews();
        renderCategoriesMatrixView();
      }
    }
  } catch (e) { }
}

async function pushCategoryToCloud(categoryName) {
  const ep = getFirebaseCategoriesEndpoint();
  const base = baseSafe();
  const cleanName = String(categoryName || "").trim();
  if (!ep || !cleanName) return false;
  try {
    const authQ = await getAdminAuthQueryParam();
    const catKey = encodeURIComponent(cleanName.toLowerCase());
    if (base) {
      await fetch(`${base}/deletedCategories/${catKey}.json${authQ}`, {
        method: "DELETE"
      }).catch(() => { });
    }
    const res = await fetch(`${ep}${authQ}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: cleanName,
        createdAt: new Date().toISOString()
      })
    });
    return Boolean(res && res.ok);
  } catch (e) {
    return false;
  }
}

async function removeCategoryFromCloud(categoryName) {
  const ep = getFirebaseCategoriesEndpoint();
  const base = baseSafe();
  const targetLower = String(categoryName || "").trim().toLowerCase();
  if (!ep || !targetLower) return false;
  try {
    const authQ = await getAdminAuthQueryParam();
    const catKey = encodeURIComponent(targetLower);
    if (base) {
      await fetch(`${base}/deletedCategories/${catKey}.json${authQ}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(true)
      }).catch(() => { });
    }
    const res = await fetch(ep, { cache: "no-store" });
    if (!res.ok) return false;
    const raw = await res.json().catch(() => null);
    if (!raw || typeof raw !== "object") return true;

    for (const [key, val] of Object.entries(raw)) {
      const itemName = typeof val === "string"
        ? val.trim()
        : (val && typeof val === "object" ? String(val.name || "").trim() : "");
      if (itemName.toLowerCase() === targetLower) {
        const delRes = await fetch(`${base}/adminCategories/${encodeURIComponent(key)}.json${authQ}`, {
          method: "DELETE"
        });
        if (!delRes.ok) return false;
      }
    }
    return true;
  } catch (e) {
    return false;
  }
}

function sortCategoriesAZLineWise(catList) {
  const arr = Array.isArray(catList) ? [...catList] : [];
  const seen = new Set();
  const unique = [];
  arr.forEach(item => {
    const clean = String(item || "").trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      unique.push(clean);
    }
  });
  return unique.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
}

function getManagedCategoryNames() {
  return [...ADMIN_CATEGORIES];
}

function ensureCategoriesMatrixViewExists() {
  let viewEl = document.getElementById("view-categories");
  if (!viewEl) {
    const mainEl = document.querySelector("main.container") || document.querySelector("main") || document.body;
    viewEl = document.createElement("section");
    viewEl.id = "view-categories";
    viewEl.className = "view";
    const adminView = document.getElementById("view-admin");
    if (adminView && adminView.parentNode) {
      adminView.parentNode.insertBefore(viewEl, adminView);
    } else if (mainEl) {
      mainEl.appendChild(viewEl);
    }
  }
  return viewEl;
}

function ensureNavCategoriesButtonExists() {
  const navLinks = document.getElementById("navLinks");
  if (!navLinks) return;
  let btn = navLinks.querySelector('[data-route="categories"]');
  if (!btn) {
    btn = document.createElement("a");
    btn.href = "#categories";
    btn.className = "nav-link";
    btn.dataset.route = "categories";
    btn.innerHTML = `Categories <span class="badge-pill" id="navCategoriesCount">${ADMIN_CATEGORIES.length}</span>`;
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      renderCategoriesMatrixView();
      switchView("categories");
    });
    const blogLink = navLinks.querySelector('[data-route="blog"]');
    if (blogLink && blogLink.parentNode === navLinks) {
      blogLink.insertAdjacentElement("afterend", btn);
    } else {
      navLinks.appendChild(btn);
    }
  }
}

function renderCategoriesMatrixView() {
  const viewEl = ensureCategoriesMatrixViewExists();
  const countsMap = {};
  PRODUCTS.forEach(p => {
    countsMap[p.category] = (countsMap[p.category] || 0) + 1;
  });

  const q = String(categoryMatrixSearchQuery || "").trim().toLowerCase();
  const sortedCats = sortCategoriesAZLineWise(ADMIN_CATEGORIES);
  const filteredCats = sortedCats.filter(catName =>
    !q || catName.toLowerCase().includes(q)
  );

  // Group categories A-Z line-wise under letter headings (#, A..Z) in SaaS Adviser 3-column directory style
  const groups = new Map();
  filteredCats.forEach(catName => {
    const firstCh = (String(catName || "").trim()[0] || "#").toUpperCase();
    const bucket = /^[A-Z]$/.test(firstCh) ? firstCh : "#";
    if (!groups.has(bucket)) groups.set(bucket, []);
    groups.get(bucket).push(catName);
  });

  const orderedKeys = Array.from(groups.keys()).sort((a, b) => {
    if (a === "#") return -1;
    if (b === "#") return 1;
    return a.localeCompare(b);
  });

  const groupsHtml = orderedKeys.length
    ? orderedKeys.map(letterKey => {
        const items = groups.get(letterKey) || [];
        return `
          <div class="saas-cat-letter-group">
            <div class="saas-cat-letter-heading">${escapeHTML(letterKey)}</div>
            <div class="saas-cat-three-col-grid">
              ${items.map(catName => {
                const count = countsMap[catName] || 0;
                return `
                  <a href="#directory" class="saas-cat-link-item" onclick="event.preventDefault(); filterDirectoryByCategory('${escapeHTML(catName)}')" title="${escapeHTML(catName)}">
                    <span class="saas-cat-link-name">${escapeHTML(catName)}</span>
                    ${count > 0 ? `<span class="saas-cat-link-count">${count}</span>` : ""}
                  </a>
                `;
              }).join("")}
            </div>
          </div>
        `;
      }).join("")
    : `<div style="text-align:center; padding:28px;">
        <p class="muted">Koi category nahi mili. Search clear karein ya nayi category add karein.</p>
      </div>`;

  viewEl.innerHTML = `
    <div class="saas-cat-dir-card">
      <div class="saas-cat-dir-top">
        <div>
          <h1 class="saas-cat-dir-title">Product Categories (${sortedCats.length})</h1>
          <p class="saas-cat-dir-sub">A–Z line-wise directory • Click any category to view matching tools</p>
        </div>
        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
          <input
            type="text"
            id="categoriesMatrixSearchInput"
            class="input"
            style="min-width:230px;"
            placeholder="Search categories..."
            value="${escapeHTML(categoryMatrixSearchQuery)}"
          />
          <button type="button" class="btn btn-outline btn-sm" onclick="switchView('directory')">All Products →</button>
        </div>
      </div>

      <div id="categoriesThreeRowMatrixContainer">
        ${groupsHtml}
      </div>
    </div>
  `;

  const searchInp = document.getElementById("categoriesMatrixSearchInput");
  if (searchInp) {
    searchInp.addEventListener("input", () => {
      categoryMatrixSearchQuery = searchInp.value;
      renderCategoriesMatrixView();
    });
  }
}

function syncCategorySelectsAndSearchablePicker() {
  const cats = getManagedCategoryNames();
  const s1Cat = document.getElementById("s1Category");
  const pCat = document.getElementById("pCategory");

  if (s1Cat) {
    const prev = s1Cat.value;
    s1Cat.innerHTML = `<option value="">Select Main Category *</option>` +
      cats.map(c => `<option value="${escapeHTML(c)}" ${prev === c ? "selected" : ""}>${escapeHTML(c)}</option>`).join("");
  }

  if (pCat) {
    const prevP = pCat.value;
    pCat.innerHTML = `<option value="">Select category *</option>` +
      cats.map(c => `<option value="${escapeHTML(c)}" ${prevP === c ? "selected" : ""}>${escapeHTML(c)}</option>`).join("");
  }

  if (s1Cat && s1Cat.parentNode && !document.getElementById("s1CategorySearchBox")) {
    const wrapper = document.createElement("div");
    wrapper.id = "s1CategorySearchWrapper";
    wrapper.style.marginBottom = "8px";
    wrapper.innerHTML = `
      <input
        type="text"
        id="s1CategorySearchBox"
        class="input"
        placeholder="🔍 Search category before selecting..."
        autocomplete="off"
      />
      <div id="s1CategorySearchResults" style="display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;"></div>
    `;
    s1Cat.parentNode.insertBefore(wrapper, s1Cat);

    const searchBox = document.getElementById("s1CategorySearchBox");
    const resultsBox = document.getElementById("s1CategorySearchResults");

    const renderSearchMatches = () => {
      const q = (searchBox.value || "").trim().toLowerCase();
      const allC = getManagedCategoryNames();
      const matches = q
        ? allC.filter(c => c.toLowerCase().includes(q)).slice(0, 18)
        : allC.slice(0, 8);

      if (!matches.length) {
        resultsBox.innerHTML = `<small class="muted">No matching category found.</small>`;
        return;
      }

      resultsBox.innerHTML = matches.map(c => {
        const isSelected = s1Cat.value === c;
        return `<button type="button" class="btn btn-sm ${isSelected ? "btn-primary" : "btn-outline"}" data-pick-cat="${escapeHTML(c)}">${escapeHTML(c)}</button>`;
      }).join("");

      resultsBox.querySelectorAll("[data-pick-cat]").forEach(btn => {
        btn.addEventListener("click", () => {
          const picked = btn.getAttribute("data-pick-cat") || "";
          s1Cat.value = picked;
          s1Cat.classList.remove("invalid");
          const errEl = document.getElementById("err-s1-category");
          if (errEl) errEl.textContent = "";
          renderSearchMatches();
          if (typeof syncStep3And4Previews === "function") syncStep3And4Previews();
        });
      });
    };

    searchBox.addEventListener("input", renderSearchMatches);
    s1Cat.addEventListener("change", renderSearchMatches);
    renderSearchMatches();
  } else if (document.getElementById("s1CategorySearchBox")) {
    document.getElementById("s1CategorySearchBox").dispatchEvent(new Event("input"));
  }
}

function ensureAdminCategoryManagerSectionExists() {
  const adminView = document.getElementById("view-admin");
  if (!adminView) return null;
  let sec = document.getElementById("adminCategoryManagerSection");
  if (!sec) {
    sec = document.createElement("div");
    sec.id = "adminCategoryManagerSection";
    sec.className = "card-box";
    sec.style.marginTop = "20px";
    adminView.appendChild(sec);
  }
  return sec;
}

function renderAdminCategoryManager() {
  if (!getAdminSession()) return;
  const sec = ensureAdminCategoryManagerSectionExists();
  if (!sec) return;

  const countsMap = {};
  PRODUCTS.forEach(p => {
    countsMap[p.category] = (countsMap[p.category] || 0) + 1;
  });

  sec.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px;">
      <div>
        <h3>🗂️ Manage Product Categories (Admin Only)</h3>
        <p class="muted" style="font-size:0.82rem;">Yahan se nayi categories add ya delete karein. Turant Filters, Nav Categories (3-row grid), aur Submit Tool picker mein sync ho jaayengi.</p>
      </div>
      <span class="badge-pill">${ADMIN_CATEGORIES.length} Categories</span>
    </div>

    <form id="adminAddCategoryForm" style="display:flex; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
      <input
        type="text"
        id="adminNewCategoryInput"
        class="input"
        style="flex:1; min-width:220px;"
        placeholder="New Category Name (e.g. Video Editing, SEO Tools, Cloud Storage)"
        required
      />
      <button type="submit" class="btn btn-primary">+ Add Category</button>
    </form>

    <div class="table-responsive">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Category Name</th>
            <th>Listed Tools</th>
            <th>Admin Action</th>
          </tr>
        </thead>
        <tbody>
          ${ADMIN_CATEGORIES.length ? ADMIN_CATEGORIES.map(catName => `
            <tr>
              <td><strong>${escapeHTML(catName)}</strong></td>
              <td><span class="tag-pill">${countsMap[catName] || 0} tools</span></td>
              <td>
                <button type="button" class="btn btn-danger btn-sm" onclick="adminDeleteCategory('${escapeHTML(catName).replace(/'/g, "\'")}')">🗑️ Delete</button>
              </td>
            </tr>
          `).join("") : `
            <tr><td colspan="3" class="muted">Koi category nahi hai. Upar se nayi category add karein.</td></tr>
          `}
        </tbody>
      </table>
    </div>
  `;

  const addForm = document.getElementById("adminAddCategoryForm");
  if (addForm) {
    addForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!getAdminSession()) {
        showToast("Unauthorized: Admin login required.");
        openAdminAuthModal();
        return;
      }
      const inp = document.getElementById("adminNewCategoryInput");
      const newCat = (inp?.value || "").trim();
      if (newCat.length < 2) {
        showToast("Category name kam se kam 2 characters ka hona chahiye.");
        return;
      }
      if (ADMIN_CATEGORIES.some(c => c.toLowerCase() === newCat.toLowerCase())) {
        showToast(`"${newCat}" category pehle se maujood hai.`);
        return;
      }

      const deletedSet = loadDeletedCategorySet();
      deletedSet.delete(newCat.toLowerCase());
      saveDeletedCategorySet(deletedSet);

      ADMIN_CATEGORIES.push(newCat);
      saveAdminCategoriesLocal();
      inp.value = "";
      refreshAllViews();
      renderCategoriesMatrixView();
      syncCategorySelectsAndSearchablePicker();
      await pushCategoryToCloud(newCat);
      await syncCategoriesFromCloud();
      showToast(`✅ Category "${newCat}" added & synced across all sections!`);
    });
  }
}

async function adminDeleteCategory(categoryName) {
  if (!getAdminSession()) {
    showToast("Unauthorized: Admin login required.");
    openAdminAuthModal();
    return;
  }
  const clean = String(categoryName || "").trim();
  if (!clean) return;
  if (!confirm(`Kya aap "${clean}" category ko delete karna chahte hain?`)) return;

  const deletedSet = loadDeletedCategorySet();
  deletedSet.add(clean.toLowerCase());
  saveDeletedCategorySet(deletedSet);

  ADMIN_CATEGORIES = ADMIN_CATEGORIES.filter(c => c.toLowerCase() !== clean.toLowerCase());
  saveAdminCategoriesLocal();
  refreshAllViews();
  renderCategoriesMatrixView();
  await removeCategoryFromCloud(clean);
  showToast(`🗑️ Category "${clean}" removed.`);
}

function ensureToolCategorySortedAZ(categoryName) {
  const cleanCat = String(categoryName || "").trim();
  if (!cleanCat) return;
  const deletedSet = loadDeletedCategorySet();
  deletedSet.delete(cleanCat.toLowerCase());
  saveDeletedCategorySet(deletedSet);

  const exists = ADMIN_CATEGORIES.some(c => c.toLowerCase() === cleanCat.toLowerCase());
  if (!exists) {
    ADMIN_CATEGORIES.push(cleanCat);
  }
  ADMIN_CATEGORIES = sortCategoriesAZLineWise(ADMIN_CATEGORIES);
  saveAdminCategoriesLocal();
  if (typeof pushCategoryToCloud === "function") {
    pushCategoryToCloud(cleanCat).catch(() => { });
  }
}

function getRealCategoryCounts() {
  const counts = {};
  PRODUCTS.forEach(p => {
    if (p && p.category) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
  });
  return [...ADMIN_CATEGORIES].map(name => ({
    name,
    count: counts[name] || 0,
    meta: getCatMeta(name)
  }));
}

function renderLogoHTML(p, sizePx = 44, fontSize = "1.15rem") {
  const safeUrl = (p && typeof p.logoUrl === "string") ? p.logoUrl.trim() : "";
  const safeLetter = escapeHTML((p && p.letter) ? p.letter : ((p && p.name && p.name[0]) ? p.name[0].toUpperCase() : "T"));
  const safeColor = escapeHTML((p && p.color) ? p.color : "#FF6B00");
  const safeName = escapeHTML((p && p.name) ? p.name : "Tool");
  if (safeUrl && (safeUrl.startsWith("https://") || safeUrl.startsWith("http://") || safeUrl.startsWith("data:image/"))) {
    return `<div class="app-icon" style="width:${sizePx}px; height:${sizePx}px; background:#FFFFFF; border:1px solid #E2E8F0;">
      <img src="${escapeHTML(safeUrl)}" alt="${safeName}" style="width:100%; height:100%; object-fit:contain; padding:3px;" onerror="this.parentElement.innerHTML='${safeLetter}'; this.parentElement.style.background='${safeColor}'; this.parentElement.style.color='#FFFFFF';" />
    </div>`;
  }
  return `<div class="app-icon" style="background:${safeColor}; width:${sizePx}px; height:${sizePx}px; font-size:${fontSize}; color:#FFFFFF;">${safeLetter}</div>`;
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadPersistedDetailId() {
  try {
    const hash = window.location.hash || "";
    const m = hash.match(/^#tool\/(.+)$/);
    if (m && m[1]) {
      const found = PRODUCTS.find(p => p.id === decodeURIComponent(m[1]));
      if (found) return found.id;
    }
    const saved = localStorage.getItem(STORAGE_KEY_ACTIVE_DETAIL);
    if (saved && PRODUCTS.some(p => p.id === saved)) return saved;
  } catch (e) { }
  return PRODUCTS[0]?.id || "chatgpt";
}

function getInitialRoute() {
  const validRoutes = ["home", "submit", "overview", "directory", "categories", "detail", "compare", "adviser", "dashboard", "blog", "admin"];
  try {
    const hash = (window.location.hash || "").replace(/^#/, "").trim();
    if (!hash) {
      return "home";
    }
    if (hash.startsWith("tool/")) {
      const toolId = decodeURIComponent(hash.slice(5));
      if (PRODUCTS.some(p => p.id === toolId)) {
        selectedDetailId = toolId;
        return "detail";
      }
    }
    if (validRoutes.includes(hash)) {
      if (hash === "admin" && !getAdminSession()) return "home";
      return hash;
    }
  } catch (e) { }
  return "home";
}

document.addEventListener("DOMContentLoaded", () => {
  updateAdminHeaderUI();
  refreshAllViews();
  syncProductsFromCloud();
  setupNavigation();
  setupSearchAndEvents();
  setupSubmissionModal();
  setupAdminAuthModal();
  setupFourStepSubmitEvents();
  setupBlogEvents();
  renderBlogView();
  ensureNavCategoriesButtonExists();
  renderCategoriesMatrixView();
  syncCategoriesFromCloud();
  syncCategorySelectsAndSearchablePicker();

  const initialRoute = getInitialRoute();
  if (initialRoute === "submit") {
    initFourStepSubmitView(false);
  } else if (initialRoute === "detail") {
    renderProductDetail(selectedDetailId);
  } else if (initialRoute === "compare") {
    renderCompareMatrix();
  } else if (initialRoute === "dashboard") {
    renderSavedToolsView();
  } else if (initialRoute === "blog") {
    renderBlogView();
  } else if (initialRoute === "admin" && getAdminSession()) {
    renderAdminPanel();
  }
  switchView(initialRoute, { scroll: false, syncHash: true });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) syncProductsFromCloud();
  });
  window.addEventListener("focus", () => {
    syncProductsFromCloud();
  });
  setInterval(() => {
    if (!document.hidden) syncProductsFromCloud();
  }, 15000);

  window.addEventListener("hashchange", () => {
    const r = getInitialRoute();
    if (r === "submit") initFourStepSubmitView(false);
    if (r === "detail") renderProductDetail(selectedDetailId);
    if (r === "compare") renderCompareMatrix();
    if (r === "dashboard") renderSavedToolsView();
    if (r === "blog") renderBlogView();
    if (r === "admin" && getAdminSession()) renderAdminPanel();
    switchView(r, { scroll: false, syncHash: false });
  });
});

function refreshAllViews() {
  window.ADMIN_CATEGORIES = ADMIN_CATEGORIES;
  updateGlobalCounters();
  ensureNavCategoriesButtonExists();
  const navCatBadge = document.getElementById("navCategoriesCount");
  if (navCatBadge) navCatBadge.textContent = ADMIN_CATEGORIES.length;
  renderHomeSections();
  renderDirectoryFilters();
  renderDirectory();
  renderCategoriesMatrixView();
  syncCategorySelectsAndSearchablePicker();
  const sBox = document.getElementById("s1CategorySearchBox");
  if (sBox) sBox.dispatchEvent(new Event("input"));
  renderCompareMatrix();
  renderSavedToolsView();
  if (getAdminSession()) renderAdminPanel();
}

function updateGlobalCounters() {
  const realCats = getRealCategoryCounts();
  const visitorCount = PRODUCTS.filter(p => p.isUserSubmitted).length;

  document.getElementById("navTotalCount").textContent = PRODUCTS.length;
  document.getElementById("navFavCount").textContent = favoriteIds.length;
  document.getElementById("compareCountBadge").textContent = compareIds.length;
  document.getElementById("homeAllCount").textContent = PRODUCTS.length;

  const ovTools = document.getElementById("overviewTotalTools");
  const ovCats = document.getElementById("overviewTotalCats");
  const ovVis = document.getElementById("overviewVisitorCount");
  const ovGrid = document.getElementById("overviewCategoryBreakdownGrid");

  if (ovTools) ovTools.textContent = PRODUCTS.length;
  if (ovCats) ovCats.textContent = realCats.length;
  if (ovVis) ovVis.textContent = visitorCount;
  if (ovGrid) {
    ovGrid.innerHTML = realCats.map(cat => `
      <div class="pop-cat-card" onclick="filterDirectoryByCategory('${escapeHTML(cat.name)}')">
        <div class="cat-svg-box" style="background:${cat.meta.bg}; color:${cat.meta.color};">${cat.meta.svg}</div>
        <div>
          <strong>${escapeHTML(cat.name)}</strong>
          <small>${cat.count} listed ${cat.count === 1 ? "product" : "products"}</small>
        </div>
      </div>
    `).join("");
  }
}

function updateAdminHeaderUI() {
  const session = getAdminSession();
  const footerLink = document.getElementById("footerAdminLink");
  if (footerLink) {
    footerLink.textContent = session ? "Admin Panel (Active)" : "Admin Portal";
  }
}

function switchView(routeName, opts = {}) {
  const { scroll = true, syncHash = true } = opts;
  ensureNavCategoriesButtonExists();
  if (routeName === "categories") {
    renderCategoriesMatrixView();
  }
  if (routeName === "admin" && !getAdminSession()) {
    openAdminAuthModal();
    return;
  }

  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  const target = document.getElementById(`view-${routeName}`);
  if (target) target.classList.add("active");

  document.querySelectorAll(".nav-link").forEach(link => {
    link.classList.toggle("active", link.dataset.route === routeName);
  });

  try {
    localStorage.setItem(STORAGE_KEY_ACTIVE_ROUTE, routeName);
    if (syncHash) {
      const nextHash = routeName === "detail"
        ? `#tool/${encodeURIComponent(selectedDetailId)}`
        : `#${routeName}`;
      if (window.location.hash !== nextHash) {
        history.replaceState(null, "", nextHash);
      }
    }
  } catch (e) { }

  document.getElementById("navLinks").classList.remove("open");
  if (scroll) window.scrollTo({ top: 0, behavior: "smooth" });
}

function setupNavigation() {
  document.querySelectorAll("[data-route]").forEach(el => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const route = el.dataset.route;
      if (route === "detail") renderProductDetail(selectedDetailId);
      if (route === "compare") renderCompareMatrix();
      if (route === "dashboard") renderSavedToolsView();
      if (route === "blog") renderBlogView();
      if (route === "admin") renderAdminPanel();
      switchView(route);
    });
  });

  document.getElementById("mobileMenuBtn").addEventListener("click", () => {
    document.getElementById("navLinks").classList.toggle("open");
  });
}

// =========================================================================
// 2. ADMIN LOGIN WITH FIREBASE AUTH + REAL EMAIL OTP VERIFICATION
// =========================================================================
async function sha256HexAdmin(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

function generateSixDigitAdminOtp() {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

function resetAdminModalToStep1() {
  pendingAdminOtpHash = null;
  pendingAdminOtpExpiry = 0;
  pendingAdminOtpAttempts = 0;

  const loginForm = document.getElementById("adminLoginForm");
  const otpForm = document.getElementById("adminOtpForm");
  const subtitle = document.getElementById("adminAuthSubtitle");

  if (loginForm) {
    loginForm.reset();
    loginForm.classList.remove("hidden");
  }
  if (otpForm) {
    otpForm.reset();
    otpForm.classList.add("hidden");
  }
  if (subtitle) {
    subtitle.textContent = "Step 1: Sign in with your registered Admin Email & Password";
  }

  ["err-admin-email", "err-admin-password", "err-admin-otp"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  ["adminEmailInput", "adminPasswordInput", "adminOtpInput"].forEach(id => {
    document.getElementById(id)?.classList.remove("invalid");
  });
}

function setupAdminAuthModal() {
  const openBtns = ["adminHeaderBtn", "footerAdminLink"];
  openBtns.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        if (getAdminSession()) {
          renderAdminPanel();
          switchView("admin");
        } else {
          openAdminAuthModal();
        }
      });
    }
  });

  document.getElementById("closeAdminModalBtn").addEventListener("click", closeAdminAuthModal);

  const backBtn = document.getElementById("adminBackToStep1Btn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (typeof firebase !== "undefined" && firebase.auth().currentUser) {
        firebase.auth().signOut().catch(() => { });
      }
      resetAdminModalToStep1();
    });
  }

  document.getElementById("adminLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const emailInput = document.getElementById("adminEmailInput");
    const passInput = document.getElementById("adminPasswordInput");
    const errEmail = document.getElementById("err-admin-email");
    const errPass = document.getElementById("err-admin-password");
    const submitBtn = document.getElementById("adminLoginSubmitBtn");

    errEmail.textContent = "";
    errPass.textContent = "";
    emailInput.classList.remove("invalid");
    passInput.classList.remove("invalid");

    const enteredEmail = emailInput.value.trim();
    const enteredPass = passInput.value;

    if (!enteredEmail || !enteredEmail.includes("@")) {
      emailInput.classList.add("invalid");
      errEmail.textContent = "Please enter a valid Admin Email ID.";
      return;
    }

    if (!enteredPass) {
      passInput.classList.add("invalid");
      errPass.textContent = "Please enter your Admin Password.";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Verifying & Sending OTP...";

    try {
      await firebase.auth().signInWithEmailAndPassword(enteredEmail, enteredPass);
      passInput.value = "";

      const otpCode = generateSixDigitAdminOtp();
      pendingAdminOtpHash = await sha256HexAdmin(otpCode);
      pendingAdminOtpExpiry = Date.now() + 5 * 60 * 1000;
      pendingAdminOtpAttempts = 0;

      await emailjs.send(
        EMAILJS_CONFIG.serviceId,
        EMAILJS_CONFIG.templateId,
        {
          to_email: enteredEmail,
          email: enteredEmail,
          passcode: otpCode,
          time: "5"
        },
        {
          publicKey: EMAILJS_CONFIG.publicKey
        }
      );

      document.getElementById("adminLoginForm").classList.add("hidden");
      document.getElementById("adminOtpForm").classList.remove("hidden");
      const targetEmailEl = document.getElementById("otpTargetEmailText");
      if (targetEmailEl) targetEmailEl.textContent = enteredEmail;
      const subtitle = document.getElementById("adminAuthSubtitle");
      if (subtitle) subtitle.textContent = "Step 2: Enter the 6-digit OTP sent to your inbox";
      document.getElementById("adminOtpInput")?.focus();
      showToast("📩 6-digit OTP sent!");
    } catch (err) {
      console.error("Admin verification error:", err);
      isAdminOtpVerified = false;
      if (typeof firebase !== "undefined" && firebase.auth().currentUser) {
        await firebase.auth().signOut().catch(() => { });
      }
      passInput.classList.add("invalid");
      const detailMsg = err?.code
        ? `Firebase Auth (${err.code}): ${err.message || "Check email/password"}`
        : (err?.text || err?.message || "Invalid Admin Email/Password or OTP delivery failed.");
      errPass.textContent = detailMsg;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Verify & Send OTP 📩";
    }
  });

  const otpForm = document.getElementById("adminOtpForm");
  if (otpForm) {
    otpForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const otpInput = document.getElementById("adminOtpInput");
      const errOtp = document.getElementById("err-admin-otp");
      const verifyBtn = document.getElementById("adminVerifyOtpBtn");

      errOtp.textContent = "";
      otpInput.classList.remove("invalid");

      const currentUser = typeof firebase !== "undefined" ? firebase.auth().currentUser : null;
      if (!currentUser) {
        resetAdminModalToStep1();
        showToast("Session expired. Please sign in again.");
        return;
      }

      const enteredOtp = otpInput.value.trim();
      if (!/^[0-9]{6}$/.test(enteredOtp)) {
        otpInput.classList.add("invalid");
        errOtp.textContent = "Please enter the 6-digit numeric OTP.";
        return;
      }

      if (!pendingAdminOtpHash || Date.now() > pendingAdminOtpExpiry) {
        await firebase.auth().signOut().catch(() => { });
        resetAdminModalToStep1();
        showToast("OTP expired. Please sign in again.");
        return;
      }

      pendingAdminOtpAttempts += 1;
      if (pendingAdminOtpAttempts > 3) {
        await firebase.auth().signOut().catch(() => { });
        resetAdminModalToStep1();
        showToast("Too many wrong OTP attempts. Locked.");
        return;
      }

      verifyBtn.disabled = true;
      verifyBtn.textContent = "Checking OTP...";

      try {
        const enteredHash = await sha256HexAdmin(enteredOtp);
        if (enteredHash !== pendingAdminOtpHash) {
          otpInput.classList.add("invalid");
          errOtp.textContent = `Incorrect OTP (${3 - pendingAdminOtpAttempts} attempt(s) left).`;
          return;
        }

        pendingAdminOtpHash = null;
        pendingAdminOtpExpiry = 0;
        setAdminSession(currentUser.email || "Admin");
        closeAdminAuthModal();
        renderAdminPanel();
        switchView("admin");
        showToast("✅ Admin Verified & Unlocked!");
      } finally {
        verifyBtn.disabled = false;
        verifyBtn.textContent = "Verify OTP & Unlock Admin Panel 🔓";
      }
    });
  }

  document.getElementById("adminLogoutBtn").addEventListener("click", () => {
    clearAdminSession();
    switchView("home");
    showToast("Logged out from Admin Panel.");
  });

  document.getElementById("adminAddToolBtn").addEventListener("click", openSubmitModal);

  const liveSearch = document.getElementById("adminLiveSearchInput");
  const liveCat = document.getElementById("adminLiveCategoryFilter");
  if (liveSearch) liveSearch.addEventListener("input", renderAdminLiveToolsTable);
  if (liveCat) liveCat.addEventListener("change", renderAdminLiveToolsTable);
}

function renderAdminLiveToolsTable() {
  const allWrap = document.getElementById("adminAllToolsTableWrap");
  const searchEl = document.getElementById("adminLiveSearchInput");
  const catEl = document.getElementById("adminLiveCategoryFilter");
  const countBadge = document.getElementById("adminLiveFilteredCount");

  const q = searchEl ? searchEl.value.trim().toLowerCase() : "";
  const selectedCat = catEl ? catEl.value : "ALL";

  const filteredLive = PRODUCTS.filter(p => {
    const matchCat = selectedCat === "ALL" || p.category === selectedCat;
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  if (countBadge) countBadge.textContent = filteredLive.length;

  if (!filteredLive.length) {
    allWrap.innerHTML = `<p class="muted" style="padding:14px 0;">Is category ya search filter mein koi live tool nahi mila.</p>`;
    return;
  }

  allWrap.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>Tool / Product</th>
          <th>Category</th>
          <th>Listing Type</th>
          <th>Pricing</th>
          <th>Live Website</th>
          <th>Admin Control</th>
        </tr>
      </thead>
      <tbody>
        ${filteredLive.map(p => `
          <tr>
            <td>
              <div style="display:flex; align-items:center; gap:10px;">
                ${renderLogoHTML(p, 36, "0.95rem")}
                <div>
                  <strong>${escapeHTML(p.name)}</strong>
                  <div class="muted" style="font-size:0.75rem; max-width:240px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHTML(p.tagline)}</div>
                </div>
              </div>
            </td>
            <td><span class="tag-pill">${escapeHTML(p.category)}</span></td>
            <td>${p.isUserSubmitted ? `<span class="new-pill">Visitor Published</span>` : `<span class="badge-pill">Core Catalog</span>`}</td>
            <td><span class="price-badge">${escapeHTML(p.pricing)}</span><br><small class="muted">${escapeHTML(p.priceLabel)}</small></td>
            <td><a href="${escapeHTML(p.website)}" target="_blank" rel="noopener" class="text-btn">Visit ↗</a></td>
            <td>
              <div style="display:flex; gap:6px;">
                <button class="btn btn-outline btn-sm" onclick="openProductDetail('${p.id}')">Inspect</button>
                <button class="btn btn-danger btn-sm" onclick="confirmAdminDelete('${p.id}')">🗑️ Remove Tool</button>
              </div>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
}

function confirmAdminDelete(productId) {
  const target = PRODUCTS.find(p => p.id === productId);
  if (!target) return;
  if (confirm(`Kya aap sach mein "${target.name}" (${target.category}) ko live website se remove karna chahte hain?`)) {
    adminDeleteProduct(productId);
  }
}

function openAdminToolDetailsModal(productId) {
  const p = PRODUCTS.find(item => item.id === productId);
  if (!p) return;
  let modalEl = document.getElementById("adminToolDetailModal");
  if (!modalEl) {
    modalEl = document.createElement("div");
    modalEl.id = "adminToolDetailModal";
    modalEl.className = "modal-backdrop hidden";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.onclick = function (ev) { if (ev.target === modalEl) closeAdminToolDetailsModal(); };
    document.body.appendChild(modalEl);
  }
  const featsHtml = (Array.isArray(p.features) && p.features.length)
    ? `<div style="margin-top:12px;"><strong>Key Features:</strong><ul class="feature-list" style="margin-top:8px;">${p.features.map(f => `<li>${escapeHTML(f)}</li>`).join("")}</ul></div>`
    : "";
  modalEl.innerHTML = `
    <div class="modal-card" style="max-width:700px;">
      <div class="modal-header">
        <div style="display:flex; align-items:center; gap:12px;">
          ${renderLogoHTML(p, 46, "1.15rem")}
          <div>
            <span class="tag-pill">${escapeHTML(p.category)}</span>
            <h2 style="margin-top:4px;">${escapeHTML(p.name)}</h2>
            <p class="muted" style="font-size:0.82rem;">${escapeHTML(p.tagline)}</p>
          </div>
        </div>
        <button class="icon-btn" onclick="closeAdminToolDetailsModal()" aria-label="Close">✕</button>
      </div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(170px, 1fr)); gap:10px; margin-bottom:14px; font-size:0.84rem;">
        <div class="sa-spec-box"><small>Pricing</small><strong>${escapeHTML(p.pricing)} (${escapeHTML(p.priceLabel)})</strong></div>
        <div class="sa-spec-box"><small>Best For</small><strong>${escapeHTML(p.bestFor)}</strong></div>
        <div class="sa-spec-box"><small>Published</small><strong>${escapeHTML(p.addedAt || "-")}</strong></div>
      </div>
      <div>
        <strong style="font-size:0.9rem;">Full Work Description:</strong>
        <div class="admin-full-desc-box mt-12">${formatRichDescriptionHTML(p.description || p.tagline)}</div>
      </div>
      ${featsHtml}
      <div class="pricing-modal-footer">
        <a href="${escapeHTML(p.website)}" target="_blank" rel="noopener" class="text-btn">${escapeHTML(p.website)} ↗</a>
        <div style="display:flex; gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" onclick="closeAdminToolDetailsModal(); openProductDetail('${p.id}');">Open Full Page</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="closeAdminToolDetailsModal()">Close</button>
        </div>
      </div>
    </div>
  `;
  modalEl.classList.remove("hidden");
}

function closeAdminToolDetailsModal() {
  const modalEl = document.getElementById("adminToolDetailModal");
  if (modalEl) modalEl.classList.add("hidden");
}

function openAdminAuthModal() {
  resetAdminModalToStep1();
  document.getElementById("adminAuthModal").classList.remove("hidden");
}

function closeAdminAuthModal() {
  document.getElementById("adminAuthModal").classList.add("hidden");
}

// =========================================================================
// 3. RENDER ADMIN PANEL (VISITOR SUBMISSIONS ANALYTICS & FULL DETAILS)
// =========================================================================
function renderAdminPanel() {
  const session = getAdminSession();
  if (!session) return;

  document.getElementById("loggedInAdminEmail").textContent = session.email;

  const visitorTools = PRODUCTS.filter(p => p.isUserSubmitted);
  const realCats = getRealCategoryCounts();

  document.getElementById("adminTotalVisitorsCount").textContent = visitorTools.length;
  document.getElementById("adminTotalCatalogCount").textContent = PRODUCTS.length;
  document.getElementById("adminCategoryCount").textContent = realCats.length;

  const visitorWrap = document.getElementById("adminVisitorTableWrap");
  if (!visitorTools.length) {
    visitorWrap.innerHTML = `<p class="muted" style="padding:12px 0;">Abhi tak kisi visitor ne koi naya tool publish nahi kiya hai. Jab koi visitor "+ Submit Your Tool" se publish karega, uski poori details yahan dikhengi.</p>`;
  } else {
    visitorWrap.innerHTML = `
      <table class="admin-table">
        <thead>
          <tr>
            <th>Logo & Name</th>
            <th>Category</th>
            <th>Pricing</th>
            <th>Website URL</th>
            <th>Work Description & Features</th>
            <th>Published Date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${visitorTools.map(p => `
            <tr>
              <td>
                <div style="display:flex; align-items:center; gap:10px;">
                  ${renderLogoHTML(p, 38, "1rem")}
                  <div>
                    <strong>${escapeHTML(p.name)}</strong>
                    <div class="muted" style="font-size:0.75rem;">Best for: ${escapeHTML(p.bestFor)}</div>
                  </div>
                </div>
              </td>
              <td><span class="tag-pill">${escapeHTML(p.category)}</span></td>
              <td><span class="price-badge">${escapeHTML(p.pricing)}</span><br><small class="muted">${escapeHTML(p.priceLabel)}</small></td>
              <td><a href="${escapeHTML(p.website)}" target="_blank" rel="noopener" class="text-btn">${escapeHTML(p.website)} ↗</a></td>
              <td style="max-width:260px;">
                <div style="font-weight:600; font-size:0.82rem;">${escapeHTML(p.tagline)}</div>
                <div class="admin-desc-compact">${escapeHTML(String(p.description || "").slice(0, 95))}${String(p.description || "").length > 95 ? "..." : ""}</div>
                <button type="button" class="admin-more-link" onclick="openAdminToolDetailsModal('${p.id}')">More ›</button>
              </td>
              <td><small class="muted">${escapeHTML(p.addedAt)}</small></td>
              <td>
                <div style="display:flex; gap:6px;">
                  <button class="btn btn-outline btn-sm" onclick="openProductDetail('${p.id}')">View</button>
                  <button class="btn btn-danger btn-sm" onclick="adminDeleteProduct('${p.id}')">Delete</button>
                </div>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  }

  const catSelect = document.getElementById("adminLiveCategoryFilter");
  const currentCatVal = catSelect.value || "ALL";
  catSelect.innerHTML = `<option value="ALL">All Categories (${PRODUCTS.length})</option>` +
    realCats.map(c => `<option value="${escapeHTML(c.name)}" ${currentCatVal === c.name ? "selected" : ""}>${escapeHTML(c.name)} (${c.count})</option>`).join("");

  renderAdminLiveToolsTable();
  renderAdminCategoryManager();
}

async function adminDeleteProduct(productId) {
  if (!getAdminSession()) {
    showToast("Unauthorized: Complete Admin Email + Password + OTP verification first.");
    openAdminAuthModal();
    return;
  }
  const target = PRODUCTS.find(p => p.id === productId);
  if (!target) return;
  addDeletedProductId(productId);
  PRODUCTS = PRODUCTS.filter(p => p.id !== productId);
  favoriteIds = favoriteIds.filter(id => id !== productId);
  compareIds = compareIds.filter(id => id !== productId);
  try {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(PRODUCTS));
  } catch (e) { }
  saveFavorites();
  refreshAllViews();

  const deletedCloud = await deleteToolFromCloud(productId, target.name);
  if (deletedCloud) {
    showToast(`🗑️ "${target.name}" removed from site & Firebase!`);
  } else {
    showToast(`Removed "${target.name}" locally (check Firebase Rules for delete).`);
  }
}

// =========================================================================
// 4. HOME, DIRECTORY, DETAIL, COMPARE, AI FINDER & SAVED TOOLS
// =========================================================================
const HOME_MAIN_CATEGORIES = ["AI Tools", "Productivity", "Design", "Developer Tools", "SaaS"];

function renderHomeSections() {
  const realCats = getRealCategoryCounts();
  const homeFiveCats = HOME_MAIN_CATEGORIES.map(mainName => {
    const found = realCats.find(c => c.name.toLowerCase() === mainName.toLowerCase());
    return found || { name: mainName, count: 0, meta: getCatMeta(mainName) };
  });

  const strip = document.getElementById("quickCategoryStrip");
  strip.innerHTML = homeFiveCats.map(cat => `
    <button type="button" class="cat-dock-card" onclick="filterDirectoryByCategory('${escapeHTML(cat.name)}')">
      <span class="cat-dock-icon" style="background:${cat.meta.bg}; color:${cat.meta.color};">${cat.meta.svg}</span>
      <span class="cat-dock-info">
        <strong class="cat-dock-title">${escapeHTML(cat.name)}</strong>
        <span class="cat-dock-sub">${cat.count} ${cat.count === 1 ? "Tool" : "Tools"}</span>
      </span>
      <span class="cat-dock-arrow">›</span>
    </button>
  `).join("");

  const trendingGrid = document.getElementById("trendingProductsGrid");
  const featuredList = PRODUCTS.slice(0, 5);
  trendingGrid.innerHTML = featuredList.map(p => createProductCardHTML(p)).join("") + `
    <div class="community-card">
      <div class="community-icon">🚀</div>
      <h3>Add Your Website or Tool</h3>
      <p>Have a SaaS, AI app, or web tool? Upload your logo, add description & category, and list it live.</p>
      <button class="btn btn-primary" onclick="openSubmitModal()">+ Submit Your Product</button>
    </div>
  `;

  const popCatGrid = document.getElementById("popularCategoriesGrid");
  popCatGrid.innerHTML = homeFiveCats.map(cat => `
    <div class="pop-cat-card" onclick="filterDirectoryByCategory('${escapeHTML(cat.name)}')">
      <div class="cat-svg-box" style="background:${cat.meta.bg}; color:${cat.meta.color};">${cat.meta.svg}</div>
      <div>
        <strong>${escapeHTML(cat.name)}</strong>
        <small>${cat.count} listed ${cat.count === 1 ? "product" : "products"}</small>
      </div>
    </div>
  `).join("");

  const launchesList = document.getElementById("latestLaunchesList");
  const latestItems = PRODUCTS.slice(0, 4);
  launchesList.innerHTML = latestItems.map(p => `
    <div class="launch-item" onclick="openProductDetail('${p.id}')">
      <div class="launch-left">
        ${renderLogoHTML(p, 40, "1rem")}
        <div>
          <strong>${escapeHTML(p.name)}</strong>
          <p class="muted" style="font-size:0.8rem;">${escapeHTML(p.tagline)}</p>
        </div>
      </div>
      <div style="text-align:right; flex-shrink:0;">
        <span class="new-pill">Live</span>
        <div class="muted" style="font-size:0.74rem; margin-top:4px;">${escapeHTML(p.category)}</div>
      </div>
    </div>
  `).join("");
}

function createProductCardHTML(p) {
  const isFav = favoriteIds.includes(p.id);
  const reviewCount = p.reviews ? p.reviews.length : 0;
  return `
    <article class="product-card">
      <div>
        <div class="pc-top">
          ${renderLogoHTML(p, 44, "1.15rem")}
          <button class="icon-btn" style="width:30px;height:30px;" title="Save Tool" onclick="toggleFavorite('${p.id}')">
            ${isFav ? "❤️" : "🤍"}
          </button>
        </div>
        <h3 onclick="openProductDetail('${p.id}')">${escapeHTML(p.name)}</h3>
        <p class="pc-tagline">${escapeHTML(p.tagline)}</p>
        <div class="pc-meta">
          <span>★ ${p.rating} ${reviewCount > 0 ? `(${reviewCount} ${reviewCount === 1 ? "review" : "reviews"})` : ""}</span>
          <a href="${escapeHTML(p.website)}" target="_blank" rel="noopener" class="text-btn">Visit ↗</a>
        </div>
      </div>
      <div class="pc-footer">
        <span class="tag-pill">${escapeHTML(p.category)}</span>
        <span class="price-badge">${escapeHTML(p.pricing)}</span>
      </div>
    </article>
  `;
}

function renderSavedToolsView() {
  const favProducts = PRODUCTS.filter(p => favoriteIds.includes(p.id));
  document.getElementById("kpiFavorites").textContent = favProducts.length;

  const grid = document.getElementById("dashboardFavoritesGrid");
  grid.innerHTML = favProducts.length
    ? favProducts.map(p => createProductCardHTML(p)).join("")
    : `<div class="card-box" style="grid-column:1/-1; text-align:center; padding:36px;">
        <h3>No Saved Tools Yet</h3>
        <p class="muted" style="margin:6px 0 14px;">Click the heart icon (🤍) on any product card to save tools here for quick access.</p>
        <button class="btn btn-primary" onclick="switchView('directory')">Browse All Products</button>
      </div>`;
}

let isDirCategoriesExpanded = false;
let dirSidebarCatSearchQuery = "";

function renderDirectoryFilters() {
  const realCats = getRealCategoryCounts();
  const catList = document.getElementById("categoryFilterList");
  if (!catList) return;
  const previouslyChecked = Array.from(document.querySelectorAll(".cat-filter:checked")).map(cb => cb.value);

  // Ensure a compact category search box exists right above the checkbox list
  let sideSearchInp = document.getElementById("dirSidebarCatSearchInput");
  if (!sideSearchInp && catList.parentNode) {
    sideSearchInp = document.createElement("input");
    sideSearchInp.type = "text";
    sideSearchInp.id = "dirSidebarCatSearchInput";
    sideSearchInp.className = "input";
    sideSearchInp.style.marginBottom = "8px";
    sideSearchInp.style.fontSize = "0.8rem";
    sideSearchInp.style.padding = "6px 10px";
    sideSearchInp.placeholder = "Filter categories...";
    sideSearchInp.value = dirSidebarCatSearchQuery;
    sideSearchInp.addEventListener("input", () => {
      dirSidebarCatSearchQuery = sideSearchInp.value;
      renderDirectoryFilters();
    });
    catList.parentNode.insertBefore(sideSearchInp, catList);
  }

  const q = String(dirSidebarCatSearchQuery || "").trim().toLowerCase();
  const matchingCats = q
    ? realCats.filter(c => c.name.toLowerCase().includes(q))
    : realCats;

  const INITIAL_VISIBLE = 7;
  const shouldCollapse = !q && !isDirCategoriesExpanded && matchingCats.length > INITIAL_VISIBLE;

  // Always keep checked categories visible even when collapsed
  let visibleCats = matchingCats;
  if (shouldCollapse) {
    const topSlice = matchingCats.slice(0, INITIAL_VISIBLE);
    const topSet = new Set(topSlice.map(c => c.name));
    const extraChecked = matchingCats.filter(c => previouslyChecked.includes(c.name) && !topSet.has(c.name));
    visibleCats = [...topSlice, ...extraChecked];
  }

  const hiddenCount = matchingCats.length - visibleCats.length;

  catList.innerHTML = (visibleCats.length
    ? visibleCats.map(c => `
        <label>
          <input type="checkbox" class="cat-filter" value="${escapeHTML(c.name)}" ${previouslyChecked.includes(c.name) ? "checked" : ""} />
          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;" title="${escapeHTML(c.name)}">${escapeHTML(c.name)} (${c.count})</span>
        </label>
      `).join("")
    : `<small class="muted">No matching category</small>`) +
    (!q && matchingCats.length > INITIAL_VISIBLE
      ? `<button type="button" id="dirToggleMoreCatsBtn" class="text-btn" style="margin-top:6px; text-align:left; font-size:0.8rem;">
          ${isDirCategoriesExpanded ? "Show Less ⌃" : `+ More (${hiddenCount} more) ⌄`}
        </button>`
      : "");

  document.querySelectorAll(".cat-filter").forEach(cb => {
    cb.addEventListener("change", renderDirectory);
  });

  const toggleBtn = document.getElementById("dirToggleMoreCatsBtn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      isDirCategoriesExpanded = !isDirCategoriesExpanded;
      renderDirectoryFilters();
    });
  }
}

function filterDirectoryByCategory(categoryName) {
  document.querySelectorAll(".cat-filter").forEach(cb => {
    cb.checked = (cb.value === categoryName);
  });
  renderDirectory();
  switchView("directory");
}

function renderDirectory() {
  const query = document.getElementById("dirSearchInput").value.trim().toLowerCase();
  const sortBy = document.getElementById("sortSelect").value;
  const selectedCats = Array.from(document.querySelectorAll(".cat-filter:checked")).map(cb => cb.value);
  const selectedPricing = Array.from(document.querySelectorAll(".pricing-filter:checked")).map(cb => cb.value);

  let filtered = PRODUCTS.filter(p => {
    const matchesQuery = !query ||
      p.name.toLowerCase().includes(query) ||
      p.tagline.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.website.toLowerCase().includes(query);
    const matchesCat = selectedCats.length === 0 || selectedCats.includes(p.category);
    const matchesPricing = selectedPricing.length === 0 || selectedPricing.some(sel => {
      if (sel === "Free") return p.pricing === "Free" || p.pricing === "Free & Premium";
      if (sel === "Premium") return p.pricing === "Premium" || p.pricing === "Free & Premium";
      return p.pricing === sel;
    });
    return matchesQuery && matchesCat && matchesPricing;
  });

  if (sortBy === "rating") filtered.sort((a, b) => b.rating - a.rating);
  if (sortBy === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));

  document.getElementById("directoryCountText").textContent = `Showing ${filtered.length} of ${PRODUCTS.length} listed products`;
  const grid = document.getElementById("directoryProductsGrid");
  grid.innerHTML = filtered.length
    ? filtered.map(p => createProductCardHTML(p)).join("")
    : `<div class="card-box" style="grid-column:1/-1;text-align:center;">No products match your filter criteria.</div>`;
}

function openProductDetail(productId) {
  selectedDetailId = productId;
  selectedDetailTab = "overview";
  isDescriptionExpanded = false;
  try {
    localStorage.setItem(STORAGE_KEY_ACTIVE_DETAIL, productId);
  } catch (e) { }
  renderProductDetail(productId);
  switchView("detail");
}

let activeReviewSlideIdx = 0;
let isDescriptionExpanded = false;

function formatRichDescriptionHTML(rawText) {
  const text = String(rawText || "").trim();
  if (!text) return "<p>No description provided yet.</p>";

  const applyInlineFormatting = (escapedLine) => {
    return escapedLine
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|\s)_(.+?)_(?=\s|$|[.,!?;:])/g, "$1<em>$2</em>");
  };

  const lines = text.split(/\r?\n/);
  let htmlParts = [];
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      if (inList) {
        htmlParts.push("</ul>");
        inList = false;
      }
      continue;
    }

    const bulletMatch = trimmed.match(/^(?:•|-|\*)\s+(.*)$/);
    if (bulletMatch) {
      if (!inList) {
        htmlParts.push("<ul>");
        inList = true;
      }
      htmlParts.push(`<li>${applyInlineFormatting(escapeHTML(bulletMatch[1]))}</li>`);
    } else {
      if (inList) {
        htmlParts.push("</ul>");
        inList = false;
      }
      htmlParts.push(`<p>${applyInlineFormatting(escapeHTML(trimmed))}</p>`);
    }
  }

  if (inList) htmlParts.push("</ul>");
  return htmlParts.join("");
}

function toggleDescriptionExpand() {
  isDescriptionExpanded = !isDescriptionExpanded;
  const descBox = document.getElementById("saRichDescriptionBody");
  const toggleBtn = document.getElementById("saDescToggleBtn");
  if (descBox) {
    descBox.classList.toggle("sa-desc-collapsed", !isDescriptionExpanded);
  }
  if (toggleBtn) {
    toggleBtn.innerHTML = isDescriptionExpanded ? "Show Less ⌃" : "Show More (Full Description) ⌄";
  }
}

function scrollToProfileSection(sectionId, tabKey) {
  selectedDetailTab = tabKey || "overview";
  document.querySelectorAll(".sa-tab-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.saTab === selectedDetailTab);
  });
  document.querySelectorAll(".g2-jump-btn").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.saTab === selectedDetailTab);
  });
  if (sectionId === "top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function getToolPricingCardsData(p) {
  const baseFeatures = Array.isArray(p.features) && p.features.length
    ? p.features
    : ["Core platform access", "Cloud workspace sync", "Standard support"];

  if (Array.isArray(p.pricingPlans) && p.pricingPlans.length) {
    return p.pricingPlans.map((pl, idx) => {
      const customFeats = Array.isArray(pl.planFeatures) && pl.planFeatures.length
        ? pl.planFeatures
        : (idx === 0
          ? baseFeatures.slice(0, 4)
          : idx === 1
            ? [`All features in ${p.pricingPlans[0]?.planName || "Basic"} plus`, ...baseFeatures.slice(0, 4)]
            : [`All features in ${p.pricingPlans[idx - 1]?.planName || "Pro"} plus`, "Priority support & team controls", "Advanced export & integrations"]);
      return {
        planName: pl.planName || `Plan ${idx + 1}`,
        price: pl.price || "Free",
        cycle: pl.cycle || "Month",
        features: customFeats
      };
    });
  }

  const label = String(p.priceLabel || p.pricing || "Free");
  if (label.includes("/")) {
    const parts = label.split("/").map(s => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      return [
        {
          planName: `${p.name} Starter — Essential Features for Individual Users`,
          price: parts[0],
          cycle: parts[0].toLowerCase().includes("free") ? "Free Tier" : "Month",
          features: baseFeatures.slice(0, 4)
        },
        {
          planName: `${p.name} Pro — Full Capabilities & Team Collaboration`,
          price: parts[1].replace(/\s*mo$/i, ""),
          cycle: "Month",
          features: ["All features in Starter plus", ...baseFeatures]
        }
      ];
    }
  }

  return [
    {
      planName: `${p.name} Standard — ${p.pricing || "Plan"}`,
      price: label,
      cycle: p.pricing === "Free" ? "Forever Free" : "Subscription",
      features: baseFeatures
    }
  ];
}

function getToolFaqsData(p, devName, billingSummary) {
  if (Array.isArray(p.faqs) && p.faqs.length) return p.faqs;
  return [
    {
      q: `What is ${p.name} used for?`,
      a: `${p.name} is a ${p.category} solution designed for ${p.bestFor}. ${p.tagline}`
    },
    {
      q: `What pricing plans does ${p.name} offer?`,
      a: `${p.name} is available under the ${p.pricing} model (${billingSummary}). You can check individual plan tiers in the Pricing section above.`
    },
    {
      q: `Who develops and maintains ${p.name}?`,
      a: `${p.name} is developed by ${devName}. Visit the official website (${p.website}) for latest releases and documentation.`
    },
    {
      q: `What are the top features of ${p.name}?`,
      a: `Key capabilities include ${(p.features || []).join(", ")}.`
    }
  ];
}

function getComputedRatingInfo(p) {
  const reviews = p.reviews || [];
  if (reviews.length > 0) {
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    const avg = (sum / reviews.length).toFixed(1);
    return {
      scoreText: `${avg}/5`,
      numericScore: avg,
      countLabel: `Based on ${reviews.length} user ${reviews.length === 1 ? "review" : "reviews"}`,
      hasUserReviews: true
    };
  }
  return {
    scoreText: `${p.rating}/5`,
    numericScore: p.rating,
    countLabel: "No user reviews yet — be the first!",
    hasUserReviews: false
  };
}

function renderProductDetail(productId) {
  const p = PRODUCTS.find(item => item.id === productId) || PRODUCTS[0];
  const container = document.getElementById("productDetailContainer");
  const isFav = favoriteIds.includes(p.id);
  const inCompare = compareIds.includes(p.id);
  const reviews = p.reviews || [];
  const ratingInfo = getComputedRatingInfo(p);
  const alts = PRODUCTS.filter(item => item.category === p.category && item.id !== p.id);
  const devName = p.developer || (p.isUserSubmitted ? "Community Publisher" : "Verified Vendor");
  const listedDate = p.addedAt || "Listed in Catalog";
  const billingSummary = p.billingInfo || p.priceLabel || p.pricing || "Yearly, Monthly";
  const platformsText = p.platforms || "Web Browser, Windows, macOS, Mobile";
  const integrationsText = p.integrations || "REST API, Cloud Export, Team Workspaces";
  const faqsList = getToolFaqsData(p, devName, billingSummary);
  const descRaw = String(p.description || p.tagline || "");
  const isLongDesc = descRaw.length > 1400;

  if (activeReviewSlideIdx >= reviews.length) activeReviewSlideIdx = 0;

  const navTabs = [
    { key: "overview", label: "Overview", target: "sa-sec-description" },
    { key: "pricing", label: "Pricing", target: "sa-sec-pricing" },
    { key: "features", label: "Features", target: "sa-sec-features" },
    { key: "specs", label: "Key Specification", target: "sa-sec-specs" },
    { key: "company", label: "Company Details", target: "sa-sec-company" },
    { key: "description", label: "Description", target: "sa-sec-description" },
    { key: "alternative", label: "Alternative", target: "sa-sec-alternative" },
    { key: "reviews", label: "User Reviews", target: "sa-sec-reviews" },
    { key: "faqs", label: "FAQs", target: "sa-sec-faqs" }
  ];

  container.innerHTML = `
    <button class="btn btn-outline btn-sm" style="margin-bottom:16px;" onclick="switchView('directory')">← Back to Directory</button>

    <div class="sa-profile-shell">
      <div class="sa-profile-top">
        <div class="sa-header-flex">
          <div class="sa-brand-block">
            <div class="sa-logo-card">
              ${renderLogoHTML(p, 74, "1.8rem")}
            </div>
            <div>
              <div class="sa-title-row">
                <h1>${escapeHTML(p.name)}</h1>
                <span class="sa-verified-seal" title="Verified Listed Software">✓</span>
                <span class="tag-pill">${escapeHTML(p.category)}</span>
              </div>
              <p class="sa-sub-tagline">${escapeHTML(p.tagline)}</p>
              <div class="sa-meta-strip">
                <span class="sa-meta-item" style="color:#059669;">💲 ${escapeHTML(billingSummary)}</span>
                <span class="sa-meta-divider">|</span>
                <span class="sa-meta-item" style="color:#D97706;">★ ${ratingInfo.scoreText} (${reviews.length} ${reviews.length === 1 ? "Review" : "Reviews"})</span>
                <span class="sa-meta-divider">|</span>
                <span class="sa-meta-item">👤 By ${escapeHTML(devName)}</span>
              </div>
            </div>
          </div>

          <div class="sa-action-buttons">
            <button type="button" class="btn btn-sa-review" onclick="scrollToProfileSection('sa-sec-reviews', 'reviews')">✍️ Write a Review</button>
            <button type="button" class="btn btn-outline" onclick="toggleFavorite('${p.id}')">${isFav ? "❤️ Saved" : "🤍 Save"}</button>
            <button type="button" class="btn btn-outline" onclick="toggleCompare('${p.id}')">${inCompare ? "✓ In Compare" : "+ Compare"}</button>
            <a href="${escapeHTML(p.website)}" target="_blank" rel="noopener" class="btn btn-sa-demo">Visit Website ↗</a>
          </div>
        </div>
      </div>

      <nav class="sa-tabs-bar" aria-label="Product Profile Sections">
        ${navTabs.map(t => `
          <button
            type="button"
            class="sa-tab-btn ${selectedDetailTab === t.key ? "active" : ""}"
            data-sa-tab="${t.key}"
            onclick="${t.key === "pricing" ? `openToolPricingModal('${p.id}')` : `scrollToProfileSection('${t.target}', '${t.key}')`}"
          >${t.label}</button>
        `).join("")}
      </nav>

      <div class="sa-body-grid">
        <div class="sa-main-column">
          <section id="sa-sec-description" class="sa-section-card">
            <div class="sa-section-heading">
              <h2>About ${escapeHTML(p.name)} &amp; Overview</h2>
              <span class="muted" style="font-size:0.8rem;">Updated: ${escapeHTML(listedDate)}</span>
            </div>
            <div id="saRichDescriptionBody" class="sa-rich-description ${isLongDesc && !isDescriptionExpanded ? "sa-desc-collapsed" : ""}">
              ${formatRichDescriptionHTML(descRaw)}
            </div>
            ${isLongDesc ? `
              <button type="button" id="saDescToggleBtn" class="sa-show-more-btn" onclick="toggleDescriptionExpand()">
                ${isDescriptionExpanded ? "Show Less ⌃" : "Show More (Full Description) ⌄"}
              </button>
            ` : ""}
          </section>

          <section id="sa-sec-features" class="sa-section-card">
            <div class="sa-section-heading">
              <h2>Key Features of ${escapeHTML(p.name)}</h2>
              <span class="badge-pill">${p.features.length} Core Capabilities</span>
            </div>
            <div class="features-modern-grid">
              ${p.features.map(f => `
                <div class="feature-chip-card">
                  <span class="feature-check-badge">✓</span>
                  <span>${escapeHTML(f)}</span>
                </div>
              `).join("")}
            </div>
          </section>

          <section id="sa-sec-specs" class="sa-section-card">
            <div class="sa-section-heading">
              <h2>Key Specification</h2>
              <span class="muted" style="font-size:0.8rem;">Technical &amp; Platform Details</span>
            </div>
            <div class="sa-specs-grid">
              <div class="sa-spec-box">
                <small>Software Category</small>
                <strong>${escapeHTML(p.category)}</strong>
              </div>
              <div class="sa-spec-box">
                <small>Supported Platforms</small>
                <strong>${escapeHTML(platformsText)}</strong>
              </div>
              <div class="sa-spec-box">
                <small>Pricing &amp; Licensing</small>
                <strong>${escapeHTML(p.pricing)} (${escapeHTML(p.priceLabel)})</strong>
              </div>
              <div class="sa-spec-box">
                <small>Integrations &amp; API</small>
                <strong>${escapeHTML(integrationsText)}</strong>
              </div>
              <div class="sa-spec-box" style="grid-column:1/-1;">
                <small>Ideal Target Audience</small>
                <strong>${escapeHTML(p.bestFor)}</strong>
              </div>
            </div>
          </section>

          <section id="sa-sec-company" class="sa-section-card">
            <div class="sa-section-heading">
              <h2>Company Details</h2>
            </div>
            <div class="sa-specs-grid">
              <div class="sa-spec-box">
                <small>Vendor / Developer</small>
                <strong>${escapeHTML(devName)}</strong>
              </div>
              <div class="sa-spec-box">
                <small>Official Website</small>
                <a href="${escapeHTML(p.website)}" target="_blank" rel="noopener" class="text-btn" style="word-break:break-all;">${escapeHTML(p.website)} ↗</a>
              </div>
              <div class="sa-spec-box">
                <small>Directory Listing Date</small>
                <strong>${escapeHTML(listedDate)}</strong>
              </div>
              <div class="sa-spec-box">
                <small>Verification Status</small>
                <strong style="color:#059669;">✓ Active &amp; Verified</strong>
              </div>
            </div>
          </section>

          <section id="toolImagesAboutSection" class="sa-section-card">
            <div class="sa-section-heading">
              <h2>Images &amp; Screenshots of ${escapeHTML(p.name)}</h2>
              <span class="muted" style="font-size:0.8rem;">${(p.images && p.images.length) ? `${p.images.length} / 5 Images • Click to expand` : "0 / 5 Images"}</span>
            </div>
            ${(p.images && p.images.length) ? `
              <div class="tool-gallery-strip">
                ${p.images.slice(0, 5).map((imgSrc, idx) => `
                  <button type="button" class="tool-gallery-thumb-btn" onclick="openToolGalleryLightbox('${p.id}', ${idx})" title="Click to view full size">
                    <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(p.name)} preview ${idx + 1}" />
                    <span class="tool-gallery-zoom-tag">🔍 View</span>
                  </button>
                `).join("")}
              </div>
            ` : `
              <div class="tool-gallery-empty">
                <p class="muted" style="font-size:0.85rem;">No preview screenshots uploaded yet for ${escapeHTML(p.name)}.</p>
              </div>
            `}
          </section>

          <section id="sa-sec-reviews" class="sa-section-card">
            <div class="sa-section-heading">
              <h2>User Reviews (${reviews.length})</h2>
              <span class="badge-pill">★ ${ratingInfo.scoreText} Overall</span>
            </div>

            <div class="detail-overview-grid">
              <div>
                <div class="usersay-body" style="margin-bottom:14px;">
                  <div class="usersay-score-col">
                    <div class="usersay-big-num">${ratingInfo.numericScore}</div>
                    <div class="usersay-stars">${"★".repeat(Math.round(Number(ratingInfo.numericScore)))}${"☆".repeat(5 - Math.round(Number(ratingInfo.numericScore)))}</div>
                    <div class="muted" style="font-size:0.76rem; margin-top:4px;">${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}</div>
                  </div>
                  <div class="usersay-quote-card">
                    <p class="usersay-quote-text">${reviews.length ? `“${escapeHTML(reviews[0].comment)}”` : `Be the first to share an authentic review of ${escapeHTML(p.name)}.`}</p>
                    <small class="muted">${ratingInfo.countLabel}</small>
                  </div>
                </div>

                <div style="display:flex; flex-direction:column; gap:12px;">
                  ${reviews.length ? reviews.map(r => `
                    <div class="review-card-accent">
                      <div style="display:flex; justify-content:space-between; align-items:center;">
                        <strong>${escapeHTML(r.user)}</strong>
                        <span style="color:#F59E0B; font-weight:700;">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
                      </div>
                      <p class="muted" style="margin-top:6px;">${escapeHTML(r.comment)}</p>
                    </div>
                  `).join("") : ""}
                </div>
              </div>

              <div class="card-box" style="background:#F8FAFC;">
                <h4>✍️ Write a Review</h4>
                <p class="muted" style="font-size:0.8rem; margin-bottom:10px;">Your feedback updates ${escapeHTML(p.name)}'s live rating.</p>
                <form onsubmit="submitReview(event, '${p.id}')" class="vendor-form">
                  <input type="text" id="revUser" class="input" placeholder="Your Name *" required />
                  <select id="revRating" class="input">
                    <option value="5">★★★★★ (5/5 — Excellent)</option>
                    <option value="4">★★★★☆ (4/5 — Very Good)</option>
                    <option value="3">★★★☆☆ (3/5 — Average)</option>
                    <option value="2">★★☆☆☆ (2/5 — Fair)</option>
                    <option value="1">★☆☆☆☆ (1/5 — Poor)</option>
                  </select>
                  <textarea id="revComment" class="input" rows="3" placeholder="Share your experience with ${escapeHTML(p.name)}... *" required></textarea>
                  <button type="submit" class="btn btn-primary" style="width:100%;">Post Review</button>
                </form>
              </div>
            </div>
          </section>

          <section id="sa-sec-alternative" class="sa-section-card">
            <div class="sa-section-heading">
              <h2>Top Alternatives to ${escapeHTML(p.name)} (${alts.length})</h2>
              <button type="button" class="text-btn" onclick="filterDirectoryByCategory('${escapeHTML(p.category)}')">Browse All ${escapeHTML(p.category)} →</button>
            </div>
            ${alts.length ? `
              <div class="products-grid" style="grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));">
                ${alts.slice(0, 6).map(a => createProductCardHTML(a)).join("")}
              </div>
            ` : `<p class="muted">No other alternatives listed in ${escapeHTML(p.category)} yet.</p>`}
          </section>

          <section id="sa-sec-faqs" class="sa-section-card">
            <div class="sa-section-heading">
              <h2>Frequently Asked Questions (FAQs)</h2>
            </div>
            <div class="sa-faq-list">
              ${faqsList.map((fq, idx) => `
                <details class="sa-faq-item" ${idx === 0 ? "open" : ""}>
                  <summary>
                    <span>${escapeHTML(fq.q)}</span>
                    <span style="color:#64748B;">▾</span>
                  </summary>
                  <p>${escapeHTML(fq.a)}</p>
                </details>
              `).join("")}
            </div>
          </section>
        </div>

        <aside class="sa-right-sidebar">
          <div class="g2-jump-card">
            <small class="info-box-label" style="padding:2px 4px;">Quick Section Jump</small>
            ${navTabs.filter(t => t.key !== "description").map(t => `
              <button
                type="button"
                class="g2-jump-btn ${selectedDetailTab === t.key ? "active" : ""}"
                data-sa-tab="${t.key}"
                onclick="${t.key === "pricing" ? `openToolPricingModal('${p.id}')` : `scrollToProfileSection('${t.target}', '${t.key}')`}"
              >${t.label}</button>
            `).join("")}
          </div>

          <div class="showcase-panel side-pricing-card clickable-pricing-panel" role="button" tabindex="0" onclick="openToolPricingModal('${p.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openToolPricingModal('${p.id}');}">
            <div class="showcase-panel-head">
              <h4>💎 Pricing Summary</h4>
              <span class="price-badge">${escapeHTML(p.pricing)}</span>
            </div>
            <div class="side-price-big">${escapeHTML(p.priceLabel)}</div>
            <p class="muted" style="font-size:0.82rem; margin-top:6px;">Best for ${escapeHTML(p.bestFor)}.</p>
            <span class="pricing-tap-hint">✨ View Animated Plans ›</span>
          </div>
        </aside>
      </div>
    </div>
  `;
}

function submitReview(e, productId) {
  e.preventDefault();
  const user = document.getElementById("revUser").value.trim();
  const ratingVal = parseInt(document.getElementById("revRating")?.value || "5", 10);
  const comment = document.getElementById("revComment").value.trim();
  const p = PRODUCTS.find(item => item.id === productId);
  if (p && user.length >= 2 && comment.length >= 5) {
    if (!p.reviews) p.reviews = [];
    p.reviews.unshift({ user, rating: Math.min(5, Math.max(1, ratingVal)), comment });
    const avg = (p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length).toFixed(1);
    p.rating = parseFloat(avg);
    activeReviewSlideIdx = 0;
    saveProducts();
    refreshAllViews();
    showToast("Review published!");
    renderProductDetail(productId);
  } else {
    showToast("Please enter your name and a valid comment.");
  }
}

function renderCompareMatrix() {
  const container = document.getElementById("compareMatrixContainer");
  const cols = [0, 1, 2].map(idx => PRODUCTS.find(p => p.id === compareIds[idx]) || PRODUCTS[idx]);

  const optionsHTML = (selectedId) => PRODUCTS.map(p =>
    `<option value="${p.id}" ${p.id === selectedId ? "selected" : ""}>${escapeHTML(p.name)}</option>`
  ).join("");

  container.innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Compare Criteria</th>
          ${cols.map((p, idx) => `
            <th>
              <select class="input" onchange="changeCompareSlot(${idx}, this.value)" style="margin-bottom:12px;">
                ${optionsHTML(p.id)}
              </select>
              <div style="display:flex; align-items:center; gap:10px;">
                ${renderLogoHTML(p, 38, "1rem")}
                <div>
                  <div>${escapeHTML(p.name)}</div>
                  <small class="muted">${escapeHTML(p.category)}</small>
                </div>
              </div>
            </th>
          `).join("")}
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Rating</td>
          ${cols.map(p => `<td><strong style="color:#D97706;">★ ${p.rating}</strong></td>`).join("")}
        </tr>
        <tr>
          <td>Pricing</td>
          ${cols.map(p => `<td><span class="price-badge">${escapeHTML(p.pricing)}</span> &nbsp;${escapeHTML(p.priceLabel)}</td>`).join("")}
        </tr>
        <tr>
          <td>Best For</td>
          ${cols.map(p => `<td>${escapeHTML(p.bestFor)}</td>`).join("")}
        </tr>
        <tr>
          <td>Key Features</td>
          ${cols.map(p => `
            <td>
              <ul style="padding-left:16px; font-size:0.85rem;">
                ${p.features.map(f => `<li style="margin-bottom:4px;">${escapeHTML(f)}</li>`).join("")}
              </ul>
            </td>
          `).join("")}
        </tr>
        <tr>
          <td>Official Link</td>
          ${cols.map(p => `<td><a href="${escapeHTML(p.website)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Open Site ↗</a></td>`).join("")}
        </tr>
      </tbody>
    </table>
  `;
}

function changeCompareSlot(slotIndex, newProductId) {
  compareIds[slotIndex] = newProductId;
  renderCompareMatrix();
}

function setupSearchAndEvents() {
  const heroInput = document.getElementById("heroSearchInput");
  const dropdown = document.getElementById("heroSearchDropdown");

  heroInput.addEventListener("input", () => {
    const q = heroInput.value.trim().toLowerCase();
    if (!q) {
      dropdown.classList.add("hidden");
      return;
    }
    const matches = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q)
    ).slice(0, 6);

    dropdown.innerHTML = matches.length
      ? matches.map(m => `
          <div class="search-dd-item" onclick="openProductDetail('${m.id}')">
            <div><strong>${escapeHTML(m.name)}</strong> <small class="muted">• ${escapeHTML(m.category)}</small></div>
            <span class="price-badge">${escapeHTML(m.pricing)}</span>
          </div>
        `).join("")
      : `<div class="search-dd-item"><span class="muted">No matching listed tool found.</span></div>`;
    dropdown.classList.remove("hidden");
  });

  document.getElementById("heroSearchBtn").addEventListener("click", () => {
    document.getElementById("dirSearchInput").value = heroInput.value;
    renderDirectory();
    switchView("directory");
  });

  document.querySelectorAll(".search-tag").forEach(btn => {
    btn.addEventListener("click", () => filterDirectoryByCategory(btn.dataset.search));
  });

  document.getElementById("quickSearchBtn").addEventListener("click", () => {
    switchView("directory");
    document.getElementById("dirSearchInput").focus();
  });

  document.getElementById("dirSearchInput").addEventListener("input", renderDirectory);
  document.getElementById("sortSelect").addEventListener("change", renderDirectory);
  document.querySelectorAll(".pricing-filter").forEach(cb => cb.addEventListener("change", renderDirectory));

  document.getElementById("resetFiltersBtn").addEventListener("click", () => {
    document.getElementById("dirSearchInput").value = "";
    document.querySelectorAll(".cat-filter, .pricing-filter").forEach(cb => cb.checked = false);
    renderDirectory();
  });

  document.querySelectorAll(".preset-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.getElementById("adviserPromptInput").value = chip.dataset.prompt;
    });
  });

  document.getElementById("adviserForm").addEventListener("submit", (e) => {
    e.preventDefault();
    runAiAdviser(document.getElementById("adviserPromptInput").value);
  });
}

function runAiAdviser(promptText) {
  const words = promptText.toLowerCase().split(/\W+/).filter(w => w.length > 2);
  const scored = PRODUCTS.map(p => {
    const hay = `${p.name} ${p.category} ${p.tagline} ${p.description} ${p.bestFor}`.toLowerCase();
    let matches = 0;
    words.forEach(w => { if (hay.includes(w)) matches++; });
    return { product: p, matches };
  })
    .filter(item => item.matches > 0)
    .sort((a, b) => b.matches - a.matches)
    .slice(0, 3);

  const resultsEl = document.getElementById("adviserResultsContainer");
  if (!scored.length) {
    resultsEl.innerHTML = `<div class="card-box" style="text-align:center;">No exact match found in the current ${PRODUCTS.length} listed tools.</div>`;
    return;
  }

  resultsEl.innerHTML = `
    <div class="section-header">
      <h2>🎯 Matching Tools Found (${scored.length})</h2>
    </div>
    <div class="products-grid">
      ${scored.map(({ product: p }) => createProductCardHTML(p)).join("")}
    </div>
  `;
}

// =========================================================================
// 5. 4-STEP VISITOR TOOL SUBMISSION WORKFLOW
// =========================================================================
let currentSubmitStep = 1;
let submitSelectedType = "SaaS";
let submitFeaturesList = ["AI-Powered", "Easy to Use", "Fast Performance"];
let submitPricingPlans = [
  { planName: "Free Plan", currency: "$", price: "0", cycle: "Free" }
];

function openSubmitModal() {
  initFourStepSubmitView(true);
  switchView("submit");
}

function initFourStepSubmitView(resetStep = false) {
  if (resetStep) currentSubmitStep = 1;
  renderSubmitStepUI();
  renderSubmitFeaturesChips();
  renderSubmitPricingPlans();
  syncStep3And4Previews();
}

function sanitizeNumericPrice(raw) {
  const cleaned = String(raw || "").replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  if (parts.length <= 1) return cleaned;
  return parts[0] + "." + parts.slice(1).join("");
}

function formatPlanDisplayPrice(pl) {
  const numStr = sanitizeNumericPrice(pl.price);
  const cur = pl.currency || "$";
  if (!numStr || Number(numStr) === 0) return `Free (${cur}0)`;
  return `${cur}${numStr}`;
}

function renderSubmitPricingPlans() {
  const listEl = document.getElementById("s2PricingPlansList");
  const badgeEl = document.getElementById("s2PlansCountBadge");
  const addBtn = document.getElementById("s2AddPlanBtn");
  if (badgeEl) badgeEl.textContent = `${submitPricingPlans.length} / 6 Plans`;
  if (addBtn) {
    addBtn.disabled = submitPricingPlans.length >= 6;
    addBtn.textContent = submitPricingPlans.length >= 6 ? "Max 6 Plans Reached" : "+ Add Another Plan";
  }
  if (!listEl) return;

  listEl.innerHTML = submitPricingPlans.map((pl, idx) => `
    <div class="pricing-plan-block">
      <div class="pricing-plan-top-row">
        <div class="plan-row-num">${idx + 1}</div>
        <input
          type="text"
          class="input"
          placeholder="Plan Name (e.g. DRAW BASIC, Pro Monthly)"
          value="${escapeHTML(pl.planName)}"
          oninput="updateSubmitPlanField(${idx}, 'planName', this.value)"
        />
        <div class="numeric-price-group">
          <select class="input currency-mini-select" onchange="updateSubmitPlanField(${idx}, 'currency', this.value)" title="Currency">
            <option value="$" ${(pl.currency || "$") === "$" ? "selected" : ""}>$</option>
            <option value="₹" ${pl.currency === "₹" ? "selected" : ""}>₹</option>
            <option value="€" ${pl.currency === "€" ? "selected" : ""}>€</option>
          </select>
          <input
            type="text"
            inputmode="decimal"
            class="input"
            placeholder="0"
            value="${escapeHTML(sanitizeNumericPrice(pl.price))}"
            oninput="handleNumericPlanPriceInput(${idx}, this)"
          />
        </div>
        <select class="input" onchange="updateSubmitPlanField(${idx}, 'cycle', this.value)">
          <option value="Free" ${pl.cycle === "Free" ? "selected" : ""}>Free</option>
          <option value="Monthly" ${pl.cycle === "Monthly" ? "selected" : ""}>Monthly</option>
          <option value="Yearly" ${pl.cycle === "Yearly" ? "selected" : ""}>Yearly</option>
          <option value="One-time" ${pl.cycle === "One-time" ? "selected" : ""}>One-time</option>
        </select>
        ${submitPricingPlans.length > 1
      ? `<button type="button" class="icon-btn" style="width:34px;height:34px;color:#EF4444;" onclick="removeSubmitPricingPlan(${idx})" title="Remove Plan">✕</button>`
      : `<span style="width:34px;"></span>`}
      </div>
      <input
        type="text"
        class="input"
        style="font-size:0.8rem;"
        placeholder="Plan included features (comma-separated, e.g. Unlimited projects, Cloud backup, PDF export)"
        value="${escapeHTML(pl.planFeaturesText || "")}"
        oninput="updateSubmitPlanField(${idx}, 'planFeaturesText', this.value)"
      />
    </div>
  `).join("");
}

function handleNumericPlanPriceInput(idx, inputEl) {
  const raw = inputEl.value;
  const numericOnly = sanitizeNumericPrice(raw);
  const errEl = document.getElementById("err-s2-plans");
  if (raw !== numericOnly) {
    inputEl.value = numericOnly;
    if (errEl) errEl.textContent = "Price field mein sirf numbers (0-9) allowed hain.";
  } else if (errEl) {
    errEl.textContent = "";
  }
  updateSubmitPlanField(idx, "price", numericOnly);
}

function addSubmitPricingPlan() {
  const errEl = document.getElementById("err-s2-plans");
  if (errEl) errEl.textContent = "";
  if (submitPricingPlans.length >= 6) {
    if (errEl) errEl.textContent = "Maximum 6 pricing plans allowed.";
    showToast("Maximum 6 pricing plans add kar sakte hain.");
    return;
  }
  const presets = [
    { planName: "Free Plan", currency: "$", price: "0", cycle: "Free" },
    { planName: "Pro Monthly", currency: "$", price: "20", cycle: "Monthly" },
    { planName: "Pro Yearly", currency: "$", price: "199", cycle: "Yearly" },
    { planName: "Team Monthly", currency: "$", price: "30", cycle: "Monthly" },
    { planName: "Business Yearly", currency: "$", price: "290", cycle: "Yearly" },
    { planName: "Enterprise", currency: "$", price: "499", cycle: "Yearly" }
  ];
  const nextPreset = presets[submitPricingPlans.length] || { planName: "", currency: "$", price: "", cycle: "Monthly" };
  submitPricingPlans.push({ ...nextPreset });
  renderSubmitPricingPlans();
}

function updateSubmitPlanField(idx, field, val) {
  if (!submitPricingPlans[idx]) return;
  submitPricingPlans[idx][field] = val;
}

function removeSubmitPricingPlan(idx) {
  if (submitPricingPlans.length <= 1) return;
  submitPricingPlans.splice(idx, 1);
  renderSubmitPricingPlans();
}

function buildCombinedPriceLabel(plans, fallbackPricing, manualLabel) {
  if (manualLabel && manualLabel.trim()) return manualLabel.trim();
  const valid = (plans || []).filter(pl => (pl.planName || "").trim() && sanitizeNumericPrice(pl.price) !== "");
  if (!valid.length) return fallbackPricing === "Free" ? "Free" : "Free / Paid";
  return valid
    .slice(0, 3)
    .map(pl => {
      const disp = formatPlanDisplayPrice(pl);
      const cyc = pl.cycle && pl.cycle !== "Free" ? `/${pl.cycle === "Monthly" ? "mo" : pl.cycle === "Yearly" ? "yr" : pl.cycle}` : "";
      return `${disp}${cyc}`;
    })
    .join(" • ");
}

function jumpToSubmitStep(targetStep) {
  if (targetStep < currentSubmitStep) {
    currentSubmitStep = targetStep;
    renderSubmitStepUI();
    syncStep3And4Previews();
  } else {
    goSubmitStep(targetStep);
  }
}

function goSubmitStep(nextStep) {
  if (nextStep > currentSubmitStep) {
    if (currentSubmitStep === 1 && !validateSubmitStep1()) return;
    if (currentSubmitStep === 2 && !validateSubmitStep2()) return;
  }
  currentSubmitStep = nextStep;
  renderSubmitStepUI();
  syncStep3And4Previews();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderSubmitStepUI() {
  const stepTitles = {
    1: { title: "Submit Your Tool", sub: "List your SaaS, AI tool, or digital product on ToolSpace and reach a global audience.", badge: "Step 1 of 4<br><small>Basic Information</small>" },
    2: { title: "Submit Your Tool", sub: "Share your amazing tool with our community and reach a global audience.", badge: "Step 2 of 4<br><small>Product Details</small>" },
    3: { title: "Submit Your Tool", sub: "Share your amazing tool with our community and reach a global audience.", badge: "Step 3 of 4<br><small>Media &amp; Links</small>" },
    4: { title: "Submit Your Tool", sub: "Share your amazing tool with our community and reach a global audience.", badge: "Step 4 of 4<br><small>Review &amp; Submit</small>" }
  };

  const info = stepTitles[currentSubmitStep] || stepTitles[1];
  const titleEl = document.getElementById("submitBannerTitle");
  const subEl = document.getElementById("submitBannerSub");
  const badgeEl = document.getElementById("submitStepBadgeText");
  const perksEl = document.getElementById("submitHeroPerks");

  if (titleEl) titleEl.textContent = info.title;
  if (subEl) subEl.textContent = info.sub;
  if (badgeEl) badgeEl.innerHTML = info.badge;
  if (perksEl) perksEl.classList.toggle("hidden", currentSubmitStep > 1);

  document.querySelectorAll("#submitStepperBar .stepper-item").forEach(item => {
    const stepNum = parseInt(item.dataset.stepNav, 10);
    item.classList.remove("active", "completed");
    if (stepNum < currentSubmitStep) {
      item.classList.add("completed");
    } else if (stepNum === currentSubmitStep) {
      item.classList.add("active");
    }
  });

  document.querySelectorAll("#fourStepSubmitForm .submit-step-pane").forEach(pane => {
    const pNum = parseInt(pane.dataset.stepPane, 10);
    pane.classList.toggle("active", pNum === currentSubmitStep);
  });
}

function validateSubmitStep1() {
  ["err-s1-name", "err-s1-website", "err-s1-tagline", "err-s1-category", "err-s1-subcategory", "err-s1-logo"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  ["s1Name", "s1Website", "s1Tagline", "s1Category", "s1Subcategory", "s1LogoUrl"].forEach(id => {
    document.getElementById(id)?.classList.remove("invalid");
  });

  const name = (document.getElementById("s1Name")?.value || "").trim();
  const website = (document.getElementById("s1Website")?.value || "").trim();
  const tagline = (document.getElementById("s1Tagline")?.value || "").trim();
  const category = (document.getElementById("s1Category")?.value || "").trim();
  const subcategory = (document.getElementById("s1Subcategory")?.value || "").trim();
  const logoUrl = (document.getElementById("s1LogoUrl")?.value || "").trim();

  let ok = true;
  if (name.length < 2) {
    document.getElementById("s1Name")?.classList.add("invalid");
    document.getElementById("err-s1-name").textContent = "Product / Tool name must be at least 2 characters.";
    ok = false;
  } else if (PRODUCTS.some(p => p.name.toLowerCase() === name.toLowerCase())) {
    document.getElementById("s1Name")?.classList.add("invalid");
    document.getElementById("err-s1-name").textContent = "A product with this name is already listed.";
    ok = false;
  }

  if (!website || !isValidHttpUrl(website)) {
    document.getElementById("s1Website")?.classList.add("invalid");
    document.getElementById("err-s1-website").textContent = "Enter a valid website URL (https://...).";
    ok = false;
  }

  if (tagline.length < 10) {
    document.getElementById("s1Tagline")?.classList.add("invalid");
    document.getElementById("err-s1-tagline").textContent = "Short description must be at least 10 characters.";
    ok = false;
  }

  if (!category || !ADMIN_CATEGORIES.includes(category)) {
    document.getElementById("s1Category")?.classList.add("invalid");
    document.getElementById("err-s1-category").textContent = "Please select a valid category from the list.";
    ok = false;
  }

  if (!subcategory) {
    document.getElementById("s1Subcategory")?.classList.add("invalid");
    document.getElementById("err-s1-subcategory").textContent = "Please select a subcategory.";
    ok = false;
  }

  if (logoUrl && !isValidHttpUrl(logoUrl)) {
    document.getElementById("s1LogoUrl")?.classList.add("invalid");
    document.getElementById("err-s1-logo").textContent = "Logo URL must be a valid https:// link.";
    ok = false;
  }

  if (!ok) showToast("Please complete required fields in Step 1.");
  return ok;
}

function validateSubmitStep2() {
  ["err-s2-description", "err-s2-features", "err-s2-pricing"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = "";
  });
  ["s2Description", "s2Pricing"].forEach(id => document.getElementById(id)?.classList.remove("invalid"));

  const desc = (document.getElementById("s2Description")?.value || "").trim();
  const pricing = (document.getElementById("s2Pricing")?.value || "").trim();
  let ok = true;

  if (desc.length < 20) {
    document.getElementById("s2Description")?.classList.add("invalid");
    document.getElementById("err-s2-description").textContent = "Please write at least 20 characters in detailed description.";
    ok = false;
  }

  if (!submitFeaturesList.length) {
    document.getElementById("err-s2-features").textContent = "Add at least 1 key feature.";
    ok = false;
  }

  if (!pricing) {
    document.getElementById("s2Pricing")?.classList.add("invalid");
    document.getElementById("err-s2-pricing").textContent = "Please choose a pricing model.";
    ok = false;
  }

  const errPlans = document.getElementById("err-s2-plans");
  if (errPlans) errPlans.textContent = "";
  const hasInvalidPrice = submitPricingPlans.some(pl => {
    const pStr = sanitizeNumericPrice(pl.price);
    return (pl.planName || "").trim() && (pStr === "" || isNaN(Number(pStr)));
  });
  const cleanedPlans = submitPricingPlans.filter(pl => (pl.planName || "").trim() && sanitizeNumericPrice(pl.price) !== "" && !isNaN(Number(sanitizeNumericPrice(pl.price))));
  if (hasInvalidPrice || !cleanedPlans.length) {
    if (errPlans) errPlans.textContent = "Har plan mein Plan Name aur valid numeric Price (e.g. 0, 20, 199) dalein.";
    ok = false;
  }

  if (!ok) showToast("Please complete required fields in Step 2.");
  return ok;
}

function renderSubmitFeaturesChips() {
  const box = document.getElementById("s2FeatureChips");
  if (!box) return;
  box.innerHTML = submitFeaturesList.map((feat, idx) => `
    <span class="feat-chip-pill">
      ✓ ${escapeHTML(feat)}
      <button type="button" onclick="removeSubmitFeature(${idx})" title="Remove">✕</button>
    </span>
  `).join("");
}

function removeSubmitFeature(idx) {
  submitFeaturesList.splice(idx, 1);
  renderSubmitFeaturesChips();
}

function wrapRichText(textareaId, marker) {
  const el = document.getElementById(textareaId);
  if (!el) return;
  const start = el.selectionStart || 0;
  const end = el.selectionEnd || 0;
  const selected = el.value.slice(start, end) || "text";
  el.value = el.value.slice(0, start) + marker + selected + marker + el.value.slice(end);
  el.dispatchEvent(new Event("input"));
}

function appendBulletLine(textareaId) {
  const el = document.getElementById(textareaId);
  if (!el) return;
  const prefix = el.value && !el.value.endsWith("\n") ? "\n" : "";
  el.value = el.value + prefix + "• ";
  el.dispatchEvent(new Event("input"));
}

function syncStep3And4Previews() {
  const name = (document.getElementById("s1Name")?.value || "").trim() || "Your Tool";
  const website = (document.getElementById("s1Website")?.value || "").trim() || "https://yourtool.com";
  const tagline = (document.getElementById("s1Tagline")?.value || "").trim() || "";
  const category = (document.getElementById("s1Category")?.value || "").trim() || "AI Tools";
  const subcategory = (document.getElementById("s1Subcategory")?.value || "").trim();
  const launchDate = (document.getElementById("s1LaunchDate")?.value || "").trim() || "Today";
  const description = (document.getElementById("s2Description")?.value || "").trim() || "";
  const bestFor = (document.getElementById("s2BestFor")?.value || "").trim() || "Creators & teams";
  const pricing = (document.getElementById("s2Pricing")?.value || "").trim() || "Free & Premium";
  const manualPriceLabel = (document.getElementById("s2PriceLabel")?.value || "").trim();
  const validPlans = submitPricingPlans
    .filter(pl => (pl.planName || "").trim() && sanitizeNumericPrice(pl.price) !== "")
    .map(pl => ({ ...pl, formattedPrice: formatPlanDisplayPrice(pl) }));
  const priceLabel = buildCombinedPriceLabel(validPlans, pricing, manualPriceLabel);
  const developer = (document.getElementById("s3Developer")?.value || "").trim() || "Community Creator";
  const finalLogo = uploadedLogoDataUrl || (document.getElementById("s1LogoUrl")?.value || "").trim();

  const s3Thumb = document.getElementById("s3LogoThumbWrap");
  const s3Status = document.getElementById("s3LogoStatusText");
  if (s3Thumb) {
    s3Thumb.innerHTML = finalLogo
      ? `<img src="${escapeHTML(finalLogo)}" class="s1-logo-thumb" alt="Logo" />`
      : `<div class="app-icon" style="background:#2563EB; width:56px; height:56px; font-size:1.4rem;">${escapeHTML(name[0].toUpperCase())}</div>`;
  }
  if (s3Status) s3Status.textContent = finalLogo ? "Custom logo attached" : `Letter badge (${name[0].toUpperCase()})`;

  const s3Count = document.getElementById("s3GalleryCount");
  const s3Row = document.getElementById("s3GalleryPreviewRow");
  if (s3Count) s3Count.textContent = `${uploadedGalleryImages.length} / 5`;
  if (s3Row) {
    s3Row.innerHTML = uploadedGalleryImages.map((src, idx) => `
      <div class="gallery-upload-item">
        <img src="${escapeHTML(src)}" alt="Preview ${idx + 1}" />
        <button type="button" class="gallery-remove-btn" onclick="removeUploadedGalleryImage(${idx}); syncStep3And4Previews();">✕</button>
      </div>
    `).join("") || `<small class="muted">No extra images added yet (up to 5 allowed).</small>`;
  }

  const revBox = document.getElementById("submitReviewSummaryBox");
  if (revBox) {
    const logoHtml = finalLogo
      ? `<img src="${escapeHTML(finalLogo)}" class="s1-logo-thumb" alt="${escapeHTML(name)}" />`
      : `<div class="app-icon" style="background:#2563EB; width:56px; height:56px; font-size:1.4rem;">${escapeHTML(name[0].toUpperCase())}</div>`;

    revBox.innerHTML = `
      <div class="review-top-header">
        <div style="display:flex; align-items:center; gap:12px;">
          ${logoHtml}
          <div>
            <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
              <h3>${escapeHTML(name)}</h3>
              <span class="tag-pill">${escapeHTML(submitSelectedType)}</span>
            </div>
            <div class="text-btn" style="font-size:0.82rem;">${escapeHTML(website)}</div>
            <p class="muted" style="font-size:0.84rem; margin-top:4px;">${escapeHTML(tagline)}</p>
          </div>
        </div>
        <div class="review-meta-grid">
          <div><small class="muted">Category</small><strong>${escapeHTML(category)}${subcategory ? ` • ${escapeHTML(subcategory)}` : ""}</strong></div>
          <div><small class="muted">Pricing</small><strong>${escapeHTML(priceLabel)}</strong></div>
          <div><small class="muted">Launch Date</small><strong>${escapeHTML(launchDate)}</strong></div>
        </div>
      </div>

      <p class="muted" style="font-size:0.86rem; margin-top:12px;">${escapeHTML(description)}</p>

      ${validPlans.length ? `
        <div class="mt-12" style="padding-top:10px; border-top:1px solid #E2E8F0;">
          <strong style="font-size:0.84rem;">Pricing Plans (${validPlans.length})</strong>
          <div class="review-plans-strip mt-12">
            ${validPlans.map(pl => `
              <div class="review-plan-chip">
                <strong>${escapeHTML(pl.planName)}</strong>
                <span>${escapeHTML(pl.formattedPrice || formatPlanDisplayPrice(pl))} <small class="muted">(${escapeHTML(pl.cycle)})</small></span>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}

      <div class="review-bottom-cols mt-12">
        <div>
          <strong style="font-size:0.84rem;">Key Features</strong>
          <ul class="review-check-list mt-12">
            ${submitFeaturesList.map(f => `<li>✓ ${escapeHTML(f)}</li>`).join("")}
          </ul>
        </div>
        <div>
          <strong style="font-size:0.84rem;">Images (${uploadedGalleryImages.length} / 5)</strong>
          <div class="review-thumbs-row mt-12">
            ${uploadedGalleryImages.map(src => `<img src="${escapeHTML(src)}" alt="Screenshot" />`).join("") || `<span class="muted" style="font-size:0.8rem;">None</span>`}
          </div>
        </div>
        <div>
          <strong style="font-size:0.84rem;">Company &amp; Audience</strong>
          <div class="muted" style="font-size:0.82rem; margin-top:6px;">
            <div><strong>${escapeHTML(developer)}</strong></div>
            <div>Best for: ${escapeHTML(bestFor)}</div>
          </div>
        </div>
      </div>
    `;
  }
}

function selectSubmitProductType(btn) {
  if (!btn) return;
  submitSelectedType = btn.dataset.ptype || btn.textContent.trim() || "SaaS";
  document.querySelectorAll("#s1TypePills .type-pill").forEach(b => b.classList.toggle("active", b === btn));
}

function setupFourStepSubmitEvents() {
  const s1Tag = document.getElementById("s1Tagline");
  const s1Cnt = document.getElementById("s1DescCounter");
  if (s1Tag && s1Cnt) {
    s1Tag.addEventListener("input", () => {
      s1Cnt.textContent = `${s1Tag.value.length}/160`;
    });
  }

  const s2Desc = document.getElementById("s2Description");
  const s2Cnt = document.getElementById("s2DescCounter");
  if (s2Desc && s2Cnt) {
    s2Desc.addEventListener("input", () => {
      s2Cnt.textContent = `${s2Desc.value.length}/40000`;
    });
  }

  document.querySelectorAll("#s1TypePills .type-pill").forEach(btn => {
    btn.addEventListener("click", () => selectSubmitProductType(btn));
  });

  const s1LogoFile = document.getElementById("s1LogoFile");
  const s1LogoUrl = document.getElementById("s1LogoUrl");
  if (s1LogoFile) {
    s1LogoFile.addEventListener("change", (e) => {
      const file = e.target.files[0];
      const errEl = document.getElementById("err-s1-logo");
      if (errEl) errEl.textContent = "";
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        if (errEl) errEl.textContent = "Only image files (PNG, JPG, WebP, SVG) are allowed.";
        s1LogoFile.value = "";
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        if (errEl) errEl.textContent = "Logo image must be under 2MB.";
        s1LogoFile.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = async () => {
        uploadedLogoDataUrl = await compressImageDataUrl(reader.result, 160, 0.8);
        if (s1LogoUrl) s1LogoUrl.value = "";
        const img = document.getElementById("s1LogoPreviewImg");
        const ph = document.getElementById("s1LogoPlaceholderIcon");
        const lbl = document.getElementById("s1LogoLabel");
        if (img) { img.src = uploadedLogoDataUrl; img.classList.remove("hidden"); }
        if (ph) ph.classList.add("hidden");
        if (lbl) lbl.textContent = file.name;
        syncStep3And4Previews();
      };
      reader.readAsDataURL(file);
    });
  }

  if (s1LogoUrl) {
    s1LogoUrl.addEventListener("input", () => {
      const url = s1LogoUrl.value.trim();
      const img = document.getElementById("s1LogoPreviewImg");
      const ph = document.getElementById("s1LogoPlaceholderIcon");
      if (url) {
        uploadedLogoDataUrl = "";
        if (s1LogoFile) s1LogoFile.value = "";
        if (img) { img.src = url; img.classList.remove("hidden"); }
        if (ph) ph.classList.add("hidden");
      } else {
        if (img) img.classList.add("hidden");
        if (ph) ph.classList.remove("hidden");
      }
    });
  }

  const addFeatBtn = document.getElementById("s2AddFeatureBtn");
  const newFeatInput = document.getElementById("s2NewFeatureInput");
  if (addFeatBtn && newFeatInput) {
    addFeatBtn.addEventListener("click", () => {
      const val = newFeatInput.value.trim();
      if (!val) return;
      submitFeaturesList.push(val);
      newFeatInput.value = "";
      renderSubmitFeaturesChips();
    });
  }

  const s3GalleryFiles = document.getElementById("s3GalleryFiles");
  if (s3GalleryFiles) {
    s3GalleryFiles.addEventListener("change", (e) => {
      handleGalleryFilesChange(e);
      syncStep3And4Previews();
    });
  }

  const fourStepForm = document.getElementById("fourStepSubmitForm");
  if (fourStepForm) {
    fourStepForm.addEventListener("submit", handleFourStepFinalSubmit);
  }
}

function handleFourStepFinalSubmit(e) {
  e.preventDefault();
  const errConfirm = document.getElementById("err-s4-confirm");
  const checked = document.getElementById("s4ConfirmCheck")?.checked;
  if (errConfirm) errConfirm.textContent = "";
  if (!checked) {
    if (errConfirm) errConfirm.textContent = "Please confirm that you own or have authorization to submit this tool.";
    showToast("Please confirm authorization checkbox.");
    return;
  }

  if (!validateSubmitStep1()) { jumpToSubmitStep(1); return; }
  if (!validateSubmitStep2()) { jumpToSubmitStep(2); return; }

  const name = document.getElementById("s1Name").value.trim();
  const website = document.getElementById("s1Website").value.trim();
  const tagline = document.getElementById("s1Tagline").value.trim();
  const category = document.getElementById("s1Category").value.trim();
  const launchDate = (document.getElementById("s1LaunchDate").value || "").trim();
  const description = document.getElementById("s2Description").value.trim();
  const bestFor = (document.getElementById("s2BestFor").value || "").trim() || `Creators & ${submitSelectedType} users`;
  const pricing = document.getElementById("s2Pricing").value.trim();
  const cleanedPlans = submitPricingPlans
    .filter(pl => (pl.planName || "").trim() && sanitizeNumericPrice(pl.price) !== "" && !isNaN(Number(sanitizeNumericPrice(pl.price))))
    .slice(0, 6)
    .map(pl => ({
      planName: pl.planName.trim(),
      price: formatPlanDisplayPrice(pl),
      rawAmount: Number(sanitizeNumericPrice(pl.price)),
      currency: pl.currency || "$",
      cycle: pl.cycle || "Monthly",
      planFeatures: String(pl.planFeaturesText || "").split(",").map(s => s.trim()).filter(Boolean)
    }));
  const priceLabel = buildCombinedPriceLabel(cleanedPlans, pricing, document.getElementById("s2PriceLabel").value);
  const developer = (document.getElementById("s3Developer").value || "").trim() || "Community Creator";
  const finalLogo = uploadedLogoDataUrl || (document.getElementById("s1LogoUrl")?.value || "").trim() || "";
  const colors = ["#2563EB", "#0284C7", "#059669", "#7C3AED", "#D97706", "#0F172A"];
  const pickedColor = colors[PRODUCTS.length % colors.length];
  const nowStr = launchDate || new Date().toLocaleString([], { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });

  const billingInfo = (document.getElementById("s2Benefits")?.value || "").trim();
  const platforms = (document.getElementById("s2Platforms")?.value || "").trim();
  const integrations = (document.getElementById("s2Integrations")?.value || "").trim();
  const rawFaqs = (document.getElementById("s2Faqs")?.value || "").trim();
  const parsedFaqs = rawFaqs
    ? rawFaqs.split(/\r?\n/).map(line => {
      const parts = line.split("|");
      if (parts.length >= 2 && parts[0].trim() && parts[1].trim()) {
        return { q: parts[0].trim(), a: parts.slice(1).join("|").trim() };
      }
      return null;
    }).filter(Boolean)
    : [];

  const newProduct = {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(),
    name,
    developer,
    letter: name[0].toUpperCase(),
    logoUrl: finalLogo,
    color: pickedColor,
    category,
    pricing,
    priceLabel,
    billingInfo,
    platforms,
    integrations,
    faqs: parsedFaqs,
    pricingPlans: cleanedPlans,
    rating: 5.0,
    isUserSubmitted: true,
    addedAt: nowStr,
    tagline,
    description,
    features: [...submitFeaturesList],
    bestFor,
    website,
    images: [...uploadedGalleryImages],
    reviews: []
  };

  ensureToolCategorySortedAZ(category);
  ensureToolCategorySortedAZ(category);
  PRODUCTS.unshift(newProduct);
  saveProducts();
  pushNewToolToCloud(newProduct);

  document.getElementById("fourStepSubmitForm").reset();
  if (document.getElementById("s4ConfirmCheck")) document.getElementById("s4ConfirmCheck").checked = false;
  uploadedLogoDataUrl = "";
  uploadedGalleryImages = [];
  submitFeaturesList = ["AI-Powered", "Easy to Use", "Fast Performance"];
  submitPricingPlans = [{ planName: "Free Plan", currency: "$", price: "0", cycle: "Free" }];
  submitSelectedType = "SaaS";
  document.querySelectorAll("#s1TypePills .type-pill").forEach((b, i) => b.classList.toggle("active", i === 0));
  document.getElementById("s1LogoPreviewImg")?.classList.add("hidden");
  document.getElementById("s1LogoPlaceholderIcon")?.classList.remove("hidden");
  if (document.getElementById("s1LogoLabel")) document.getElementById("s1LogoLabel").textContent = "Upload Logo";

  refreshAllViews();
  showToast(`🎉 "${name}" published live on ToolSpace!`);
  openProductDetail(newProduct.id);
}

function openSubmitModalLegacy() {
  clearFormErrors();
  document.getElementById("submitModal")?.classList.remove("hidden");
}

function closeSubmitModal() {
  document.getElementById("submitModal").classList.add("hidden");
}

function setupSubmissionModal() {
  ["openSubmitModalBtn", "heroSubmitCtaBtn", "inlineSubmitTrigger", "dirSubmitBtn", "footerSubmitLink"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", (e) => {
      e.preventDefault();
      openSubmitModal();
    });
  });

  document.getElementById("closeSubmitModalBtn").addEventListener("click", closeSubmitModal);
  document.getElementById("cancelSubmitModalBtn").addEventListener("click", closeSubmitModal);

  const nameInput = document.getElementById("pName");
  const logoPreviewBox = document.getElementById("logoPreviewBox");
  const logoPreviewImg = document.getElementById("logoPreviewImg");
  const logoFileInput = document.getElementById("pLogoFile");
  const logoUrlInput = document.getElementById("pLogoUrl");

  nameInput.addEventListener("input", () => {
    const val = nameInput.value.trim();
    logoPreviewBox.textContent = val ? val[0].toUpperCase() : "W";
  });

  logoFileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    document.getElementById("err-logo").textContent = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      document.getElementById("err-logo").textContent = "Only valid image files (PNG, JPG, WebP, SVG) are allowed.";
      logoFileInput.value = "";
      return;
    }
    if (file.size > 1024 * 1024) {
      document.getElementById("err-logo").textContent = "Logo image must be under 1MB.";
      logoFileInput.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      uploadedLogoDataUrl = await compressImageDataUrl(reader.result, 160, 0.8);
      logoUrlInput.value = "";
      logoPreviewImg.src = uploadedLogoDataUrl;
      logoPreviewImg.classList.remove("hidden");
      logoPreviewBox.classList.add("hidden");
    };
    reader.readAsDataURL(file);
  });

  logoUrlInput.addEventListener("input", () => {
    const url = logoUrlInput.value.trim();
    document.getElementById("err-logo").textContent = "";
    if (url) {
      uploadedLogoDataUrl = "";
      logoFileInput.value = "";
      logoPreviewImg.src = url;
      logoPreviewImg.classList.remove("hidden");
      logoPreviewBox.classList.add("hidden");
    } else {
      logoPreviewImg.classList.add("hidden");
      logoPreviewBox.classList.remove("hidden");
    }
  });

  const galleryInput = document.getElementById("pGalleryFiles");
  if (galleryInput) {
    galleryInput.addEventListener("change", handleGalleryFilesChange);
  }

  document.getElementById("visitorProductForm").addEventListener("submit", handleVisitorProductSubmit);
}

function handleGalleryFilesChange(e) {
  const files = Array.from(e.target.files || []);
  const errGallery = document.getElementById("err-gallery");
  if (errGallery) errGallery.textContent = "";
  if (!files.length) return;

  const remainingSlots = 5 - uploadedGalleryImages.length;
  if (remainingSlots <= 0) {
    if (errGallery) errGallery.textContent = "Maximum 5 images allowed per tool.";
    e.target.value = "";
    return;
  }

  const chosen = files.slice(0, remainingSlots);
  if (files.length > remainingSlots && errGallery) {
    errGallery.textContent = `Only ${remainingSlots} more image(s) added (max 5 images allowed).`;
  }

  chosen.forEach(file => {
    if (!file.type.startsWith("image/")) {
      if (errGallery) errGallery.textContent = "Only image files (PNG, JPG, WebP, GIF) are allowed.";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      if (errGallery) errGallery.textContent = "Each image must be under 2MB.";
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      if (uploadedGalleryImages.length < 5) {
        const compactImg = await compressImageDataUrl(reader.result, 720, 0.72);
        uploadedGalleryImages.push(compactImg);
        renderGalleryUploadPreviews();
      }
    };
    reader.readAsDataURL(file);
  });

  e.target.value = "";
}

function renderGalleryUploadPreviews() {
  const grid = document.getElementById("galleryUploadPreviewGrid");
  const badge = document.getElementById("galleryCountBadge");
  if (badge) badge.textContent = `${uploadedGalleryImages.length} / 5`;
  if (!grid) return;

  grid.innerHTML = uploadedGalleryImages.map((src, idx) => `
    <div class="gallery-upload-item">
      <img src="${escapeHTML(src)}" alt="Upload ${idx + 1}" />
      <button type="button" class="gallery-remove-btn" onclick="removeUploadedGalleryImage(${idx})" title="Remove image">✕</button>
    </div>
  `).join("");
}

function removeUploadedGalleryImage(idx) {
  uploadedGalleryImages.splice(idx, 1);
  renderGalleryUploadPreviews();
}

function openToolGalleryLightbox(productId, idx) {
  const p = PRODUCTS.find(item => item.id === productId);
  if (!p || !Array.isArray(p.images) || !p.images.length) return;
  lightboxImagesList = p.images.map((src, i) => ({
    src,
    title: `${p.name} — Image ${i + 1} of ${p.images.length}`
  }));
  lightboxCurrentIdx = Math.min(Math.max(0, idx), lightboxImagesList.length - 1);
  updateLightboxView();
  document.getElementById("imageLightboxModal")?.classList.remove("hidden");
}

function stepLightbox(dir) {
  if (!lightboxImagesList.length) return;
  lightboxCurrentIdx = (lightboxCurrentIdx + dir + lightboxImagesList.length) % lightboxImagesList.length;
  updateLightboxView();
}

function updateLightboxView() {
  const item = lightboxImagesList[lightboxCurrentIdx];
  if (!item) return;
  const imgEl = document.getElementById("lightboxFullImg");
  const capEl = document.getElementById("lightboxCaption");
  const prevBtn = document.getElementById("lightboxPrevBtn");
  const nextBtn = document.getElementById("lightboxNextBtn");
  if (imgEl) imgEl.src = item.src;
  if (capEl) capEl.textContent = item.title;
  const multi = lightboxImagesList.length > 1;
  if (prevBtn) prevBtn.classList.toggle("hidden", !multi);
  if (nextBtn) nextBtn.classList.toggle("hidden", !multi);
}

function closeImageLightbox() {
  document.getElementById("imageLightboxModal")?.classList.add("hidden");
}

function clearFormErrors() {
  document.querySelectorAll(".error-msg").forEach(el => el.textContent = "");
  document.querySelectorAll("#visitorProductForm .input").forEach(el => el.classList.remove("invalid"));
}

function setFieldError(inputId, errorId, message) {
  const inputEl = document.getElementById(inputId);
  const errEl = document.getElementById(errorId);
  if (inputEl) inputEl.classList.add("invalid");
  if (errEl) errEl.textContent = message;
}

function isValidHttpUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (_) {
    return false;
  }
}

function handleVisitorProductSubmit(e) {
  e.preventDefault();
  clearFormErrors();

  const name = document.getElementById("pName").value.trim();
  const website = document.getElementById("pWebsite").value.trim();
  const category = document.getElementById("pCategory").value.trim();
  const pricing = document.getElementById("pPricing").value.trim();
  const priceLabel = document.getElementById("pPriceLabel").value.trim();
  const developer = (document.getElementById("pDeveloper")?.value || "").trim() || "Community Creator";
  const bestFor = document.getElementById("pBestFor").value.trim();
  const tagline = document.getElementById("pTagline").value.trim();
  const description = document.getElementById("pDescription").value.trim();
  const featuresRaw = document.getElementById("pFeatures").value.trim();
  const logoUrlInput = document.getElementById("pLogoUrl").value.trim();

  let isValid = true;

  if (name.length < 2) {
    setFieldError("pName", "err-name", "Product name must be at least 2 characters.");
    isValid = false;
  } else if (PRODUCTS.some(p => p.name.toLowerCase() === name.toLowerCase())) {
    setFieldError("pName", "err-name", "A product with this name is already listed.");
    isValid = false;
  }

  if (!website || !isValidHttpUrl(website)) {
    setFieldError("pWebsite", "err-website", "Enter a valid URL starting with https:// or http://");
    isValid = false;
  }

  if (logoUrlInput && !isValidHttpUrl(logoUrlInput)) {
    setFieldError("pLogoUrl", "err-logo", "Logo URL must be a valid https:// image link.");
    isValid = false;
  }

  if (!category) {
    setFieldError("pCategory", "err-category", "Please select a work category.");
    isValid = false;
  }

  if (priceLabel.length < 2) {
    setFieldError("pPriceLabel", "err-priceLabel", "Please specify price info (e.g., Free or $10/mo).");
    isValid = false;
  }
  if (bestFor.length < 3) {
    setFieldError("pBestFor", "err-bestFor", "Specify who this tool is best for.");
    isValid = false;
  }

  if (tagline.length < 15) {
    setFieldError("pTagline", "err-tagline", "Tagline must be at least 15 characters long.");
    isValid = false;
  }

  if (description.length < 30) {
    setFieldError("pDescription", "err-description", "Please write at least 30 characters describing how it works.");
    isValid = false;
  }

  const featuresList = featuresRaw.split(",").map(f => f.trim()).filter(Boolean);
  if (featuresList.length < 2) {
    setFieldError("pFeatures", "err-features", "Enter at least 2 features separated by commas.");
    isValid = false;
  }

  if (!isValid) {
    showToast("Please fix the highlighted fields before publishing.");
    return;
  }

  const finalLogo = uploadedLogoDataUrl || logoUrlInput || "";
  const colors = ["#2563EB", "#0284C7", "#059669", "#7C3AED", "#D97706", "#0F172A"];
  const pickedColor = colors[PRODUCTS.length % colors.length];
  const nowStr = new Date().toLocaleString([], { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });

  const newProduct = {
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now(),
    name,
    developer,
    letter: name[0].toUpperCase(),
    logoUrl: finalLogo,
    color: pickedColor,
    category,
    pricing,
    priceLabel,
    pricingPlans: [],
    rating: 5.0,
    isUserSubmitted: true,
    addedAt: nowStr,
    tagline,
    description,
    features: featuresList,
    bestFor,
    website,
    images: [...uploadedGalleryImages],
    reviews: []
  };

  PRODUCTS.unshift(newProduct);
  saveProducts();
  pushNewToolToCloud(newProduct);

  e.target.reset();
  uploadedLogoDataUrl = "";
  uploadedGalleryImages = [];
  renderGalleryUploadPreviews();
  document.getElementById("logoPreviewImg").classList.add("hidden");
  document.getElementById("logoPreviewBox").classList.remove("hidden");
  document.getElementById("logoPreviewBox").textContent = "W";

  closeSubmitModal();
  refreshAllViews();
  showToast(`🎉 "${name}" is now live in the directory!`);
  openProductDetail(newProduct.id);
}

function toggleFavorite(id) {
  if (favoriteIds.includes(id)) {
    favoriteIds = favoriteIds.filter(item => item !== id);
    showToast("Removed from saved tools");
  } else {
    favoriteIds.push(id);
    showToast("Saved to favorites ❤️");
  }
  saveFavorites();
  refreshAllViews();
}

function toggleCompare(id) {
  if (compareIds.includes(id)) {
    showToast("Already selected in Compare");
  } else {
    compareIds = [id, ...compareIds.slice(0, 2)];
    showToast("Added to Compare table");
  }
  updateGlobalCounters();
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

// =========================================================================
// 6. SAAS ADVISER BLOG SECTION
// =========================================================================
const BLOG_ARTICLES = [
  {
    id: "ai-assistant-stack-2026",
    category: "AI Workflows",
    badge: "Featured Adviser Guide",
    title: "How to Choose Between ChatGPT, Claude, Gemini & Perplexity in 2026",
    excerpt: "A practical breakdown of where each AI assistant shines—from multi-file coding and deep document reasoning to live cited web research and Google Workspace.",
    author: "ToolSpace Editorial",
    date: "Nov 18, 2026",
    readTime: "5 min read",
    accentBg: "linear-gradient(135deg, #EEF2FF, #E0E7FF)",
    accentColor: "#4F46E5",
    relatedToolIds: ["chatgpt", "claude", "gemini", "perplexity"],
    paragraphs: [
      "Picking a single AI tool rarely fits every task anymore. Most builders and teams get better results by pairing a primary reasoning model with a dedicated research or workspace assistant.",
      "Use Claude when working with large documents, long technical context windows, or clean code refactoring. Use Perplexity when you need up-to-date answers backed by transparent web citations.",
      "Use Gemini if your daily workflow lives inside Gmail, Docs, and Drive, and use ChatGPT for versatile multimodal drafting, custom GPTs, and rapid prototyping."
    ],
    takeaways: [
      "Start with free tiers first before committing to monthly Pro plans.",
      "Match the tool to your bottleneck: research, long context, or daily docs.",
      "Use the Compare tab on ToolSpace to stack pricing and features side-by-side."
    ]
  },
  {
    id: "free-tier-saas-playbook",
    category: "Pricing & Free Tiers",
    badge: "Cost Optimization",
    title: "Maximizing Free & Freemium SaaS Tiers Before Paying Monthly",
    excerpt: "How solo founders, students, and small teams can run real projects on Free & Premium tools without paying for overlapping subscriptions.",
    author: "ToolSpace Adviser Team",
    date: "Nov 14, 2026",
    readTime: "4 min read",
    accentBg: "linear-gradient(135deg, #ECFDF5, #D1FAE5)",
    accentColor: "#059669",
    relatedToolIds: ["notion", "figma", "canva", "grammarly"],
    paragraphs: [
      "Many top-rated platforms—including Notion, Figma, Canva, and Grammarly—offer generous free tiers that cover early-stage workflows completely.",
      "Before upgrading a plan, audit whether you actually hit usage limits or if a quick workflow tweak solves the problem at zero cost."
    ],
    takeaways: [
      "Filter by Free in All Products to spot tools with free access.",
      "Avoid paying for two overlapping writing or design tools at once.",
      "Upgrade only when team collaboration or export limits slow you down."
    ]
  },
  {
    id: "ai-code-editor-workflow",
    category: "Stack Guides",
    badge: "Developer Stack",
    title: "Building Faster With AI Code Editors & Semantic Codebase Context",
    excerpt: "What separates modern AI-assisted coding editors from basic autocomplete, and how to keep generated code clean and maintainable.",
    author: "Sujal • ToolSpace",
    date: "Nov 10, 2026",
    readTime: "6 min read",
    accentBg: "linear-gradient(135deg, #F0F9FF, #E0F2FE)",
    accentColor: "#0284C7",
    relatedToolIds: ["cursor", "claude", "chatgpt"],
    paragraphs: [
      "Modern AI code editors like Cursor index your repository structure so suggestions understand how files, components, and state connect across your project.",
      "Always review diffs step-by-step, verify edge cases, and keep prompts scoped to clear modular tasks so your codebase stays easy to debug."
    ],
    takeaways: [
      "Give clear file/component context rather than vague one-line prompts.",
      "Test changes in small increments after every multi-file edit.",
      "Keep a second AI assistant handy for architecture and edge-case checks."
    ]
  },
  {
    id: "ui-design-to-frontend-handoff",
    category: "Stack Guides",
    badge: "Design & UI",
    title: "Smooth Design-to-Code Handoff: Wireframing to Clean UI Components",
    excerpt: "Practical tips for turning Figma layouts and Canva brand assets into responsive web interfaces without design drift.",
    author: "ToolSpace Editorial",
    date: "Nov 06, 2026",
    readTime: "4 min read",
    accentBg: "linear-gradient(135deg, #FFF1F2, #FFE4E6)",
    accentColor: "#E11D48",
    relatedToolIds: ["figma", "canva", "midjourney"],
    paragraphs: [
      "Consistent spacing, clear color tokens, and reusable components save hours during frontend implementation.",
      "Pair structured UI wireframes in Figma with brand visuals and custom artwork so developers don't have to guess layout proportions."
    ],
    takeaways: [
      "Standardize primary, surface, and border tokens early.",
      "Keep responsive mobile and desktop views aligned from day one.",
      "Save your favorite design tools in Saved Tools for quick reference."
    ]
  },
  {
    id: "research-and-writing-clarity",
    category: "AI Workflows",
    badge: "Research & Writing",
    title: "Fact-Checking AI Drafts & Polishing Everyday Writing",
    excerpt: "Combine cited search engines with grammar and tone assistants so your docs, emails, and reports stay accurate and sharp.",
    author: "ToolSpace Adviser Team",
    date: "Nov 02, 2026",
    readTime: "4 min read",
    accentBg: "linear-gradient(135deg, #FFF7ED, #FFEDD5)",
    accentColor: "#EA580C",
    relatedToolIds: ["perplexity", "grammarly", "notion"],
    paragraphs: [
      "Fast drafting is only half the job—verifying sources and tightening tone is what makes writing trustworthy.",
      "Check source links on factual claims, organize notes in a structured workspace, and run a final clarity pass before publishing."
    ],
    takeaways: [
      "Verify numbers, dates, and links directly from cited sources.",
      "Keep rough notes separate from final published docs.",
      "Use AI Finder to discover tools tailored to your exact task."
    ]
  },
  {
    id: "evaluating-new-saas-tools",
    category: "Pricing & Free Tiers",
    badge: "Buyer Checklist",
    title: "A 5-Point Checklist Before Adding Any New SaaS Tool to Your Stack",
    excerpt: "Avoid tool bloat with a simple framework covering real use cases, pricing transparency, workflow fit, and alternatives.",
    author: "ToolSpace Editorial",
    date: "Oct 28, 2026",
    readTime: "5 min read",
    accentBg: "linear-gradient(135deg, #F5F3FF, #EDE9FE)",
    accentColor: "#7C3AED",
    relatedToolIds: ["notion", "cursor", "gemini"],
    paragraphs: [
      "Adding every shiny new app creates friction instead of speed. Every new tool should replace an older workaround or save measurable time each week.",
      "Check alternatives in the same category and test with a real project task before making it part of your permanent toolkit."
    ],
    takeaways: [
      "Define the exact problem the tool solves before signing up.",
      "Compare at least 2–3 alternatives in the same category.",
      "Retire tools that aren't used actively after a two-week trial."
    ]
  }
];

let activeBlogCategory = "ALL";

function setupBlogEvents() {
  document.querySelectorAll("#blogCategoryPills .blog-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      activeBlogCategory = btn.dataset.blogCat || "ALL";
      document.querySelectorAll("#blogCategoryPills .blog-pill").forEach(b => {
        b.classList.toggle("active", b === btn);
      });
      renderBlogView();
    });
  });

  const blogSearch = document.getElementById("blogSearchInput");
  if (blogSearch) {
    blogSearch.addEventListener("input", renderBlogView);
  }
}

function renderBlogView() {
  const featWrap = document.getElementById("blogFeaturedArticleWrap");
  const gridEl = document.getElementById("blogArticlesGrid");
  const countEl = document.getElementById("blogArticlesCountText");
  if (!gridEl) return;

  const q = (document.getElementById("blogSearchInput")?.value || "").trim().toLowerCase();

  const filtered = BLOG_ARTICLES.filter(art => {
    const matchCat = activeBlogCategory === "ALL" || art.category === activeBlogCategory;
    const matchQuery = !q ||
      art.title.toLowerCase().includes(q) ||
      art.excerpt.toLowerCase().includes(q) ||
      art.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "guide" : "guides"}`;
  }

  if (featWrap) {
    const featured = filtered[0] || BLOG_ARTICLES[0];
    featWrap.innerHTML = filtered.length ? `
      <div class="blog-featured-card">
        <div class="blog-featured-badge-row">
          <span class="badge-trending">${escapeHTML(featured.badge)}</span>
          <span class="tag-pill">${escapeHTML(featured.category)}</span>
          <span class="muted" style="font-size:0.78rem;">${escapeHTML(featured.date)} • ${escapeHTML(featured.readTime)}</span>
        </div>
        <h2>${escapeHTML(featured.title)}</h2>
        <p class="blog-featured-excerpt">${escapeHTML(featured.excerpt)}</p>
        <div class="blog-featured-footer">
          <span class="muted" style="font-size:0.82rem;">By <strong>${escapeHTML(featured.author)}</strong></span>
          <button type="button" class="btn btn-primary" onclick="openBlogArticle('${featured.id}')">Read Full Guide →</button>
        </div>
      </div>
    ` : "";
  }

  gridEl.innerHTML = filtered.length
    ? filtered.map(art => `
      <article class="blog-card" onclick="openBlogArticle('${art.id}')">
        <div>
          <div class="blog-card-top">
            <span class="tag-pill" style="background:${art.accentBg}; color:${art.accentColor};">${escapeHTML(art.category)}</span>
            <span class="muted" style="font-size:0.76rem;">${escapeHTML(art.readTime)}</span>
          </div>
          <h3>${escapeHTML(art.title)}</h3>
          <p class="blog-card-excerpt">${escapeHTML(art.excerpt)}</p>
        </div>
        <div class="blog-card-footer">
          <span class="muted" style="font-size:0.78rem;">${escapeHTML(art.date)} • ${escapeHTML(art.author)}</span>
          <span class="text-btn">Read →</span>
        </div>
      </article>
    `).join("")
    : `<div class="card-box" style="grid-column:1/-1; text-align:center;">No blog articles match your filter.</div>`;
}

function openBlogArticle(articleId) {
  const art = BLOG_ARTICLES.find(a => a.id === articleId);
  if (!art) return;

  document.getElementById("blogModalCat").textContent = art.category;
  document.getElementById("blogModalTitle").textContent = art.title;
  document.getElementById("blogModalMeta").textContent = `${art.author} • ${art.date} • ${art.readTime}`;

  const bodyEl = document.getElementById("blogModalBody");
  bodyEl.innerHTML = `
    ${art.paragraphs.map(para => `<p>${escapeHTML(para)}</p>`).join("")}
    <div class="blog-takeaways-box">
      <h4>Key Takeaways</h4>
      <ul>
        ${art.takeaways.map(t => `<li>${escapeHTML(t)}</li>`).join("")}
      </ul>
    </div>
  `;

  const relTools = (art.relatedToolIds || [])
    .map(id => PRODUCTS.find(p => p.id === id))
    .filter(Boolean);

  const relEl = document.getElementById("blogModalRelatedTools");
  relEl.innerHTML = relTools.length ? `
    <h4 style="margin-bottom:10px;">Related Tools in Directory</h4>
    <div class="similar-row-strip">
      ${relTools.map(p => `
        <div class="similar-row-item" onclick="closeBlogReader(); openProductDetail('${p.id}');">
          ${renderLogoHTML(p, 32, "0.88rem")}
          <div class="similar-row-text">
            <strong>${escapeHTML(p.name)}</strong>
            <small>${escapeHTML(p.pricing)}</small>
          </div>
          <span class="similar-row-go">›</span>
        </div>
      `).join("")}
    </div>
  ` : "";

  document.getElementById("blogReaderModal")?.classList.remove("hidden");
}

function closeBlogReader() {
  document.getElementById("blogReaderModal")?.classList.add("hidden");
}

function openToolPricingModal(productId) {
  const p = PRODUCTS.find(item => item.id === productId) || PRODUCTS.find(item => item.id === selectedDetailId) || PRODUCTS[0];
  if (!p) return;

  const modalEl = document.getElementById("pricingPlansModal");
  const cardEl = modalEl?.querySelector(".pricing-showcase-modal");
  const logoWrap = document.getElementById("pricingModalLogoWrap");
  const badgeEl = document.getElementById("pricingModalBadge");
  const titleEl = document.getElementById("pricingModalTitle");
  const subEl = document.getElementById("pricingModalSub");
  const listEl = document.getElementById("pricingModalPlansList");
  const bestForEl = document.getElementById("pricingModalBestFor");
  const visitLink = document.getElementById("pricingModalVisitLink");

  const plans = (Array.isArray(p.pricingPlans) && p.pricingPlans.length)
    ? p.pricingPlans
    : [{
      planName: p.pricing || "Standard Plan",
      price: p.priceLabel || p.pricing || "Free",
      cycle: p.pricing === "Free" ? "Free" : "Plan"
    }];

  if (logoWrap) logoWrap.innerHTML = renderLogoHTML(p, 46, "1.15rem");
  if (badgeEl) badgeEl.textContent = `${plans.length} ${plans.length === 1 ? "Plan" : "Plans"} • ${p.pricing || "Pricing"}`;
  if (titleEl) titleEl.textContent = `${p.name} — Pricing Plans`;
  if (subEl) subEl.textContent = p.priceLabel ? `Summary: ${p.priceLabel}` : "Creator-configured plans & pricing";
  if (bestForEl) bestForEl.textContent = `Best for: ${p.bestFor || "All users"}`;
  if (visitLink) visitLink.href = p.website || "#";

  const richPlans = getToolPricingCardsData(p);
  if (listEl) {
    listEl.className = "sa-pricing-cards-grid";
    listEl.innerHTML = "";
    void listEl.offsetWidth;
    listEl.innerHTML = richPlans.map((pl, idx) => `
      <div class="sa-plan-card sa-modal-plan-anim" style="animation-delay:${idx * 85}ms;">
        <div class="sa-plan-title">${escapeHTML(pl.planName || "Plan")}</div>
        <div class="sa-plan-green-pill">
          <div class="sa-plan-price">${escapeHTML(pl.price || "Free")}</div>
          <div class="sa-plan-cycle">${escapeHTML(pl.cycle || "Month")}</div>
        </div>
        <ul class="sa-plan-checklist">
          ${(pl.features || []).map(feat => `
            <li><span class="sa-check-mark">✓</span><span>${escapeHTML(feat)}</span></li>
          `).join("")}
        </ul>
      </div>
    `).join("");
  }

  if (cardEl) {
    cardEl.style.animation = "none";
    void cardEl.offsetWidth;
    cardEl.style.animation = "";
  }

  modalEl?.classList.remove("hidden");
}

function closeToolPricingModal() {
  document.getElementById("pricingPlansModal")?.classList.add("hidden");
}