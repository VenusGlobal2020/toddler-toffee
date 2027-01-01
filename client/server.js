// Website server: serves the built React app and gives every URL its own title, social tags,
// structured data and readable content, so Google and WhatsApp/Facebook previews work.
import 'dotenv/config';
import express from 'express';
import compression from 'compression';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, GAME_INFO, DEFAULT_KEYWORDS, SITE_NAME } from './src/seo-data.js';
import { STATIC_TEXT } from './src/static-text.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(dir, 'dist');
const env = process.env;
const PORT = env.PORT || 3000;
const SITE = (env.VITE_SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const API = (env.API_INTERNAL_URL || env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
const ADS = /^ca-pub-\d{10,20}$/.test(env.ADSENSE_CLIENT || '') ? env.ADSENSE_CLIENT : '';
const YOUTUBE = env.VITE_YOUTUBE_URL || 'https://youtube.com/@toddlertoffee';
const template = await readFile(path.join(dist, 'index.html'), 'utf8');

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const cache = new Map();
async function get(p, ttl = 60_000) {
  const hit = cache.get(p);
  if (hit && Date.now() - hit.at < ttl) return hit.value;
  try {
    const res = await fetch(`${API}/api${p}`, { signal: AbortSignal.timeout(5000) });
    const value = { status: res.status, data: res.ok ? await res.json() : null };
    if (res.ok || res.status === 404) {
      if (cache.size > 500) cache.clear();
      cache.set(p, { at: Date.now(), value });
    }
    return value;
  } catch {
    return hit?.value || { status: 503, data: null };
  }
}

const org = { '@context': 'https://schema.org', '@type': 'Organization', name: SITE_NAME, url: SITE, logo: `${SITE}/icons/icon-512.png`, sameAs: [YOUTUBE, env.VITE_INSTAGRAM_URL].filter(Boolean) };
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + url })) });
const links = (items) => `<ul>${items.map((p) => `<li><a href="/post/${esc(p.slug)}">${esc(p.title)}</a> ${esc(p.excerpt)}</li>`).join('')}</ul>`;
const nav = `<nav>${['/', '/videos', '/games', '/blog', '/instagram', '/about', '/contact', '/privacy', '/terms'].map((u) => `<a href="${u}">${esc(PAGES[u][0].split('|')[0])}</a> `).join('')}</nav>`;

