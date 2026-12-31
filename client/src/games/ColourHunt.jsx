import { Quiz, shuffle, pick } from './shared';

const COLORS = { Red: '#e5383b', Blue: '#2f7de1', Green: '#2bb673', Yellow: '#ffd23f', Orange: '#ff8a3d', Purple: '#8e5bd9', Pink: '#ff6fa5', Brown: '#8d5a3a' };

function make(previous) {
  const answer = pick(Object.keys(COLORS).filter((c) => c !== previous));
  const others = shuffle(Object.keys(COLORS).filter((c) => c !== answer)).slice(0, 3);
  return {
    answer,
    prompt: `Tap ${answer}`,
    say: `Tap the colour ${answer}`,
    choices: shuffle([answer, ...others]).map((c) => ({ key: c, label: c, style: { background: COLORS[c] } })),
  };
}
export default function ColourHunt() { return <Quiz make={make} />; }
