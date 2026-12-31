import { createContext, useContext, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { FaYoutube, FaInstagram, FaBars, FaXmark, FaVolumeHigh, FaVolumeXmark, FaGamepad, FaPlay, FaHouse, FaBook, FaHeart, FaArrowUp } from 'react-icons/fa6';
import { api, YOUTUBE, INSTAGRAM, isMuted, setMuted, sfx } from '../lib';
import { THEMES } from '../themes';
import { Mascot, Particles, ErrorBoundary } from './ui';

const ThemeCtx = createContext({ ...THEMES.default, message: '' });
export const useTheme = () => useContext(ThemeCtx);

const NAV = [['/', 'Home', FaHouse], ['/videos', 'Videos', FaPlay], ['/games', 'Games', FaGamepad], ['/instagram', 'Insta', FaInstagram], ['/blog', 'Ideas', FaBook], ['/about', 'About', FaHeart]];

function useActiveTheme() {
  const [active, setActive] = useState({ theme: 'default', message: '' });
  useEffect(() => {
    // ?theme=diwali previews a theme without scheduling it
    const preview = new URLSearchParams(window.location.search).get('theme');
    if (THEMES[preview]) return setActive({ theme: preview, message: '' });
    const load = () => api('/theme').then(setActive).catch(() => {});
    load();
    const id = setInterval(load, 5 * 60_000);
    return () => clearInterval(id);
  }, []);
  const theme = { ...(THEMES[active.theme] || THEMES.default), message: active.message };
  useEffect(() => {
    const s = document.documentElement.style;
    for (const [k, v] of Object.entries({ '--sky': theme.sky, '--sky-deep': theme.skyDeep, '--ground': theme.ground, '--accent': theme.accent, '--ink': theme.ink })) s.setProperty(k, v);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.sky);
  }, [theme.sky, theme.skyDeep, theme.ground, theme.accent, theme.ink]);
  return theme;
}

