import { motion } from 'motion/react';
import { Quiz, shuffle, pick } from './shared';
import { tone } from '../lib';

const THINGS = ['🍎', '🦆', '⭐', '🎈', '🐠', '🌸', '🚗'];

function make(previous) {
  const n = pick([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== previous));
  const thing = pick(THINGS);
  const others = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== n)).slice(0, 3);
  return {
    answer: n,
    prompt: 'How many can you see?',
    say: 'How many can you see?',
    art: (
      <div className="flex max-w-sm flex-wrap justify-center gap-3 text-5xl">
        {Array.from({ length: n }, (_, i) => <motion.button key={`${thing}${n}${i}`} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: i * 0.1 }} whileTap={{ scale: 1.5 }} onClick={() => tone(330 + i * 40)} aria-label={`item ${i + 1}`}>{thing}</motion.button>)}
      </div>
    ),
    choices: shuffle([n, ...others]).map((x) => ({ key: x, label: String(x), content: x })),
  };
}
export default function CountGame() { return <Quiz make={make} />; }
