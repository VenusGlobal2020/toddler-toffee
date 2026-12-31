import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Win, shuffle } from './shared';
import { sfx, speak } from '../lib';

const SHAPES = {
  circle: ['#ff5a7a', <circle key="c" cx="50" cy="50" r="42" />],
  square: ['#2f7de1', <rect key="s" x="12" y="12" width="76" height="76" rx="6" />],
  triangle: ['#2bb673', <path key="t" d="M50 8 94 88H6z" />],
  star: ['#ffb400', <path key="st" d="M50 5l13 29 32 3-24 22 7 32-28-17-28 17 7-32L5 37l32-3z" />],
  heart: ['#e8467c', <path key="h" d="M50 90C10 62 0 40 12 22c10-14 30-12 38 4 8-16 28-18 38-4 12 18 2 40-38 68z" />],
  diamond: ['#9b5de5', <path key="d" d="M50 4 90 50 50 96 10 50z" />],
};
const Shape = ({ name, hole }) => (
  <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true" fill={hole ? '#e2e8f0' : SHAPES[name][0]} stroke="#23306b" strokeWidth="4" strokeDasharray={hole ? '8 6' : undefined} strokeLinejoin="round">{SHAPES[name][1]}</svg>
);
const deal = () => { const names = shuffle(Object.keys(SHAPES)).slice(0, 4); return { pieces: shuffle(names), holes: shuffle(names) }; };

// Drag a shape to its home, or tap a shape and then tap its home.
export default function ShapeMatch() {
  const [round, setRound] = useState(deal);
  const [placed, setPlaced] = useState([]);
  const [selected, setSelected] = useState(null);
  const holes = useRef({});
  const dragged = useRef(false);
  if (placed.length === 4) return <Win again={() => { setRound(deal()); setPlaced([]); }} />;

  const attempt = (piece, hole) => {
    if (piece !== hole) return sfx.oops();
    sfx.good(); speak(piece); setPlaced((p) => [...p, piece]); setSelected(null);
  };
  const drop = (piece, e) => {
    const x = e.clientX ?? e.changedTouches?.[0]?.clientX;
    const y = e.clientY ?? e.changedTouches?.[0]?.clientY;
    const hit = Object.entries(holes.current).find(([, el]) => {
      const r = el?.getBoundingClientRect();
      return r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    });
    if (hit) attempt(piece, hit[0]);
  };

  return (
    <div className="flex flex-col items-center gap-10">
      <p className="font-display text-2xl">Put each shape in its home</p>
      <div className="grid w-full max-w-lg grid-cols-4 gap-3">
        {round.holes.map((n) => (
          <button key={n} ref={(el) => { holes.current[n] = el; }} className="aspect-square cursor-pointer" onClick={() => selected && attempt(selected, n)} aria-label={`${n} home`}>
            {placed.includes(n) ? <motion.span initial={{ scale: 1.6, rotate: 90 }} animate={{ scale: 1, rotate: 0 }} className="block size-full"><Shape name={n} /></motion.span> : <Shape name={n} hole />}
          </button>
        ))}
      </div>
      <div className="grid w-full max-w-lg grid-cols-4 gap-3">
        {round.pieces.map((n) => (placed.includes(n) ? <span key={n} /> : (
          <motion.button key={n} drag dragSnapToOrigin whileDrag={{ scale: 1.2, zIndex: 20 }}
            onPointerDown={() => { dragged.current = false; }}
            onDragStart={() => { dragged.current = true; }}
            onDragEnd={(e) => drop(n, e)}
            onClick={() => { if (!dragged.current) { sfx.pop(); setSelected(n); } }}
            animate={{ y: selected === n ? -14 : 0 }} className="relative aspect-square cursor-grab touch-none" aria-label={n} aria-pressed={selected === n}>
            <Shape name={n} />
          </motion.button>
        )))}
      </div>
    </div>
  );
}
