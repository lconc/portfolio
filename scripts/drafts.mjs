// Removes the images of draft projects (draft: true in src/data/projects.ts) from dist/,
// so a draft's pictures are not published while its page is left out of the build.
// Skipped when SHOW_DRAFTS=1 (e.g. for a private preview).
import fs from 'node:fs';

if (process.env.SHOW_DRAFTS === '1') process.exit(0);

const src = fs.readFileSync('src/data/projects.ts', 'utf8');
const blocks = src.split(/\n  \{\n/).slice(1);
const drafts = blocks
  .filter((b) => /\n\s*draft:\s*true/.test(b))
  .map((b) => ({ slug: b.match(/slug:\s*'([^']+)'/)?.[1], content: b.match(/content:\s*'([^']+)'/)?.[1] }))
  .filter((d) => d.slug);

// Draft pages (not projects): left out of the live site until they're ready
for (const page of []) {
  fs.rmSync(`dist/${page}`, { recursive: true, force: true });
  console.log(`drafts: left out /${page}`);
}

for (const { slug, content } of drafts) {
  fs.rmSync(`dist/case-studies/${content}`, { recursive: true, force: true });
  fs.rmSync(`dist/open-projects/${content}`, { recursive: true, force: true });
  fs.rmSync(`dist/projects/${slug}.webp`, { force: true });
  console.log(`drafts: left out ${slug}`);
}
