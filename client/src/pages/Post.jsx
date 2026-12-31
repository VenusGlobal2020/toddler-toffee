import { useEffect, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import Markdown from 'react-markdown';
import toast from 'react-hot-toast';
import { FaWhatsapp, FaFacebookF, FaXTwitter, FaLink, FaPlay, FaShareNodes } from 'react-icons/fa6';
import { api, useFetch, useSeo, SITE, formatDate } from '../lib';
import { ExternalLink } from '../components/Layout';
import { Loader, ErrorState, PostCard, Grid, Heading, Mascot } from '../components/ui';
import NotFound from './NotFound';

function Video({ post }) {
  const [play, setPlay] = useState(false);
  const short = post.type === 'short';
  return (
    <div className={`card overflow-hidden !bg-black ${short ? 'mx-auto aspect-[9/16] max-w-sm' : 'aspect-video'}`}>
      {play ? (
        <iframe className="size-full" src={`https://www.youtube-nocookie.com/embed/${post.youtubeId}?autoplay=1&rel=0`} title={post.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <button className="group relative size-full cursor-pointer" onClick={() => setPlay(true)} aria-label={`Play ${post.title}`}>
          <img src={post.image} alt={post.imageAlt} className="size-full object-cover" />
          <span className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white bg-accent text-3xl text-white transition group-hover:scale-125"><FaPlay /></span>
        </button>
      )}
    </div>
  );
}

function Share({ post }) {
  const url = `${SITE}/post/${post.slug}`;
  const text = `${post.title} ${post.hashtags.map((h) => `#${h}`).join(' ')}`;
  const e = encodeURIComponent;
  const copy = () => navigator.clipboard?.writeText(url).then(() => toast.success('Link copied!'), () => toast.error('Could not copy'));
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <span className="font-display text-xl">Share the fun:</span>
      {[[FaWhatsapp, 'WhatsApp', `https://wa.me/?text=${e(`${text} ${url}`)}`], [FaFacebookF, 'Facebook', `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`], [FaXTwitter, 'X', `https://twitter.com/intent/tweet?text=${e(text)}&url=${e(url)}`]].map(([Icon, label, href]) => (
        <ExternalLink key={label} href={href} label={`Share on ${label}`} className="btn btn-sm !px-3"><Icon /></ExternalLink>
      ))}
      <button className="btn btn-sm !px-3" onClick={copy} aria-label="Copy link"><FaLink /></button>
      {navigator.share && <button className="btn btn-sm !px-3" onClick={() => navigator.share({ title: post.title, text, url }).catch(() => {})} aria-label="More share options"><FaShareNodes /></button>}
    </div>
  );
}

export default function PostPage() {
  const { slug } = useParams();
  const { data, loading, error, reload } = useFetch(`/posts/${encodeURIComponent(slug)}`);
  const post = data?.post;
  useSeo(post ? { title: `${post.seoTitle || post.title} | Toddler Toffee`, description: post.seoDescription, keywords: post.keywords.join(', '), image: post.image, path: `/post/${post.slug}` } : error?.status === 404 ? { title: 'Page not found | Toddler Toffee', noindex: true } : {});
  useEffect(() => { if (post?.slug === slug) api(`/posts/${slug}/view`, { method: 'POST' }).catch(() => {}); }, [post?.slug, slug]);

  if (error?.status === 404) return <NotFound />;
  if (error) return <ErrorState error={error} retry={reload} />;
  if (loading || !post) return <Loader />;
  if (post.slug !== slug) return <Navigate replace to={`/post/${post.slug}`} />;

  return (
    <article className="wrap mt-8 max-w-3xl">
      <nav className="mb-3 text-sm font-bold" aria-label="Breadcrumb"><Link to="/">Home</Link> / <Link to={post.type === 'article' ? '/blog' : post.type === 'instagram' ? '/instagram' : '/videos'}>{post.type === 'article' ? 'Ideas' : post.type === 'instagram' ? 'Instagram' : 'Videos'}</Link></nav>
      <h1 className="text-4xl sm:text-5xl">{post.title}</h1>
      <p className="mb-6 mt-2 flex items-center gap-2"><Mascot pose="head" alt="" className="size-9" /> <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> · <span className="capitalize">{post.category}</span></p>
      {post.youtubeId && <Video post={post} />}
      {post.type === 'instagram' && (
        <div className="card mx-auto max-w-md overflow-hidden">
          <iframe src={`${post.instagramUrl}embed`} title={post.title} className="h-[640px] w-full" loading="lazy" scrolling="no" />
        </div>
      )}
      {!post.youtubeId && post.type !== 'instagram' && post.image && <img src={post.image} alt={post.imageAlt} className="card w-full" />}
      <div className={`prose-kids mt-8 break-words ${post.youtubeId ? 'whitespace-pre-line' : ''}`}>
        <Markdown components={{ a: ({ href, children }) => <ExternalLink href={href}>{children}</ExternalLink>, img: ({ src, alt }) => <img src={src} alt={alt || ''} className="card w-full" loading="lazy" /> }}>{post.body}</Markdown>
      </div>
      {post.hashtags.length > 0 && <p className="mt-6 flex flex-wrap gap-2">{post.hashtags.map((h) => <span key={h} className="rounded-full bg-sky-soft px-3 py-1 text-sm font-bold">#{h}</span>)}</p>}
      <Share post={post} />
      {data.related.length > 0 && (<div className="mt-16"><Heading>You may also like</Heading><Grid>{data.related.map((p, i) => <PostCard key={p._id} post={p} index={i} />)}</Grid></div>)}
    </article>
  );
}
