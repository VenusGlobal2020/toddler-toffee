import { Component, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FaPlay, FaInstagram, FaBookOpen, FaChevronLeft, FaChevronRight } from 'react-icons/fa6';
import { formatDate } from '../lib';

export const Mascot = ({ pose = 'wave', className = '', alt = 'Toffee, the candy bear cub', ...rest }) => (
  <img src={`/mascot/${pose}.${pose === 'head' ? 'png' : 'webp'}`} alt={alt} className={className} draggable="false" {...rest} />
);

export const Loader = ({ label = 'Toffee is getting things ready…' }) => (
  <div role="status" className="flex min-h-[40vh] flex-col items-center justify-center gap-3 py-10">
    <Mascot pose="kiss" alt="" className="h-44 w-auto" />
    <div className="flex gap-2" aria-hidden="true">
      {['bg-berry', 'bg-sun', 'bg-leaf', 'bg-ocean'].map((c, i) => (
        <motion.span key={c} className={`size-3.5 rounded-full ${c}`} animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.12 }} />
      ))}
    </div>
    <p className="font-display text-xl">{label}</p>
  </div>
);

export const Empty = ({ title = 'Nothing here yet!', text = 'Toffee is busy making something new. Come back soon.', children }) => (
  <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto flex max-w-md flex-col items-center gap-3 py-12 text-center">
    <Mascot pose="point" className="h-52 w-auto animate-bob" />
    <h2 className="text-3xl">{title}</h2>
    <p className="text-lg">{text}</p>
    {children}
  </motion.div>
);

export const ErrorState = ({ error, retry }) => (
  <Empty title="Oopsie! Something slipped" text={error?.message}>
    {retry && <button className="btn btn-accent" onClick={retry}>Try again</button>}
  </Empty>
);

export class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    // A stale tab after a new deploy fails to load old chunks: reloading fixes it.
    return <ErrorState error={{ message: 'Please reload the page.' }} retry={() => window.location.reload()} />;
  }
}

export const Reveal = ({ children, className, delay = 0 }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ type: 'spring', bounce: 0.35, duration: 0.8, delay }}>
    {children}
  </motion.div>
);

export const Heading = ({ children, sub, to, linkLabel }) => (
  <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h2 className="title-pop text-4xl sm:text-5xl">{children}</h2>
      {sub && <p className="mt-2 max-w-xl text-lg">{sub}</p>}
    </div>
    {to && <Link to={to} className="btn btn-sm">{linkLabel}</Link>}
  </Reveal>
);

const TYPE = { video: FaPlay, short: FaPlay, instagram: FaInstagram, article: FaBookOpen };

export function PostCard({ post, index = 0 }) {
  const [broken, setBroken] = useState(false);
  const Icon = TYPE[post.type];
  return (
    <motion.article initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index, 8) * 0.06 }} whileHover={{ y: -6, rotate: index % 2 ? 0.8 : -0.8 }}>
      <Link to={`/post/${post.slug}`} className="card flex h-full flex-col overflow-hidden">
        <div className="relative aspect-video border-b-[3px] border-ink bg-sky-soft">
          {post.image && !broken ? (
            <img src={post.image} alt={post.imageAlt || post.title} loading="lazy" onError={() => setBroken(true)} className="size-full object-cover" />
          ) : (
            <Mascot pose={index % 2 ? 'wave' : 'point'} alt="" className="mx-auto h-full w-auto py-2" />
          )}
          <span className="absolute bottom-3 right-3 grid size-11 place-items-center rounded-full border-[3px] border-ink bg-sun"><Icon aria-hidden="true" /></span>
        </div>
        <div className="flex flex-1 flex-col gap-1 p-5">
          <p className="text-sm font-bold capitalize text-berry">{post.category}</p>
          <h3 className="line-clamp-2 text-2xl">{post.title}</h3>
          <p className="line-clamp-2">{post.excerpt}</p>
          <time className="mt-auto pt-2 text-sm opacity-70" dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </div>
      </Link>
    </motion.article>
  );
}

export const Grid = ({ children }) => <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;

export const Pager = ({ page, pages, onChange }) =>
  pages > 1 && (
    <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Pages">
      <button className="btn btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}><FaChevronLeft aria-hidden="true" /> Back</button>
      <span className="font-bold">{page} / {pages}</span>
      <button className="btn btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next <FaChevronRight aria-hidden="true" /></button>
    </nav>
  );

export function Particles({ theme }) {
  const bits = useMemo(
    () => (theme.particles.length ? Array.from({ length: window.innerWidth < 640 ? 14 : 28 }, (_, i) => ({
      left: (i * 37) % 100, delay: -(i * 1.7) % 14, duration: 9 + (i % 7) * 1.5, size: 8 + (i % 5) * 3,
      color: theme.particles[i % theme.particles.length], dx: `${(i % 2 ? 1 : -1) * (20 + (i % 5) * 15)}px`,
    })) : []),
    [theme],
  );
  const shapes = {
    circle: { borderRadius: '50%' },
    snow: { borderRadius: '50%', boxShadow: '0 0 6px #fff' },
    rect: { borderRadius: 2, transform: 'scaleY(.55)' },
    blob: { borderRadius: '40% 60% 55% 45%' },
    petal: { borderRadius: '80% 0 80% 0' },
    kite: { clipPath: 'polygon(50% 0,100% 40%,50% 100%,0 40%)' },
    star: { clipPath: 'polygon(50% 0,62% 35%,98% 35%,69% 57%,80% 92%,50% 71%,20% 92%,31% 57%,2% 35%,38% 35%)' },
    heart: { clipPath: 'polygon(50% 100%,5% 50%,5% 20%,28% 5%,50% 24%,72% 5%,95% 20%,95% 50%)' },
    balloon: { borderRadius: '50% 50% 48% 48%', height: '1.3em', width: '1em' },
  };
  return (
    <div className="particles pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      {bits.map((b, i) => (
        <span key={i} style={{ position: 'absolute', left: `${b.left}%`, top: 0, fontSize: b.size, '--dx': b.dx, animation: `fall ${b.duration}s linear ${b.delay}s infinite` }}>
          <span style={{ display: 'block', width: b.size, height: b.size, background: b.color, ...shapes[theme.shape] }} />
        </span>
      ))}
    </div>
  );
}
