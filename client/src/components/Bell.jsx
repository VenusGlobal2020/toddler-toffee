import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import toast from 'react-hot-toast';
import { FaBell, FaBellSlash } from 'react-icons/fa6';
import { useFetch, formatDate, sfx } from '../lib';
import { enablePush, disablePush, refreshPush, pushConfigured, pushToken } from '../push';
import GrownUpCheck from './GrownUpCheck';
import { Mascot } from './ui';

const SEEN = 'tt-seen';
const LATER = 'tt-ask-later';
const SNOOZE = 7 * 24 * 3600_000; // after "Not now", ask again a week later
const shouldInvite = () => {
  if (!pushConfigured || pushToken() || window.Notification?.permission !== 'default' || !('serviceWorker' in navigator)) return false;
  try { return Date.now() - (Number(localStorage.getItem(LATER)) || 0) > SNOOZE; } catch { return true; }
};
const readSeen = () => { try { return Number(localStorage.getItem(SEEN)) || 0; } catch { return 0; } };

export default function Bell() {
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState(false);
  const [invite, setInvite] = useState(false);
  const [on, setOn] = useState(Boolean(pushToken()));
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState(readSeen);
  const { data, reload } = useFetch('/posts?limit=5');
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const unread = (data?.items || []).filter((p) => new Date(p.publishedAt).getTime() > seen).length;

  useEffect(() => setOpen(false), [pathname]);
  // Offer alerts shortly after the site opens. The browser's own prompt follows the button click.
  useEffect(() => {
    if (!shouldInvite()) return undefined;
    const timer = setTimeout(() => setInvite(true), 2500);
    return () => clearTimeout(timer);
  }, []);
  const later = () => {
    setInvite(false);
    try { localStorage.setItem(LATER, String(Date.now())); } catch { /* private mode */ }
  };
  useEffect(() => {
    refreshPush();
    const onMessage = (e) => {
      if (e.data?.type !== 'tt-push') return;
      const { title, body, url } = e.data.data;
      sfx.good();
      reload();
      toast((t) => (
        <button className="cursor-pointer text-left" onClick={() => { toast.dismiss(t.id); if (url?.startsWith('/') && !url.startsWith('//')) navigate(url); }}>
          <strong>{title}</strong><br />{body}
        </button>
      ), { icon: <Mascot pose="head" alt="" className="size-10" />, duration: 8000 });
    };
    navigator.serviceWorker?.addEventListener('message', onMessage);
    return () => navigator.serviceWorker?.removeEventListener('message', onMessage);
  }, []); // eslint-disable-line

  const toggle = () => {
    setOpen(!open);
    if (!open) {
      const now = Date.now();
      setSeen(now);
      try { localStorage.setItem(SEEN, String(now)); } catch { /* private mode */ }
    }
  };
  const change = async (fn, next, message) => {
    setBusy(true);
    try { await fn(); setOn(next); toast.success(message); } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="relative">
      <motion.button className="btn btn-sm !px-3" onClick={toggle} aria-label={unread ? `What's new, ${unread} unread` : "What's new"} aria-expanded={open} animate={unread ? { rotate: [0, -14, 14, -8, 8, 0] } : {}} transition={{ repeat: Infinity, repeatDelay: 4, duration: 0.8 }}>
        <FaBell />
        {unread > 0 && <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-berry text-xs text-white">{unread}</span>}
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} className="card fixed inset-x-3 top-24 z-50 max-h-[70vh] overflow-y-auto p-4 text-ink sm:absolute sm:inset-x-auto sm:right-0 sm:top-14 sm:w-96">
            <h2 className="mb-2 text-2xl">What's new</h2>
            {data?.items.length ? (
              <ul className="space-y-1">
                {data.items.map((p) => (
                  <li key={p._id}><Link to={`/post/${p.slug}`} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-sky-soft">
                    <img src={p.image || '/mascot/head.png'} alt="" className="h-12 w-16 rounded-xl object-cover" />
                    <span><span className="line-clamp-2 font-bold leading-tight">{p.title}</span><span className="text-xs opacity-70">{formatDate(p.publishedAt)}</span></span>
                  </Link></li>
                ))}
              </ul>
            ) : <div className="text-center"><Mascot pose="point" alt="" className="mx-auto h-28 w-auto" /><p>Nothing new yet.</p></div>}
            {pushConfigured && (on ? (
              <button className="btn btn-sm mt-3 w-full" disabled={busy} onClick={() => change(disablePush, false, 'Alerts turned off')}><FaBellSlash aria-hidden="true" /> Turn alerts off</button>
            ) : (
              <button className="btn btn-sm btn-accent mt-3 w-full" disabled={busy} onClick={() => setAsking(true)}><FaBell aria-hidden="true" /> {busy ? 'Turning on…' : 'Notify me (grown-ups)'}</button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      {createPortal(
        <AnimatePresence>
          {invite && !asking && !pathname.startsWith('/games/') && (
            <motion.div role="dialog" aria-label="Allow notifications" initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 80 }} className="card fixed inset-x-3 bottom-3 z-[55] mx-auto max-w-md p-4 text-ink">
              <div className="flex items-center gap-3">
                <Mascot pose="wave" alt="" className="h-24 w-auto" />
                <div>
                  <h2 className="text-2xl">Never miss a new video!</h2>
                  <p className="text-sm">Grown-ups, allow notifications to hear about new videos and posts.</p>
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-3">
                <button className="btn btn-sm" onClick={later}>Not now</button>
                <button className="btn btn-sm btn-accent" onClick={() => setAsking(true)}><FaBell aria-hidden="true" /> Allow</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
      {asking && <GrownUpCheck text="New video alerts are for parents." onClose={() => { setAsking(false); if (invite) later(); }} onPass={() => { setAsking(false); setInvite(false); change(enablePush, true, 'Alerts are on!'); }} />}
    </div>
  );
}