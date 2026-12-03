/**
 * Checks that dist/ is a self-contained static site (SPEC §9 step 7):
 * - every asset referenced from index.html and the CSS is relative and exists, so the site works
 *   from any S3 bucket or key prefix (e.g. https://bucket.s3-website…/ho-ho-hopeless/);
 * - nothing is loaded from another host, so it works offline.
 * Runs automatically after `npm run build`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const errors: string[] = [];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function checkRef(ref: string, fromFile: string) {
  const where = relative(dist, fromFile);
  if (/^(data:|#|mailto:)/.test(ref)) return;
  if (/^(https?:)?\/\//.test(ref)) {
    errors.push(`${where}: loads from another host: ${ref}`);
    return;
  }
  if (ref.startsWith('/')) {
    errors.push(`${where}: absolute path breaks under an S3 key prefix: ${ref}`);
    return;
  }
  const target = join(dirname(fromFile), ref.split(/[?#]/)[0]!);
  if (!existsSync(target)) errors.push(`${where}: missing file: ${ref}`);
}

const indexPath = join(dist, 'index.html');
if (!existsSync(indexPath)) {
  console.error('✗ dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

const html = readFileSync(indexPath, 'utf8');
// rel="canonical" is metadata (never fetched by the page), so it may and should be absolute.
const loadable = html.replace(/<link\s+rel="canonical"[^>]*>/g, '');
for (const [, ref] of loadable.matchAll(/\s(?:src|href)="([^"]+)"/g)) checkRef(ref!, indexPath);

// Link previews: crawlers need absolute URLs, and the image must actually ship.
if (html.includes('%VITE_')) errors.push('index.html: unreplaced %VITE_…% placeholder (is VITE_SITE_URL set?)');
for (const [, property, url] of html.matchAll(/<meta\s+(?:property|name)="(og:image|twitter:image|og:url)"\s+content="([^"]*)"/g)) {
  if (!/^https:\/\//.test(url!)) {
    errors.push(`index.html: ${property} must be an absolute https URL, got "${url}"`);
  } else if (property !== 'og:url') {
    const file = new URL(url!).pathname.split('/').pop()!;
    if (!existsSync(join(dist, file))) errors.push(`index.html: ${property} points to ${file}, which is not in dist/`);
  }
}
if (!/property="og:image"/.test(html)) errors.push('index.html: missing og:image');

const files = walk(dist);
for (const file of files.filter((f) => f.endsWith('.css'))) {
  const css = readFileSync(file, 'utf8');
  for (const [, , ref] of css.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) checkRef(ref!, file);
  if (/@import\s+(url\()?['"]?https?:/.test(css)) errors.push(`${relative(dist, file)}: imports remote CSS`);
}

for (const file of files.filter((f) => f.endsWith('.js'))) {
  const js = readFileSync(file, 'utf8');
  if (/["'`]\/assets\//.test(js)) errors.push(`${relative(dist, file)}: references /assets/ absolutely`);
}

if (errors.length > 0) {
  for (const error of errors) console.error(`✗ ${error}`);
  process.exit(1);
}

const bytes = files.reduce((sum, f) => sum + statSync(f).size, 0);
console.log(`✓ dist/ is self-contained: ${files.length} files, ${(bytes / 1024).toFixed(1)} KiB, relative paths only.`);
