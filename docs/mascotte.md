# Bulli, la mascotte

Bulli est une fiche de paie vivante : une feuille blanche aux bords arrondis, coin supérieur droit plié en jaune, visage souriant, petits bras et jambes violets. Il tient souvent une pièce dorée.

L'illustration officielle (générée avec Gemini) est dans `public/mascotte/bulli.webp`, affichée par `src/components/Mascotte.tsx`. Les prompts ci-dessous servent à générer une illustration plus riche (Midjourney, DALL·E / ChatGPT, Gemini, Ideogram, Leonardo).

## Charte

- Violet `#5B21B6` (contours, bras, jambes), violet foncé `#4C1D95`
- Jaune `#FACC15` (coin plié, ligne « net », pièce)
- Blanc `#FFFFFF` (corps), lavande `#DDD6FE` (lignes du bulletin), joues rose pâle
- Fond transparent, PNG carré 1024 × 1024, personnage centré, rien d'écrit

## Prompt principal (personnage de référence)

```
Cute friendly mascot character for a payroll web app: a living sheet of paper (a payslip) with rounded corners, the top-right corner folded and colored bright yellow (#FACC15). White body with thick violet outline (#5B21B6). On the lower half of the body, three horizontal rounded bars like lines of a document: two light lavender bars (#DDD6FE) and one thicker yellow bar. Big glossy dark navy oval eyes with white highlights, small rosy cheeks, a warm closed smile. Short rounded violet arms and legs with dark navy feet. Holding a shiny gold coin in one hand, waving with the other. Soft 3D clay / vinyl toy style, smooth shading, subtle soft shadow under the feet, Pixar-like charm, clean silhouette, centered, full body, front three-quarter view, transparent background, no text, no letters, no logo.
```

Midjourney : ajouter `--ar 1:1 --style raw --no text, letters, watermark`.

## Variantes de pose (garder le même personnage)

Envoie d'abord l'image du prompt principal comme référence (Midjourney `--cref <url>`, ChatGPT/Gemini « garde exactement le même personnage que l'image jointe »), puis :

1. **Salut (accueil)** : `…same character, waving hello with a big smile, slight jump, joyful`
2. **Calcul (démo)** : `…same character holding a small violet calculator, looking focused, one eyebrow raised, tongue slightly out`
3. **Bravo (paiement réussi, PDF téléchargé)** : `…same character celebrating, both arms raised, yellow confetti and small sparkles around, eyes closed with happiness`
4. **Chargement** : `…same character running to the right, motion lines behind, determined smile`
5. **Oups (erreur)** : `…same character scratching its head, embarrassed smile, small question mark floating above`
6. **Premium** : `…same character wearing a tiny golden crown, proud pose, holding a gold coin up`

## Intégration (faite)

Les poses sont dans `public/mascotte/*.webp` et s'affichent avec `<Mascotte pose="…" />` : chargement (écran de chargement), salut (accueil, page démo), calcul (aperçu vidéo), bravo (étapes, PDF téléchargé, paiement confirmé, fin de la vidéo), premium (tarifs, fenêtre de paiement), oups (erreurs, page 404).
