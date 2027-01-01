import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { FaPlay, FaGamepad, FaMusic, FaShapes, FaBookOpen, FaHandsPraying, FaEarthAsia, FaPuzzlePiece } from 'react-icons/fa6';
import { useFetch, useSeo, sfx, speak } from '../lib';
import { PAGES } from '../seo-data';
import { useTheme } from '../components/Layout';
import { Mascot, PostCard, Grid, Heading, Loader, Empty, ErrorState, Reveal } from '../components/ui';
import { GameTiles } from './Games';
import { FestiveScene } from '../festive/Festival';

const Cloud = ({ className, style }) => (
  <svg viewBox="0 0 120 60" className={className} style={style} aria-hidden="true"><path fill="#fff" d="M22 55a20 20 0 0 1 2-39 27 27 0 0 1 49-5 22 22 0 0 1 30 18 14 14 0 0 1-3 26z" /></svg>
);

function Scenery({ theme }) {
  const { scrollY } = useScroll();
  const far = useTransform(scrollY, [0, 600], [0, 90]);
  return (
    <motion.div style={{ y: far }} className="pointer-events-none absolute inset-0" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="absolute -left-8 top-20 w-28 lg:left-[47%] lg:w-40">
        {theme.night ? (
          <path d="M130 30a75 75 0 1 0 40 120A65 65 0 0 1 130 30z" fill="#ffe9a8" />
        ) : (
          <>
            <g className="animate-spin-slow">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M93 8h14l-3 45h-8z" fill="#ffd23f" transform={`rotate(${i * 30} 100 100)`} />)}</g>
            <circle cx="100" cy="100" r="48" fill="#ffc531" />
            <circle cx="84" cy="92" r="6" fill="#23306b" /><circle cx="116" cy="92" r="6" fill="#23306b" />
            <path d="M80 112q20 20 40 0" stroke="#23306b" strokeWidth="6" fill="none" strokeLinecap="round" />
          </>
        )}
      </svg>
      {theme.night && Array.from({ length: 24 }, (_, i) => <span key={i} className="animate-twinkle absolute size-1.5 rounded-full bg-white" style={{ left: `${(i * 41) % 100}%`, top: `${(i * 23) % 70}%`, animationDelay: `${i * 0.21}s` }} />)}
      {[[8, 46, 0, 112], [26, 70, -20, 80], [62, 38, -45, 96], [48, 58, -65, 70]].map(([top, dur, delay, w]) => (
        <Cloud key={top} className="animate-drift absolute left-0 opacity-90" style={{ top: `${top}%`, width: w, animationDuration: `${dur}s`, animationDelay: `${delay}s` }} />
      ))}
    </motion.div>
  );
}

const word = { hidden: { y: 60, opacity: 0, rotate: -8 }, show: { y: 0, opacity: 1, rotate: 0, transition: { type: 'spring', bounce: 0.55 } } };

function Hero() {
  const theme = useTheme();
  const titleColor = theme.night ? '#fff' : 'var(--ink)';
  return (
    <section className="relative -mt-24 overflow-hidden bg-linear-to-b from-sky to-sky-soft pt-28">
      <Scenery theme={theme} />
      <FestiveScene theme={theme.key} />
      <div className={`wrap relative grid items-center gap-4 pt-8 lg:grid-cols-[1.25fr_1fr] ${theme.key === 'default' ? 'pb-24' : 'pb-40'}`}>
        <div className="text-center lg:text-left">
          <motion.h1 initial="hidden" animate="show" transition={{ staggerChildren: 0.12 }} className="text-6xl sm:text-7xl xl:text-8xl" style={{ color: titleColor }}>
            {['Sing,', 'play', '&', 'learn'].map((w) => <motion.span key={w} variants={word} className="mr-3 inline-block">{w}</motion.span>)}
            <motion.span variants={word} className="block text-accent [-webkit-text-stroke:8px_white] [paint-order:stroke_fill]">with Toffee!</motion.span>
          </motion.h1>
          <p className={`mx-auto mt-5 max-w-lg text-xl font-semibold lg:mx-0 ${theme.night ? 'text-white' : ''}`}>Rhymes, stories, festivals and little games that help curious minds grow with good values.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4 lg:justify-start">
            <Link to="/games" className="btn btn-accent !min-h-14 !text-2xl" onClick={sfx.good}><FaGamepad aria-hidden="true" /> Play games</Link>
            <Link to="/videos" className="btn btn-sun !min-h-14 !text-2xl" onClick={sfx.pop}><FaPlay aria-hidden="true" /> Watch videos</Link>
          </div>
        </div>
        <motion.button initial={{ scale: 0, rotate: 20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.92, rotate: -6 }} onClick={() => { sfx.good(); speak("Hi friend! I am Toffee. Let's play!"); }} className="relative mx-auto cursor-pointer" aria-label="Say hello to Toffee">
          <Mascot pose="point" className="animate-bob relative h-80 w-auto drop-shadow-2xl sm:h-[28rem]" fetchPriority="high" />
          <span className="card absolute -right-2 top-0 px-4 py-2 font-display text-lg text-ink">Tap me!</span>
        </motion.button>
      </div>
      <svg className="absolute bottom-0 left-0 h-20 w-full" viewBox="0 0 1200 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 80V45Q200 0 450 40T900 35T1200 30V80Z" fill="var(--ground)" />
        <path d="M0 80V65Q250 30 600 62T1200 55V80Z" fill="#fffaf0" />
      </svg>
    </section>
  );
}

