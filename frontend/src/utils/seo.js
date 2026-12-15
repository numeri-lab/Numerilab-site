import { getArticleBySlug } from "../data/publicationsData.js";

export const SITE_URL = "https://numeri-lab.com";
const DEFAULT_IMAGE = `${SITE_URL}/uploads/og-cover.jpg`;

export const SEO_ROUTES = {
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

export function getSeoForPath(pathname) {
  const cleanPath = pathname !== "/" ? pathname.replace(/\/+$/, "") : "/";

  if (cleanPath.startsWith("/publications/")) {
    const slug = cleanPath.slice("/publications/".length);
    const article = getArticleBySlug(slug);
    if (article) {
      return {
        title: `${article.titre} · Publications NumeriLab`,
        description: article.chapo,
        image: article.image ? `${SITE_URL}${article.image}` : `${SITE_URL}/uploads/publications-hero.jpg`,
        url: `${SITE_URL}/publications/${article.slug}`,
        type: "article"
      };
    }
  }

  const entry = SEO_ROUTES[cleanPath] || SEO_ROUTES["/"];
  const canonicalPath = SEO_ROUTES[cleanPath] ? cleanPath : "/";
  return {
    ...entry,
    url: `${SITE_URL}${canonicalPath === "/" ? "/" : canonicalPath}`
  };
}

function setMetaTag(selector, attrName, attrValue, content) {
  let tag = document.head.querySelector(selector);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function applyArticleSeo(article) {
  if (!article) return;
  const title = `${article.titre} · Publications NumeriLab`;
  const description = article.chapo || "Publication technique du cabinet NumeriLab.";
  const image = article.image
    ? article.image.startsWith("http")
      ? article.image
      : `${SITE_URL}${article.image}`
    : `${SITE_URL}/uploads/publications-hero.jpg`;
  const url = `${SITE_URL}/publications/${article.slug || article.id}`;

  document.title = title;
  setCanonical(url);
  setMetaTag('meta[name="description"]', "name", "description", description);
  setMetaTag('meta[property="og:type"]', "property", "og:type", "article");
  setMetaTag('meta[property="og:title"]', "property", "og:title", title);
  setMetaTag('meta[property="og:description"]', "property", "og:description", description);
  setMetaTag('meta[property="og:url"]', "property", "og:url", url);
  setMetaTag('meta[property="og:image"]', "property", "og:image", image);
  setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", title);
  setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", description);
  setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", image);
}

export function applySeo(pathname) {
  const seo = getSeoForPath(pathname);

  document.title = seo.title;
  setCanonical(seo.url);

  setMetaTag('meta[name="description"]', "name", "description", seo.description);
  setMetaTag('meta[property="og:type"]', "property", "og:type", seo.type);
  setMetaTag('meta[property="og:title"]', "property", "og:title", seo.title);
  setMetaTag('meta[property="og:description"]', "property", "og:description", seo.description);
  setMetaTag('meta[property="og:url"]', "property", "og:url", seo.url);
  setMetaTag('meta[property="og:image"]', "property", "og:image", seo.image);

  setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", seo.title);
  setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", seo.description);
  setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", seo.image);
}
