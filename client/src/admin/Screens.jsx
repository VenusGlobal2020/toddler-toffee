import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaYoutube, FaPlus, FaTrash, FaEye } from 'react-icons/fa6';
import { useFetch } from '../lib';
import { THEMES } from '../themes';
import { GAME_INFO } from '../seo-data';
import { Loader, ErrorState, Empty } from '../components/ui';
import { useAdmin } from './Admin';

const when = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const panel = 'rounded-2xl bg-white p-5 shadow-sm';

export function Dashboard() {
  const { token, call } = useAdmin();
  const { data, error, reload } = useFetch('/admin/stats', token);
  const [busy, setBusy] = useState(false);
  const sync = async () => {
    setBusy(true);
    try {
      const r = await call('/admin/youtube/sync', { method: 'POST' });
      toast.success(r.added ? `${r.added} new video(s) imported` : 'Already up to date');
      reload();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  if (error) return <ErrorState error={error} retry={reload} />;
  if (!data) return <Loader />;
  return (
    <>
      <h1 className="mb-5 text-3xl">Dashboard</h1>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[['Published', data.posts, 'bg-blue-600'], ['Drafts', data.drafts, 'bg-orange-600'], ['Page views', data.views, 'bg-emerald-600'], ['Game plays', data.plays, 'bg-fuchsia-600']].map(([l, v, c]) => (
          <div key={l} className={`rounded-2xl p-5 text-white ${c}`}><p className="font-display text-4xl">{v}</p><p className="font-bold">{l}</p></div>
        ))}
      </div>
      <div className={`${panel} mt-6 flex flex-wrap items-center justify-between gap-4`}>
        <div><h2 className="text-2xl">YouTube import</h2><p className="text-sm text-slate-500">Brings in your latest uploads. Last run: {data.lastSync ? when(data.lastSync) : 'never'}</p></div>
        <button className="btn btn-sm btn-accent" onClick={sync} disabled={busy}><FaYoutube aria-hidden="true" /> {busy ? 'Importing…' : 'Import now'}</button>
      </div>
      <Link to="posts/new" className="btn btn-sm mt-6"><FaPlus aria-hidden="true" /> Add a post</Link>
    </>
  );
}

const toInput = (d) => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

export function Themes() {
  const { token, call } = useAdmin();
  const { data, loading, error, reload } = useFetch('/admin/themes', token);
  const fresh = () => ({ theme: 'newYear', startAt: toInput(new Date()), endAt: toInput(new Date(Date.now() + 2 * 86400000)), message: '', enabled: true });
  const [form, setForm] = useState(fresh);
  const bind = (k) => ({ className: 'field mt-1', value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  const send = async (path, method, body, ok) => {
    try { await call(path, { method, body }); toast.success(ok); reload(); return true; } catch (e) { toast.error(e.message); return false; }
  };
  const add = async (e) => {
    e.preventDefault();
    if (await send('/admin/themes', 'POST', { ...form, startAt: new Date(form.startAt).toISOString(), endAt: new Date(form.endAt).toISOString() }, 'Theme scheduled')) setForm(fresh());
  };
  const now = new Date();
  const running = data?.filter((s) => s.enabled && new Date(s.startAt) <= now && new Date(s.endAt) > now).sort((a, b) => new Date(b.startAt) - new Date(a.startAt))[0];
  const status = (s) => (!s.enabled ? 'Paused' : s._id === running?._id ? 'Live now' : new Date(s.endAt) <= now ? 'Finished' : new Date(s.startAt) > now ? 'Upcoming' : 'Overridden');
  const t = THEMES[form.theme];
  return (
    <>
      <h1 className="mb-1 text-3xl">Festival themes</h1>
      <p className="mb-5 text-slate-500">Outside a scheduled period the site uses the default theme. If two overlap, the one that started later wins. Times are in your device's time zone.</p>
      <form onSubmit={add} className={`${panel} grid gap-4 md:grid-cols-2`}>
        <label className="font-bold">Theme<select {...bind('theme')}>{Object.entries(THEMES).filter(([k]) => k !== 'default').map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
        <label className="font-bold">Banner message (optional)<input {...bind('message')} maxLength={140} placeholder={t.greeting} /></label>
        <label className="font-bold">Starts<input type="datetime-local" required {...bind('startAt')} /></label>
        <label className="font-bold">Ends<input type="datetime-local" required min={form.startAt} {...bind('endAt')} /></label>
        <div className="flex h-14 items-center justify-center rounded-xl font-display text-lg" style={{ background: t.sky, color: t.night ? '#fff' : t.ink }}>{form.message || t.greeting}</div>
        <div className="flex gap-3">
          <a href={`/?theme=${form.theme}`} target="_blank" rel="noreferrer" className="btn btn-sm flex-1"><FaEye aria-hidden="true" /> Preview</a>
          <button className="btn btn-sm btn-accent flex-1">Schedule</button>
        </div>
      </form>
      <div className="mt-6 space-y-3">
        {loading && !data ? <Loader /> : error ? <ErrorState error={error} retry={reload} /> : !data.length ? <Empty title="No themes scheduled" text="The default sunshine theme is showing." /> : data.map((s) => (
          <div key={s._id} className={`${panel} flex flex-wrap items-center gap-3`}>
            <span className="size-10 rounded-full" style={{ background: THEMES[s.theme]?.sky }} />
            <div className="flex-1"><p className="font-bold">{THEMES[s.theme]?.label} <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs">{status(s)}</span></p><p className="text-sm text-slate-500">{when(s.startAt)} to {when(s.endAt)}</p></div>
            <button className="btn btn-sm" onClick={() => send(`/admin/themes/${s._id}`, 'PUT', { theme: s.theme, startAt: s.startAt, endAt: s.endAt, message: s.message, enabled: !s.enabled }, 'Updated')}>{s.enabled ? 'Pause' : 'Resume'}</button>
            <button className="cursor-pointer p-3 text-red-600" aria-label="Delete schedule" onClick={() => window.confirm('Delete this schedule?') && send(`/admin/themes/${s._id}`, 'DELETE', undefined, 'Deleted')}><FaTrash /></button>
          </div>
        ))}
      </div>
    </>
  );
}

export function GamesAdmin() {
  const { token, call } = useAdmin();
  const { data, error, reload } = useFetch('/games', token);
  const stats = useFetch('/admin/stats', token);
  const toggle = async (slug, patch) => {
    try { await call(`/admin/games/${slug}`, { method: 'PUT', body: patch }); toast.success('Updated'); reload(); } catch (e) { toast.error(e.message); }
  };
  if (error) return <ErrorState error={error} retry={reload} />;
  if (!data) return <Loader />;
  return (
    <>
      <h1 className="mb-5 text-3xl">Games</h1>
      <div className="space-y-3">
        {data.map((g) => (
          <div key={g.slug} className={`${panel} flex flex-wrap items-center gap-4`}>
            <div className="flex-1"><p className="font-bold">{GAME_INFO[g.slug][0]}</p><p className="text-sm text-slate-500">{stats.data?.games.find((x) => x.slug === g.slug)?.plays ?? 0} plays</p></div>
            {[['enabled', 'Visible'], ['featured', 'Show first']].map(([k, l]) => <label key={k} className="flex items-center gap-2 font-bold"><input type="checkbox" checked={g[k]} onChange={(e) => toggle(g.slug, { [k]: e.target.checked })} /> {l}</label>)}
          </div>
        ))}
      </div>
    </>
  );
}

export function Account() {
  const { call, setToken } = useAdmin();
  const submit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const { current, next, again } = Object.fromEntries(new FormData(form));
    if (next !== again) return toast.error('New passwords do not match');
    try {
      const { token } = await call('/auth/password', { method: 'POST', body: { current, next } });
      setToken(token);
      form.reset();
      toast.success('Password changed');
    } catch (err) { toast.error(err.message); }
  };
  return (
    <form onSubmit={submit} className={`${panel} max-w-md space-y-4`}>
      <h1 className="text-3xl">Change password</h1>
      {[['current', 'Current password'], ['next', 'New password (10+ characters)'], ['again', 'Repeat new password']].map(([n, l]) => <label key={n} className="block font-bold">{l}<input name={n} type="password" required minLength={n === 'current' ? 1 : 10} className="field mt-1" /></label>)}
      <button className="btn btn-sm btn-accent">Update password</button>
    </form>
  );
}
