// Copies only the illustrations we use (Noto Emoji, Apache-2.0) so the site does not ship thousands of icons.
// Run `npm run art` after adding a name to the list.
import { readFile, writeFile } from 'node:fs/promises';

const names = ['santa-claus','christmas-tree','wrapped-gift','snowman-without-snow','deer','sled','bell','diya-lamp','fireworks','firecracker','sparkler','sparkles','party-popper','confetti-ball','clinking-glasses','balloon','water-pistol','artist-palette','kite','sheaf-of-rice','pot-of-food','crescent-moon','mosque','red-paper-lantern','dove','glasses','heart-with-ribbon','flute','feather','peacock','amphora','butter','elephant','lotus','hibiscus','blossom','bow-and-arrow','crown','school','backpack','teddy-bear','lollipop','sun-with-face','umbrella-on-ground','soft-ice-cream','watermelon','palm-tree','glowing-star','candy','dumpling'];
const set = JSON.parse(await readFile(new URL('../node_modules/@iconify-json/noto/icons.json', import.meta.url)));
const out = Object.fromEntries(names.map((n) => {
  const icon = set.icons[n] || set.icons[set.aliases?.[n]?.parent];
  if (!icon) throw new Error(`Unknown icon ${n}`);
  return [n, { body: icon.body, w: icon.width || set.width || 16, h: icon.height || set.height || 16 }];
}));
await writeFile(new URL('../src/festive/art.json', import.meta.url), JSON.stringify(out));
console.log(`${names.length} illustrations written`);