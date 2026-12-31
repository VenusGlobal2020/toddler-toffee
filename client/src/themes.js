// sky/ground paint the hero; accent drives buttons; particles fall or float across the page.
const t = (label, greeting, sky, skyDeep, ground, accent, ink, particles = [], shape = 'circle', night = false) => ({
  label, greeting, sky, skyDeep, ground, accent, ink, particles, shape, night,
});

export const THEMES = {
  default: t('Everyday sunshine', '', '#bfe8ff', '#e4f6ff', '#7fcf5b', '#ff6b3d', '#23306b'),
  newYear: t('New Year', 'Happy New Year, little stars!', '#1f2a6d', '#4b3f9e', '#6c5ce7', '#ff4f8b', '#23306b', ['#ffd23f', '#ff4f8b', '#4de1ff', '#ffffff'], 'star', true),
  sankranti: t('Makar Sankranti / Pongal', 'Fly high! Happy Sankranti!', '#a9e2ff', '#fff1c2', '#e9b949', '#e8590c', '#3b2f6b', ['#ff5a5f', '#ffb400', '#2ec4b6'], 'kite'),
  republicDay: t('Republic Day (26 Jan)', 'Happy Republic Day!', '#ffd9b0', '#fffdf8', '#3f9b4f', '#e8590c', '#0b2a6f', ['#ff9933', '#138808', '#6b8cff'], 'rect'),
  holi: t('Holi', 'Happy Holi! Splash of colours!', '#ffd6ec', '#fff4c7', '#8fd14f', '#d6247a', '#3d1e6d', ['#ff2e93', '#ffd000', '#00c2ff', '#7ddf00', '#a259ff'], 'blob'),
  eid: t('Eid', 'Eid Mubarak!', '#123c5a', '#2b7a78', '#3aafa9', '#d08a00', '#0f3d3e', ['#ffe08a', '#ffffff'], 'star', true),
  rakshaBandhan: t('Raksha Bandhan', 'Happy Raksha Bandhan!', '#ffdfe8', '#fff5e1', '#ffb4a2', '#c9184a', '#590d22', ['#ff4d6d', '#ffb703', '#ff85a1'], 'heart'),
  independenceDay: t('Independence Day (15 Aug)', 'Happy Independence Day! Jai Hind!', '#ffc58a', '#fffdf8', '#2f8f46', '#d9480f', '#0b2a6f', ['#ff9933', '#ffffff', '#138808'], 'rect'),
  janmashtami: t('Janmashtami', 'Happy Janmashtami!', '#1c3f94', '#3d7bd9', '#2ba84a', '#c77700', '#14265c', ['#ffd166', '#06d6a0', '#4cc9f0'], 'circle', true),
  ganeshChaturthi: t('Ganesh Chaturthi', 'Ganpati Bappa Morya!', '#ffe0a3', '#fff5da', '#f28c28', '#c92a2a', '#5c1a1b', ['#ff8800', '#ffd000', '#e5383b'], 'petal'),
  gandhiJayanti: t('Gandhi Jayanti (2 Oct)', 'Be kind, be truthful. Happy Gandhi Jayanti!', '#e9e4d4', '#faf7ee', '#a3b18a', '#6b705c', '#2f3e2f'),
  dussehra: t('Dussehra', 'Happy Dussehra! Good always wins!', '#ffcf99', '#fff0d6', '#d97706', '#b91c1c', '#4a1d0f', ['#ff9f1c', '#e71d36'], 'petal'),
  diwali: t('Diwali', 'Happy Diwali! Shine bright!', '#2a1457', '#6d2e8c', '#7b2d5c', '#e8720c', '#3b1452', ['#ffd166', '#ff9f1c', '#fff3b0'], 'star', true),
  childrensDay: t("Children's Day (14 Nov)", "Happy Children's Day, superstar!", '#c8f1ff', '#fff6c9', '#7bd389', '#e5484d', '#2b2d6e', ['#ff595e', '#ffca3a', '#8ac926', '#1982c4'], 'balloon'),
  christmas: t('Christmas', 'Merry Christmas! Ho ho ho!', '#143c6b', '#3b6ea5', '#eef6ff', '#d62839', '#173a2f', ['#ffffff', '#e0f2ff'], 'snow', true),
  summer: t('Summer holidays', 'Holiday fun is here!', '#8fe3ff', '#fff3bf', '#ffd166', '#e8590c', '#064663', ['#ffd000', '#ff8fab'], 'circle'),
};
