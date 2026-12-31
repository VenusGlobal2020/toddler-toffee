import { Post } from './models.js';
import { fillSeo, uniqueSlug } from './utils.js';

const ARTICLES = [
  {
    title: '10 Easy Colour Games to Play With Your Toddler',
    category: 'activities',
    body: `Colours are one of the first ideas little ones love to name. You only need things already at home.

## Try these today
1. **Colour hunt:** call out a colour and race to find it.
2. **Sock sorting:** turn laundry into a matching game.
3. **Fruit rainbow:** line up fruit from red to purple.
4. **Block towers:** one tower for each colour.
5. **Window watch:** count the red cars together.
6. **Sticker match:** stick dots on paper and match them.
7. **Chalk hop:** draw circles and jump to the colour you hear.
8. **Snack sorting:** group the pieces before eating.
9. **Toy parade:** march all the blue toys first.
10. **Story colours:** clap whenever a colour appears in a story.

Keep it short and cheerful. Five happy minutes beat twenty tired ones.`,
  },
  {
    title: 'Screen Time With Care: A Simple Guide for Parents',
    category: 'parents',
    body: `Videos work best when a grown-up joins in.

- **Watch together** and repeat the words with your child.
- **Keep it short.** The World Health Organization advises no screen time under age 2, and no more than 1 hour a day for ages 2 to 4.
- **Act it out** afterwards. If the song had a duck, waddle like one.
- **Keep screens away** from meals and the hour before sleep.

Set a timer together so stopping feels fair and expected.`,
  },
  {
    title: 'Teaching Good Habits Through Songs and Stories',
    category: 'parents',
    body: `Children remember what they can sing. Pick one habit at a time, such as washing hands, and give it a tiny tune.

## Make it stick
- Sing it at the same moment every day.
- Let your child lead the last line.
- Praise the effort, not only the result.

Stories help too: ask "What would Toffee do?" and let your child decide.`,
  },
  {
    title: 'Celebrating Indian Festivals With Little Ones',
    category: 'culture',
    body: `Festivals are a joyful way to learn about family and kindness.

- **Makar Sankranti:** colour a paper kite.
- **Holi:** name every colour of gulal, using child-safe colours.
- **Raksha Bandhan:** make a rakhi from wool and buttons.
- **Independence Day:** make a saffron, white and green collage.
- **Diwali:** decorate paper diyas. Leave real flames to grown-ups.
- **Christmas:** make cards for neighbours.

Small crafts need close supervision, especially with beads or buttons.`,
  },
];

export async function seed() {
  if (await Post.exists({})) return;
  for (const a of ARTICLES) {
    const post = new Post({ ...a, type: 'article', status: 'published', publishedAt: new Date(), slug: await uniqueSlug(a.title) });
    fillSeo(post);
    await post.save();
  }
  console.log('Starter articles added.');
}
