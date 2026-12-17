import {
  articleALaUne as localALaUne,
  articlesSecondaires as localSecondaires,
  toutesLesPublications as localExplorer,
  tousLesArticles as localTousLesArticles
} from "../../../frontend/src/data/publicationsData.js";

const SANITY_PROJECT_ID = process.env.SANITY_PROJECT_ID || "arpf5rat";
const SANITY_DATASET = process.env.SANITY_DATASET || "production";
const SANITY_API_VERSION = "2024-01-01";
const CACHE_TTL_MS = 60 * 1000; // 60 secondes

let cache = {
  timestamp: 0,
  data: null
};

const ARTICLES_GROQ = `*[_type == "article" && !(_id in path("drafts.**"))] | order(coalesce(publishedAt, _createdAt) desc) {
  "id": _id,
  "slug": slug.current,
  titre,
  chapo,
  thematique,
  format,
  positionUne,
  auteur,
  auteurRole,
  "auteurAvatar": coalesce(auteurAvatar.asset->url, auteurAvatarUrl),
  "dateIso": coalesce(publishedAt, _createdAt),
  dateAffichee,
  tempsLecture,
  "image": coalesce(image.asset->url, imageUrl),
  "pdfUrl": pdfRevue.asset->url,
  pdfTitre,
  essentiel,
  sections[]{
    titre,
    contenu,
    blocs[]{
      ...,
      _type in ["imageSection", "image"] => {
        ...,
        "url": asset->url
      }
    }
  },
  sources
}`;

function formaterDateFr(dateIso) {
  if (!dateIso) return "";
  try {
    const d = new Date(dateIso);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(d);
  } catch {
    return "";
  }
}

function optimiserImageSanity(url, largeur = 1400) {
  if (!url) return null;
  if (url.startsWith("https://cdn.sanity.io/") && !url.includes("?")) {
    return `${url}?auto=format&w=${largeur}&q=82`;
  }
  return url;
}

function normaliserArticleSanity(doc) {
  const slug = doc.slug || doc.id;
  return {
    id: doc.id || slug,
    slug,
    thematique: doc.thematique || "Intelligence artificielle",
    format: doc.format || "Analyse",
    positionUne: doc.positionUne || "standard",
    titre: doc.titre || "Article NumeriLab",
    chapo: doc.chapo || "",
    auteur: doc.auteur || "Équipe NumeriLab",
    auteurRole: doc.auteurRole || "Cabinet NumeriLab",
    auteurAvatar: optimiserImageSanity(doc.auteurAvatar, 200),
    date: doc.dateAffichee || formaterDateFr(doc.dateIso),
    dateIso: doc.dateIso || null,
    tempsLecture: doc.tempsLecture || "5 min de lecture",
    image: optimiserImageSanity(doc.image, 1400),
    imageRaw: doc.image || null,
    pdfUrl: doc.pdfUrl || null,
    pdfTitre: doc.pdfTitre || null,
    essentiel: Array.isArray(doc.essentiel) ? doc.essentiel.filter(Boolean) : [],
    sections: Array.isArray(doc.sections)
      ? doc.sections
          .filter(
            (s) =>
              s &&
              (s.titre ||
                (Array.isArray(s.blocs) && s.blocs.length > 0) ||
                (Array.isArray(s.contenu) && s.contenu.length > 0))
          )
          .map((s) => ({
            titre: s.titre || "",
            blocs: Array.isArray(s.blocs)
              ? s.blocs.map((b) =>
                  b && (b._type === "imageSection" || b._type === "image")
                    ? {
                        ...b,
                        url: optimiserImageSanity(b.url, 1200)
                      }
                    : b
                )
              : [],
            contenu: Array.isArray(s.contenu)
              ? s.contenu.filter(Boolean)
              : typeof s.contenu === "string"
                ? s.contenu.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
                : []
          }))
      : [],
    sources: Array.isArray(doc.sources) ? doc.sources.filter(Boolean) : []
  };
}

function structurerPublications(articles, source) {
  if (!Array.isArray(articles) || articles.length === 0) {
    return {
      source: "local",
      articleALaUne: localALaUne,
      articlesSecondaires: localSecondaires,
      toutesLesPublications: localExplorer,
      tousLesArticles: localTousLesArticles
    };
  }

  // 1. Article principal À la une
  const principale =
    articles.find((a) => a.positionUne === "principale") || articles[0];

  const restants = articles.filter((a) => a.slug !== principale.slug);

  // 2. Deux articles secondaires À la une
  const secondairesExplicit = restants.filter((a) => a.positionUne === "secondaire");
  const secondaires = [
    ...secondairesExplicit,
    ...restants.filter((a) => a.positionUne !== "secondaire")
  ].slice(0, 2);

  const slugsUne = new Set([principale.slug, ...secondaires.map((a) => a.slug)]);
  const explorer = articles.filter((a) => !slugsUne.has(a.slug));

  return {
    source,
    articleALaUne: principale,
    articlesSecondaires: secondaires,
    toutesLesPublications: explorer.length > 0 ? explorer : articles,
    tousLesArticles: articles
  };
}

async function fetchDepuisSanity() {
  if (!SANITY_PROJECT_ID) return null;

  const url = `https://${SANITY_PROJECT_ID}.apicdn.sanity.io/v${SANITY_API_VERSION}/data/query/${SANITY_DATASET}?query=${encodeURIComponent(ARTICLES_GROQ)}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    });
    if (!res.ok) {
      throw new Error(`Sanity HTTP ${res.status}`);
    }
    const json = await res.json();
    const docs = Array.isArray(json?.result) ? json.result : [];
    if (docs.length === 0) {
      return null;
    }
    return docs.map(normaliserArticleSanity);
  } catch (err) {
    console.warn("[Sanity] Utilisation du catalogue local de secours :", err.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function getPublications() {
  const now = Date.now();
  if (cache.data && now - cache.timestamp < CACHE_TTL_MS) {
    return cache.data;
  }

  const sanityArticles = await fetchDepuisSanity();
  const data = sanityArticles
    ? structurerPublications(sanityArticles, "sanity")
    : {
        source: "local",
        articleALaUne: localALaUne,
        articlesSecondaires: localSecondaires,
        toutesLesPublications: localExplorer,
        tousLesArticles: localTousLesArticles
      };

  cache = { timestamp: now, data };
  return data;
}

export async function getPublicationBySlug(slug) {
  if (!slug) return null;
  const pubs = await getPublications();
  const article = pubs.tousLesArticles.find((a) => a.slug === slug || a.id === slug);
  if (!article) return null;

  const articlesAssocies = pubs.tousLesArticles
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);

  return { article, articlesAssocies, source: pubs.source };
}

export async function getAllArticleSlugs() {
  const pubs = await getPublications();
  return pubs.tousLesArticles.map((a) => a.slug).filter(Boolean);
}

export function viderCachePublications() {
  cache = { timestamp: 0, data: null };
}
