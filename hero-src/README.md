# Home page hero

`components/ui/elias-author-hero.tsx` is the Elias component as supplied; only its outer `<main>` became a `<div>`, because the page has its own, plus small additions for the two languages: `navExtra` (the flag) and `bookCard.read`.
`hero.tsx` holds the text, projects and links in both languages; the page's `<html lang>` picks one. `hero.css` holds the sunflower colours and the few Tailwind utilities the component uses.

After a change:

    npm install
    npm run build

This writes `assets/hero.js` and `assets/hero.css`, which the page loads.
