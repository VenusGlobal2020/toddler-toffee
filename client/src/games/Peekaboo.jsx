import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Win } from './shared';
import { sfx } from '../lib';
import { Mascot } from '../components/ui';

export default function Peekaboo() {
  const [spot, setSpot] = useState(4);
  const [score, setScore] = useState(0);
  useEffect(() => {
    if (score >= 10) return undefined;
    const id = setTimeout(() => setSpot((s) => (s + 1 + Math.floor(Math.random() * 8)) % 9), 1700);
    return () => clearTimeout(id);
  }, [spot, score]);
  if (score >= 10) return <Win text="Found you! Well done!" again={() => setScore(0)} />;
  return (
    <div className="text-center">
      <p className="mb-4 font-display text-2xl" aria-live="polite">Found {score} of 10</p>
      <div className="mx-auto grid max-w-md grid-cols-3 gap-4">
        {Array.from({ length: 9 }, (_, i) => (
          <button key={i} className="card relative aspect-square cursor-pointer overflow-hidden !bg-[#c89262]" aria-label={spot === i ? 'Toffee is here' : 'Empty hiding spot'}
            onClick={() => { if (spot !== i) return sfx.oops(); sfx.good(); setScore((s) => s + 1); setSpot((i + 1 + Math.floor(Math.random() * 8)) % 9); }}>
            <AnimatePresence>
              {spot === i && <motion.span key="t" initial={{ y: '100%' }} animate={{ y: '8%' }} exit={{ y: '100%' }} className="absolute inset-0"><Mascot pose="head" alt="" className="size-full" /></motion.span>}
            </AnimatePresence>
            <span className="absolute inset-x-0 bottom-0 h-1/5 rounded-t-[50%] bg-grass" />
          </button>
        ))}
      </div>
    </div>
  );
}
