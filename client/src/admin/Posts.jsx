import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaPlus, FaTrash, FaPen, FaCopy, FaWandMagicSparkles, FaUpload } from 'react-icons/fa6';
import { useFetch, formatDate, SITE } from '../lib';
import { Loader, Empty, ErrorState, Pager } from '../components/ui';
import { useAdmin } from './Admin';

export function PostList() {
  const { token, call } = useAdmin();
  const [filter, setFilter] = useState({ q: '', type: '', status: '', page: 1 });
  const { data, loading, error, reload } = useFetch(`/admin/posts?${new URLSearchParams(filter)}`, token);
  const set = (k) => (e) => setFilter({ ...filter, page: 1, [k]: e.target.value });
  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try {
      await call(`/admin/posts/${p._id}`, { method: 'DELETE' });
      toast.success('Deleted');
      if (data.items.length === 1 && filter.page > 1) setFilter({ ...filter, page: filter.page - 1 });
      else reload();
    } catch (e) { toast.error(e.message); }
  };
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl">Posts</h1>
        <Link to="new" className="btn btn-accent btn-sm"><FaPlus aria-hidden="true" /> New post</Link>
      </div>
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <input className="field" placeholder="Search title" value={filter.q} onChange={set('q')} aria-label="Search title" />
        <select className="field" value={filter.type} onChange={set('type')} aria-label="Type"><option value="">All types</option><option value="video">Video</option><option value="short">Short</option><option value="instagram">Instagram</option><option value="article">Article</option></select>
        <select className="field" value={filter.status} onChange={set('status')} aria-label="Status"><option value="">All status</option><option value="published">Published</option><option value="draft">Draft</option></select>
      </div>
      {loading && !data ? <Loader /> : error ? <ErrorState error={error} retry={reload} /> : !data.items.length ? <Empty title="No posts found" text="Create one, or import from YouTube on the dashboard." /> : (
        <ul className="space-y-3">
          {data.items.map((p) => (
            <li key={p._id} className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
              <img src={p.image || '/mascot/head.png'} alt="" className="h-14 w-20 rounded-lg bg-sky-50 object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{p.title}</p>
                <p className="text-sm text-slate-500">{p.type} · {p.status === 'published' && new Date(p.publishedAt) > new Date() ? 'scheduled' : p.status} {p.publishedAt && `· ${formatDate(p.publishedAt)}`} · {p.views} views</p>
              </div>
              <Link to={p._id} className="rounded-lg p-3 text-blue-600 hover:bg-blue-50" aria-label="Edit"><FaPen /></Link>
              <button onClick={() => remove(p)} className="cursor-pointer rounded-lg p-3 text-red-600 hover:bg-red-50" aria-label="Delete"><FaTrash /></button>
            </li>
          ))}
        </ul>
      )}
      {data && <Pager page={data.page} pages={data.pages} onChange={(page) => setFilter({ ...filter, page })} />}
    </>
  );
}

