import React from "react";
import { Link } from "react-router-dom";

const LINKEDIN_URL = "https://www.linkedin.com/company/numerilab25/";
const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61576733231310";
const WHATSAPP_URL = "https://wa.me/22376547591";

export default function Footer() {
  const scrollToTop = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer-container">
        <div className="site-footer-grid">
          {/* Colonne 1 : Marque & Réseaux sociaux */}
          <div className="site-footer-brand">
            <Link to="/" className="site-footer-logo">
              <img src="/uploads/symbole.png" alt="Logo NumeriLab" loading="lazy" />
              <span>NumeriLab</span>
            </Link>
            <p className="site-footer-tagline">
              Cabinet d’ingénierie, de conseil et de solutions numériques.
            </p>
            <p className="site-footer-address">
              Station CORRIDOR · Missabougou, Bamako, Mali
            </p>

            <div className="site-footer-socials" aria-label="Réseaux sociaux NumeriLab">
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="site-social-btn"
                aria-label="NumeriLab sur LinkedIn"
                title="LinkedIn"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                </svg>
                <span>LinkedIn</span>
              </a>

              <a
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="site-social-btn"
                aria-label="NumeriLab sur Facebook"
                title="Facebook"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                </svg>
                <span>Facebook</span>
              </a>
            </div>
          </div>

          {/* Colonne 2 : Navigation */}
          <div className="site-footer-col">
            <span className="site-footer-heading">Navigation</span>
            <ul className="site-footer-list">
              <li><Link to="/">Accueil</Link></li>
              <li><Link to="/expertises">Expertises</Link></li>
              <li><Link to="/formations">Formations</Link></li>
              <li><Link to="/realisations">Réalisations</Link></li>
              <li><Link to="/publications">Publications</Link></li>
              <li><Link to="/notre-cabinet">Notre cabinet</Link></li>
              <li><Link to="/contact">Contact</Link></li>
            </ul>
          </div>

          {/* Colonne 3 : Expertises */}
          <div className="site-footer-col">
            <span className="site-footer-heading">Nos expertises</span>
            <ul className="site-footer-list">
              <li><Link to="/expertises/genie-civil">Génie civil</Link></li>
              <li><Link to="/expertises/hydraulique">Hydraulique</Link></li>
              <li><Link to="/expertises/ia-automatisation">IA & Automatisation</Link></li>
              <li><Link to="/expertises/digitalisation">Digitalisation</Link></li>
            </ul>
          </div>

          {/* Colonne 4 : Contact rapide */}
          <div className="site-footer-col">
            <span className="site-footer-heading">Contact rapide</span>
            <ul className="site-footer-contact-list">
              <li>
                <span>Téléphone :</span>{" "}
                <a href="tel:+22376547591">+223 76 54 75 91</a>
              </li>
              <li>
                <span>Email :</span>{" "}
                <a href="mailto:numerilab223@gmail.com">numerilab223@gmail.com</a>
              </li>
              <li>
                <span>WhatsApp :</span>{" "}
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                  Écrire sur WhatsApp ↗
                </a>
              </li>
              <li className="site-footer-hours">
                Lun–Ven : 8h–18h · Sam : 9h–13h
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer-bottom">
          <p>© {new Date().getFullYear()} NumeriLab — Tous droits réservés · numeri-lab.com</p>
          <div className="site-footer-bottom-links">
            <Link to="/contact">Présenter votre projet</Link>
            <Link to="/formations">Catalogue des formations</Link>
            <a href="#accueil" onClick={scrollToTop}>Retour en haut ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