async function describe(url) {
  if (PAGES[url]) {
    const [title, description] = PAGES[url];
    const meta = { title, description, jsonLd: [org], html: `<h1>${esc(title.split('|')[0])}</h1><p>${esc(description)}</p>` };
    if (url === '/') meta.jsonLd.push({ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: SITE });
    else meta.jsonLd.push(crumbs([['Home', '/'], [title.split('|')[0].trim(), url]]));
    const type = { '/': '', '/videos': 'video,short', '/blog': 'article', '/instagram': 'instagram' }[url];
    if (type !== undefined) {
      const { data } = await get(`/posts?limit=24&type=${type}`);
      if (data) meta.html += links(data.items);
    }
    if (url === '/games') meta.html += `<ul>${Object.entries(GAME_INFO).map(([s, [n, d]]) => `<li><a href="/games/${s}">${n}</a> ${d}</li>`).join('')}</ul>`;
    if (STATIC_TEXT[url]) meta.html += STATIC_TEXT[url].blocks.map(([h, p]) => `<h2>${esc(h)}</h2><p>${esc(p)}</p>`).join('');
    return meta;
  }
  let m = url.match(/^\/games\/([\w-]+)$/);
  if (m && Object.hasOwn(GAME_INFO, m[1])) {
    const [name, blurb, skill] = GAME_INFO[m[1]];
    return {
      title: `${name} - Free ${skill} Game for Kids | ${SITE_NAME}`,
      description: `${blurb} A free online ${skill.toLowerCase()} game for toddlers. No download needed.`,
      jsonLd: [{ '@context': 'https://schema.org', '@type': ['VideoGame', 'WebApplication'], name, description: blurb, url: SITE + url, applicationCategory: 'GameApplication', operatingSystem: 'Any', isAccessibleForFree: true, image: `${SITE}/og-default.jpg`, offers: { '@type': 'Offer', price: 0, priceCurrency: 'INR' } }, crumbs([['Home', '/'], ['Games', '/games'], [name, url]])],
      html: `<h1>${name}</h1><p>${blurb}</p>`,
    };
  }
  m = url.match(/^\/post\/([a-z0-9-]+)$/);
  if (m) {
    const { status, data } = await get(`/posts/${m[1]}`);
    if (status === 404) return null;
    if (!data) return { unavailable: true };
    const p = data.post;
    if (p.slug !== m[1]) return { redirect: `/post/${p.slug}` };
    const image = p.image || `${SITE}/og-default.jpg`;
    const base = { '@context': 'https://schema.org', description: p.seoDescription, keywords: p.keywords.join(', ') };
    const main = p.youtubeId
      ? { ...base, '@type': 'VideoObject', name: p.title, thumbnailUrl: [image], uploadDate: p.publishedAt, embedUrl: `https://www.youtube-nocookie.com/embed/${p.youtubeId}`, isFamilyFriendly: true }
      : { ...base, '@type': 'BlogPosting', headline: p.title, image: [image], datePublished: p.publishedAt, dateModified: p.updatedAt, author: org, publisher: org, mainEntityOfPage: SITE + url };
    return {
      title: `${p.seoTitle || p.title} | ${SITE_NAME}`,
      description: p.seoDescription,
      keywords: p.keywords.join(', '),
      image,
      type: p.youtubeId ? 'video.other' : 'article',
      jsonLd: [main, crumbs([['Home', '/'], [p.title, url]])],
      html: `<article><h1>${esc(p.title)}</h1><p>${esc(p.excerpt)}</p><p style="white-space:pre-line">${esc(p.body)}</p></article>${links(data.related)}`,
    };
  }
  return null;
}

function render(url, meta) {
  const image = meta.image || `${SITE}/og-default.jpg`;
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}">`,
    `<meta name="keywords" content="${esc(meta.keywords || DEFAULT_KEYWORDS)}">`,
    `<meta name="robots" content="${meta.noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large'}">`,
    meta.noindex ? '' : `<link rel="canonical" href="${esc(SITE + url)}">`,
    `<link rel="alternate" type="application/rss+xml" title="${SITE_NAME}" href="/rss.xml">`,
    ...Object.entries({ title: meta.title, description: meta.description, url: SITE + url, image, type: meta.type || 'website', site_name: SITE_NAME, locale: 'en_IN' }).map(([k, v]) => `<meta property="og:${k}" content="${esc(v)}">`),
    ...Object.entries({ card: 'summary_large_image', title: meta.title, description: meta.description, image }).map(([k, v]) => `<meta name="twitter:${k}" content="${esc(v)}">`),
    env.GOOGLE_SITE_VERIFICATION ? `<meta name="google-site-verification" content="${esc(env.GOOGLE_SITE_VERIFICATION)}">` : '',
    // Ads: non-personalised only, and never on game or admin screens (kids tap by accident).
    ADS && !meta.noindex && !url.startsWith('/games/') ? `<meta name="google-adsense-account" content="${ADS}"><script>(window.adsbygoogle=window.adsbygoogle||[]).requestNonPersonalizedAds=1;</script><script async data-tag-for-child-directed-treatment="1" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS}" crossorigin="anonymous"></script>` : '',
    ...(meta.jsonLd || []).map(ld),
  ].join('\n    ');
  return template
    .replace(/<!--seo-->[\s\S]*<!--\/seo-->/, () => tags)
    .replace('<!--content-->', () => (meta.html ? `<p style="text-align:center;padding:25vh 0"><img src="/mascot/kiss-still.webp" alt="Loading" width="150"></p><div class="wrap prose-kids">${meta.html}${nav}</div>` : ''));
}