const BLANK = { type: 'video', category: 'rhymes', title: '', slug: '', excerpt: '', body: '', youtubeUrl: '', instagramUrl: '', image: '', imageAlt: '', status: 'published', publishedAt: '', featured: false, seoTitle: '', seoDescription: '', keywords: '', hashtags: '' };
const toLocal = (d) => (d ? new Date(new Date(d) - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
const splitTags = (s) => s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 20);

const Field = ({ label, hint, count, max, children }) => (
  <label className="block">
    <span className="mb-1 flex justify-between text-sm font-bold"><span>{label}</span>{max && <span className={count > max * 0.9 ? 'text-orange-600' : 'text-slate-400'}>{count}/{max}</span>}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
  </label>
);

export function PostEditor() {
  const { id } = useParams();
  const { call } = useAdmin();
  const navigate = useNavigate();
  const [form, setForm] = useState(BLANK);
  const [state, setState] = useState(id ? 'loading' : 'ready');
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!id) return;
    call(`/admin/posts/${id}`).then((p) => {
      setForm({ ...BLANK, ...Object.fromEntries(Object.keys(BLANK).filter((k) => p[k] !== undefined).map((k) => [k, p[k]])), youtubeUrl: p.youtubeId ? `https://youtu.be/${p.youtubeId}` : '', publishedAt: toLocal(p.publishedAt), keywords: p.keywords.join(', '), hashtags: p.hashtags.join(', ') });
      setState('ready');
    }).catch((e) => { toast.error(e.message); setState('missing'); });
  }, [id]); // eslint-disable-line

  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (state === 'loading') return <Loader />;
  if (state === 'missing') return <Empty title="Post not found" />;

  const patch = (v) => { setForm((f) => ({ ...f, ...v })); setDirty(true); };
  const bind = (k) => ({ className: 'field', value: form[k], onChange: (e) => patch({ [k]: e.target.value }) });
  const isVideo = ['video', 'short'].includes(form.type);

  const lookup = async () => {
    if (!form.youtubeUrl) return;
    try {
      const v = await call(`/admin/youtube/lookup?url=${encodeURIComponent(form.youtubeUrl)}`);
      setForm((f) => ({ ...f, title: f.title || v.title.slice(0, 150), image: f.image || v.image, type: form.youtubeUrl.includes('/shorts/') ? 'short' : f.type }));
      setDirty(true);
      toast.success('Video details filled in');
    } catch (e) { toast.error(e.message); }
  };
  const upload = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) return toast.error('Image must be under 6 MB');
    const body = new FormData();
    body.append('image', file);
    await toast.promise(call('/admin/upload', { method: 'POST', body }).then(({ url }) => patch({ image: url })), { loading: 'Uploading…', success: 'Image ready', error: (err) => err.message });
  };
  const save = async (e) => {
    e.preventDefault();
    setState('saving');
    try {
      const body = { ...form, publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : '', keywords: splitTags(form.keywords), hashtags: splitTags(form.hashtags) };
      await call(id ? `/admin/posts/${id}` : '/admin/posts', { method: id ? 'PUT' : 'POST', body });
      setDirty(false);
      toast.success('Saved!');
      navigate('/admin/posts');
    } catch (err) {
      toast.error(err.message);
      setState('ready');
    }
  };
  const caption = [form.title, form.excerpt, form.slug && `${SITE}/post/${form.slug}`, splitTags(form.hashtags).map((h) => `#${h.replace(/[#\s]/g, '')}`).join(' ')].filter(Boolean).join('\n\n');

  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1fr_24rem]">
      <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
        <h1 className="text-3xl">{id ? 'Edit post' : 'New post'}</h1>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Type"><select {...bind('type')}><option value="video">YouTube video</option><option value="short">YouTube Short</option><option value="instagram">Instagram post / reel</option><option value="article">Article</option></select></Field>
          <Field label="Category"><select {...bind('category')}>{['rhymes', 'learning', 'stories', 'culture', 'devotional', 'activities', 'parents'].map((c) => <option key={c}>{c}</option>)}</select></Field>
        </div>
        {isVideo && <Field label="YouTube link" hint="Title and thumbnail fill in automatically."><div className="flex gap-2"><input {...bind('youtubeUrl')} required onBlur={() => !form.title && lookup()} placeholder="https://youtu.be/…" /><button type="button" className="btn btn-sm" onClick={lookup}><FaWandMagicSparkles aria-hidden="true" /> Fill</button></div></Field>}
        {form.type === 'instagram' && <Field label="Instagram post or reel link"><input {...bind('instagramUrl')} required placeholder="https://www.instagram.com/reel/…" /></Field>}
        <Field label="Title" count={form.title.length} max={150}><input {...bind('title')} required minLength={3} maxLength={150} /></Field>
        <Field label="Short summary" count={form.excerpt.length} max={300}><textarea {...bind('excerpt')} rows={2} maxLength={300} /></Field>
        <Field label="Full text" hint="Markdown works: ## heading, **bold**, - list"><textarea {...bind('body')} rows={10} maxLength={30000} /></Field>
        <Field label="Cover image" hint={form.type === 'instagram' ? 'Upload a picture: Instagram does not give us one.' : 'Leave empty to use the video thumbnail.'}>
          <div className="flex gap-2"><input {...bind('image')} placeholder="Image address" /><span className="btn btn-sm relative"><FaUpload aria-hidden="true" /> Upload<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={upload} className="absolute inset-0 cursor-pointer opacity-0" /></span></div>
        </Field>
        {form.image && <img src={form.image} alt="Preview" className="max-h-40 rounded-xl" />}
        <Field label="Image description (alt text)"><input {...bind('imageAlt')} maxLength={160} /></Field>
      </div>

      <div className="space-y-6">
        <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <Field label="Status"><select {...bind('status')}><option value="published">Published</option><option value="draft">Draft</option></select></Field>
          <Field label="Publish date" hint="A future time schedules the post."><input type="datetime-local" {...bind('publishedAt')} /></Field>
          <label className="flex items-center gap-2 font-bold"><input type="checkbox" checked={form.featured} onChange={(e) => patch({ featured: e.target.checked })} /> Featured</label>
          <button className="btn btn-accent w-full" disabled={state === 'saving'}>{state === 'saving' ? 'Saving…' : 'Save post'}</button>
        </div>
        <div className="space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-2xl">Google and social</h2>
          <p className="text-xs text-slate-500">Empty fields are filled in automatically when you save.</p>
          <Field label="Search title" count={form.seoTitle.length} max={70}><input {...bind('seoTitle')} maxLength={70} /></Field>
          <Field label="Search description" count={form.seoDescription.length} max={170}><textarea {...bind('seoDescription')} rows={3} maxLength={170} /></Field>
          <Field label="Keywords" hint="Comma separated"><textarea {...bind('keywords')} rows={2} /></Field>
          <Field label="Hashtags" hint="Comma separated"><textarea {...bind('hashtags')} rows={2} /></Field>
          <Field label="Web address (slug)"><input {...bind('slug')} maxLength={100} placeholder="made from the title" /></Field>
          <div className="rounded-xl border p-3">
            <p className="truncate text-lg text-blue-800">{form.seoTitle || form.title || 'Your title'}</p>
            <p className="truncate text-sm text-green-700">{SITE}/post/{form.slug || '…'}</p>
            <p className="line-clamp-2 text-sm text-slate-600">{form.seoDescription || form.excerpt || 'Your description'}</p>
          </div>
          <button type="button" className="btn btn-sm w-full" onClick={() => navigator.clipboard?.writeText(caption).then(() => toast.success('Caption copied'))}><FaCopy aria-hidden="true" /> Copy social caption</button>
        </div>
      </div>
    </form>
  );
}
