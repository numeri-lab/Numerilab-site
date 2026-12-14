import nodemailer from "nodemailer";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const dataDir = fileURLToPath(new URL("../../data/", import.meta.url));
const contactsFile = path.join(dataDir, "contacts.json");

const LINKEDIN_URL = "https://www.linkedin.com/company/numerilab25/";
const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61576733231310";

/**
 * Échappe les caractères spéciaux HTML pour sécuriser les modèles d'emails
 */
function echapperHtml(valeur = "") {
  return String(valeur)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Nettoie une chaîne destinée à un en-tête email (empêche l'injection CRLF)
 */
function nettoyerEntete(valeur = "") {
  return String(valeur).replace(/[\r\n]+/g, " ").trim();
}

/**
 * Sauvegarde permanente d'un contact dans backend/data/contacts.json
 */
export async function sauvegarderContact(demande) {
  try {
    await mkdir(dataDir, { recursive: true });
    let contacts = [];
    try {
      const contenu = await readFile(contactsFile, "utf-8");
      contacts = JSON.parse(contenu);
      if (!Array.isArray(contacts)) contacts = [];
    } catch {
      contacts = [];
    }

    const nouveauContact = {
      ...demande,
      enregistreLe: new Date().toISOString()
    };

    contacts.unshift(nouveauContact);
    await writeFile(contactsFile, JSON.stringify(contacts, null, 2), "utf-8");
    return true;
  } catch (err) {
    console.error("[Sauvegarde contact] Erreur lors de l'enregistrement :", err);
    return false;
  }
}

/**
 * Création d'un transporteur Nodemailer dynamique
 */
function obtenirTransporteur() {
  const user = process.env.GMAIL_USER || "numerilab223@gmail.com";
  const pass = process.env.GMAIL_PASS ? process.env.GMAIL_PASS.trim().replace(/\s+/g, "") : "";

  if (!pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass
    }
  });
}

/**
 * Construit le contenu HTML et texte de l'accusé de réception envoyé au client
 */
