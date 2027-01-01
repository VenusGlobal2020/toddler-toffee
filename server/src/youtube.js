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

const get = (url) => fetch(url, { signal: AbortSignal.timeout(10000) }).catch(() => null);

// Official YouTube Data API. Needs YOUTUBE_API_KEY (free); costs 1 to 2 quota units per run.
async function fromApi() {
  const id = config.youtubeChannelId.slice(2);
  const list = async (playlistId) => {
    const res = await get(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=15&playlistId=${playlistId}&key=${config.youtubeApiKey}`);
    if (!res?.ok) throw new Error(`YouTube API answered ${res?.status ?? 'nothing'}`);
    return (await res.json()).items ?? [];
  };
  const uploads = await list(`UU${id}`);
  // The channel's Shorts playlist. If it is unavailable, everything is treated as a normal video.
  const shorts = new Set((await list(`UUSH${id}`).catch(() => [])).map((i) => i.contentDetails.videoId));
  return uploads
    .filter((i) => i.contentDetails.videoPublishedAt) // private and deleted videos have no date
    .map((i) => ({
      youtubeId: i.contentDetails.videoId,
      title: String(i.snippet.title).slice(0, 150),
      body: String(i.snippet.description ?? '').slice(0, 5000),
      publishedAt: new Date(i.contentDetails.videoPublishedAt),
      isShort: shorts.has(i.contentDetails.videoId),
    }));
}

// Public feeds, no key needed. YouTube's feed fails now and then, so two addresses are tried twice.
async function fromFeed() {
  const id = config.youtubeChannelId;
  let status = 'no answer';
  for (let attempt = 0; attempt < 2; attempt += 1) {
    for (const query of [`channel_id=${id}`, `playlist_id=UU${id.slice(2)}`]) {
      const res = await get(`https://www.youtube.com/feeds/videos.xml?${query}`);
      if (res?.ok) return parseFeed(await res.text());
      status = res?.status ?? status;
    }
    if (!attempt) await new Promise((r) => setTimeout(r, 1500));
  }
  throw new HttpError(502, `YouTube's public feed is not responding (${status}). Add YOUTUBE_API_KEY on the server for a reliable import.`);
}

export async function syncYouTube() {
  let videos;
  if (config.youtubeApiKey) {
    videos = await fromApi().catch((e) => { console.warn(`${e.message}; trying the public feed.`); return null; });
  }
  videos ??= await fromFeed();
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