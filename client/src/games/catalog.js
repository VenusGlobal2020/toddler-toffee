export const GAMES = {
  'balloon-pop': () => import('./BalloonPop'),
  'toffee-catch': () => import('./ToffeeCatch'),
  'memory-match': () => import('./MemoryMatch'),
  'shape-match': () => import('./ShapeMatch'),
  'colour-hunt': () => import('./ColourHunt'),
  'count-with-toffee': () => import('./CountGame'),
  'abc-match': () => import('./AbcMatch'),
  'rainbow-piano': () => import('./Piano'),
  'magic-paint': () => import('./Paint'),
  'peekaboo-toffee': () => import('./Peekaboo'),
};
