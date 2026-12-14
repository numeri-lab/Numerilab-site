import React from "react";
import FormulaireCommercial from "../components/FormulaireCommercial.jsx";

const LINKEDIN_URL = "https://www.linkedin.com/company/numerilab25/";
const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61576733231310";
const WHATSAPP_URL =
  "https://wa.me/22376547591?text=" +
  encodeURIComponent(
    "Bonjour NumeriLab, je souhaite échanger avec votre équipe au sujet d'un projet ou d'une formation."
  );
const MAPS_SEARCH_URL =
  "https://www.google.com/maps/search/?api=1&query=Station+CORRIDOR+Missabougou+Bamako+Mali";
const MAPS_EMBED_URL =
  "https://www.google.com/maps?q=Station+CORRIDOR+Missabougou+Bamako+Mali&output=embed";

export default function Visite() {
  return (
    <div className="contact-page-wrapper">
      {/* 1. FORMULAIRE DE CONTACT & DEVIS DIRECT */}
      <FormulaireCommercial
        id="contact-page-form"
        domaineInitial=""
        titreZone="Parlons de votre projet ou de votre besoin de formation."
        descriptionZone="Étude technique en génie civil ou hydraulique, projet d’IA ou de digitalisation, ou formation certifiante : décrivez-nous votre besoin et notre équipe d’ingénieurs vous répond rapidement."
      />

      {/* 2. COORDONNÉES DIRECTES & CARTE GOOGLE MAPS */}
      <section className="contact-location-section" id="visite" aria-labelledby="contact-location-title">
        <div className="contact-location-container">
          <div className="contact-location-grid">
            {/* Carte coordonnées */}
            <div className="contact-info-card">
              <small className="section-eyebrow">NOUS RENCONTRER À BAMAKO</small>
              <h2 id="contact-location-title">
                Retrouvez-nous à Missabougou<span>.</span>
              </h2>
              <p className="contact-location-intro">
                Notre cabinet et notre centre de formation vous accueillent sur rendez-vous ou lors de nos horaires d’ouverture pour étudier vos projets et vos parcours de formation.
              </p>

              <div className="contact-details-list">
                <div className="contact-detail-item">
                  <span className="contact-detail-label">Adresse</span>
                  <p>Station CORRIDOR · Missabougou, Bamako, Mali</p>
                </div>

                <div className="contact-detail-item">
                  <span className="contact-detail-label">Horaires d’ouverture</span>
                  <p>
                    Lundi – Vendredi : 8h00 – 18h00
                    <br />
                    Samedi : 9h00 – 13h00
                  </p>
                </div>

                <div className="contact-detail-item">
                  <span className="contact-detail-label">Téléphone & WhatsApp</span>
                  <p>
                    <a href="tel:+22376547591">+223 76 54 75 91</a>
                  </p>
                </div>

                <div className="contact-detail-item">
                  <span className="contact-detail-label">Email</span>
                  <p>
                    <a href="mailto:numerilab223@gmail.com">numerilab223@gmail.com</a>
                  </p>
                </div>
              </div>

              <div className="contact-direct-actions">
                <a
                  className="btn"
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Écrire sur WhatsApp
                </a>
                <a
                  className="contact-map-link-btn"
                  href={MAPS_SEARCH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ouvrir dans Google Maps ↗
                </a>
              </div>

              <div className="contact-socials-row">
                <span>Suivez NumeriLab :</span>
                <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">
                  LinkedIn ↗
                </a>
                <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer">
                  Facebook ↗
                </a>
              </div>
            </div>

            {/* Carte Google Maps intégrée */}
            <div className="contact-map-card">
              <iframe
                title="Localisation de NumeriLab à Missabougou, Bamako"
                src={MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