const app = express();
app.disable('x-powered-by');
app.use(compression());
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' });
  if (req.secure || req.get('x-forwarded-proto') === 'https') res.set('Strict-Transport-Security', 'max-age=31536000');
  next();
});

app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE}/sitemap.xml\n`));
app.get('/ads.txt', (req, res) => (ADS ? res.type('text/plain').send(`google.com, ${ADS.replace('ca-', '')}, DIRECT, f08c47fec0942fa0\n`) : res.sendStatus(404)));

app.get('/sitemap.xml', async (req, res) => {
  const { data } = await get('/sitemap', 10 * 60_000);
  if (!data) return res.sendStatus(503);
  const fixed = [...Object.keys(PAGES), ...Object.keys(GAME_INFO).map((s) => `/games/${s}`)].map((u) => `<url><loc>${esc(SITE + u)}</loc></url>`);
  const posts = data.posts.map((p) => `<url><loc>${esc(`${SITE}/post/${p.slug}`)}</loc><lastmod>${new Date(p.updatedAt).toISOString()}</lastmod>${p.image ? `<image:image><image:loc>${esc(p.image)}</image:loc></image:image>` : ''}${p.youtubeId ? `<video:video><video:thumbnail_loc>${esc(p.image)}</video:thumbnail_loc><video:title>${esc(p.title)}</video:title><video:description>${esc(p.excerpt || p.title)}</video:description><video:player_loc>https://www.youtube.com/embed/${p.youtubeId}</video:player_loc><video:publication_date>${new Date(p.publishedAt).toISOString()}</video:publication_date><video:family_friendly>yes</video:family_friendly></video:video>` : ''}</url>`);
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">${[...fixed, ...posts].join('')}</urlset>`);
});

app.get('/rss.xml', async (req, res) => {
  const { data } = await get('/sitemap', 10 * 60_000);
  if (!data) return res.sendStatus(503);
  const items = data.posts.slice(0, 30).map((p) => `<item><title>${esc(p.title)}</title><link>${SITE}/post/${p.slug}</link><guid>${SITE}/post/${p.slug}</guid><description>${esc(p.excerpt)}</description><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate></item>`);
  res.type('application/rss+xml').send(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${SITE_NAME}</title><link>${SITE}</link><description>${esc(PAGES['/'][1])}</description>${items.join('')}</channel></rss>`);
});

app.get('/firebase-messaging-sw.js', (req, res) => res.set('Cache-Control', 'no-cache').sendFile(path.join(dist, 'firebase-messaging-sw.js')));
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
app.use(express.static(dist, { index: false, maxAge: '7d', redirect: false }));

app.use(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) return res.sendStatus(405);
  if (req.path.length > 1 && req.path.endsWith('/')) {
    const clean = req.path.replace(/\/+$/, '').replace(/^\/+/, '/') || '/';
    return res.redirect(301, clean + req.url.slice(req.path.length));
  }
  if (req.path === '/admin' || req.path.startsWith('/admin/')) return res.send(render(req.path, { title: 'Studio', description: '', noindex: true }));
  const meta = await describe(req.path);
  if (meta?.redirect) return res.redirect(301, meta.redirect);
  // 503 (not 404) when the API is down, so Google does not drop pages.
  if (meta?.unavailable) return res.status(503).set('Retry-After', '120').send(render(req.path, { title: SITE_NAME, description: PAGES['/'][1] }));
  if (!meta) return res.status(404).send(render(req.path, { title: `Page not found | ${SITE_NAME}`, description: 'Page not found', noindex: true }));
  res.send(render(req.path, meta));
});

app.listen(PORT, () => console.log(`Website on ${SITE} (port ${PORT})`));