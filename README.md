# Toddler Toffee

MERN website for the Toddler Toffee channel: public site, 10 kids' games, admin studio, festival themes and SEO.

```
client/   React 19, Vite, Tailwind 4, Motion, Phaser, plus server.js (website + SEO server)
server/   Express 5, MongoDB (Mongoose), REST API
```

## Run locally
Needs Node 22 or newer and MongoDB (local or a free MongoDB Atlas cluster).

```bash
cd server
cp .env.example .env     # set NODE_ENV=development, MONGODB_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
                         # CLIENT_URL=http://localhost:5173  PUBLIC_API_URL=http://localhost:5000
npm install && npm run dev

cd ../client
cp .env.example .env     # VITE_API_URL=http://localhost:5000  VITE_SITE_URL=http://localhost:5173
npm install && npm run dev
```
Site: http://localhost:5173. Admin: http://localhost:5173/admin

## Deploy on two domains
**API** (for example `api.yourdomain.com`, on Render, Railway or a VPS)
- Root `server`, build `npm ci`, start `npm start`, health check `/health`.
- Set every value from `server/.env.example`. `CLIENT_URL` must match the website address exactly (add both `www` and non-`www` if both load).
- Set `CLOUDINARY_URL` so uploaded images survive redeploys.

**Website** (for example `www.yourdomain.com`)
- Root `client`, build `npm ci && npm run build`, start `npm start`.
- It must run as a **Node service, not static hosting**. `server.js` produces the per-page titles, social previews, sitemap and 404s that SEO depends on.
- `VITE_*` values are read at build time. Rebuild after changing them.

Use HTTPS on both. Change the admin password after the first sign-in, then remove `ADMIN_PASSWORD` from the environment.

## Daily use (admin)
- **New YouTube upload:** it is imported automatically every 15 minutes (latest 15 uploads), or press *Import now*. You can also paste the link under *New post*.
- **Reliable import:** YouTube's public feed fails from time to time. In Google Cloud Console, enable *YouTube Data API v3*, create an API key and set `YOUTUBE_API_KEY` in `server/.env`. It is free for this usage.
- **Instagram:** *New post*, type Instagram, paste the post or reel link and upload a cover image.
- **SEO/SMO:** keywords, hashtags, search title and description fill in automatically; edit them for important posts. *Copy social caption* gives ready text for Instagram or WhatsApp.
- **Festivals:** *Themes*, pick one, set start and end, *Schedule*. Lunar festival dates (Holi, Eid, Diwali and others) change each year, so set them yearly. `?theme=diwali` previews any theme.

## Push notifications (Firebase)
1. Firebase console, your project, *Project settings > General*: add a **Web app** and copy `apiKey`, `projectId`, `messagingSenderId`, `appId` into the `VITE_FIREBASE_*` values in `client/.env`.
2. *Cloud Messaging > Web Push certificates*: generate a key pair and copy the public key into `VITE_FIREBASE_VAPID_KEY`.
3. *Service accounts > Generate new private key*: save the downloaded file as `server/firebase-service-account.json`. It must be from the same Firebase project as step 1. It is a secret: never commit or share it (it is listed in `.gitignore`). If your host deploys from Git, add it as a secret file there and, if it lands elsewhere, set `FIREBASE_SERVICE_ACCOUNT_FILE` to its path.
4. Rebuild the website and restart both.

Parents turn alerts on from the bell button (after a simple sum). A post is announced once, when it goes live, if *Notify subscribers* is on. Imported YouTube uploads are announced if they are less than 48 hours old. The server checks YouTube every 15 minutes (`YOUTUBE_AUTO_SYNC_HOURS=0.25`), so it must stay awake: free hosting plans that sleep will delay alerts. Push needs HTTPS (or localhost). iPhone and iPad users must first *Add to Home Screen*.

## After going live
1. Add the site in Google Search Console, put the HTML tag value in `GOOGLE_SITE_VERIFICATION`, and submit `/sitemap.xml`. Do the same in Bing Webmaster Tools.
2. Add the website link to the YouTube channel, video descriptions and Instagram bio.
3. Publish regularly. Write a few original sentences for each video; that matters more than keywords. The `keywords` tag itself is ignored by Google.
4. Check speed with PageSpeed Insights.

## AdSense and children
- Apply once you have a good amount of original content. Set `ADSENSE_CLIENT` after approval.
- The site is child-directed. Mark it so in AdSense and Search Console, keep personalised ads off, and do not add analytics or tracking without checking COPPA and India's DPDP rules.
- With Auto ads, exclude `/games/` and `/admin` in the AdSense dashboard. Ads next to game buttons cause accidental clicks and can get an account suspended.
- Have the privacy and terms text reviewed for your business and add a contact email (`VITE_CONTACT_EMAIL`).

## Adding a game or theme
- Illustrations: Noto Emoji (Apache 2.0). Add names in `client/scripts/build-art.mjs`, run `npm run art`, then place them in `festive/scenes.js`.
- Game: component in `client/src/games`, then register in `games/catalog.js`, `seo-data.js`, `pages/Games.jsx` (icon) and `server/src/catalog.js`.
- Theme: add to `client/src/themes.js` and `server/src/catalog.js`.

## Tests
`cd server && npm test`

## Known limits
- Instagram posts are added by hand. Automatic import needs a Meta developer app and access token.
- The page cache in `server.js` lasts 60 seconds (sitemap 10 minutes), so edits can take that long to show to crawlers.