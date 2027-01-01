// One entry per theme in themes.js.
// items: [art, left %, anchor ('g' ground or % from top), size px, motion, hideOnPhone]
export const SCENES = {
  newYear: {
    garland: 'bunting', colors: ['#ffd23f', '#ff4f8b', '#4de1ff', '#b892ff'], fireworks: true, rise: ['#ffd23f', '#ff4f8b', '#4de1ff'], year: true,
    action: 'Celebrate!', corner: 'party-popper',
    items: [['party-popper', 2, 'g', 96, 'wiggle'], ['confetti-ball', 12, 'g', 70, 'bob', true], ['wrapped-gift', 88, 'g', 80, 'wiggle'], ['clinking-glasses', 46, 'g', 70, 'wiggle', true], ['glowing-star', 44, 16, 56, 'twinkle', true]],
  },
  sankranti: {
    garland: 'bunting', colors: ['#ff5a5f', '#ffb400', '#2ec4b6'], kites: 5, action: 'Fly more kites', corner: 'kite',
    items: [['sheaf-of-rice', 2, 'g', 100, 'sway'], ['pot-of-food', 11, 'g', 80, 'bob', true], ['sheaf-of-rice', 89, 'g', 100, 'sway']],
  },
  republicDay: {
    garland: 'bunting', colors: ['#ff9933', '#ffffff', '#138808'], rise: ['#ff9933', '#ffffff', '#138808'], flyers: ['dove'], action: 'Release balloons', corner: 'flag',
    items: [['flag', 2, 'g', 150, 'none'], ['flag', 88, 'g', 130, 'none'], ['dove', 44, 18, 64, 'bob', true]],
  },
  holi: {
    garland: 'bunting', colors: ['#ff2e93', '#ffd000', '#00c2ff', '#7ddf00', '#a259ff'], splash: true, rise: ['#ff2e93', '#ffd000', '#00c2ff', '#7ddf00'],
    action: 'Throw colours!', corner: 'water-pistol',
    items: [['water-pistol', 2, 'g', 110, 'wiggle'], ['artist-palette', 13, 'g', 76, 'bob', true], ['balloon', 82, 'g', 80, 'bob'], ['water-pistol', 90, 'g', 80, 'wiggle', true]],
  },
  eid: {
    hang: 'red-paper-lantern', action: 'Sparkle!', corner: 'crescent-moon',
    items: [['mosque', 2, 'g', 140, 'none'], ['mosque', 88, 'g', 110, 'none', true], ['crescent-moon', 42, 14, 80, 'sway'], ['glowing-star', 52, 24, 40, 'twinkle'], ['wrapped-gift', 14, 'g', 60, 'bob', true]],
  },
  rakshaBandhan: {
    garland: 'toran', action: 'Shower love', corner: 'rakhi',
    items: [['rakhi', 2, 'g', 130, 'none'], ['rakhi', 44, 14, 90, 'bob', true], ['heart-with-ribbon', 14, 'g', 74, 'wiggle', true], ['candy', 84, 'g', 70, 'wiggle'], ['wrapped-gift', 91, 'g', 76, 'bob']],
  },
  independenceDay: {
    garland: 'bunting', colors: ['#ff9933', '#ffffff', '#138808'], kites: 4, rise: ['#ff9933', '#ffffff', '#138808'], action: 'Release balloons', corner: 'flag',
    items: [['flag', 2, 'g', 160, 'none'], ['flag', 88, 'g', 140, 'none'], ['dove', 44, 18, 64, 'bob', true]],
  },
  janmashtami: {
    garland: 'toran', hang: 'amphora', action: 'Play the flute', corner: 'flute',
    items: [['flute', 2, 'g', 110, 'sway'], ['butter', 13, 'g', 70, 'bob', true], ['peacock', 86, 'g', 130, 'sway'], ['feather', 45, 15, 70, 'sway', true]],
  },
  ganeshChaturthi: {
    garland: 'toran', action: 'Shower flowers', corner: 'lotus',
    items: [['elephant', 2, 'g', 130, 'sway'], ['lotus', 15, 'g', 64, 'bob', true], ['dumpling', 75, 'g', 60, 'wiggle', true], ['diya-lamp', 84, 'g', 70, 'glow'], ['hibiscus', 92, 'g', 70, 'wiggle'], ['lotus', 45, 15, 66, 'bob', true]],
  },
  gandhiJayanti: {
    flyers: ['dove', 'dove'], action: 'Send peace', corner: 'dove',
    items: [['charkha', 2, 'g', 150, 'none'], ['glasses', 45, 16, 90, 'bob', true], ['blossom', 87, 'g', 60, 'sway'], ['blossom', 93, 'g', 74, 'sway']],
  },
  dussehra: {
    garland: 'toran', fireworks: true, flyers: ['bow-and-arrow'], action: 'Celebrate victory', corner: 'bow-and-arrow',
    items: [['bow-and-arrow', 2, 'g', 110, 'sway'], ['crown', 14, 'g', 66, 'bob', true], ['firecracker', 84, 'g', 70, 'wiggle'], ['diya-lamp', 92, 'g', 70, 'glow']],
  },
  diwali: {
    garland: 'lights', colors: ['#ffd166', '#ff4f8b', '#4de1ff', '#8ee000'], fireworks: true, action: 'Light crackers!', corner: 'diya-lamp',
    items: [['diya-lamp', 1, 'g', 96, 'glow'], ['diya-lamp', 10, 'g', 70, 'glow'], ['sparkler', 18, 'g', 80, 'wiggle', true], ['firecracker', 45, 'g', 72, 'wiggle', true], ['diya-lamp', 80, 'g', 70, 'glow'], ['diya-lamp', 89, 'g', 96, 'glow'], ['sparkles', 45, 16, 56, 'twinkle', true]],
  },
  childrensDay: {
    garland: 'bunting', colors: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4'], rise: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4'], kites: 2, action: 'Release balloons', corner: 'teddy-bear',
    items: [['teddy-bear', 2, 'g', 110, 'wiggle'], ['backpack', 13, 'g', 66, 'bob', true], ['school', 83, 'g', 100, 'none', true], ['lollipop', 93, 'g', 74, 'sway']],
  },
  christmas: {
    garland: 'lights', colors: ['#ff3b3b', '#ffd23f', '#34d058', '#4dabf7'], santa: true, action: 'Call Santa!', corner: 'christmas-tree',
    items: [['christmas-tree', 0, 'g', 190, 'tree'], ['wrapped-gift', 14, 'g', 62, 'wiggle', true], ['snowman-without-snow', 80, 'g', 110, 'sway', true], ['christmas-tree', 89, 'g', 130, 'tree'], ['bell', 45, 14, 58, 'sway', true]],
  },
  summer: {
    action: 'Splash!', corner: 'soft-ice-cream', rise: ['#ffd000', '#ff8fab', '#4dd4ff'],
    items: [['palm-tree', 0, 'g', 170, 'sway'], ['umbrella-on-ground', 13, 'g', 80, 'none', true], ['soft-ice-cream', 83, 'g', 76, 'wiggle'], ['watermelon', 92, 'g', 74, 'bob'], ['sun-with-face', 44, 14, 80, 'spin', true]],
  },
};