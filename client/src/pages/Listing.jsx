import { useEffect, useState } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { FaMagnifyingGlass, FaInstagram } from 'react-icons/fa6';
import { useFetch, useSeo, INSTAGRAM } from '../lib';
import { PAGES } from '../seo-data';
import { ExternalLink } from '../components/Layout';
import { Grid, PostCard, Loader, Empty, ErrorState, Pager } from '../components/ui';

const VIEWS = {
  '/videos': { title: 'Videos', type: 'video,short', cats: ['rhymes', 'learning', 'stories', 'culture', 'devotional'], empty: 'New videos will pop up here soon.' },
  '/blog': { title: 'Ideas and activities', type: 'article', cats: ['activities', 'parents', 'culture', 'learning', 'stories'], empty: 'Fresh ideas are on the way.' },
  '/instagram': { title: 'From Instagram', type: 'instagram', cats: [], empty: 'Instagram moments will show here soon.' },
};

export default function Listing() {
  const { pathname } = useLocation();
  const view = VIEWS[pathname.replace(/\/$/, '')] || VIEWS['/videos'];
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  const update = (next) => setParams(Object.fromEntries(Object.entries({ category, q, page: '', ...next }).filter(([, v]) => v && v !== 1)));
  useEffect(() => {
    if (text === q) return undefined;
    const id = setTimeout(() => update({ q: text.trim() }), 400);
    return () => clearTimeout(id);
  }, [text]); // eslint-disable-line

  const [title, description] = PAGES[pathname.replace(/\/$/, '')] || PAGES['/videos'];
  useSeo({ title, description, path: pathname, noindex: Boolean(q) });
  const { data, loading, error, reload } = useFetch(`/posts?${new URLSearchParams({ type: view.type, category, q, page, limit: 12 })}`);

  return (
    <section className="wrap mt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="title-pop text-5xl">{view.title}</h1>
        <label className="card flex items-center gap-2 !rounded-full px-4 py-2">
          <FaMagnifyingGlass aria-hidden="true" /><span className="sr-only">Search</span>
          <input type="search" value={text} maxLength={60} onChange={(e) => setText(e.target.value)} placeholder="Search…" className="bg-transparent outline-none" />
        </label>
      </div>
      {pathname.startsWith('/instagram') && INSTAGRAM && <ExternalLink href={INSTAGRAM} className="btn btn-accent mb-8"><FaInstagram aria-hidden="true" /> Follow us</ExternalLink>}
      {view.cats.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-3">
          {['', ...view.cats].map((c) => <button key={c} className={`btn btn-sm capitalize ${category === c ? 'btn-sun' : ''}`} onClick={() => update({ category: c })} aria-pressed={category === c}>{c || 'All'}</button>)}
        </div>
      )}
      {loading && !data ? <Loader /> : error ? <ErrorState error={error} retry={reload} /> : data.items.length ? (
        <>
          <Grid>{data.items.map((p, i) => <PostCard key={p._id} post={p} index={i} />)}</Grid>
          <Pager page={page} pages={data.pages} onChange={(p) => { update({ page: p }); window.scrollTo({ top: 0 }); }} />
        </>
      ) : (
        <Empty title={q || category || page > 1 ? 'Toffee looked everywhere!' : undefined} text={q || category || page > 1 ? 'Nothing matched. Try something else.' : view.empty}>
          {(q || category || page > 1) && <button className="btn btn-accent" onClick={() => setParams({})}>Show everything</button>}
        </Empty>
      )}
    </section>
  );
}
