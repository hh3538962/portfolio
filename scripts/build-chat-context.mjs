// Compiles the chatbot's knowledge from the site's own content only: every published case study (MDX),
// experience, influences, the About page text and the contact info in site.ts.
// Writes src/data/chat-context.txt (generated, git-ignored). Runs before `astro dev` and `astro build`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = (...p) => path.join(root, 'src', ...p);
const { site } = await import('../src/data/site.ts');
const { experience } = await import('../src/data/experience.ts');
const { influences } = await import('../src/data/influences.ts');

const out = [];
out.push(`# About this site
This is the personal portfolio of ${site.name} (Hassan). Role: ${site.role}. Location: ${site.location}.
Contact: email ${site.email}; LinkedIn ${site.linkedin}; GitHub ${site.github}.`);

// About page: the intro and each chapter's text, with the **bold** / ~~underline~~ marks removed
const about = fs.readFileSync(src('pages', 'about.astro'), 'utf8');
const intro = [...about.matchAll(/<(?:h1|p) class="mt-\d+ [^"]*">([^<{]+)<\/(?:h1|p)>/g)].map((m) => m[1].trim());
const chapterText = [...about.matchAll(/(?:heading|text): (["'])((?:\\.|(?!\1).)*)\1/g)].map((m) => m[2].replace(/\\(.)/g, '$1'));
if (intro.length < 3 || chapterText.length < 5) throw new Error(`About page text not found (intro ${intro.length}, chapters ${chapterText.length})`);
// The paragraph that explains why product management gets its own heading, so that question is answered from it alone
const why = intro.filter((t) => t.includes('Product management is where'));
if (why.length !== 1) throw new Error('About page: the "why product management" paragraph was not found');
out.push(`# About page\n${[...intro.filter((t) => !why.includes(t)), ...chapterText].map((t) => t.replace(/\*\*|~~/g, '')).join('\n')}`);
out.push(`# Why Hassan is interested in product management (answer this question from this paragraph only)\n${why[0]}`);

out.push(`# Experience (newest first)\n${experience.map((e) =>
  `- ${e.role} at ${e.org}${e.period ? `, ${e.period}` : ''}${e.note ? ` (${e.note})` : ''}`).join('\n')}`);

out.push(`# Influences (people whose work shaped how Hassan thinks)\n${influences.filter((i) => i.show !== false).map((i) =>
  `- ${i.name} (${i.role}): ${i.note}`).join('\n')}`);

// Case studies: frontmatter facts plus the written body; imports, components and comments removed
const dir = src('content', 'projects');
const cases = fs.readdirSync(dir).filter((f) => f.endsWith('.mdx')).map((f) => {
  const raw = fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');
  const [, fm, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
  if (!fm) throw new Error(`No frontmatter in ${f}`);
  if (/^draft:\s*true/m.test(fm)) return null;
  const order = Number(fm.match(/^order:\s*(\d+)/m)?.[1] ?? 99);
  const keep = fm.split('\n').filter((l) => /^(title|kicker|note|role|org|period|summary|outcome|tags|metrics|links|  - )/.test(l)).join('\n');
  const text = body
    .replace(/^import .*$/gm, '')
    .replace(/<h2[^>]*>(.*?)<\/h2>/g, '## $1')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/<[A-Z][\s\S]*?\/>/g, '')
    .replace(/\n{3,}/g, '\n\n').trim();
  return { order, text: `## Case study: /work/${f.replace(/\.mdx$/, '')}\n${keep}\n\n${text}` };
}).filter(Boolean).sort((a, b) => a.order - b.order);
out.push(`# Case studies\n\n${cases.map((c) => c.text).join('\n\n')}`);

const text = out.join('\n\n') + '\n';
if (/<[A-Z]/.test(text)) throw new Error('A component tag survived in the chat context');
fs.writeFileSync(src('data', 'chat-context.txt'), text);
console.log(`chat context: ${cases.length} case studies, ${text.length} characters`);
