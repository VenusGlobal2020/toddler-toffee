import { XMLParser } from 'fast-xml-parser';
import { config } from './config.js';
import { Post, IgnoredVideo, Setting } from './models.js';
import { uniqueSlug, fillSeo, HttpError } from './utils.js';

export const thumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export async function videoInfo(id) {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!res?.ok) throw new HttpError(422, 'YouTube could not find that video. Is it public and embeddable?');
  const data = await res.json();
  return { youtubeId: id, title: data.title, image: thumb(id) };
}

export function parseFeed(xml) {
  const feed = new XMLParser({ ignoreAttributes: false, parseTagValue: false }).parse(xml)?.feed;
  return [feed?.entry ?? []].flat().map((e) => ({
    youtubeId: e['yt:videoId'],
    title: String(e.title ?? '').slice(0, 150),
    body: String(e['media:group']?.['media:description'] ?? '').slice(0, 5000),
    publishedAt: new Date(e.published),
    isShort: String(e.link?.['@_href'] ?? '').includes('/shorts/'),
  })).filter((v) => v.youtubeId && v.title);
}

// Uses the public channel feed (latest ~15 uploads). No API key needed.
export async function syncYouTube() {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${config.youtubeChannelId}`, {
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);
  if (!res?.ok) throw new HttpError(502, 'Could not reach the YouTube feed. Try again in a few minutes.');
  const videos = parseFeed(await res.text());
  const ids = videos.map((v) => v.youtubeId);
  const [have, ignored] = await Promise.all([
    Post.find({ youtubeId: { $in: ids } }).distinct('youtubeId'),
    IgnoredVideo.find({ youtubeId: { $in: ids } }).distinct('youtubeId'),
  ]);
  const skip = new Set([...have, ...ignored]);
  let added = 0;
  for (const v of videos) {
    if (skip.has(v.youtubeId)) continue;
    const post = new Post({
      type: v.isShort ? 'short' : 'video',
      category: /rhyme|song|poem/i.test(v.title) ? 'rhymes' : /story|kahani/i.test(v.title) ? 'stories' : /bhajan|aarti|mantra|chalisa/i.test(v.title) ? 'devotional' : 'learning',
      title: v.title,
      slug: await uniqueSlug(v.title),
      body: v.body,
      youtubeId: v.youtubeId,
      image: thumb(v.youtubeId),
      status: 'published',
      publishedAt: v.publishedAt,
      notify: true, // older uploads are skipped by the dispatcher
    });
    fillSeo(post);
    await post.save().then(() => { added += 1; }).catch((e) => { if (e.code !== 11000) throw e; });
  }
  await Setting.updateOne({ key: 'lastYoutubeSync' }, { value: new Date() }, { upsert: true });
  return { added, checked: videos.length };
}