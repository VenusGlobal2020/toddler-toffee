import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FaMusic } from 'react-icons/fa6';
import { tone, isMuted } from '../lib';
import { Mascot } from '../components/ui';

const KEYS = [['Sa', 261.6, '#e5383b'], ['Re', 293.7, '#ff8a3d'], ['Ga', 329.6, '#ffd23f'], ['Ma', 349.2, '#2bb673'], ['Pa', 392, '#17a2b8'], ['Dha', 440, '#2f7de1'], ['Ni', 493.9, '#8e5bd9'], ['Sa′', 523.3, '#e8467c']];

export default function Piano() {
  const [notes, setNotes] = useState([]);
  const id = useRef(0);
  const play = useCallback((i) => {
    tone(KEYS[i][1], 0.7, 'triangle');
    id.current += 1;
    setNotes((n) => [...n.slice(-8), { id: id.current, i }]);
  }, []);
  useEffect(() => {
    const on = (e) => { const i = Number(e.key) - 1; if (!e.repeat && i >= 0 && i < KEYS.length) play(i); };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [play]);
  return (
    <div className="flex flex-col items-center gap-4">
      <p className="font-display text-2xl">Make your own tune!</p>
      {isMuted() && <p className="font-bold text-berry">Sound is off. Tap the speaker at the top.</p>}
      <div className="relative flex h-32 w-full items-end justify-center">
        <Mascot pose="wave" alt="" className="h-32 w-auto" />
        <AnimatePresence>
          {notes.map((n) => (
            <motion.span key={n.id} className="absolute bottom-4 text-3xl" style={{ left: `${8 + n.i * 11}%`, color: KEYS[n.i][2] }} initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -110, rotate: 30 }} transition={{ duration: 1.1 }} aria-hidden="true"><FaMusic /></motion.span>
          ))}
        </AnimatePresence>
      </div>
      <div className="flex w-full touch-manipulation gap-1 sm:gap-2">
        {KEYS.map(([name, , color], i) => (
          <motion.button key={name} whileTap={{ y: 10, scaleY: 0.95 }} onPointerDown={() => play(i)} onKeyDown={(e) => e.key === 'Enter' && play(i)} className="card flex-1 cursor-pointer pb-3 font-display text-base text-white sm:text-xl" style={{ background: color, height: 220 - i * 9, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>{name}</motion.button>
        ))}
      </div>
    </div>
  );
}
