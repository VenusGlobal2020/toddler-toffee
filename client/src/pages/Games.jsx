import { lazy, Suspense, useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { FaArrowLeft, FaExpand, FaRotateRight, FaCandyCane, FaClone, FaShapes, FaPalette, FaArrowUp19, FaFont, FaMusic, FaPaintbrush, FaEyeSlash, FaCircle } from 'react-icons/fa6';
import { api, useFetch, useSeo } from '../lib';
import { GAME_INFO, PAGES } from '../seo-data';
import { GAMES } from '../games/catalog';
import { Loader, Empty, Heading, Mascot, ErrorBoundary } from '../components/ui';
import NotFound from './NotFound';

const LOOK = {
  'balloon-pop': [FaCircle, '#ff6fa5'], 'toffee-catch': [FaCandyCane, '#ff8a3d'], 'memory-match': [FaClone, '#7c5cff'],
  'shape-match': [FaShapes, '#17a2b8'], 'colour-hunt': [FaPalette, '#e8467c'], 'count-with-toffee': [FaArrowUp19, '#2bb673'],
  'abc-match': [FaFont, '#2f7de1'], 'rainbow-piano': [FaMusic, '#b84ad9'], 'magic-paint': [FaPaintbrush, '#f4a100'], 'peekaboo-toffee': [FaEyeSlash, '#6a8d2f'],
};

export function GameTiles({ limit }) {
  const { data } = useFetch('/games');
  // If the API is down, the games still work.
  const list = (data || Object.keys(GAME_INFO).map((slug) => ({ slug, enabled: true })))
    .filter((g) => g.enabled && GAME_INFO[g.slug])
    .sort((a, b) => Number(b.featured || 0) - Number(a.featured || 0))
    .slice(0, limit);
  if (!list.length) return <Empty title="Playground is resting" text="Games will be back soon." />;
  return (
    <ul className="grid grid-cols-2 gap-5 lg:grid-cols-3">
      {list.map(({ slug }, i) => {
        const [Icon, color] = LOOK[slug];
        const [name, blurb, skill] = GAME_INFO[slug];
        return (
          <motion.li key={slug} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', bounce: 0.4, delay: (i % 3) * 0.08 }} whileHover={{ y: -8, rotate: i % 2 ? 1.5 : -1.5 }} whileTap={{ scale: 0.95 }}>
            <Link to={`/games/${slug}`} className="card group flex h-full flex-col overflow-hidden">
              <div className="relative grid h-32 place-items-center overflow-hidden border-b-[3px] border-ink sm:h-40" style={{ background: color }}>
                <span className="absolute -left-6 -top-8 size-24 rounded-full bg-white/20" /><span className="absolute -bottom-10 right-2 size-28 rounded-full bg-white/15" />
                <Icon aria-hidden="true" className="relative text-6xl text-white drop-shadow-[0_5px_0_rgba(0,0,0,.2)] transition group-hover:scale-125 group-hover:-rotate-12" />
              </div>
              <div className="p-4">
                <h3 className="text-xl sm:text-2xl">{name}</h3>
                <p className="hidden sm:block">{blurb}</p>
                <p className="mt-1 text-sm font-bold text-berry">{skill}</p>
              </div>
            </Link>
          </motion.li>
        );
      })}
    </ul>
  );
}

export default function Games() {
  useSeo({ title: PAGES['/games'][0], description: PAGES['/games'][1], path: '/games' });
  return (
    <section className="wrap mt-10">
      <h1 className="title-pop mb-2 text-5xl">Game playground</h1>
      <p className="mb-8 text-lg">Ten gentle games for little fingers. Grown-ups, play along!</p>
      <GameTiles />
    </section>
  );
}

const lazyGames = Object.fromEntries(Object.entries(GAMES).map(([k, load]) => [k, lazy(load)]));

export function GamePlay() {
  const { slug } = useParams();
  const [round, setRound] = useState(0);
  const { data } = useFetch('/games');
  const info = GAME_INFO[slug];
  useSeo(info ? { title: `${info[0]} - Free ${info[2]} Game for Kids | Toddler Toffee`, description: `${info[1]} A free online ${info[2].toLowerCase()} game for toddlers. No download needed.`, path: `/games/${slug}` } : {});
  useEffect(() => {
    setRound(0);
    if (info) api(`/games/${slug}/play`, { method: 'POST' }).catch(() => {});
    return () => window.speechSynthesis?.cancel();
  }, [slug, info]);
  if (!info) return <NotFound />;
  if (data?.find((g) => g.slug === slug)?.enabled === false) {
    return <Empty title="This game is napping" text="Try another one!"><Link to="/games" className="btn btn-accent">All games</Link></Empty>;
  }
  const Game = lazyGames[slug];
  return (
    <section className="wrap mt-6 max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link to="/games" className="btn btn-sm"><FaArrowLeft aria-hidden="true" /> Games</Link>
        <h1 className="text-3xl sm:text-4xl">{info[0]}</h1>
        <div className="flex gap-2">
          <button className="btn btn-sm !px-3" onClick={() => setRound(round + 1)} aria-label="Restart"><FaRotateRight /></button>
          {document.fullscreenEnabled && <button className="btn btn-sm !px-3" onClick={() => document.getElementById('stage').requestFullscreen()} aria-label="Full screen"><FaExpand /></button>}
        </div>
      </div>
      <div id="stage" className="card min-h-[420px] overflow-auto !bg-sky-soft p-3 sm:p-6">
        <ErrorBoundary key={slug}>
          <Suspense fallback={<Loader label="Setting up the game…" />}><Game key={`${slug}-${round}`} /></Suspense>
        </ErrorBoundary>
      </div>
      <div className="mt-6 flex items-center gap-3">
        <Mascot pose="head" alt="" className="size-20" />
        <p className="card px-4 py-3 text-lg"><strong>How to play:</strong> {info[1]}</p>
      </div>
      <Heading>More fun</Heading>
      <GameTiles limit={3} />
    </section>
  );
}
