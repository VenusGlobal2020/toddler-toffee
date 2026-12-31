import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { FaStar } from 'react-icons/fa6';
import { celebrate, sfx, speak } from '../lib';
import { Mascot } from '../components/ui';

export const shuffle = (a) => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};
export const pick = (a) => a[Math.floor(Math.random() * a.length)];

export function Win({ again, text = 'You did it!' }) {
  useEffect(() => { celebrate(); sfx.win(); speak(text); }, [text]);
  return (
    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }} className="flex flex-col items-center gap-3 py-6 text-center">
      <Mascot pose="wave" className="h-52 w-auto" />
      <div className="flex gap-2 text-4xl text-amber-400" aria-hidden="true">{[0, 1, 2].map((i) => <motion.span key={i} initial={{ rotate: -180, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.2 + i * 0.15 }}><FaStar /></motion.span>)}</div>
      <h2 className="text-4xl">{text}</h2>
      <button className="btn btn-accent" onClick={again}>Play again</button>
    </motion.div>
  );
}

// Shared "question with choices" game: colours, counting and alphabet build on it.
export function Quiz({ make, rounds = 6 }) {
  const [step, setStep] = useState(0);
  const [q, setQ] = useState(() => make());
  const [wrong, setWrong] = useState([]);
  const [locked, setLocked] = useState(false);
  const timer = useRef();
  useEffect(() => { if (step < rounds) speak(q.say); }, [q, step, rounds]);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (step >= rounds) return <Win again={() => { setStep(0); setQ(make()); }} />;
  const choose = (c) => {
    if (locked) return;
    if (c.key !== q.answer) { sfx.oops(); setWrong((w) => [...w, c.key]); return; }
    sfx.good();
    setLocked(true);
    timer.current = setTimeout(() => { setStep((s) => s + 1); setQ(make(q.answer)); setWrong([]); setLocked(false); }, 700);
  };
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <p className="font-bold" aria-live="polite">Star {step + 1} of {rounds}</p>
      <button className="cursor-pointer font-display text-3xl" onClick={() => speak(q.say)}>{q.prompt}</button>
      {q.art}
      <div className="grid w-full max-w-md grid-cols-2 gap-4">
        {q.choices.map((c) => (
          <motion.button key={`${step}-${c.key}`} initial={{ scale: 0 }} animate={wrong.includes(c.key) ? { x: [-10, 10, -6, 6, 0], opacity: 0.35, scale: 1 } : { scale: locked && c.key === q.answer ? 1.12 : 1 }} whileTap={{ scale: 0.9 }} onClick={() => choose(c)} disabled={wrong.includes(c.key)} className="card grid h-28 cursor-pointer place-items-center font-display text-5xl" style={c.style} aria-label={c.label}>
            {c.content}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

