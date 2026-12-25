-- The base paragraphs a letter starts from (Spec 26): the words of the mockup V2, for Arthur to change on the screen
-- “Lettres”. The motivation has none on purpose: it is written for each letter.
INSERT INTO public.letter_blocks (language, part, label, text, is_default) VALUES
  ('fr', 'opening', 'Réponse à une offre', 'Je vous écris au sujet du poste de [poste] que propose [entreprise].', true),
  ('fr', 'path', 'Chef de projet', 'Je suis chef de projet chez Enedis depuis novembre 2026 : dans la continuité de mon alternance, je pilote des projets d’applications web internes. Pendant trois ans d’alternance, j’ai piloté MonOrga, une application web interne d’accès à l’organisation et aux contacts de près de 40 000 collaborateurs : recueil et analyse des besoins métier, coordination des contributeurs, tests et recette, suivi jusqu’au déploiement en production.

Formé à Polytech Nantes en informatique, spécialité IDIA (Data & IA), j’ai aussi passé trois mois en immersion à Miami, en anglais, à développer une marketplace de réservation de prestations bien-être.', true),
  ('fr', 'closing', 'Disponibilité', 'Je serai disponible à partir du 2 avril 2027 et me tiens à votre disposition pour un entretien.', true),
  ('en', 'opening', 'Answer to an offer', 'I am writing about the [poste] position that [entreprise] offers.', true),
  ('en', 'path', 'Project manager', 'I have been a project manager at Enedis since November 2026: following on from my work-study, I lead internal web application projects. During three years of work-study I led MonOrga, an internal web application giving access to the organisation and contacts of nearly 40,000 employees: gathering and analysing business needs, coordinating contributors, testing and acceptance, and following features through to production.

I trained in computer science at Polytech Nantes, IDIA major (Data & AI), and I spent three months immersed in Miami, working in English, building a marketplace for booking wellness services.', true),
  ('en', 'closing', 'Availability', 'I will be available from 2 April 2027 and would be glad to meet you for an interview.', true)
-- A database seeded before this migration has its own.
ON CONFLICT DO NOTHING;
