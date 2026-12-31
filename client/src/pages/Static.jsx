import { Link, useLocation } from 'react-router-dom';
import { useSeo, CONTACT, YOUTUBE, INSTAGRAM } from '../lib';
import { PAGES } from '../seo-data';
import { STATIC_TEXT } from '../static-text';
import { ExternalLink } from '../components/Layout';
import { Mascot, Reveal } from '../components/ui';

export default function Static() {
  const path = useLocation().pathname.replace(/\/$/, '');
  const [title, description] = PAGES[path];
  useSeo({ title, description, path });
  const page = STATIC_TEXT[path];
  return (
    <section className="wrap mt-10 grid gap-10 lg:grid-cols-[1fr_18rem]">
      <div>
        <h1 className="title-pop mb-6 text-5xl">{page.heading}</h1>
        <div className="space-y-5">
          {page.blocks.map(([h, p], i) => <Reveal key={h} delay={i * 0.05} className="card p-6"><h2 className="mb-2 text-2xl">{h}</h2><p className="text-lg">{p}</p></Reveal>)}
          {path === '/contact' && (
            <div className="flex flex-wrap gap-3">
              {CONTACT && <a className="btn btn-accent" href={`mailto:${CONTACT}`}>Email us</a>}
              <ExternalLink className="btn" href={YOUTUBE}>YouTube</ExternalLink>
              {INSTAGRAM && <ExternalLink className="btn" href={INSTAGRAM}>Instagram</ExternalLink>}
            </div>
          )}
          {path === '/about' && <Link to="/games" className="btn btn-accent">Play with Toffee</Link>}
        </div>
      </div>
      <Mascot pose={path === '/about' ? 'wave' : 'point'} className="animate-bob mx-auto h-80 w-auto self-start" />
    </section>
  );
}
