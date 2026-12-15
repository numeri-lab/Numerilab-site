import { getArticleBySlug } from "../../../frontend/src/data/publicationsData.js";

const SITE_URL = "https://numeri-lab.com";
const DEFAULT_IMAGE = `${SITE_URL}/uploads/og-cover.jpg`;

const ROUTE_SEO = {
  "/": {
    title: "NumeriLab — Cabinet d’ingénierie, de conseil et de solutions numériques",
    description:
      "NumeriLab accompagne les entreprises, institutions et porteurs de projets à Bamako et à l'international en génie civil, hydraulique, IA, digitalisation et formations certifiantes.",
    image: DEFAULT_IMAGE,
    type: "website"
  },
  "/expertises": {
    title: "Nos expertises — Ingénierie & Transformation digitale · NumeriLab",
    description:
      "Découvrez les quatre domaines d'intervention de NumeriLab : génie civil, hydraulique, intelligence artificielle & automatisation, et digitalisation des organisations.",
    image: DEFAULT_IMAGE,
    type: "website"
  },
  "/expertises/genie-civil": {
    title: "Génie civil — Plans 2D/3D, Calculs de structures & DQE · NumeriLab",
    description:
      "Études techniques de bâtiment et génie civil : conception de plans 2D/3D, modélisation et dimensionnement de structures béton/métal, métrés et DQE.",
    image: DEFAULT_IMAGE,
    type: "website"
  },
  "/expertises/hydraulique": {
    title: "Hydraulique — Irrigation, Forages, Pompage & Hydrologie · NumeriLab",
    description:
      "Études hydrauliques au Mali et en Afrique de l'Ouest : bilans hydriques, réseaux d'irrigation localisée, dimensionnement de forages, pompage solaire et hydrologie.",
    image: DEFAULT_IMAGE,
    type: "website"
  },
  "/expertises/ia-automatisation": {
    title: "IA & Automatisation — Audit IA, Assistants & Workflows · NumeriLab",
    description:
      "Déploiement d'intelligence artificielle en entreprise : audit IA, assistants documentaires RAG, automatisation de processus métiers et intégration sur mesure.",
    image: DEFAULT_IMAGE,
    type: "website"
  },
  "/expertises/digitalisation": {
    title: "Digitalisation — Applications métiers, Web & Data · NumeriLab",
    description:
      "Conception de sites institutionnels, applications métiers sur mesure, dématérialisation des procédures et tableaux de bord décisionnels Power BI.",
    image: DEFAULT_IMAGE,
    type: "website"
  },
  "/formations": {
    title: "Nos formations certifiantes — IA, Data, Python, CAO · NumeriLab",
    description:
      "Formations pratiques et certifiantes en présentiel à Bamako et en ligne : Intelligence artificielle, Excel, Power BI, Python, Java, AutoCAD & ArchiCAD, Robot Structural et ArcGIS.",
    image: `${SITE_URL}/uploads/formations-hero.jpg`,
    type: "website"
  },
  "/realisations": {
    title: "Nos réalisations & Études de cas · NumeriLab",
    description:
      "Consultez nos projets concrets en génie civil, hydraulique, automatisation IA et digitalisation réalisés par l'équipe d'ingénieurs de NumeriLab.",
    image: DEFAULT_IMAGE,
    type: "website"
  },
  "/publications": {
    title: "Publications, Analyses & Décryptages · NumeriLab",
    description:
      "Articles techniques, analyses et décryptages rédigés par les ingénieurs et spécialistes de NumeriLab sur l'IA, l'ingénierie, la data et la transformation digitale.",
    image: `${SITE_URL}/uploads/publications-hero.jpg`,
    type: "website"
  },
  "/notre-cabinet": {
    title: "Notre cabinet & Équipe d’ingénieurs · NumeriLab",
    description:
      "Découvrez NumeriLab à Bamako : notre mission, nos valeurs et notre équipe d'ingénieurs diplômés de Télécom Paris, Polytechnique (l'X), Arts et Métiers, Centrale Lyon et Sorbonne.",
    image: DEFAULT_IMAGE,
    type: "website"
  },
  "/contact": {
    title: "Contact & Devis — Bamako, Missabougou · NumeriLab",
    description:
      "Contactez le cabinet NumeriLab à Missabougou (Bamako, Mali) par téléphone, WhatsApp ou email pour vos projets d'ingénierie, de digitalisation ou de formation.",
    image: DEFAULT_IMAGE,
    type: "website"
  }
};