export function construireAccuseReception(contact) {
  const {
    reference = "DEM-000",
    prenom = "",
    nom = "",
    domaine = "Général"
  } = contact;

  const refSafe = echapperHtml(reference);
  const prenomSafe = echapperHtml(prenom || nom || "Madame, Monsieur");
  const domaineSafe = echapperHtml(domaine);

  const sujet = nettoyerEntete(`Confirmation de réception de votre demande (${reference}) — NumeriLab`);

  const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7eff9; margin: 0; padding: 20px; color: #21182f; }
        .container { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 14px; overflow: hidden; border: 1px solid #ebdfee; box-shadow: 0 4px 18px rgba(33, 24, 47, 0.08); }
        .header { background: linear-gradient(135deg, #882a94 0%, #551c5e 100%); color: #ffffff; padding: 28px 30px; text-align: left; }
        .header h1 { margin: 0 0 6px; font-size: 22px; font-weight: 700; }
        .header p { margin: 0; font-size: 13.5px; opacity: 0.92; }
        .badge { display: inline-block; background: rgba(255, 255, 255, 0.22); padding: 5px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-top: 10px; }
        .body { padding: 28px 30px; line-height: 1.65; font-size: 14.5px; color: #332442; }
        .summary-box { background: #faf4fb; border-left: 4px solid #882a94; padding: 14px 18px; border-radius: 6px; margin: 18px 0; }
        .summary-box p { margin: 4px 0; font-size: 14px; }
        .actions { margin: 24px 0 8px; text-align: center; }
        .btn-wa { display: inline-block; background: #882a94; color: #ffffff !important; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; }
        .footer { padding: 18px 30px; background: #fdfafd; border-top: 1px solid #ebdfee; text-align: center; font-size: 12px; color: #7f6e89; }
        .footer a { color: #882a94; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Votre demande a bien été reçue</h1>
          <p>NumeriLab — Cabinet d’ingénierie, de conseil et de solutions numériques</p>
          <span class="badge">Référence de dossier : ${refSafe}</span>
        </div>
        <div class="body">
          <p>Bonjour <strong>${prenomSafe}</strong>,</p>
          <p>
            Merci d’avoir pris contact avec <strong>NumeriLab</strong>. Nous confirmons la bonne réception de votre demande.
          </p>

          <div class="summary-box">
            <p><strong>Référence :</strong> ${refSafe}</p>
            <p><strong>Domaine concerné :</strong> ${domaineSafe}</p>
          </div>

          <p>
            Un ingénieur référent de notre équipe examine actuellement vos éléments et reviendra vers vous très prochainement pour convenir d’un premier échange d’évaluation.
          </p>
          <p>
            Si vous souhaitez compléter votre dossier ou échanger directement avec nous dès maintenant, vous pouvez répondre à cet email ou nous écrire sur WhatsApp :
          </p>

          <div class="actions">
            <a href="https://wa.me/22376547591" class="btn-wa">
              Échanger sur WhatsApp (+223 76 54 75 91)
            </a>
          </div>
        </div>
        <div class="footer">
          NumeriLab · Station CORRIDOR, Missabougou, Bamako, Mali<br />
          <a href="https://numeri-lab.com">numeri-lab.com</a> ·
          <a href="${LINKEDIN_URL}">LinkedIn</a> ·
          <a href="${FACEBOOK_URL}">Facebook</a>
        </div>
      </div>
    </body>
    </html>
  `;

  const texte = `Bonjour ${prenom || nom || "Madame, Monsieur"},

Merci d'avoir pris contact avec NumeriLab. Nous confirmons la bonne réception de votre demande.

Référence de dossier : ${reference}
Domaine concerné : ${domaine}

Un ingénieur référent de notre équipe étudie vos éléments et reviendra vers vous très prochainement pour convenir d'un premier échange.

Pour tout complément, vous pouvez répondre directement à cet email ou nous contacter sur WhatsApp au +223 76 54 75 91.

Bien cordialement,
L'équipe NumeriLab
Station CORRIDOR, Missabougou, Bamako, Mali
https://numeri-lab.com
`;

  return { sujet, html, texte };
}

/**
 * Envoi d'une notification email vers la boîte Gmail de NumeriLab
 * + accusé de réception automatique vers l'adresse du client
 */
export async function envoyerEmailContact(contact) {
  const {
    reference = "DEM-000",
    prenom = "",
    nom = "",
    email = "",
    telephone = "Non renseigné",
    organisation = "Non renseignée",
    domaine = "Général",
    description = ""
  } = contact;

  const transporteur = obtenirTransporteur();
  const destinataire = process.env.CONTACT_RECEIVER || "numerilab223@gmail.com";
  const expediteur = process.env.GMAIL_USER || "numerilab223@gmail.com";

  if (!transporteur) {
    console.warn(
      `[Email Contact] Envoi différé : la variable GMAIL_PASS n'est pas encore renseignée dans le fichier backend/.env. La demande ${reference} a néanmoins été sauvegardée dans contacts.json.`
    );
    return {
      envoye: false,
      raison: "GMAIL_PASS non configuré"
    };
  }

  const refSafe = echapperHtml(reference);
  const prenomSafe = echapperHtml(prenom);
  const nomSafe = echapperHtml(nom);
  const emailSafe = echapperHtml(email);
  const telSafe = echapperHtml(telephone || "");
  const orgSafe = echapperHtml(organisation || "Non renseignée");
  const domaineSafe = echapperHtml(domaine);
  const descSafe = echapperHtml(description);

  const sujet = nettoyerEntete(`[Nouveau Contact NumeriLab] ${domaine} — ${prenom} ${nom} (${reference})`);

  const corpsHtml = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7eff9; margin: 0; padding: 20px; color: #21182f; }
        .container { max-width: 620px; margin: 0 auto; background: #ffffff; border-radius: 14px; overflow: hidden; border: 1px solid #ebdfee; box-shadow: 0 4px 18px rgba(33, 24, 47, 0.08); }
        .header { background: linear-gradient(135deg, #882a94 0%, #551c5e 100%); color: #ffffff; padding: 26px 30px; text-align: left; }
        .header h1 { margin: 0 0 6px; font-size: 22px; font-weight: 700; }
        .header p { margin: 0; font-size: 13.5px; opacity: 0.9; }
        .badge { display: inline-block; background: rgba(255, 255, 255, 0.2); padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-top: 8px; }
        .body { padding: 28px 30px; }
        .info-grid { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        .info-grid td { padding: 10px 12px; border-bottom: 1px solid #f2e9f4; font-size: 14px; }
        .info-label { font-weight: 600; color: #6d2c73; width: 35%; }
        .info-val { color: #21182f; }
        .message-box { background: #faf4fb; border-left: 4px solid #882a94; padding: 16px 20px; border-radius: 6px; margin: 20px 0; }
        .message-box h3 { margin: 0 0 8px; font-size: 14px; color: #6d2c73; text-transform: uppercase; letter-spacing: 0.04em; }
        .message-box p { margin: 0; font-size: 14.5px; line-height: 1.6; white-space: pre-wrap; color: #332442; }
        .actions { margin-top: 28px; text-align: center; }
        .btn-reply { display: inline-block; background: #882a94; color: #ffffff !important; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; }
        .footer { padding: 18px 30px; background: #fdfafd; border-top: 1px solid #ebdfee; text-align: center; font-size: 12px; color: #7f6e89; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Nouvelle demande de contact</h1>
          <p>Reçue depuis le site web <strong>NumeriLab</strong></p>
          <span class="badge">Réf : ${refSafe}</span>
        </div>
        <div class="body">
          <table class="info-grid">
            <tr>
              <td class="info-label">Client :</td>
              <td class="info-val"><strong>${prenomSafe} ${nomSafe}</strong></td>
            </tr>
            <tr>
              <td class="info-label">Email :</td>
              <td class="info-val"><a href="mailto:${emailSafe}" style="color: #882a94; text-decoration: none;">${emailSafe}</a></td>
            </tr>
            <tr>
              <td class="info-label">Téléphone :</td>
              <td class="info-val">${telSafe ? `<a href="tel:${telSafe}" style="color: #882a94; text-decoration: none;">${telSafe}</a>` : "Non renseigné"}</td>
            </tr>
            <tr>
              <td class="info-label">Organisation / Entité :</td>
              <td class="info-val">${orgSafe}</td>
            </tr>
            <tr>
              <td class="info-label">Domaine concerné :</td>
              <td class="info-val"><strong style="color: #882a94;">${domaineSafe}</strong></td>
            </tr>
          </table>

          <div class="message-box">
            <h3>Description du projet :</h3>
            <p>${descSafe}</p>
          </div>

          <div class="actions">
            <a href="mailto:${emailSafe}?subject=${encodeURIComponent("Re: Votre demande NumeriLab (" + reference + ")")}" class="btn-reply">
              Répondre directement au client
            </a>
          </div>
        </div>
        <div class="footer">
          NumeriLab · Missabougou, Bamako, Mali · numeri-lab.com
        </div>
      </div>
    </body>
    </html>
  `;

  const corpsTexte = `
NOUVELLE DEMANDE DE CONTACT — NUMERILAB
Référence : ${reference}

Client : ${prenom} ${nom}
Email : ${email}
Téléphone : ${telephone || "Non renseigné"}
Organisation : ${organisation || "Non renseignée"}
Domaine : ${domaine}

Description du projet :
--------------------------------------------------
${description}
--------------------------------------------------

Pour répondre au client, répondez directement à cet email.
  `;

  try {
    const nomExpediteur = nettoyerEntete(
      prenom || nom ? `${prenom} ${nom} (via NumeriLab)` : "NumeriLab Site Web"
    );
    const info = await transporteur.sendMail({
      from: `"${nomExpediteur.replace(/"/g, "")}" <${expediteur}>`,
      to: destinataire,
      replyTo: nettoyerEntete(email),
      subject: sujet,
      text: corpsTexte,
      html: corpsHtml
    });

    console.log(`[Email Contact] Succès : message ${reference} expédié à ${destinataire} (ID: ${info.messageId})`);

    // Accusé de réception automatique vers le client (non bloquant)
    let accuseEnvoye = false;
    const clientEmail = nettoyerEntete(email);
    if (clientEmail && clientEmail.includes("@") && clientEmail.toLowerCase() !== destinataire.toLowerCase()) {
      try {
        const ack = construireAccuseReception(contact);
        await transporteur.sendMail({
          from: `"NumeriLab" <${expediteur}>`,
          to: clientEmail,
          replyTo: destinataire,
          subject: ack.sujet,
          text: ack.texte,
          html: ack.html
        });
        accuseEnvoye = true;
        console.log(`[Accusé réception] Envoyé à ${clientEmail} (${reference})`);
      } catch (ackErr) {
        console.warn(`[Accusé réception] Échec non bloquant pour ${clientEmail} :`, ackErr.message);
      }
    }

    return {
      envoye: true,
      accuseEnvoye,
      messageId: info.messageId
    };
  } catch (erreur) {
    console.error(`[Email Contact] Erreur lors de l'envoi SMTP :`, erreur);
    return {
      envoye: false,
      erreur: erreur.message
    };
  }
}
