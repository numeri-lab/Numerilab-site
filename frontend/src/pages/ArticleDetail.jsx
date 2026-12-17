import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navigation from "../components/Navigation.jsx";
import { chargerArticleParSlug } from "../api/publications.js";
import { getArticleBySlug, tousLesArticles } from "../data/publicationsData.js";
import { applyArticleSeo } from "../utils/seo.js";

function renderSpanChildren(block) {
  const children = Array.isArray(block.children) ? block.children : [];
  const markDefs = Array.isArray(block.markDefs) ? block.markDefs : [];

  return children.map((child, idx) => {
    let node = child.text || "";
    const marks = Array.isArray(child.marks) ? child.marks : [];

    marks.forEach((mark) => {
      if (mark === "strong") {
        node = <strong key={`s-${idx}`}>{node}</strong>;
      } else if (mark === "em") {
        node = <em key={`e-${idx}`}>{node}</em>;
      } else if (mark === "code") {
        node = <code key={`c-${idx}`} className="article-inline-code">{node}</code>;
      } else {
        const def = markDefs.find((d) => d._key === mark);
        if (def && def._type === "link" && def.href) {
          node = (
            <a
              key={`l-${idx}`}
              href={def.href}
              target="_blank"
              rel="noopener noreferrer"
              className="article-inline-link"
            >
              {node}
            </a>
          );
        }
      }
    });

    return <React.Fragment key={child._key || idx}>{node}</React.Fragment>;
  });
}

function renderSectionBlocs(blocs) {
  if (!Array.isArray(blocs) || blocs.length === 0) return null;

  const elements = [];
  let i = 0;

  while (i < blocs.length) {
    const bloc = blocs[i];
    if (!bloc) {
      i += 1;
      continue;
    }

    // Regroupement des éléments de liste consécutifs
    if (bloc._type === "block" && bloc.listItem) {
      const listType = bloc.listItem;
      const items = [];
      while (i < blocs.length && blocs[i]?._type === "block" && blocs[i]?.listItem === listType) {
        items.push(
          <li key={blocs[i]._key || i}>{renderSpanChildren(blocs[i])}</li>
        );
        i += 1;
      }
      const ListTag = listType === "number" ? "ol" : "ul";
      elements.push(
        <ListTag key={`list-${i}`} className="article-rich-list">
          {items}
        </ListTag>
      );
      continue;
    }

    if (bloc._type === "imageSection" || bloc._type === "image") {
      if (bloc.url) {
        elements.push(
          <figure key={bloc._key || i} className="article-inline-figure">
            <img
              src={bloc.url}
              alt={bloc.alt || bloc.legende || "Illustration de l'article"}
              loading="lazy"
            />
            {bloc.legende && <figcaption>{bloc.legende}</figcaption>}
          </figure>
        );
      }
      i += 1;
      continue;
    }

    if (bloc._type === "block") {
      const textContent = (bloc.children || []).map((c) => c.text || "").join("").trim();
      if (textContent) {
        if (bloc.style === "h3") {
          elements.push(
            <h3 key={bloc._key || i} className="article-subheading">
              {renderSpanChildren(bloc)}
            </h3>
          );
        } else if (bloc.style === "blockquote") {
          elements.push(
            <blockquote key={bloc._key || i} className="article-quote">
              {renderSpanChildren(bloc)}
            </blockquote>
          );
        } else {
          elements.push(
            <p key={bloc._key || i} className="article-paragraph">
              {renderSpanChildren(bloc)}
            </p>
          );
        }
      }
    }

    i += 1;
  }

  return elements;
}

