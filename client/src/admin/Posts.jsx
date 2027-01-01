import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FaPlus, FaTrash, FaPen, FaCopy, FaWandMagicSparkles, FaUpload, FaMagnifyingGlass, FaArrowLeft, FaStar, FaCloudArrowUp } from 'react-icons/fa6';
import { PageHead, Badge, Confirm, toLocalInput as toLocal } from './kit';
import { useFetch, formatDate, SITE } from '../lib';
import { Loader, Empty, ErrorState, Pager } from '../components/ui';
import { useAdmin } from './Admin';

export function PostList() {
  const { token, call } = useAdmin();
  const [filter, setFilter] = useState({ q: '', type: '', status: '', page: 1 });
  const { data, loading, error, reload } = useFetch(`/admin/posts?${new URLSearchParams(filter)}`, token);
  const [doomed, setDoomed] = useState(null);
  const set = (k, v) => setFilter({ ...filter, page: 1, [k]: v });
  const remove = async () => {
    const p = doomed;
    setDoomed(null);
    try {
      await call(`/admin/posts/${p._id}`, { method: 'DELETE' });
      toast.success('Deleted');
      if (data.items.length === 1 && filter.page > 1) setFilter({ ...filter, page: filter.page - 1 });
      else reload();
    } catch (e) { toast.error(e.message); }
  };
  const state = (p) => (p.status === 'draft' ? ['grey', 'Draft'] : new Date(p.publishedAt) > new Date() ? ['amber', 'Scheduled'] : ['green', 'Published']);
  return (
    <>
      <PageHead title="Posts" sub={data ? `${data.total} in total` : 'Videos, Shorts, Instagram and articles'}>
        <Link to="new" className="s-btn s-primary"><FaPlus aria-hidden="true" /> New post</Link>
      </PageHead>
      <div className="s-card !p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
          <div className="s-tabs" role="group" aria-label="Status">
            {[['', 'All'], ['published', 'Published'], ['draft', 'Drafts']].map(([v, l]) => <button key={v} aria-pressed={filter.status === v} onClick={() => set('status', v)}>{l}</button>)}
          </div>
          <label className="relative min-w-48 flex-1">
            <FaMagnifyingGlass className="absolute left-3.5 top-3.5 text-slate-400" aria-hidden="true" />
            <input className="s-input !pl-10" placeholder="Search by title" value={filter.q} onChange={(e) => set('q', e.target.value)} aria-label="Search title" />
          </label>
          <select className="s-input !w-auto" value={filter.type} onChange={(e) => set('type', e.target.value)} aria-label="Type"><option value="">All types</option><option value="video">Video</option><option value="short">Short</option><option value="instagram">Instagram</option><option value="article">Article</option></select>
        </div>
        {loading && !data ? <Loader /> : error ? <ErrorState error={error} retry={reload} /> : !data.items.length ? <Empty title="No posts found" text="Create one, or import from YouTube on the dashboard." /> : (
          <ul className="divide-y divide-slate-100">
            {data.items.map((p) => (
              <li key={p._id} className="flex items-center gap-2 p-3 hover:bg-slate-50/70 sm:gap-4 sm:p-4">
                <img src={p.image || '/mascot/head.png'} alt="" className="h-12 w-14 shrink-0 rounded-xl bg-slate-100 object-cover sm:h-14 sm:w-24" />
                <div className="min-w-0 flex-1">
                  <Link to={p._id} className="line-clamp-2 font-bold text-slate-900 hover:text-[#4a3bc4]">{p.featured && <FaStar className="mr-1 inline text-amber-400" aria-label="Featured" />}{p.title}</Link>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500"><Badge tone={state(p)[0]}>{state(p)[1]}</Badge><span className="capitalize">{p.type}</span>{p.publishedAt && <span>{formatDate(p.publishedAt)}</span>}<span>{p.views} views</span></p>
                </div>
                <Link to={p._id} className="s-icon" aria-label={`Edit ${p.title}`}><FaPen /></Link>
                <button onClick={() => setDoomed(p)} className="s-icon hover:!text-rose-600" aria-label={`Delete ${p.title}`}><FaTrash /></button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {data && <Pager page={data.page} pages={data.pages} onChange={(page) => setFilter({ ...filter, page })} />}
      {doomed && <Confirm title="Delete this post?" text={`"${doomed.title}" will be removed. This cannot be undone.`} onCancel={() => setDoomed(null)} onConfirm={remove} />}
    </>
  );
}

const BLANK = { type: 'video', category: 'rhymes', title: '', slug: '', excerpt: '', body: '', youtubeUrl: '', instagramUrl: '', image: '', imageAlt: '', status: 'published', publishedAt: '', featured: false, notify: true, seoTitle: '', seoDescription: '', keywords: '', hashtags: '' };
const splitTags = (s) => s.split(/[,\n]/).map((x) => x.trim()).filter(Boolean).slice(0, 20);

const Field = ({ label, hint, count, max, children }) => (
  <label className="block">
    <span className="s-label"><span>{label}</span>{max && <span className={count > max * 0.9 ? 'text-orange-600' : 'font-normal text-slate-400'}>{count}/{max}</span>}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
  </label>
);

export function PostEditor() {
  const { id } = useParams();
  const { call } = useAdmin();
  const navigate = useNavigate();
  const [form, setForm] = useState(BLANK);
  const [state, setState] = useState(id ? 'loading' : 'ready');
  const [dirty, setDirty] = useState(false);
  const [tab, setTab] = useState('content');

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
  const bind = (k) => ({ className: 's-input', value: form[k], onChange: (e) => patch({ [k]: e.target.value }) });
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
    <form onSubmit={save} onInvalidCapture={() => setTab('content')}>
      <PageHead title={id ? 'Edit post' : 'New post'} sub={dirty ? 'You have unsaved changes' : 'Share something with families'}>
        <Link to="/admin/posts" className="s-btn"><FaArrowLeft aria-hidden="true" /> Back</Link>
        <button className="s-btn s-primary" disabled={state === 'saving'}><FaCloudArrowUp aria-hidden="true" /> {state === 'saving' ? 'Saving…' : form.status === 'draft' ? 'Save draft' : 'Publish'}</button>
      </PageHead>
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-4">
          <div className="s-tabs">
            <button type="button" aria-pressed={tab === 'content'} onClick={() => setTab('content')}>Content</button>
            <button type="button" aria-pressed={tab === 'seo'} onClick={() => setTab('seo')}>Google and social</button>
          </div>
          {/* Both panels stay mounted so required fields are always checked. */}
          <div className={`s-card space-y-5 ${tab === 'content' ? '' : 'sr-only'}`} inert={tab !== 'content'}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Type"><select {...bind('type')}><option value="video">YouTube video</option><option value="short">YouTube Short</option><option value="instagram">Instagram post / reel</option><option value="article">Article</option></select></Field>
              <Field label="Category"><select {...bind('category')}>{['rhymes', 'learning', 'stories', 'culture', 'devotional', 'activities', 'parents'].map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}</select></Field>
            </div>
            {isVideo && <Field label="YouTube link" hint="Title and thumbnail fill in automatically."><div className="flex gap-2"><input {...bind('youtubeUrl')} required onBlur={() => !form.title && lookup()} placeholder="https://youtu.be/…" /><button type="button" className="s-btn" onClick={lookup}><FaWandMagicSparkles aria-hidden="true" /> Fill</button></div></Field>}
            {form.type === 'instagram' && <Field label="Instagram post or reel link"><input {...bind('instagramUrl')} required placeholder="https://www.instagram.com/reel/…" /></Field>}
            <Field label="Title" count={form.title.length} max={150}><input {...bind('title')} required minLength={3} maxLength={150} /></Field>
            <Field label="Short summary" count={form.excerpt.length} max={300}><textarea {...bind('excerpt')} rows={2} maxLength={300} /></Field>
            <Field label="Full text" hint="Markdown works: ## heading, **bold**, - list"><textarea {...bind('body')} rows={12} maxLength={30000} /></Field>
          </div>
          <div className={`s-card space-y-5 ${tab === 'seo' ? '' : 'hidden'}`}>
            <p className="rounded-xl bg-[#eeebff] p-3 text-sm text-[#3d31a8]">Empty fields are filled in automatically when you save.</p>
            <div className="rounded-xl border border-slate-200 p-4">
              <p className="truncate text-lg text-blue-800">{form.seoTitle || form.title || 'Your title'}</p>
              <p className="truncate text-sm text-green-700">{SITE}/post/{form.slug || '…'}</p>
              <p className="line-clamp-2 text-sm text-slate-600">{form.seoDescription || form.excerpt || 'Your description'}</p>
            </div>
            <Field label="Search title" count={form.seoTitle.length} max={70}><input {...bind('seoTitle')} maxLength={70} /></Field>
            <Field label="Search description" count={form.seoDescription.length} max={170}><textarea {...bind('seoDescription')} rows={3} maxLength={170} /></Field>
            <Field label="Keywords" hint="Comma separated"><textarea {...bind('keywords')} rows={2} /></Field>
            <Field label="Hashtags" hint="Comma separated"><textarea {...bind('hashtags')} rows={2} /></Field>
            <Field label="Web address (slug)"><input {...bind('slug')} maxLength={100} placeholder="made from the title" /></Field>
            <button type="button" className="s-btn" onClick={() => navigator.clipboard?.writeText(caption).then(() => toast.success('Caption copied'))}><FaCopy aria-hidden="true" /> Copy social caption</button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="s-card space-y-4">
            <h2 className="text-base">Publishing</h2>
            <Field label="Status"><select {...bind('status')}><option value="published">Published</option><option value="draft">Draft</option></select></Field>
            <Field label="Publish date" hint="A future time schedules the post."><input type="datetime-local" {...bind('publishedAt')} /></Field>
            {[['notify', 'Notify subscribers', 'Sent once, when the post goes live'], ['featured', 'Featured', 'Highlight this post']].map(([k, l, h]) => (
              <label key={k} className="flex items-center justify-between gap-3"><span><span className="block font-bold text-slate-700">{l}</span><span className="text-xs text-slate-400">{h}</span></span><input type="checkbox" className="s-switch" checked={form[k]} onChange={(e) => patch({ [k]: e.target.checked })} /></label>
            ))}
          </div>
          <div className="s-card space-y-4">
            <h2 className="text-base">Cover image</h2>
            <span className="relative grid aspect-video cursor-pointer place-items-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center text-slate-500">
              {form.image ? <img src={form.image} alt="Preview" className="size-full object-cover" /> : <span><FaUpload className="mx-auto mb-2 text-2xl" aria-hidden="true" />Click to upload<br /><span className="text-xs">JPG, PNG or WebP, up to 6 MB</span></span>}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={upload} className="absolute inset-0 cursor-pointer opacity-0" aria-label="Upload cover image" />
            </span>
            <Field label="Or image address" hint={form.type === 'instagram' ? 'Upload a picture: Instagram does not give us one.' : 'Leave empty to use the video thumbnail.'}><input {...bind('image')} /></Field>
            <Field label="Image description (alt text)"><input {...bind('imageAlt')} maxLength={160} /></Field>
          </div>
        </div>
      </div>
    </form>
  );
}