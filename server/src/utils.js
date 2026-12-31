import slugifyLib from 'slugify';
import { Post } from './models.js';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const slugify = (s) =>
  slugifyLib(String(s), { lower: true, strict: true }).slice(0, 80).replace(/-+$/, '') || 'post';

export async function uniqueSlug(base, ignoreId) {
  const root = slugify(base);
  for (let i = 1; ; i += 1) {
    const slug = i === 1 ? root : `${root}-${i}`;
    const clash = await Post.exists({ $or: [{ slug }, { oldSlugs: slug }], _id: { $ne: ignoreId ?? null } });
    if (!clash) return slug;
  }
}

export function parseYouTubeId(input = '') {
  const s = String(input).trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^(www|m|music)\./, '');
    let id = '';
    if (host === 'youtu.be') id = u.pathname.split('/')[1];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      id = u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1];
    }
    return /^[\w-]{11}$/.test(id || '') ? id : '';
  } catch {
    return '';
  }
}

export function parseInstagramUrl(input = '') {
  try {
    const u = new URL(String(input).trim());
    if (u.hostname.replace(/^www\./, '') !== 'instagram.com') return '';
    const m = u.pathname.match(/\/(p|reel|tv)\/([\w-]+)/);
    return m ? `https://www.instagram.com/${m[1]}/${m[2]}/` : '';
  } catch {
    return '';
  }
}

const STOP = new Set(
  'the a an and or for of to in on with is are be this that it its at by from your our you we my how what why new video kids toddler toffee watch subscribe more here will can has have their them they little ones one easy simple play guide'.split(' '),
);

const BASE_KEYWORDS = {
  rhymes: ['nursery rhymes for kids', 'baby songs', 'kids rhymes'],
  learning: ['learning videos for toddlers', 'preschool learning', 'kids education'],
  stories: ['stories for kids', 'moral stories', 'bedtime stories'],
  culture: ['indian culture for kids', 'festivals for kids'],
  devotional: ['devotional songs for kids', 'bhajan for children'],
  activities: ['activities for toddlers', 'kids crafts'],
  parents: ['parenting tips', 'screen time for toddlers'],
};

const clip = (s, n) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);
export const stripMarkdown = (s = '') =>
  s.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/https?:\/\/\S+/g, '').replace(/^\s*(?:[-+]|\d+\.)\s+/gm, '').replace(/[#>*_`~]/g, '').replace(/\s+/g, ' ').trim();

// Fills only the SEO/SMO fields the admin left empty.
export function fillSeo(post) {
  const plain = stripMarkdown(post.excerpt || post.body);
  if (!post.excerpt) post.excerpt = clip(plain || `${post.title} - fun learning from Toddler Toffee.`, 200);
  if (!post.seoTitle) post.seoTitle = clip(post.title, 60);
  if (!post.seoDescription) post.seoDescription = clip(plain || post.excerpt, 155);
  if (!post.keywords?.length) {
    const words = post.title.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [];
    post.keywords = [...new Set([...words.filter((w) => !STOP.has(w)), ...(BASE_KEYWORDS[post.category] || []), 'toddler toffee'])].slice(0, 12);
  }
  if (!post.hashtags?.length) {
    post.hashtags = [...new Set(['ToddlerToffee', 'KidsLearning', ...post.keywords.slice(0, 5).map((k) => k.split(' ').map((w) => w[0].toUpperCase() + w.slice(1)).join(''))])].slice(0, 8);
  }
  if (!post.imageAlt) post.imageAlt = post.title;
}
