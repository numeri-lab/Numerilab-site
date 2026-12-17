import { defineType, defineField } from "sanity";

export default defineType({
  name: "article",
  title: "Articles & Revues",
  type: "document",
  fields: [
    defineField({
      name: "titre",
      title: "Titre de la publication",
      type: "string",
      validation: (Rule) => Rule.required().min(5)
    }),
    defineField({
      name: "slug",
      title: "Adresse URL (slug)",
      type: "slug",
      options: {
        source: "titre",
        maxLength: 96
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: "positionUne",
      title: "Mise en avant sur la page Publications",
      type: "string",
      initialValue: "standard",
      options: {
        list: [
          { title: "Article principal À la une (grand format)", value: "principale" },
          { title: "À la une secondaire (colonne de droite)", value: "secondaire" },
          { title: "Grille Explorer (standard)", value: "standard" }
        ],
        layout: "radio"
      }
    }),
    defineField({
      name: "thematique",
      title: "Thématique",
      type: "string",
      options: {
        list: [
          "Intelligence artificielle",
          "Ingénierie",
          "Transformation digitale",
          "Innovation & Afrique",
          "Compétences & métiers"
        ]
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: "format",
      title: "Format",
      type: "string",
      initialValue: "Analyse",
      options: {
        list: ["Analyse", "Décryptage", "Dossier", "Revue"]
      },
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: "chapo",
      title: "Résumé / Chapô (affiché sur la carte, Google et WhatsApp)",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().min(20)
    }),
    defineField({
      name: "image",
      title: "Image de couverture",
      type: "image",
      options: { hotspot: true }
    }),
    defineField({
      name: "auteur",
      title: "Nom de l'auteur",
      type: "string",
      validation: (Rule) => Rule.required()
    }),
    defineField({
      name: "auteurRole",
      title: "Fonction / École de l'auteur",
      type: "string"
    }),
    defineField({
      name: "auteurAvatar",
      title: "Photo de l'auteur",
      type: "image",
      options: { hotspot: true }
    }),
    defineField({
      name: "publishedAt",
      title: "Date de publication",
      type: "datetime",
      initialValue: () => new Date().toISOString()
    }),
    defineField({
      name: "tempsLecture",
      title: "Temps de lecture",
      type: "string",
      initialValue: "5 min de lecture"
    }),
    defineField({
      name: "essentiel",
      title: "L'essentiel en quelques points",
      type: "array",
      of: [{ type: "string" }]
    }),
    defineField({
      name: "sections",
      title: "Sections de l'article",
      type: "array",
      of: [
        {
          type: "object",
          name: "sectionArticle",
          title: "Section",
          fields: [
            defineField({
              name: "titre",
              title: "Sous-titre de la section",
              type: "string"
            }),
            defineField({
              name: "blocs",
              title: "Contenu de la section (paragraphes, listes & images)",
              description:
                "Rédigez vos paragraphes et cliquez sur « + Insert → Image » dans la barre d'outils pour insérer une image juste après le titre, entre deux paragraphes ou à la fin.",
              type: "array",
              of: [
                {
                  type: "block",
                  styles: [
                    { title: "Paragraphe", value: "normal" },
                    { title: "Sous-titre niveau 3", value: "h3" },
                    { title: "Citation", value: "blockquote" }
                  ],
                  lists: [
                    { title: "Liste à puces", value: "bullet" },
                    { title: "Liste numérotée", value: "number" }
                  ],
                  marks: {
                    decorators: [
                      { title: "Gras", value: "strong" },
                      { title: "Italique", value: "em" },
                      { title: "Code", value: "code" }
                    ],
                    annotations: [
                      {
                        name: "link",
                        type: "object",
                        title: "Lien externe",
                        fields: [
                          {
                            name: "href",
                            type: "url",
                            title: "URL",
                            validation: (Rule) =>
                              Rule.uri({ scheme: ["http", "https", "mailto"] })
                          }
                        ]
                      }
                    ]
                  }
                },
                {
                  type: "image",
                  name: "imageSection",
                  title: "Image",
                  options: { hotspot: true },
                  fields: [
                    defineField({
                      name: "legende",
                      title: "Légende affichée sous l'image (optionnel)",
                      type: "string"
                    }),
                    defineField({
                      name: "alt",
                      title: "Description courte (SEO / accessibilité)",
                      type: "string"
                    })
                  ]
                }
              ]
            }),
            defineField({
              name: "contenu",
              title: "Anciens paragraphes (format texte simple)",
              description:
                "Conservé automatiquement pour les articles déjà publiés. Pour insérer des images, utilisez le champ « Contenu de la section » ci-dessus.",
              type: "array",
              of: [{ type: "text", rows: 4 }],
              hidden: ({ value }) => !value || value.length === 0
            })
          ],
          preview: {
            select: { title: "titre" }
          }
        }
      ]
    }),
    defineField({
      name: "sources",
      title: "Références & Sources documentaires",
      type: "array",
      of: [{ type: "string" }]
    }),
    defineField({
      name: "pdfRevue",
      title: "Revue / Étude en PDF téléchargeable (optionnel)",
      type: "file",
      options: { accept: ".pdf" }
    }),
    defineField({
      name: "pdfTitre",
      title: "Titre du bloc PDF (optionnel)",
      type: "string",
      description: "Ex : Télécharger la revue trimestrielle n°1 (PDF)"
    })
  ],
  preview: {
    select: {
      title: "titre",
      subtitle: "auteur",
      media: "image"
    }
  }
});
