/**
 * Migrasi satu-arah data/studies.json -> content/studies/<slug>.mdx (Fase 5a).
 *
 *   node scripts/gen-studies-mdx.mjs          # konversi awal (butuh data/studies.json)
 *   node scripts/gen-studies-mdx.mjs --verify # validasi MDX (jalan TANPA sumber JSON)
 *
 * Frontmatter = entry JSON lama persis (JSON valid = subset YAML valid,
 * jadi loader cukup JSON.parse tanpa dep YAML). Body = artikel markdown
 * dari string yang sama (informatif; lihat ponytail di lib/case-studies.ts).
 *
 * Setelah migrasi, sumber penulis = berkas MDX itu sendiri; skrip ini hanya
 * validator (pola baca frontmatter diduplikasi di lib/case-studies.ts dan
 * di bawah — ponytail: satukan saat ada parser MDX sungguhan).
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const outDir = join(root, 'content', 'studies');
const legacySrc = join(root, 'data', 'studies.json');

const md = (s) => s; // teks studi sudah final — emitter tidak mengubah isi

function bodyOf(c) {
  const approach = c.approach.map((a) => `### ${md(a.title)}\n\n${md(a.text)}`).join('\n\n');
  const en = c.en
    ? `\n\n---\n\n# English version\n\n*${md(c.en.tagline)}*\n\n## Problem\n\n${md(c.en.problem)}\n\n## Approach\n\n${c.en.approach.map((a) => `### ${md(a.title)}\n\n${md(a.text)}`).join('\n\n')}\n\n## Outcome\n\n${md(c.en.outcome)}\n`
    : '';
  return `# ${md(c.title)}\n\n*${md(c.tagline)}*\n\n## Masalah\n\n${md(c.problem)}\n\n## Pendekatan\n\n${approach}\n\n## Hasil\n\n${md(c.outcome)}\n${en}`;
}

function readMdx() {
  return readdirSync(outDir)
    .filter((f) => f.endsWith('.mdx'))
    .sort()
    .map((f) => {
      const raw = readFileSync(join(outDir, f), 'utf8');
      const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
      if (!m) throw new Error(`${f}: frontmatter tidak ditemukan`);
      return { file: f, study: JSON.parse(m[1]) };
    });
}

const REQUIRED = ['slug', 'title', 'tagline', 'kind', 'year', 'repo', 'stack', 'metrics', 'problem', 'approach', 'outcome', 'accent'];

function validate(seen) {
  if (!seen.length) throw new Error('content/studies kosong');
  const slugs = seen.map(({ study }) => study.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error('slug duplikat');
  for (const { file, study } of seen) {
    for (const k of REQUIRED) {
      if (study[k] === undefined || study[k] === null || study[k] === '') {
        throw new Error(`${file}: field wajib kosong: ${k}`);
      }
    }
    if (!file.endsWith(`${study.slug}.mdx`)) throw new Error(`${file}: nama file vs slug mismatch`);
    if (study.en) {
      for (const k of ['tagline', 'problem', 'approach', 'outcome']) {
        if (!study.en[k]) throw new Error(`${file}: en.${k} kosong`);
      }
    }
  }
  console.log(`\nMDX OK: ${seen.length} studi — ${slugs.join(', ')}`);
}

if (process.argv.includes('--verify')) {
  const seen = readMdx();
  if (existsSync(legacySrc)) {
    const entries = JSON.parse(readFileSync(legacySrc, 'utf8'));
    const a = JSON.stringify([...entries].sort((x, y) => x.slug.localeCompare(y.slug)));
    const b = JSON.stringify(seen.map(({ study }) => study).sort((x, y) => x.slug.localeCompare(y.slug)));
    if (a !== b) throw new Error('round-trip MISMATCH: MDX != studies.json');
    console.log(`round-trip OK: ${seen.length} studi identik`);
  }
  validate(seen);
} else {
  if (!existsSync(legacySrc)) {
    throw new Error('data/studies.json sudah dihapus — edit content/studies/*.mdx langsung, lalu --verify');
  }
  const entries = JSON.parse(readFileSync(legacySrc, 'utf8'));
  mkdirSync(outDir, { recursive: true });
  entries.forEach((c, i) => {
    const front = JSON.stringify(c, null, 2);
    const name = `${String(i + 1).padStart(2, '0')}-${c.slug}.mdx`;
    writeFileSync(join(outDir, name), `---\n${front}\n---\n\n${bodyOf(c)}\n`);
    console.log(`✔ content/studies/${name}`);
  });
}
