import test from 'node:test';
import assert from 'node:assert/strict';
import { parseYouTubeId, parseInstagramUrl, slugify, fillSeo } from '../src/utils.js';
import { parseFeed } from '../src/youtube.js';

test('YouTube links', () => {
  for (const url of ['https://youtu.be/dQw4w9WgXcQ?si=x', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3', 'https://youtube.com/shorts/dQw4w9WgXcQ', 'dQw4w9WgXcQ']) assert.equal(parseYouTubeId(url), 'dQw4w9WgXcQ');
  for (const bad of ['', 'https://evil.com/watch?v=dQw4w9WgXcQ', 'https://youtube.com/@toddlertoffee', 'javascript:alert(1)']) assert.equal(parseYouTubeId(bad), '');
});

test('Instagram links', () => {
  assert.equal(parseInstagramUrl('https://www.instagram.com/reel/AbC_12-x/?igsh=1'), 'https://www.instagram.com/reel/AbC_12-x/');
  assert.equal(parseInstagramUrl('https://instagram.com.evil.com/p/abc/'), '');
});

test('slugs and automatic SEO', () => {
  assert.equal(slugify('Hello, Toffee! 123'), 'hello-toffee-123');
  assert.equal(slugify('!!!'), 'post');
  const post = { title: 'Counting Ducks Song for Little Ones', category: 'rhymes', body: 'x '.repeat(400), excerpt: '', seoTitle: '', seoDescription: '', keywords: [], hashtags: [], imageAlt: '' };
  fillSeo(post);
  assert.ok(post.seoDescription.length <= 155 && post.excerpt.length <= 300);
  assert.ok(post.keywords.includes('counting') && post.hashtags.includes('ToddlerToffee'));
});

test('YouTube feed, including a single entry', () => {
  const xml = `<feed><entry><yt:videoId>dQw4w9WgXcQ</yt:videoId><title>1 &amp; 2 Song</title><link rel="alternate" href="https://www.youtube.com/shorts/dQw4w9WgXcQ"/><published>2026-01-01T00:00:00+00:00</published><media:group><media:description>Sing</media:description></media:group></entry></feed>`;
  const [v] = parseFeed(xml);
  assert.equal(v.title, '1 & 2 Song');
  assert.equal(v.isShort, true);
  assert.deepEqual(parseFeed('<feed></feed>'), []);
});
