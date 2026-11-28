# Luca Concetti — Portfolio

Astro static site, deployed to GitHub Pages.

## Run locally
npm install
npm run dev        # http://localhost:4321

## Edit content
- Projects: src/data/projects.ts (title, tags, filters, summary, slug, image in /public/projects)
- Project pages: src/pages/projects/[slug].astro builds one page per project; the case study body
  comes from src/case-studies/<content>.astro (encrypted in vault/)
- Header links: src/components/Header.astro
- Colours, spacing and text styles: src/styles/global.css (mirrors the Figma variables and text styles)
- Components: src/components (one file per Figma component); preview all states at /components

## Deploy
Push to `main`. In the repo: Settings → Pages → Source: "GitHub Actions".

## Password-protected case studies
Protected case studies are stored **only encrypted**, in `vault/case-studies.enc`.
Their source files (listed in `scripts/vault.mjs`) are git-ignored.

- `CASE_STUDY_PASSWORD=… npm run vault:unlock` restores the source files locally.
- Edit them, then `CASE_STUDY_PASSWORD=… npm run vault:lock` and commit the vault.

On GitHub the build decrypts the vault with the `CASE_STUDY_PASSWORD` secret,
builds the page, then encrypts the page again (`scripts/protect.mjs`) with its
images embedded, so neither the text nor the images are published in readable form.
Without the secret, protected pages are left out of the site.
