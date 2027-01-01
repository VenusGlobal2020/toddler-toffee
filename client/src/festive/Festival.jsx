import { useEffect, useRef, useState } from 'react';
import { Fireworks } from 'fireworks-js';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { FaWandMagicSparkles } from 'react-icons/fa6';
import Art from './Art';
import { SCENES } from './scenes';
import { tone } from '../lib';
import './festive.css';

function Sky({ register }) {
  const box = useRef(null);
  useEffect(() => {
    const fw = new Fireworks(box.current, {
      intensity: window.innerWidth < 640 ? 10 : 18, delay: { min: 35, max: 70 }, traceSpeed: 5, explosion: 7, particles: window.innerWidth < 640 ? 50 : 90,
      opacity: 0.6, sound: { enabled: false }, mouse: { click: false, move: false }, hue: { min: 0, max: 360 },
    });
    fw.start();
    register((n) => fw.launch(n));
    return () => { register(null); fw.stop(true); };
  }, [register]);
  return <div ref={box} className="absolute inset-0" aria-hidden="true" />;
}

const burst = (colors, count = 90, x = Math.random(), y = 0.25 + Math.random() * 0.4) =>
  confetti({ particleCount: count, spread: 360, startVelocity: 24, gravity: 0.6, scalar: 1.3, shapes: ['circle'], colors, origin: { x, y }, disableForReducedMotion: true });

const SPLATS = [[6, 22, '#ff2e93'], [38, 8, '#00c2ff'], [54, 66, '#ffd000'], [90, 18, '#7ddf00'], [30, 78, '#a259ff']];
const Splat = ({ x, y, color, i }) => (
  <motion.svg viewBox="0 0 100 100" className="absolute w-24 sm:w-40" style={{ left: `${x}%`, top: `${y}%` }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.4, type: 'spring', bounce: 0.6 }}>
    <g fill={color} opacity=".55">
      <circle cx="50" cy="50" r="24" />
      {Array.from({ length: 11 }, (_, k) => { const a = (k / 11) * Math.PI * 2 + i; const d = 26 + ((k * 7) % 18); return <circle key={k} cx={50 + Math.cos(a) * d} cy={50 + Math.sin(a) * d} r={4 + ((k * 5) % 9)} />; })}
    </g>
  </motion.svg>
);

const Kite = ({ i }) => {
  const colors = [['#ff5a5f', '#ffb400'], ['#2ec4b6', '#7b2ff7'], ['#ff9933', '#138808'], ['#e8467c', '#4dd4ff'], ['#2f7de1', '#ffd23f']][i % 5];
  return (
    <svg viewBox="0 0 60 140" className="fx-kite absolute w-10 sm:w-14" style={{ left: `${[36, 5, 92, 50, 20][i % 5]}%`, top: `${[6, 30, 10, 58, 66][i % 5]}%`, animationDelay: `${-i * 1.3}s` }}>
      <path d="M30 0 58 32 30 70 2 32Z" fill={colors[0]} /><path d="M30 0 58 32 30 70Z" fill={colors[1]} /><path d="M30 0v70M2 32q28-14 56 0" stroke="#33230f" strokeWidth="1.5" fill="none" />
      <path d="M30 70q-14 18 0 34t0 36" stroke="#fff" strokeWidth="1.5" fill="none" />
    </svg>
  );
};

function Santa({ run }) {
  return (
    <div key={run} className="fx-santa absolute left-0 top-32 z-[1] flex items-end">
      <Art name="deer" className="fx-gallop w-12 sm:w-20" /><Art name="deer" className="fx-gallop -ml-2 w-12 sm:w-20" style={{ animationDelay: '-.3s' }} />
      <span className="mb-6 h-0.5 w-6 bg-[#8d6e63] sm:w-10" />
      <span className="relative"><Art name="santa-claus" className="absolute -top-7 left-3 w-12 sm:-top-10 sm:w-16" /><Art name="sled" className="relative w-16 sm:w-24" /></span>
      <Art name="wrapped-gift" className="mb-3 -ml-4 w-8 sm:w-11" />
    </div>
  );
}