const LEGACY_REDIRECT_MAP = {
  "/index.html": "/",
  "/formations.html": "/formations",
  "/prestation-de-service.html": "/expertises",
  "/centre.html": "/formations",
  "/orientation.html": "/formations",
  "/equipe.html": "/notre-cabinet",
  "/nous-trouver.html": "/contact",
  "/etudes-de-cas.html": "/realisations"
};

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function resolveImageUrl(imageUrl) {
  if (!imageUrl) return `${SITE_URL}/uploads/publications-hero.jpg`;
  if (imageUrl.startsWith("https://cdn.sanity.io/")) {
    const base = imageUrl.split("?")[0];
    return `${base}?fm=jpg&w=1200&h=630&fit=crop&q=85`;
  }
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  return `${SITE_URL}${imageUrl}`;
}

export function resolveRouteSeo(reqPath = "/", articleOverride = null) {
  const raw = reqPath !== "/" ? reqPath.replace(/\/+$/, "") : "/";
  const cleanPath = LEGACY_REDIRECT_MAP[raw] || raw;

  if (cleanPath.startsWith("/publications/")) {
    const slug = cleanPath.slice("/publications/".length);
    const article = articleOverride || getArticleBySlug(slug);
    if (article) {
      return {
        title: `${article.titre} · Publications NumeriLab`,
        description: article.chapo || "Publication technique du cabinet NumeriLab.",
        image: resolveImageUrl(article.imageRaw || article.image),
        url: `${SITE_URL}/publications/${article.slug}`,
        type: "article"
      };
    }
  }

  const entry = ROUTE_SEO[cleanPath] || ROUTE_SEO["/"];
  const canonicalPath = ROUTE_SEO[cleanPath] ? cleanPath : "/";
  return {
    ...entry,
    url: `${SITE_URL}${canonicalPath === "/" ? "/" : canonicalPath}`
  };
}

export function injectSeoIntoHtml(html, reqPath, articleOverride = null) {
  const seo = resolveRouteSeo(reqPath, articleOverride);
  const title = escapeHtml(seo.title);
  const description = escapeHtml(seo.description);
  const url = escapeHtml(seo.url);
  const image = escapeHtml(seo.image);
  const type = escapeHtml(seo.type);

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/?>/,
      `<meta name="description" content="${description}" />`
    )
    .replace(
      /<link\s+rel="canonical"[\s\S]*?\/?>/,
      `<link rel="canonical" href="${url}" />`
    )
    .replace(
      /<meta\s+property="og:type"[\s\S]*?\/?>/,
      `<meta property="og:type" content="${type}" />`
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/?>/,
      `<meta property="og:title" content="${title}" />`
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/?>/,
      `<meta property="og:description" content="${description}" />`
    )
    .replace(
      /<meta\s+property="og:url"[\s\S]*?\/?>/,
      `<meta property="og:url" content="${url}" />`
    )
    .replace(
      /<meta\s+property="og:image"[\s\S]*?\/?>/,
      `<meta property="og:image" content="${image}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"[\s\S]*?\/?>/,
      `<meta name="twitter:title" content="${title}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?\/?>/,
      `<meta name="twitter:description" content="${description}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"[\s\S]*?\/?>/,
      `<meta name="twitter:image" content="${image}" />`
    );
}
