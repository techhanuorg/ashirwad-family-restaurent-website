import { build } from 'esbuild';
import { pathToFileURL } from 'node:url';
import { readFile, writeFile, mkdir, unlink } from 'node:fs/promises';
import { resolve } from 'node:path';

const rawUrl = (process.env.SITE_URL || await readFile('site-url.txt', 'utf8')).trim();
let siteUrl = '';
if (rawUrl) {
  const parsed = new URL(rawUrl);
  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new Error('SITE_URL must be the website origin, such as https://example.com');
  }
  siteUrl = parsed.origin;
}


const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const template = await readFile('dist/index.html', 'utf8');
const entry = resolve('node_modules/.aashirwad-prerender.mjs');
await build({
  entryPoints: ['src/entry-server.tsx'],
  outfile: entry,
  bundle: true,
  platform: 'node',
  format: 'esm',
  packages: 'external',
  jsx: 'automatic',
  define: { 'import.meta.env': '{}' },
  loader: { '.css': 'empty' },
});
try {
  const { renderPage, pages, restaurantSchema } = await import(pathToFileURL(entry).href);
  for (const [path, title, description] of pages) {
    const markup = renderPage(path);
    const canonical = siteUrl ? `${siteUrl}${path}` : '';
    const schema = path === '/' ? restaurantSchema(siteUrl) : null;
    const extra = [
      `<meta property="og:type" content="website" />`,
      `<meta property="og:title" content="${escape(title)}" />`,
      `<meta property="og:description" content="${escape(description)}" />`,
      ...(canonical ? [
        `<link rel="canonical" href="${escape(canonical)}" />`,
        `<meta property="og:url" content="${escape(canonical)}" />`,
        `<meta property="og:image" content="${escape(siteUrl)}/restaurant/hero.webp" />`,
      ] : []),
      ...(schema ? [`<script id="restaurant-schema" type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`] : []),
    ].join('\n');
    const html = template
      .replace(/<title>.*?<\/title>/s, `<title>${escape(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${escape(description)}" />`)
      .replace('</head>', `${extra}\n</head>`)
      .replace('<div id="root"></div>', `<div id="root" data-prerender="${escape(path)}">${markup}</div>`);
    const dir = resolve('dist', path === '/' ? '.' : path.slice(1));
    await mkdir(dir, { recursive: true });
    await writeFile(resolve(dir, 'index.html'), html);
  }
  if (siteUrl) {
    const urls = pages.slice(0, 4).map(([path]) => `  <url><loc>${escape(siteUrl + path)}</loc></url>`).join('\n');
    await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
    await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
  } else {
    console.log('Set SITE_URL or site-url.txt to generate canonical URLs and sitemap.xml.');
  }
  console.log(`Pre-rendered ${pages.length} pages.`);
} finally {
  await unlink(entry);
}