// Decorations that live inside the home page hero.
export function FestiveScene({ theme }) {
  const scene = SCENES[theme];
  const reduced = useReducedMotion();
  const launch = useRef(null);
  const register = useRef((fn) => { launch.current = fn; }).current;
  const [extra, setExtra] = useState(0);
  const [msg, setMsg] = useState(0);
  useEffect(() => setExtra(0), [theme]);
  useEffect(() => {
    if (!scene?.splash || reduced) return undefined;
    const id = setInterval(() => !document.hidden && window.scrollY < 400 && burst(scene.colors, 45), 2600);
    return () => { clearInterval(id); confetti.reset(); };
  }, [scene, reduced]);
  if (!scene) return null;

  const act = () => {
    setExtra((n) => n + 1);
    setMsg(Date.now());
    [523, 659, 784].forEach((f, i) => tone(f, 0.2, 'triangle', i * 0.09));
    if (scene.fireworks) launch.current?.(8);
    const colors = scene.colors || ['#ffd23f', '#ff4d6d', '#4dd4ff', '#ffffff'];
    [0.2, 0.5, 0.8].forEach((x, i) => setTimeout(() => burst(colors, 70, x, 0.45), i * 180));
  };
  const rising = scene.rise ? 6 + Math.min(extra, 3) * 6 : 0;
  const year = new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear();

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {scene.fireworks && !reduced && <Sky register={register} />}
      {scene.splash && SPLATS.map(([x, y, c], i) => <Splat key={i} x={x} y={y} color={c} i={i} />)}
      {scene.year && <p className="fx-year absolute left-[47%] top-[42%] hidden font-display text-6xl text-sun lg:block" aria-hidden="true">{year}</p>}
      {scene.hang && [4, 34, 64, 95].map((x, i) => (
        <span key={x} className={`fx-hang absolute top-0 flex -translate-x-1/2 flex-col items-center ${i % 2 ? 'hidden sm:flex' : ''}`} style={{ left: `${x}%`, animationDelay: `${-i}s` }}>
          <span className="w-0.5 bg-white/80" style={{ height: 110 + (i % 3) * 30 }} /><Art name={scene.hang} className="-mt-1 w-10 sm:w-14" />
        </span>
      ))}
      {Array.from({ length: scene.kites ? Math.min(5, scene.kites + extra) : 0 }, (_, i) => <Kite key={i} i={i} />)}
      {Array.from({ length: rising }, (_, i) => (
        <svg key={`${theme}-${i}`} viewBox="0 0 40 80" className="fx-rise absolute bottom-0 z-[1] w-7 sm:w-10" style={{ left: `${(i * 29 + 3) % 97}%`, animationDelay: `${(i % 6) * 1.4}s`, animationDuration: `${9 + (i % 4) * 2}s` }}>
          <ellipse cx="20" cy="24" rx="18" ry="23" fill={scene.rise[i % scene.rise.length]} /><ellipse cx="13" cy="15" rx="4" ry="7" fill="#fff" opacity=".5" /><path d="M20 46l-4 6h8zM20 52q-8 12 0 26" fill={scene.rise[i % scene.rise.length]} stroke="#5b5b7a" strokeWidth="1" />
        </svg>
      ))}
      {scene.flyers?.map((name, i) => <Art key={i} name={name} className="fx-fly absolute w-12 sm:w-16" style={{ top: `${12 + i * 22}%`, animationDelay: `${-i * 7}s` }} />)}
      {scene.santa && <Santa run={extra} />}
      {scene.items.map(([name, x, y, size, move, hide], i) => (
        <motion.span key={`${theme}-${name}-${i}`} className={`fx-item absolute ${y === 'g' ? 'z-[1]' : ''} ${hide ? 'hidden sm:block' : ''}`}
          style={{ ...(y === 'g' ? { left: `${x}%`, bottom: 30 } : { left: '54%', top: `${56 + (y % 10)}%` }), '--size': `${size}px` }}
          initial={{ scale: 0, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.12, type: 'spring', bounce: 0.5 }}>
          <span className={`block fx-${move === 'tree' ? 'none' : move}`}><Art name={name} className="size-full" /></span>
          {move === 'tree' && [[50, 22], [40, 38], [60, 42], [32, 58], [52, 55], [70, 62], [25, 75], [45, 74], [65, 78]].map(([lx, ly], k) => (
            <span key={k} className="animate-twinkle absolute size-[7%] rounded-full" style={{ left: `${lx}%`, top: `${ly}%`, background: scene.colors[k % 4], boxShadow: `0 0 8px 2px ${scene.colors[k % 4]}`, animationDelay: `${k * 0.27}s` }} />
          ))}
        </motion.span>
      ))}
      <motion.button whileTap={{ scale: 0.9 }} whileHover={{ scale: 1.07 }} onClick={act} className="btn btn-sm btn-sun pointer-events-auto absolute bottom-24 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap lg:bottom-6">
        <FaWandMagicSparkles aria-hidden="true" /> {scene.action}
      </motion.button>
      <AnimatePresence>
        {msg > 0 && <motion.span key={msg} className="absolute bottom-36 left-1/2 text-5xl lg:bottom-20" initial={{ opacity: 1, y: 0, x: '-50%' }} animate={{ opacity: 0, y: -90 }} transition={{ duration: 1.2 }}><Art name="sparkles" className="size-16" /></motion.span>}
      </AnimatePresence>
    </div>
  );
}

