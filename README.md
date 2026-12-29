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

## Public case studies outside the vault
Case studies that can be read by anyone can live unencrypted: the body and side menu in
`src/open-projects/<content>.astro` and `.toc.ts`, images and videos in `public/open-projects/<content>/`.
Never put them in `src/case-studies` or `public/case-studies` and commit them: if both folders exist,
the build skips unlocking the vault and the other case studies disappear from the site.

## Password-protected case studies
Protected case studies are stored **only encrypted**, in `vault/`: every file
is encrypted on its own in `vault/files/`, and `vault/manifest.enc` maps them back
to their paths. Locking only rewrites files that changed, so commits stay small.
Their source files (listed in `scripts/vault.mjs`) are git-ignored.

- `CASE_STUDY_PASSWORD=… npm run vault:unlock` restores the source files locally.
- Edit them, then `CASE_STUDY_PASSWORD=… npm run vault:lock` and commit the vault.

On GitHub the build decrypts the vault with the `CASE_STUDY_PASSWORD` secret,
builds the page, then encrypts the page again (`scripts/protect.mjs`) with its
images embedded, so neither the text nor the images are published in readable form.
Without the secret, protected pages are left out of the site.

### Videos in protected case studies
Put the file in `public/case-studies/<slug>/` (`.mp4`, `.webm` or `.mov`) and use it
like any other video, e.g. `<video src={`${base}/case-studies/<slug>/demo.mp4`} autoplay muted loop playsinline />`
or with `<source src=…>`. A `poster` image works too.

At build time each video is encrypted with the page's key into its own `.enc` file and
the plain file is removed. After the password is entered, the browser downloads and
decrypts a video when it comes near the screen, so the page itself stays light.

Keep each video under 100 MB (GitHub's limit per file; the vault refuses bigger ones).
For the web, 720p H.264 is usually 10–20 MB for a few minutes:
`ffmpeg -i in.mov -vf scale=1280:-2 -c:v libx264 -preset veryfast -crf 28 -c:a aac -b:a 96k -movflags +faststart out.mp4`
