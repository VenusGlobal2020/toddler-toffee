import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaYoutube, FaPlus, FaTrash, FaEye, FaNewspaper, FaFileLines, FaGamepad, FaBell, FaPaperPlane, FaPause, FaPlay, FaPalette, FaTriangleExclamation } from 'react-icons/fa6';
import { useFetch, formatDate } from '../lib';
import { THEMES } from '../themes';
import { SCENES } from '../festive/scenes';
import Art from '../festive/Art';
import { GAME_INFO } from '../seo-data';
import { Loader, ErrorState, Empty, Mascot } from '../components/ui';
import { useAdmin } from './Admin';
import { PageHead, Badge, Confirm, when, toLocalInput } from './kit';

const Bars = ({ rows, empty }) => {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.some((r) => r.value)) return <p className="py-8 text-center text-slate-400">{empty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.key}>
          <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate font-bold">{r.label}</span><span className="tabular-nums text-slate-500">{r.value}</span></div>
          <div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#5b4bdb]" style={{ width: `${(r.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
};

const FirebaseWarning = () => (
  <p className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"><FaTriangleExclamation aria-hidden="true" /> Notifications are off. Add firebase-service-account.json to the server folder and restart it.</p>
);

export function Dashboard() {
  const { token, call } = useAdmin();
  const { data, error, reload } = useFetch('/admin/stats', token);
  const theme = useFetch('/theme');
  const recent = useFetch('/admin/posts?page=1', token);
  const [busy, setBusy] = useState(false);
  const sync = async () => {
    setBusy(true);
    try {
      const r = await call('/admin/youtube/sync', { method: 'POST' });
      toast.success(r.added ? `${r.added} new video(s) imported` : 'Already up to date');
      reload();
      recent.reload();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  if (error) return <ErrorState error={error} retry={reload} />;
  if (!data) return <Loader />;
  const live = theme.data?.theme || 'default';
  return (
    <>
      <div className="relative mb-6 flex items-center justify-between overflow-hidden rounded-3xl bg-linear-to-r from-[#5b4bdb] to-[#8a6cf0] p-6 sm:p-8">
        <div className="relative z-10">
          <h1 className="!text-white text-2xl sm:text-3xl">Hello, team Toffee</h1>
          <p className="mt-1 max-w-md text-white/85">{data.drafts ? `You have ${data.drafts} draft(s) waiting.` : 'Everything is published. What will you share next?'}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="posts/new" className="s-btn"><FaPlus aria-hidden="true" /> New post</Link>
            <button className="s-btn" onClick={sync} disabled={busy}><FaYoutube className="text-red-600" aria-hidden="true" /> {busy ? 'Importing…' : 'Import from YouTube'}</button>
          </div>
          <p className="mt-2 text-xs text-white/70">Last import: {data.lastSync ? when(data.lastSync) : 'never'}</p>
        </div>
        <Mascot pose="wave" alt="" className="hidden h-40 w-auto sm:block" />
      </div>
      {!data.pushReady && <FirebaseWarning />}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[['Published', data.posts, FaNewspaper, 'bg-[#eeebff] text-[#5b4bdb]'], ['Page views', data.views, FaEye, 'bg-sky-50 text-sky-600'], ['Game plays', data.plays, FaGamepad, 'bg-emerald-50 text-emerald-600'], ['Subscribers', data.subscribers, FaBell, 'bg-rose-50 text-rose-600']].map(([l, v, Icon, c]) => (
          <div key={l} className="s-card">
            <span className={`grid size-11 place-items-center rounded-xl text-lg ${c}`}><Icon aria-hidden="true" /></span>
            <p className="mt-3 text-3xl font-extrabold tabular-nums text-slate-900">{v.toLocaleString('en-IN')}</p>
            <p className="text-sm text-slate-500">{l}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="s-card"><h2 className="mb-4 text-base">Most played games</h2><Bars empty="No games played yet." rows={data.games.filter((g) => GAME_INFO[g.slug]).slice(0, 6).map((g) => ({ key: g.slug, label: GAME_INFO[g.slug][0], value: g.plays }))} /></div>
        <div className="s-card"><h2 className="mb-4 text-base">Most viewed posts</h2><Bars empty="No views yet." rows={data.top.map((p) => ({ key: p._id, label: p.title, value: p.views }))} /></div>
        <div className="s-card">
          <div className="mb-3 flex justify-between"><h2 className="text-base">Recent posts</h2><Link to="posts" className="text-sm font-bold text-[#5b4bdb]">See all</Link></div>
          <ul className="space-y-3">
            {recent.data?.items.slice(0, 5).map((p) => (
              <li key={p._id}><Link to={`posts/${p._id}`} className="flex items-center gap-3"><img src={p.image || '/mascot/head.png'} alt="" className="h-11 w-16 rounded-lg bg-slate-100 object-cover" /><span className="min-w-0 flex-1 truncate font-bold">{p.title}</span><span className="text-xs text-slate-400"><FaFileLines className="mr-1 inline" aria-hidden="true" />{p.status}</span></Link></li>
            ))}
          </ul>
        </div>
        <div className="s-card">
          <h2 className="mb-3 text-base">Theme on the website now</h2>
          <div className="flex h-32 items-center justify-center gap-4 rounded-2xl" style={{ background: THEMES[live].sky }}>
            {SCENES[live] ? SCENES[live].items.slice(0, 3).map(([n], i) => <Art key={i} name={n} className="size-20" />) : <Mascot pose="point" alt="" className="h-28 w-auto" />}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2"><span className="font-bold">{THEMES[live].label}</span><Link to="themes" className="s-btn"><FaPalette aria-hidden="true" /> Change</Link></div>
        </div>
      </div>
    </>
  );
}

export function Themes() {
  const { token, call } = useAdmin();
  const { data, loading, error, reload } = useFetch('/admin/themes', token);
  const fresh = (theme = 'newYear') => ({ theme, startAt: toLocalInput(new Date()), endAt: toLocalInput(new Date(Date.now() + 2 * 86400000)), message: '', enabled: true });
  const [form, setForm] = useState(() => fresh());
  const [doomed, setDoomed] = useState(null);
  const bind = (k) => ({ className: 's-input', value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  const send = async (path, method, body, ok) => {
    try { await call(path, { method, body }); toast.success(ok); reload(); return true; } catch (e) { toast.error(e.message); return false; }
  };
  const add = async (e) => {
    e.preventDefault();
    if (await send('/admin/themes', 'POST', { ...form, startAt: new Date(form.startAt).toISOString(), endAt: new Date(form.endAt).toISOString() }, 'Theme scheduled')) setForm(fresh(form.theme));
  };
  const now = new Date();
  const running = data?.filter((s) => s.enabled && new Date(s.startAt) <= now && new Date(s.endAt) > now).sort((a, b) => new Date(b.startAt) - new Date(a.startAt))[0];
  const status = (s) => (!s.enabled ? ['grey', 'Paused'] : s._id === running?._id ? ['green', 'Live now'] : new Date(s.endAt) <= now ? ['grey', 'Finished'] : new Date(s.startAt) > now ? ['blue', 'Upcoming'] : ['amber', 'Overridden']);
  const t = THEMES[form.theme];
  return (
    <>
      <PageHead title="Festival themes" sub="Pick a theme, choose the dates and schedule it. The everyday theme shows the rest of the time." />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="grid grid-cols-2 content-start gap-3 sm:grid-cols-3">
          {Object.entries(THEMES).filter(([k]) => k !== 'default').map(([k, v]) => (
            <button key={k} type="button" aria-pressed={form.theme === k} onClick={() => setForm({ ...form, theme: k, message: '' })} className={`cursor-pointer overflow-hidden rounded-2xl border-2 bg-white text-left transition hover:-translate-y-0.5 ${form.theme === k ? 'border-[#5b4bdb] shadow-lg' : 'border-transparent shadow-sm'}`}>
              <span className="flex h-24 items-center justify-center gap-2" style={{ background: v.sky }}>
                {SCENES[k].items.slice(0, 2).map(([n], i) => <Art key={i} name={n} className="size-14" />)}
              </span>
              <span className="block p-3 text-sm font-bold">{v.label}</span>
            </button>
          ))}
        </div>
        <form onSubmit={add} className="s-card h-fit space-y-4 xl:sticky xl:top-24">
          <h2 className="text-base">Schedule: {t.label}</h2>
          <div className="grid h-24 place-items-center rounded-xl p-3 text-center font-display text-xl" style={{ background: t.sky, color: t.night ? '#fff' : t.ink }}>{form.message || t.greeting}</div>
          <label className="block"><span className="s-label">Banner message (optional)</span><input {...bind('message')} maxLength={140} placeholder={t.greeting} /></label>
          <label className="block"><span className="s-label">Starts</span><input type="datetime-local" required {...bind('startAt')} /></label>
          <label className="block"><span className="s-label">Ends</span><input type="datetime-local" required min={form.startAt} {...bind('endAt')} /></label>
          <div className="grid grid-cols-2 gap-2">
            <a href={`/?theme=${form.theme}`} target="_blank" rel="noreferrer" className="s-btn"><FaEye aria-hidden="true" /> Preview</a>
            <button className="s-btn s-primary">Schedule</button>
          </div>
          <p className="text-xs text-slate-400">Times use your device's time zone. If two overlap, the one that started later wins.</p>
        </form>
      </div>
      <div className="s-card mt-6 !p-0">
        <h2 className="border-b border-slate-100 p-4 text-base">Your schedule</h2>
        {loading && !data ? <Loader /> : error ? <ErrorState error={error} retry={reload} /> : !data.length ? <Empty title="No themes scheduled" text="The everyday sunshine theme is showing." /> : (
          <ul className="divide-y divide-slate-100">
            {data.map((s) => (
              <li key={s._id} className="flex flex-wrap items-center gap-3 p-4">
                <span className="grid size-12 place-items-center rounded-xl" style={{ background: THEMES[s.theme]?.sky }}><Art name={SCENES[s.theme]?.corner} className="size-9" /></span>
                <div className="min-w-48 flex-1"><p className="flex flex-wrap items-center gap-2 font-bold">{THEMES[s.theme]?.label}<Badge tone={status(s)[0]}>{status(s)[1]}</Badge></p><p className="text-sm text-slate-500">{when(s.startAt)} to {when(s.endAt)}</p></div>
                <button className="s-btn" onClick={() => send(`/admin/themes/${s._id}`, 'PUT', { theme: s.theme, startAt: s.startAt, endAt: s.endAt, message: s.message, enabled: !s.enabled }, 'Updated')}>{s.enabled ? <><FaPause aria-hidden="true" /> Pause</> : <><FaPlay aria-hidden="true" /> Resume</>}</button>
                <button className="s-icon hover:!text-rose-600" aria-label="Delete schedule" onClick={() => setDoomed(s)}><FaTrash /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {doomed && <Confirm title="Delete this schedule?" text={`${THEMES[doomed.theme]?.label} will no longer be scheduled.`} onCancel={() => setDoomed(null)} onConfirm={() => { send(`/admin/themes/${doomed._id}`, 'DELETE', undefined, 'Deleted'); setDoomed(null); }} />}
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
      <PageHead title="Games" sub="Choose what children see and which games come first." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.map((g) => (
          <div key={g.slug} className="s-card space-y-4">
            <div className="flex items-start justify-between gap-2"><div><h2 className="text-base">{GAME_INFO[g.slug][0]}</h2><p className="text-sm text-slate-500">{GAME_INFO[g.slug][2]}</p></div><Badge tone={g.enabled ? 'green' : 'grey'}>{g.enabled ? 'Live' : 'Hidden'}</Badge></div>
            <p className="text-2xl font-extrabold tabular-nums text-slate-900">{stats.data?.games.find((x) => x.slug === g.slug)?.plays ?? 0}<span className="ml-2 text-sm font-normal text-slate-400">plays</span></p>
            {[['enabled', 'Visible on website'], ['featured', 'Show first']].map(([k, l]) => <label key={k} className="flex items-center justify-between font-bold">{l}<input type="checkbox" className="s-switch" checked={g[k]} onChange={(e) => toggle(g.slug, { [k]: e.target.checked })} /></label>)}
            <a href={`/games/${g.slug}`} target="_blank" rel="noreferrer" className="s-btn w-full"><FaPlay aria-hidden="true" /> Try it</a>
          </div>
        ))}
      </div>
    </>
  );
}

export function Notifications() {
  const { token, call } = useAdmin();
  const { data, error, reload } = useFetch('/admin/notifications', token);
  const blank = { title: '', body: '', url: '/' };
  const [form, setForm] = useState(blank);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const bind = (k) => ({ className: 's-input', value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });
  const send = async () => {
    setConfirm(false);
    setBusy(true);
    try {
      const r = await call('/admin/notifications', { method: 'POST', body: form });
      toast.success(`Sent to ${r.sent} device(s)`);
      setForm(blank);
      reload();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };
  if (error) return <ErrorState error={error} retry={reload} />;
  if (!data) return <Loader />;
  return (
    <>
      <PageHead title="Notifications" sub={`${data.subscribers} subscribed device(s). New posts and YouTube videos are announced automatically.`} />
      {!data.ready && <FirebaseWarning />}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <form className="s-card space-y-4" onSubmit={(e) => { e.preventDefault(); setConfirm(true); }}>
          <h2 className="text-base">Send a message</h2>
          <label className="block"><span className="s-label">Title <span className="font-normal text-slate-400">{form.title.length}/65</span></span><input {...bind('title')} required minLength={3} maxLength={65} placeholder="Happy New Year!" /></label>
          <label className="block"><span className="s-label">Message <span className="font-normal text-slate-400">{form.body.length}/160</span></span><textarea {...bind('body')} required minLength={3} maxLength={160} rows={3} /></label>
          <label className="block"><span className="s-label">Opens this page</span><input {...bind('url')} required pattern="\/.*" placeholder="/games" /></label>
          <button className="s-btn s-primary" disabled={busy || !data.ready}><FaPaperPlane aria-hidden="true" /> {busy ? 'Sending…' : 'Send now'}</button>
        </form>
        <div className="h-fit rounded-3xl bg-slate-900 p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-400">Preview</p>
          <div className="flex gap-3 rounded-2xl bg-white p-3"><img src="/icons/icon-192.png" alt="" className="size-11" /><div className="min-w-0"><p className="break-words font-extrabold text-slate-900">{form.title || 'Your title'}</p><p className="break-words text-sm text-slate-600">{form.body || 'Your message will look like this.'}</p></div></div>
        </div>
      </div>
      <div className="s-card mt-6 !p-0">
        <h2 className="border-b border-slate-100 p-4 text-base">History</h2>
        {!data.history.length ? <p className="p-8 text-center text-slate-400">Nothing sent yet.</p> : (
          <ul className="divide-y divide-slate-100">
            {data.history.map((n) => (
              <li key={n._id} className="flex flex-wrap items-center justify-between gap-2 p-4"><div className="min-w-0"><p className="font-bold">{n.title}</p><p className="truncate text-sm text-slate-500">{n.body}</p></div><p className="flex items-center gap-2 text-xs text-slate-400"><Badge tone={n.kind === 'custom' ? 'violet' : 'blue'}>{n.kind === 'custom' ? 'Message' : 'Auto'}</Badge>{n.sent} sent{n.failed ? `, ${n.failed} failed` : ''} · {formatDate(n.createdAt)}</p></li>
            ))}
          </ul>
        )}
      </div>
      {confirm && <Confirm title="Send to everyone?" action="Send" text={`This goes to ${data.subscribers} device(s) and cannot be recalled.`} onCancel={() => setConfirm(false)} onConfirm={send} />}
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
    <>
      <PageHead title="Account" sub="Changing your password signs out every other device." />
      <form onSubmit={submit} className="s-card max-w-md space-y-4">
        {[['current', 'Current password'], ['next', 'New password (10+ characters)'], ['again', 'Repeat new password']].map(([n, l]) => <label key={n} className="block"><span className="s-label">{l}</span><input name={n} type="password" required minLength={n === 'current' ? 1 : 10} autoComplete={n === 'current' ? 'current-password' : 'new-password'} className="s-input" /></label>)}
        <button className="s-btn s-primary">Update password</button>
      </form>
    </>
  );
}