// Simple sum before leaving the site, so a small child does not wander off by accident.
export function ExternalLink({ href, children, className, label }) {
  const [quiz, setQuiz] = useState(null);
  const open = (e) => {
    e.preventDefault();
    const a = 4 + Math.floor(Math.random() * 5);
    const b = 3 + Math.floor(Math.random() * 6);
    setQuiz({ a, b, answer: '', wrong: false });
  };
  const check = (e) => {
    e.preventDefault();
    if (Number(quiz.answer) !== quiz.a * quiz.b) return setQuiz({ ...quiz, wrong: true, answer: '' });
    window.open(href, '_blank', 'noopener,noreferrer');
    setQuiz(null);
  };
  return (
    <>
      <a href={href} onClick={open} className={className} aria-label={label} rel="noopener noreferrer">{children}</a>
      {quiz && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Grown-up check" onKeyDown={(e) => e.key === 'Escape' && setQuiz(null)}>
          <motion.form initial={{ scale: 0.8 }} animate={{ scale: 1 }} onSubmit={check} className="card w-full max-w-sm p-6 text-center text-ink">
            <Mascot pose="point" alt="" className="mx-auto h-28 w-auto" />
            <h2 className="text-3xl">Grown-ups only</h2>
            <p className="my-2">This opens another website. What is {quiz.a} × {quiz.b}?</p>
            <input autoFocus inputMode="numeric" className="field text-center text-2xl" value={quiz.answer} onChange={(e) => setQuiz({ ...quiz, answer: e.target.value })} aria-label="Your answer" />
            {quiz.wrong && <p className="mt-1 font-bold text-berry">Not quite, try again.</p>}
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" className="btn btn-sm" onClick={() => setQuiz(null)}>Stay here</button>
              <button className="btn btn-sm btn-accent">Continue</button>
            </div>
          </motion.form>
        </div>
      )}
    </>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [muted, setM] = useState(isMuted());
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const links = NAV.map(([to, label, Icon]) => (
    <NavLink key={to} to={to} end={to === '/'} onClick={() => sfx.pop()} className={({ isActive }) => `flex items-center gap-2 rounded-full px-4 py-2 font-display text-lg transition ${isActive ? 'bg-sun text-ink' : 'hover:bg-sky-soft'}`}>
      <Icon aria-hidden="true" className="lg:hidden" /> {label}
    </NavLink>
  ));
  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div className="wrap card !px-3 flex items-center justify-between gap-2 py-2 !rounded-full">
        <Link to="/" className="flex items-center gap-2" aria-label="Toddler Toffee home">
          <motion.span whileHover={{ rotate: [0, -12, 12, 0] }}><Mascot pose="head" alt="" className="size-12" /></motion.span>
          <span className="font-display text-2xl leading-none"><span className="text-ocean">Toddler </span><span className="text-accent">Toffee</span></span>
        </Link>
        <nav className="hidden gap-1 lg:flex" aria-label="Main">{links}</nav>
        <div className="flex items-center gap-2">
          <button className="btn btn-sm !px-3" onClick={() => { setMuted(!muted); setM(!muted); }} aria-label={muted ? 'Turn sound on' : 'Turn sound off'} aria-pressed={muted}>
            {muted ? <FaVolumeXmark /> : <FaVolumeHigh />}
          </button>
          <ExternalLink href={YOUTUBE} label="Toddler Toffee on YouTube" className="btn btn-sm btn-accent !px-3"><FaYoutube aria-hidden="true" /><span className="hidden sm:inline">Subscribe</span></ExternalLink>
          <button className="btn btn-sm !px-3 lg:!hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <FaXmark /> : <FaBars />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="card mt-3 grid grid-cols-2 gap-2 p-3 lg:hidden" aria-label="Mobile">{links}</motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Footer() {
  return (
    <footer className="relative mt-24 bg-grass pt-10">
      <svg className="absolute -top-12 left-0 h-13 w-full" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V35Q150 0 300 32T600 30T900 28T1200 25V60Z" fill="var(--ground)" /></svg>
      <div className="wrap">
        <div className="card grid items-center gap-6 p-6 sm:grid-cols-[auto_1fr_auto]">
          <img src="/logo.webp" alt="Toddler Toffee" className="mx-auto w-40" loading="lazy" />
          <div className="text-center sm:text-left">
            <p className="font-display text-2xl">Learn, giggle and grow with Toffee</p>
            <nav className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 font-bold sm:justify-start" aria-label="Footer">
              {[...NAV.slice(1).map(([to, l]) => [to, l]), ['/contact', 'Contact'], ['/privacy', 'Privacy'], ['/terms', 'Terms']].map(([to, l]) => <Link key={to} to={to} className="hover:underline">{l}</Link>)}
            </nav>
          </div>
          <div className="flex justify-center gap-3">
            <ExternalLink href={YOUTUBE} label="YouTube" className="btn !px-4 text-red-600"><FaYoutube /></ExternalLink>
            {INSTAGRAM && <ExternalLink href={INSTAGRAM} label="Instagram" className="btn !px-4 text-berry"><FaInstagram /></ExternalLink>}
          </div>
        </div>
        <p className="py-6 text-center text-sm font-bold">© {new Date().getFullYear()} Toddler Toffee. Made with love for little learners.</p>
      </div>
    </footer>
  );
}

export default function Layout() {
  const theme = useActiveTheme();
  const { pathname } = useLocation();
  const [showTop, setShowTop] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const on = () => setShowTop(window.scrollY > 700);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const banner = theme.message || theme.greeting;
  const playing = pathname.startsWith('/games/');
  return (
    <ThemeCtx.Provider value={theme}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to content</a>
      {banner && <motion.p initial={{ y: -40 }} animate={{ y: 0 }} className="bg-accent px-4 py-2 text-center font-display text-lg text-white">{banner}</motion.p>}
      {!playing && <Particles theme={theme} />}
      <Header />
      <main id="main" className="min-h-[60vh]">
        <motion.div key={pathname} initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', bounce: 0.3, duration: 0.6 }}>
          <ErrorBoundary key={pathname}><Outlet /></ErrorBoundary>
        </motion.div>
      </main>
      <Footer />
      <AnimatePresence>
        {showTop && !playing && (
          <motion.button initial={{ y: 100 }} animate={{ y: 0 }} exit={{ y: 100 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="fixed bottom-3 right-3 z-40 cursor-pointer" aria-label="Back to top">
            <Mascot pose="head" alt="" className="size-16 drop-shadow-lg" />
            <span className="absolute -top-1 right-0 grid size-6 place-items-center rounded-full bg-ink text-white"><FaArrowUp aria-hidden="true" size={12} /></span>
          </motion.button>
        )}
      </AnimatePresence>
    </ThemeCtx.Provider>
  );
}
