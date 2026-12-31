import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Win, shuffle } from './shared';
import { sfx } from '../lib';
import { Mascot } from '../components/ui';

const ANIMALS = ['🐶', '🐱', '🦁', '🐘', '🐵', '🐸', '🐼', '🐰', '🦒', '🐢'];
const deal = (n) => shuffle(shuffle(ANIMALS).slice(0, n).flatMap((a) => [a, a])).map((face, id) => ({ id, face }));

export default function MemoryMatch() {
  const [pairs, setPairs] = useState(3);
  const [cards, setCards] = useState(() => deal(3));
  const [open, setOpen] = useState([]);
  const [done, setDone] = useState([]);
  const reset = (n) => { setPairs(n); setCards(deal(n)); setOpen([]); setDone([]); };

  useEffect(() => {
    if (open.length !== 2) return undefined;
    const [a, b] = open.map((i) => cards[i]);
    const match = a.face === b.face;
    const id = setTimeout(() => {
      if (match) { sfx.good(); setDone((d) => [...d, a.face]); } else sfx.oops();
      setOpen([]);
    }, match ? 400 : 900);
    return () => clearTimeout(id);
  }, [open, cards]);

  if (done.length === pairs) return <Win again={() => reset(pairs)} />;
  return (
    <div className="text-center">
      <div className="mb-4 flex justify-center gap-2">
        {[[3, 'Easy'], [6, 'Medium'], [8, 'Big']].map(([n, l]) => <button key={n} className={`btn btn-sm ${pairs === n ? 'btn-sun' : ''}`} onClick={() => reset(n)}>{l}</button>)}
      </div>
      <div className={`mx-auto grid max-w-md gap-3 ${pairs === 3 ? 'grid-cols-3' : 'grid-cols-4'}`}>
        {cards.map((c, i) => {
          const up = open.includes(i) || done.includes(c.face);
          return (
            <button key={c.id} className="aspect-square cursor-pointer [perspective:600px]" aria-label={up ? c.face : `Hidden card ${i + 1}`} onClick={() => { if (!up && open.length < 2) { sfx.pop(); setOpen((o) => [...o, i]); } }}>
              <motion.span className="relative block size-full [transform-style:preserve-3d]" animate={{ rotateY: up ? 180 : 0 }}>
                <span className="card absolute inset-0 grid place-items-center !bg-accent [backface-visibility:hidden]"><Mascot pose="head" alt="" className="w-3/4" /></span>
                <span className="card absolute inset-0 grid place-items-center text-4xl sm:text-5xl [backface-visibility:hidden] [transform:rotateY(180deg)]">{c.face}</span>
              </motion.span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
