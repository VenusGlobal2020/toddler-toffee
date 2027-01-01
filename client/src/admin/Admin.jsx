import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { NavLink, Routes, Route, Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaGaugeHigh, FaNewspaper, FaPalette, FaGamepad, FaKey, FaRightFromBracket, FaArrowUpRightFromSquare, FaBell, FaBars, FaPlus, FaEye, FaEyeSlash, FaArrowLeft } from 'react-icons/fa6';
import { api, useSeo } from '../lib';
import { Mascot, Loader } from '../components/ui';
import { Dashboard, Themes, GamesAdmin, Notifications, Account } from './Screens';
import './studio.css';
import { PostList, PostEditor } from './Posts';

const AuthCtx = createContext(null);
const KEY = 'tt-admin-token';
const read = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } };
const write = (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { /* private mode */ } };

// call(): authenticated request that signs out on an expired session.
export const useAdmin = () => useContext(AuthCtx);

function Login({ onToken }) {
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { token } = await api('/auth/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) });
      onToken(token);
      toast.success('Welcome back!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="studio grid lg:grid-cols-2">
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-linear-to-br from-[#5b4bdb] to-[#2a1f7a] p-10 text-center lg:flex">
        <span className="absolute -left-24 -top-24 size-80 rounded-full bg-white/10" /><span className="absolute -bottom-32 -right-20 size-96 rounded-full bg-white/10" />
        <Mascot pose="wave" className="animate-bob relative h-80 w-auto drop-shadow-2xl" />
        <p className="relative mt-6 text-3xl font-extrabold text-white">Toffee Studio</p>
        <p className="relative mt-2 max-w-sm text-white/80">Publish videos, plan festival themes and say hello to families.</p>
      </div>
      <div className="grid place-items-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <Mascot pose="head" alt="" className="size-20 lg:hidden" />
          <div><h1 className="text-3xl">Sign in</h1><p className="mt-1 text-slate-500">For the Toddler Toffee team only.</p></div>
          <label className="block"><span className="s-label">Email</span><input name="email" type="email" required autoComplete="username" className="s-input" /></label>
          <label className="block"><span className="s-label">Password</span>
            <span className="relative block">
              <input name="password" type={show ? 'text' : 'password'} required autoComplete="current-password" className="s-input pr-12" />
              <button type="button" className="s-icon absolute right-1 top-0.5" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <FaEyeSlash /> : <FaEye />}</button>
            </span>
          </label>
          <button className="s-btn s-primary w-full !min-h-12" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <Link to="/" className="flex items-center justify-center gap-2 text-sm font-bold text-slate-500"><FaArrowLeft aria-hidden="true" /> Back to website</Link>
        </form>
      </div>
    </div>
  );
}

const NAV = [
  ['Overview', [['/admin', 'Dashboard', FaGaugeHigh]]],
  ['Content', [['/admin/posts', 'Posts', FaNewspaper], ['/admin/notifications', 'Notifications', FaBell]]],
  ['Website', [['/admin/themes', 'Festival themes', FaPalette], ['/admin/games', 'Games', FaGamepad]]],
  ['Settings', [['/admin/account', 'Account', FaKey]]],
];

function Shell({ onSignOut }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  return (
    <div className="studio s-shell">
      {open && <button className="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu" />}
      <aside className={`s-side ${open ? 'open' : 'max-lg:invisible'}`}>
        <Link to="/admin" className="mb-3 flex items-center gap-3 px-2">
          <span className="grid size-11 place-items-center rounded-2xl bg-[#eeebff]"><Mascot pose="head" alt="" className="size-10" /></span>
          <span><span className="block font-extrabold leading-tight text-slate-900">Toffee Studio</span><span className="text-xs text-slate-400">Toddler Toffee admin</span></span>
        </Link>
        {NAV.map(([group, items]) => (
          <div key={group}>
            <p className="px-3 pb-1 pt-4 text-[11px] font-extrabold uppercase tracking-widest text-slate-400">{group}</p>
            {items.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/admin'} className={({ isActive }) => `s-nav ${isActive ? 'active' : ''}`}><Icon aria-hidden="true" /> {label}</NavLink>)}
          </div>
        ))}
        <div className="mt-auto border-t border-slate-100 pt-3">
          <a href="/" target="_blank" rel="noreferrer" className="s-nav"><FaArrowUpRightFromSquare aria-hidden="true" /> View website</a>
          <button onClick={onSignOut} className="s-nav w-full cursor-pointer"><FaRightFromBracket aria-hidden="true" /> Sign out</button>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="s-top">
          <button className="s-icon lg:!hidden" onClick={() => setOpen(true)} aria-label="Open menu"><FaBars /></button>
          <p className="font-bold text-slate-500">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <Link to="/admin/posts/new" className="s-btn s-primary ml-auto"><FaPlus aria-hidden="true" /> <span className="hidden sm:inline">New post</span></Link>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="posts" element={<PostList />} />
            <Route path="posts/new" element={<PostEditor key="new" />} />
            <Route path="posts/:id" element={<PostEditor />} />
            <Route path="themes" element={<Themes />} />
            <Route path="games" element={<GamesAdmin />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="account" element={<Account />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function Admin() {
  useSeo({ title: 'Studio | Toddler Toffee', noindex: true });
  const [token, setToken] = useState(read);
  const [checking, setChecking] = useState(Boolean(read()));
  const update = useCallback((t) => { write(t); setToken(t); }, []);
  const call = useCallback(async (path, opts) => {
    try {
      return await api(path, { ...opts, token });
    } catch (e) {
      if (e.status === 401) update('');
      throw e;
    }
  }, [token, update]);
  useEffect(() => {
    if (!checking) return;
    call('/auth/me').catch(() => {}).finally(() => setChecking(false));
  }, [checking, call]);

  if (checking) return <Loader label="Opening the studio…" />;
  if (!token) return <Login onToken={update} />;
  return (
    <AuthCtx.Provider value={{ token, call, setToken: update }}>
      <Shell onSignOut={() => update('')} />
    </AuthCtx.Provider>
  );
}