const TOPICS = [
  ['rhymes', 'Rhymes', FaMusic, 'bg-berry'], ['learning', 'Learning', FaShapes, 'bg-ocean'], ['stories', 'Stories', FaBookOpen, 'bg-leaf'],
  ['culture', 'Culture', FaEarthAsia, 'bg-accent'], ['devotional', 'Devotional', FaHandsPraying, 'bg-purple-600'], ['activities', 'Activities', FaPuzzlePiece, 'bg-amber-600'],
];

function Latest({ title, sub, query, to, linkLabel, emptyText }) {
  const { data, loading, error, reload } = useFetch(`/posts?${query}&limit=3`);
  return (
    <section className="wrap mt-20">
      <Heading sub={sub} to={to} linkLabel={linkLabel}>{title}</Heading>
      {loading && !data ? <Loader /> : error ? <ErrorState error={error} retry={reload} /> : data.items.length ? (
        <Grid>{data.items.map((p, i) => <PostCard key={p._id} post={p} index={i} />)}</Grid>
      ) : <Empty text={emptyText} />}
    </section>
  );
}

export default function Home() {
  useSeo({ title: PAGES['/'][0], description: PAGES['/'][1], path: '/' });
  return (
    <>
      <Hero />
      <section className="wrap mt-6">
        <ul className="grid grid-cols-3 gap-4 md:grid-cols-6">
          {TOPICS.map(([key, label, Icon, color], i) => (
            <li key={key}><Reveal delay={i * 0.06}>
              <Link to={['culture', 'activities'].includes(key) ? `/blog?category=${key}` : `/videos?category=${key}`} onClick={sfx.pop} className="group flex flex-col items-center gap-2">
                <span className={`grid size-20 place-items-center rounded-[40%_60%_55%_45%] border-[3px] border-ink text-3xl text-white transition-all duration-300 group-hover:rotate-12 group-hover:rounded-full group-hover:scale-110 ${color}`}><Icon aria-hidden="true" /></span>
                <span className="font-display text-lg">{label}</span>
              </Link>
            </Reveal></li>
          ))}
        </ul>
      </section>
      <Latest title="Fresh from YouTube" sub="The newest cartoons, rhymes and stories." query="type=video,short" to="/videos" linkLabel="All videos" emptyText="New videos will pop up here soon." />
      <section className="wrap mt-20">
        <Heading sub="No sign-up, no downloads. Just tap and play." to="/games" linkLabel="All 10 games">Game playground</Heading>
        <GameTiles limit={6} />
      </section>
      <Latest title="Ideas for grown-ups" sub="Activities, festival crafts and parenting tips." query="type=article" to="/blog" linkLabel="Read more" emptyText="Fresh ideas are on the way." />
      <Latest title="From Instagram" sub="Little moments and reels." query="type=instagram" to="/instagram" linkLabel="See all" emptyText="Instagram moments will show here soon." />
    </>
  );
}