import { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import { Mascot } from './ui';

const sum = () => ({ a: 4 + Math.floor(Math.random() * 5), b: 3 + Math.floor(Math.random() * 6) });

export default function GrownUpCheck({ text, onPass, onClose }) {
  const [q] = useState(sum);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);
  const check = (e) => {
    e.preventDefault();
    if (Number(answer) === q.a * q.b) return onPass();
    setWrong(true);
    setAnswer('');
  };
  return createPortal(
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="Grown-up check" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <motion.form initial={{ scale: 0.8 }} animate={{ scale: 1 }} onSubmit={check} className="card w-full max-w-sm p-6 text-center text-ink">
        <Mascot pose="point" alt="" className="mx-auto h-28 w-auto" />
        <h2 className="text-3xl">Grown-ups only</h2>
        <p className="my-2">{text} What is {q.a} × {q.b}?</p>
        <input autoFocus inputMode="numeric" className="field text-center text-2xl" value={answer} onChange={(e) => setAnswer(e.target.value)} aria-label="Your answer" />
        {wrong && <p className="mt-1 font-bold text-berry">Not quite, try again.</p>}
        <div className="mt-5 flex justify-center gap-3">
          <button type="button" className="btn btn-sm" onClick={onClose}>Stay here</button>
          <button className="btn btn-sm btn-accent">Continue</button>
        </div>
      </motion.form>
    </div>,
    document.body,
  );
}