const Garland = ({ type, colors }) => (
  <div className="pointer-events-none flex h-9 justify-between overflow-hidden" aria-hidden="true">
    {Array.from({ length: 48 }, (_, i) => {
      if (type === 'bunting') return <span key={i} className="fx-flag h-7 w-8 shrink-0" style={{ background: colors[i % colors.length], animationDelay: `${(i % 5) * -0.3}s` }} />;
      if (type === 'lights') return (
        <span key={i} className="flex w-8 shrink-0 flex-col items-center"><span className="h-0.5 w-full bg-[#2d3b2d]" /><span className="h-1.5 w-2 bg-[#2d3b2d]" />
          <span className="animate-twinkle h-4 w-3 rounded-b-full rounded-t-[40%]" style={{ background: colors[i % colors.length], boxShadow: `0 0 10px 3px ${colors[i % colors.length]}`, animationDelay: `${(i % 4) * 0.5}s` }} /></span>
      );
      return (
        <span key={i} className="fx-flag-soft flex w-7 shrink-0 flex-col items-center" style={{ animationDelay: `${(i % 4) * -0.4}s` }}>
          <span className="size-5 rounded-full border-4 border-dotted" style={{ background: i % 2 ? '#ffb000' : '#ff7a00', borderColor: i % 2 ? '#ffd54a' : '#ff9a2e' }} />
          {i % 3 === 0 && <span className="h-4 w-2.5 rounded-[80%_0_80%_0] bg-[#3c8c3c]" />}
        </span>
      );
    })}
  </div>
);

// Decorations shown on every page: garland under the header and a little corner friend.
export function FestiveFrame({ theme }) {
  const scene = SCENES[theme];
  if (!scene) return null;
  return (
    <>
      {scene.garland && <div className="pointer-events-none absolute inset-x-0 top-full -z-10 -mt-3"><Garland type={scene.garland} colors={scene.colors} /></div>}
    </>
  );
}

export function FestiveCorner({ theme }) {
  const scene = SCENES[theme];
  if (!scene) return null;
  return <div className="pointer-events-none fixed bottom-2 left-2 z-20 hidden w-20 opacity-90 xl:block"><Art name={scene.corner} className="fx-bob" /></div>;
}