export default function ArticleDetail() {
  const { slug } = useParams();
  const [copieLien, setCopieLien] = useState(false);

  const localInitial = getArticleBySlug(slug);
  const [article, setArticle] = useState(localInitial);
  const [articlesAssocies, setArticlesAssocies] = useState(
    localInitial ? tousLesArticles.filter((a) => a.id !== localInitial.id).slice(0, 3) : []
  );
  const [chargement, setChargement] = useState(!localInitial);

  useEffect(() => {
    window.scrollTo(0, 0);
    const localMatch = getArticleBySlug(slug);
    setArticle(localMatch);
    setArticlesAssocies(
      localMatch ? tousLesArticles.filter((a) => a.id !== localMatch.id).slice(0, 3) : []
    );
    setChargement(!localMatch);

    const controller = new AbortController();
    async function charger() {
      try {
        const res = await chargerArticleParSlug(slug, controller.signal);
        if (res.ok) {
          const data = await res.json();
          if (data?.article) {
            setArticle(data.article);
            if (Array.isArray(data.articlesAssocies)) {
              setArticlesAssocies(data.articlesAssocies);
            }
          }
        }
      } catch {
        // Conserve le fallback local si présent
      } finally {
        setChargement(false);
      }
    }
    charger();
    return () => controller.abort();
  }, [slug]);

  useEffect(() => {
    if (article) {
      applyArticleSeo(article);
    }
  }, [article]);

  if (chargement) {
    return (
      <div className="article-not-found-page">
        <header className="publications-hero-header">
          <Navigation />
          <div className="publications-hero-inner">
            <h1 className="publications-main-title">Chargement de l'article<span>…</span></h1>
          </div>
        </header>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="article-not-found-page">
        <header className="publications-hero-header">
          <Navigation />
          <div className="publications-hero-inner">
            <h1 className="publications-main-title">Article introuvable<span>.</span></h1>
            <p className="publications-lead-subtitle">
              L'article que vous recherchez n'existe pas ou a été déplacé.
            </p>
            <div style={{ marginTop: "24px" }}>
              <Link to="/publications" className="btn">
                ← Retour aux publications
              </Link>
            </div>
          </div>
        </header>
      </div>
    );
  }

  const copierLienArticle = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopieLien(true);
    setTimeout(() => setCopieLien(false), 2500);
  };

  const lienWhatsApp =
    "https://wa.me/?text=" +
    encodeURIComponent(
      `À lire sur NumeriLab : "${article.titre}" - ${window.location.href}`
    );

  const lienLinkedIn =
    "https://www.linkedin.com/sharing/share-offsite/?url=" +
    encodeURIComponent(window.location.href);

  return (
    <div className="article-detail-page">
      {/* 1. HERO EN-TÊTE ÉDITORIAL DÉDIÉ (BLEU NUIT NUMERILAB) */}
      <header className="article-hero-header">
        <Navigation />

        <div className="article-hero-inner">
          <div className="article-breadcrumb" role="navigation" aria-label="Fil d'Ariane">
            <Link to="/">Accueil</Link>
            <span className="breadcrumb-sep">/</span>
            <Link to="/publications">Publications</Link>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-thematique">{article.thematique}</span>
          </div>

          <div className="article-hero-tags">
            <span className="article-tag-format">{article.format?.toUpperCase()}</span>
            <span className="article-tag-theme">{article.thematique?.toUpperCase()}</span>
          </div>

          <h1 className="article-main-h1">{article.titre}</h1>

          <p className="article-lead-chapo">{article.chapo}</p>

          <div className="article-author-bar">
            {article.auteurAvatar && (
              <img
                src={article.auteurAvatar}
                alt={article.auteur}
                className="article-author-avatar"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            )}
            <div className="article-author-info">
              <span className="author-name">{article.auteur}</span>
              <span className="author-role">{article.auteurRole || "Expert NumeriLab"}</span>
            </div>
            <div className="article-meta-details">
              <span>{article.date}</span>
              <span className="meta-sep">•</span>
              <span>{article.tempsLecture}</span>
            </div>
          </div>
        </div>
      </header>

      {/* BANNIÈRE VISUELLE PRINCIPALE DE L'ARTICLE */}
      {article.image && (
        <div className="article-cover-banner-wrap">
          <img
            src={article.image}
            alt={article.titre}
            className="article-cover-banner-img"
            loading="eager"
          />
        </div>
      )}

      {/* 2. CORPS PRINCIPAL DE L'ARTICLE */}
      <main className="article-main-body-container">
        {/* BOUTON DE TÉLÉCHARGEMENT PDF (SI UNE REVUE OU ÉTUDE PDF EST JOINTE) */}
        {article.pdfUrl && (
          <div className="article-pdf-box">
            <div className="article-pdf-info">
              <span className="article-pdf-badge">DOCUMENT PDF</span>
              <h3>{article.pdfTitre || "Télécharger la version PDF complète"}</h3>
              <p>Conservez, imprimez ou partagez cette publication au format PDF.</p>
            </div>
            <a
              href={article.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="btn"
            >
              Télécharger le PDF ↓
            </a>
          </div>
        )}

        {/* BLOC « L'ESSENTIEL » (SYNTHÈSE EN TÊTE DE LECTURE) */}
        {article.essentiel && article.essentiel.length > 0 && (
          <aside className="article-essentiel-box" aria-label="L'essentiel de l'article">
            <div className="essentiel-header">
              <span className="essentiel-icon" aria-hidden="true">💡</span>
              <h3>L'essentiel en quelques points</h3>
            </div>
            <ul className="essentiel-list">
              {article.essentiel.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </aside>
        )}

        {/* CONTENU TEXTUEL ET SOUS-TITRES */}
        <article className="article-reading-content">
          {article.sections && article.sections.length > 0 ? (
            article.sections.map((sec, i) => (
              <section key={i} className="article-content-section">
                {sec.titre && <h2 className="article-section-title">{sec.titre}</h2>}
                {Array.isArray(sec.blocs) && sec.blocs.length > 0 && renderSectionBlocs(sec.blocs)}
                {Array.isArray(sec.contenu) &&
                  sec.contenu.map((paragraphe, j) => (
                    <p key={`p-${j}`} className="article-paragraph">
                      {paragraphe}
                    </p>
                  ))}
              </section>
            ))
          ) : article.contenu ? (
            <section className="article-content-section">
              {article.contenu.map((paragraphe, j) => (
                <p key={j} className="article-paragraph">
                  {paragraphe}
                </p>
              ))}
            </section>
          ) : null}

          {/* BLOC SOURCES & RÉFÉRENCES (SECTION 14 DU CAHIER DES CHARGES) */}
          {article.sources && article.sources.length > 0 && (
            <div className="article-sources-box">
              <h4 className="sources-title">Références & Sources documentaires</h4>
              <ul className="sources-list">
                {article.sources.map((src, idx) => (
                  <li key={idx}>
                    <span className="source-bullet">›</span> {src}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* FICHE AUTEUR & BOUTONS DE PARTAGE */}
          <footer className="article-end-footer">
            <div className="article-author-card">
              {article.auteurAvatar && (
                <img
                  src={article.auteurAvatar}
                  alt={article.auteur}
                  className="author-card-avatar"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              )}
              <div className="author-card-text">
                <small className="author-card-label">À PROPOS DE L'AUTEUR</small>
                <h4 className="author-card-name">{article.auteur}</h4>
                <p className="author-card-bio">
                  {article.auteurRole} au sein du cabinet NumeriLab. Spécialisé dans la conduite d'études techniques et l'accompagnement des organisations.
                </p>
              </div>
            </div>

            <div className="article-share-bar">
              <span className="share-label">Partager cet article :</span>
              <div className="share-buttons-group">
                <button
                  type="button"
                  className="share-btn share-copy"
                  onClick={copierLienArticle}
                >
                  {copieLien ? "✓ Lien copié" : "Copier le lien"}
                </button>
                <a
                  href={lienWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="share-btn share-whatsapp"
                >
                  WhatsApp
                </a>
                <a
                  href={lienLinkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="share-btn share-linkedin"
                >
                  LinkedIn
                </a>
              </div>
            </div>

            <div className="back-to-publications-wrap">
              <Link to="/publications" className="back-link">
                ← Revenir à l'ensemble des publications
              </Link>
            </div>
          </footer>
        </article>
      </main>

      {/* 3. SECTION « À LIRE ÉGALEMENT » (ARTICLES ASSOCIÉS) */}
      <section className="article-related-section">
        <div className="related-inner">
          <h2 className="related-heading">À lire également</h2>
          <div className="related-cards-grid">
            {articlesAssocies.map((rel) => (
              <Link
                key={rel.id}
                to={`/publications/${rel.slug || rel.id}`}
                className="related-article-card"
              >
                {rel.image && (
                  <div className="related-card-media-wrap">
                    <img
                      src={rel.image}
                      alt={rel.titre}
                      className="related-card-media-img"
                      loading="lazy"
                    />
                  </div>
                )}
                <span className="related-theme-tag">
                  {rel.thematique?.toUpperCase()}
                </span>
                <h3 className="related-card-title">{rel.titre}</h3>
                <p className="related-card-chapo">{rel.chapo}</p>
                <div className="related-card-meta">
                  <span>{rel.auteur}</span>
                  <span className="meta-sep">•</span>
                  <span>{rel.tempsLecture}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

