import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  articleALaUne,
  articlesSecondaires,
  toutesLesPublications
} from "../../frontend/src/data/publicationsData.js";

const PROJECT_ID = process.env.SANITY_PROJECT_ID || "arpf5rat";
const DATASET = process.env.SANITY_DATASET || "production";
const TOKEN = (process.env.SANITY_WRITE_TOKEN || "").trim();
const API_VERSION = "2024-01-01";

const uploadsDir = fileURLToPath(new URL("../uploads/", import.meta.url));

if (!TOKEN) {
  console.error(
    "Erreur : définissez SANITY_WRITE_TOKEN (jeton Editor depuis sanity.io/manage > API > Tokens) dans backend/.env ou en variable d'environnement."
  );
  process.exit(1);
}

const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif"
};

const uploadedAssetsCache = new Map();

async function uploadLocalImage(uploadUrlPath) {
  if (!uploadUrlPath || !uploadUrlPath.startsWith("/uploads/")) return null;
  if (uploadedAssetsCache.has(uploadUrlPath)) {
    return uploadedAssetsCache.get(uploadUrlPath);
  }

  const rel = uploadUrlPath.replace(/^\/uploads\//, "");
  const fullPath = path.join(uploadsDir, rel);
  if (!fs.existsSync(fullPath)) {
    console.warn(`  [Image introuvable] ${fullPath}`);
    return null;
  }

  const ext = path.extname(fullPath).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || "image/jpeg";
  const buffer = fs.readFileSync(fullPath);

  const url = `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/assets/images/${DATASET}?filename=${encodeURIComponent(path.basename(fullPath))}`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": contentType,
      Authorization: `Bearer ${TOKEN}`
    },
    body: buffer
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Upload image échoué (${uploadUrlPath}): ${res.status} ${txt}`);
  }

  const data = await res.json();
  const assetRef = {
    _type: "image",
    asset: {
      _type: "reference",
      _ref: data.document._id
    }
  };
  uploadedAssetsCache.set(uploadUrlPath, assetRef);
  console.log(`  [Image envoyée] ${rel} -> ${data.document._id}`);
  return assetRef;
}

const FR_MONTHS = {
  janvier: 0,
  février: 1,
  fevrier: 1,
  mars: 2,
  avril: 3,
  mai: 4,
  juin: 5,
  juillet: 6,
  août: 7,
  aout: 7,
  septembre: 8,
  octobre: 9,
  novembre: 10,
  décembre: 11,
  decembre: 11
};

function parseDateFrToIso(str) {
  if (!str) return new Date().toISOString();
  const m = str.toLowerCase().match(/(\d{1,2})(?:er)?\s+([a-zéû]+)\s+(\d{4})/);
  if (!m) return new Date().toISOString();
  const day = Number(m[1]);
  const month = FR_MONTHS[m[2]] ?? 0;
  const year = Number(m[3]);
  return new Date(Date.UTC(year, month, day, 10, 0, 0)).toISOString();
}

async function main() {
  const listeAvecPosition = [
    { ...articleALaUne, positionUne: "principale" },
    ...articlesSecondaires.map((a) => ({ ...a, positionUne: "secondaire" })),
    ...toutesLesPublications.map((a) => ({ ...a, positionUne: "standard" }))
  ];

  console.log(`Migration de ${listeAvecPosition.length} articles vers Sanity (${PROJECT_ID}/${DATASET})...\n`);

  const mutations = [];
  for (const art of listeAvecPosition) {
    const slug = art.slug || art.id;
    console.log(`Préparation : ${art.titre} (${slug})`);

    const imageRef = await uploadLocalImage(art.image);
    const avatarRef = await uploadLocalImage(art.auteurAvatar);

    const doc = {
      _id: `article-${slug}`,
      _type: "article",
      titre: art.titre,
      slug: { _type: "slug", current: slug },
      positionUne: art.positionUne,
      thematique: art.thematique,
      format: art.format,
      chapo: art.chapo,
      auteur: art.auteur,
      auteurRole: art.auteurRole || "",
      publishedAt: parseDateFrToIso(art.date),
      tempsLecture: art.tempsLecture,
      essentiel: art.essentiel || [],
      sections: (art.sections || []).map((s, idx) => ({
        _key: `sec-${idx}`,
        _type: "sectionArticle",
        titre: s.titre,
        contenu: s.contenu || []
      })),
      sources: art.sources || []
    };

    if (imageRef) doc.image = imageRef;
    if (avatarRef) doc.auteurAvatar = avatarRef;

    mutations.push({ createOrReplace: doc });
  }

  const mutateUrl = `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/mutate/${DATASET}`;
  const res = await fetch(mutateUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TOKEN}`
    },
    body: JSON.stringify({ mutations })
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Mutation Sanity échouée : ${res.status} ${txt}`);
  }

  const result = await res.json();
  console.log(`\nSuccès ! ${mutations.length} articles importés dans Sanity (transaction: ${result.transactionId}).`);
}

main().catch((err) => {
  console.error("Erreur de migration :", err.message);
  process.exit(1);
});
