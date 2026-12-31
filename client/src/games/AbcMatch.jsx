import { Quiz, shuffle, pick } from './shared';

const WORDS = [['A', 'Apple', '🍎'], ['B', 'Ball', '⚽'], ['C', 'Cat', '🐱'], ['D', 'Dog', '🐶'], ['E', 'Elephant', '🐘'], ['F', 'Fish', '🐟'], ['G', 'Grapes', '🍇'], ['H', 'House', '🏠'], ['I', 'Ice cream', '🍨'], ['K', 'Kite', '🪁'], ['L', 'Lion', '🦁'], ['M', 'Mango', '🥭'], ['O', 'Orange', '🍊'], ['P', 'Parrot', '🦜'], ['R', 'Rainbow', '🌈'], ['S', 'Sun', '☀️'], ['T', 'Tiger', '🐯'], ['U', 'Umbrella', '☂️'], ['Z', 'Zebra', '🦓']];

function make(previous) {
  const [letter, word, art] = pick(WORDS.filter((w) => w[0] !== previous));
  const others = shuffle(WORDS.map((w) => w[0]).filter((l) => l !== letter)).slice(0, 3);
  return {
    answer: letter,
    prompt: `${word} starts with…`,
    say: `${word}. Which letter does ${word} start with?`,
    art: <div className="text-8xl" role="img" aria-label={word}>{art}</div>,
    choices: shuffle([letter, ...others]).map((l) => ({ key: l, label: l, content: l })),
  };
}
export default function AbcMatch() { return <Quiz make={make} />; }
