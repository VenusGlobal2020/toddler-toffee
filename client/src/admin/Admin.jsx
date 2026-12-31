import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { NavLink, Routes, Route, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaGaugeHigh, FaNewspaper, FaPalette, FaGamepad, FaKey, FaRightFromBracket, FaArrowUpRightFromSquare } from 'react-icons/fa6';
import { api, useSeo } from '../lib';
import { Mascot, Loader } from '../components/ui';
import { Dashboard, Themes, GamesAdmin, Account } from './Screens';
import { PostList, PostEditor } from './Posts';

const AuthCtx = createContext(null);
const KEY = 'tt-admin-token';
const read = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } };
const write = (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { /* private mode */ } };

// call(): authenticated request that signs out on an expired session.
export const useAdmin = () => useContext(AuthCtx);

function Login({ onToken }) {
  const [busy, setBusy] = useState(false);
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
    <div className="grid min-h-screen place-items-center bg-sky-soft p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4 p-7">
        <Mascot pose="wave" className="mx-auto h-36 w-auto" />
        <h1 className="text-center text-3xl">Studio sign in</h1>
        <label className="block font-bold">Email<input name="email" type="email" required autoComplete="username" className="field mt-1" /></label>
        <label className="block font-bold">Password<input name="password" type="password" required autoComplete="current-password" className="field mt-1" /></label>
        <button className="btn btn-accent w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </div>
  );
}

const NAV = [['/admin', 'Dashboard', FaGaugeHigh], ['/admin/posts', 'Posts', FaNewspaper], ['/admin/themes', 'Themes', FaPalette], ['/admin/games', 'Games', FaGamepad], ['/admin/account', 'Account', FaKey]];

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
      <div className="min-h-screen bg-slate-100 text-slate-800 lg:grid lg:grid-cols-[15rem_1fr]">
        <aside className="flex gap-2 overflow-x-auto bg-[#1d2657] p-3 text-white lg:sticky lg:top-0 lg:h-screen lg:flex-col">
          <Link to="/admin" className="hidden items-center gap-2 p-2 font-display text-2xl lg:flex"><Mascot pose="head" alt="" className="size-11" /> Studio</Link>
          {NAV.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === '/admin'} className={({ isActive }) => `flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 font-bold ${isActive ? 'bg-white text-[#1d2657]' : 'hover:bg-white/10'}`}><Icon aria-hidden="true" /> {label}</NavLink>)}
          <a href="/" target="_blank" rel="noreferrer" className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 lg:mt-auto"><FaArrowUpRightFromSquare aria-hidden="true" /> View site</a>
          <button onClick={() => update('')} className="flex shrink-0 cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5"><FaRightFromBracket aria-hidden="true" /> Sign out</button>
        </aside>
        <main className="min-w-0 p-4 sm:p-8">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="posts" element={<PostList />} />
            <Route path="posts/new" element={<PostEditor key="new" />} />
            <Route path="posts/:id" element={<PostEditor />} />
            <Route path="themes" element={<Themes />} />
            <Route path="games" element={<GamesAdmin />} />
            <Route path="account" element={<Account />} />
          </Routes>
        </main>
      </div>
    </AuthCtx.Provider>
  );
}
