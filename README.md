# bird-league-site

Marketing site and legal pages for Bird League. Next.js App Router. Live on
Cloudflare Workers since 2026-12-22 (see Hosting on Cloudflare).

## Routes

| Route | File | Purpose |
|---|---|---|
| `/` | `app/page.tsx` -> `components/BirdLeagueLanding.tsx` | Landing page. Doubles as the App Store marketing URL. |
| `/privacy` | `app/privacy/page.tsx` | Privacy policy. **App Store privacy policy URL.** Apple requires this to be reachable without installing the app. |
| `/support` | `app/support/page.tsx` | Support page. **App Store support URL.** Same requirement. |
| `/terms` | `app/terms/page.tsx` | Terms of service. The app renders this text in full during signup; this route is the public copy. |
| `/merch` | `app/merch/page.tsx` | Bird League shirts, G-rated. Shirts, their pictures and the size chart are hand-picked in `lib/merch.ts`. Sizes, prices, stock and US shipping are read live from the shop in the browser, and Check out opens Shopify's checkout, never a store page (`lib/merch-shop.ts`). The picture a shared link shows is `app/merch/opengraph-image.jpg`: remake it when the shirts change. `/shirts`, `/shirt`, `/shop` and `/store` lead here (`scripts/cloudflare-assets.mjs`). |
| `/games` | `app/games/page.tsx` | A card for every game on the site. The cards are `components/GamesList.tsx` and their pictures are in `public/games`. `/game` and `/play` lead here (`scripts/cloudflare-assets.mjs`). |
| `/guess` | `app/guess/page.tsx` | Guess the bird: name painted birds from close-ups, one after another. Runs in the browser with no account and no server. Rules: `lib/guess.ts`. Birds, close-ups and their order: `lib/guess-birds.ts`. Paintings (Audubon, out of copyright): `public/guess`. After changing any of them, run `npm run test:guess`. `/daily`, its first address, redirects here (`scripts/cloudflare-assets.mjs`). |
| `/race` | `app/race/page.tsx` | Name ten birds from the guessing game, fastest time wins. The page is `components/Race.tsx`, its rules are `lib/race.ts`, and the leaderboard is `cloudflare/race.ts`. See The race leaderboard. |
| `/firstbird` | `app/firstbird/page.tsx` -> `components/FirstBird.tsx` | First Bird of 2027: anyone adds the first bird they saw or heard, and its county lights up on a map. Opens and closes by itself (January 1 to 7). See The First Bird count. |
| `/d/[code]` | `app/d/[code]/page.tsx` | Duel invite landing page. Reads the challenge from Supabase and renders who is challenging you. |
| `/.well-known/apple-app-site-association` | `app/.well-known/apple-app-site-association/route.ts` | Apple App Site Association. Makes `/d/*` open the iOS app directly. |

`/privacy`, `/support`, and `/terms` share the presentation shell in
`components/LegalPage.tsx`. `/help` and `/contact` lead to `/support`.

## The menu

Every page has the same four words at the top (The app, Games, Shirts, Support) and
the same footer, which lists every page. Both come from one list, `lib/site-map.ts`,
drawn by `components/SiteFrame.tsx`.

**Adding a page:** wrap it in `<SiteFrame page="/its-address">` and add a line to
`lib/site-map.ts`: under its part in `PARTS`, or in `OUTSIDE` if it is left out on
purpose. `npm run test:menu` runs before every build and stops it when a page is in
neither. A new game also gets a card in `components/GamesList.tsx`.

The header stays at four words, because four fit on one row of a small phone and
nothing has to hide behind a menu button.

## Duel invites and universal links

A duel is a seven day head to head between two birders. `create_duel` in the app
returns a URL of the form `https://birdleague.app/d/<CODE>`, and the person is
expected to send that to whoever they want to play.

**On an iPhone with Bird League installed, `/d/<CODE>` never renders.** iOS reads
the association file above, matches the path, and opens the app straight to the
accept screen. The page exists for everyone else: desktop, Android, link preview
panes, and iPhones without the app. That is why its primary action is "get the
app" and not "accept" - accepting requires an authenticated caller, and this site
has no login and no session.

This is the only page on the site that talks to a backend. It calls exactly one
database function, `get_duel_preview`, which is the single anon-executable
function in the database and returns six display fields with no identifiers of
any kind. See the header comment in `lib/supabase.ts` before adding a second
call from here.

## The First Bird count

`/firstbird` sends a bird and a county to `/api/first-bird`, answered by
`cloudflare/first-bird.ts` from a Durable Object of its own. It stores counts (hour,
place, bird, how many) and nothing about a person, and it never touches Supabase.
Its header says how to stop new birds at once (`FIRST_BIRD` = `off`, a runtime variable)
and how to take out bad entries.

The `workers.dev` test address and localhost use a separate practice count that is
always open. `npm run test:firstbird` checks it, and refuses the real address.
`birdleague.app/firstbird?place=CA-097` opens on one county (the state, then the last
three digits of its FIPS code); Canadian cities go by name, `?place=ON-Toronto`.

The map, places and bird list in `lib/first-bird/*.json` are made by
`scripts/make-first-bird-data.mjs`.

**Taking the page down again:** remove the page, its link and the `/api/first-bird`
line, but keep the `FirstBird` class, its binding and the `v2` migration in
`wrangler.jsonc`. Cloudflare refuses a deploy that drops a class it holds data for, and
it can't roll back to a version from before `v2`. That is why the counter goes online
in a push of its own, before the page.

## The race leaderboard

`/race` talks to `/api/race`, answered by `cloudflare/race.ts` from a Durable Object of
its own. It deals the birds, starts the clock and works out the time from the taps. It
keeps three letters, the best time and its taps, and a random number the player's browser
holds. Its header says how to stop races at once (`RACE` = `off`, a runtime variable),
how to look at the winning race, and how to take out a line.

The launch race ends by itself when January 1, 2027 begins in California (`CLOSES_AT` in
`lib/race.ts`). The countdown, the prize and the contest rules leave the page then, the
winner's letters stay, and new times go on a fresh board.

The `workers.dev` test address and localhost use a practice board. `npm run test:race`
checks the rules, and with a practice address after it, the leaderboard too.

If the page ever comes down, keep the `RaceBoard` class, its binding and the `v3`
migration in `wrangler.jsonc`, for the reason given under The First Bird count.

## The site's own counter

`components/CountVisit.tsx` is on every page. It tells `/api/count` that a page was opened, what
kind of link brought the visit, and which buttons were pressed. `cloudflare/count.ts` adds them up
per day in a Durable Object of its own. It keeps totals and nothing about a person: no cookie, no
address, no number for a visitor, and only the first word of an address (`/join`, never the code).
Everything it can count is the list in `lib/count.ts`.

- **Count a new button:** add its label to `BUTTONS` there and `data-count="<label>"` to the
  button. Links are counted by where they go and need nothing.
- **Count a post or a flyer:** link to `birdleague.app/?ref=<name>`.
- **Leave your own phone or computer out:** open `birdleague.app/?count=off` on it once
  (`?count=on` puts it back).
- **Read it:** `GET /api/count` with `Authorization: Bearer <the key>`. Only the key's fingerprint
  is in this repo. The practice count (`workers.dev`, localhost) needs no key.
- **Stop it at once:** `COUNT` = `off`, a runtime variable.

`npm run test:count` checks the rules, and with a practice address after it, the counter too. If the
counter ever goes, keep the `SiteCount` class, its binding and the `v4` migration in
`wrangler.jsonc`, for the reason given under The First Bird count.

## Hosting on Cloudflare

The same Next.js code, packaged by `@opennextjs/cloudflare` to run on Workers
within the free plan. **A push to `main` builds the site and puts it online.**

The old Vercel project still holds the site as it was on 2026-12-22, as the way
back: in Cloudflare's DNS records for the zone, set `birdleague.app` from Proxied
to DNS only. `vercel.json` stops Vercel from building new commits.

| Command | What it does |
|---|---|
| `npm run cf:build` | Builds the site for Cloudflare. This is the build command in the Worker's settings. |
| `npm run cf:preview` | Builds it and serves it at http://localhost:8787. Put test values in `.dev.vars`. |
| `npm run cf:deploy` | Puts the last build online (`wrangler deploy`). |

How a request is answered (`cloudflare/worker.ts`):

1. Pages finished at build time (`/`, `/games`, `/guess`, `/race`, `/merch`, `/privacy`, `/support`, `/terms`,
   `/pecking-order`, `/firstbird`) are plain files. `scripts/cloudflare-assets.mjs` puts them there.
2. The Apple association file is answered by the Worker itself.
3. `/api/first-bird` is the First Bird count, `/api/race` the race leaderboard and `/api/count` the
   site's own counter, each in a Durable Object of its own.
4. Everything else (duel, league and clan links, preview pictures, `/export`,
   `/league`) runs the Next.js server inside a Durable Object. The free plan gives
   a plain Worker request 10 ms of processor time, and one preview picture takes
   hundreds.

The Worker answers `birdleague.app/*` (the route in `wrangler.jsonc`) while the
`birdleague.app` record in Cloudflare's DNS is set to Proxied. The test address
is the Worker's `workers.dev` one, kept out of search results.

Pictures are resized once, before the build, by `scripts/make-images.mjs`, and
`lib/image-loader.ts` points `next/image` at the copies. No paid image service.

## Environment variables

All of these are set in the host's settings, never in the repo; `.env*` and
`.dev.vars*` are gitignored. In Cloudflare, `SUPABASE_URL`, `SUPABASE_ANON_KEY`
and `APPLE_TEAM_ID` go under the Worker's Settings > Runtime variables and
secrets, and every `NEXT_PUBLIC_*` goes under Settings > Builds > Variables
and secrets, because Next.js reads those while it builds.

| Variable | Needed by | Notes |
|---|---|---|
| `SUPABASE_URL` | `/d/[code]` | `https://<project-ref>.supabase.co` |
| `SUPABASE_ANON_KEY` | `/d/[code]` | The anon / publishable key. **Never the service_role key.** |
| `APPLE_TEAM_ID` | the association file | Ten characters, from developer.apple.com -> Membership details. |
| `NEXT_PUBLIC_APP_STORE_LIVE` | every install button | `1` once Bird League is on the App Store. Anything else, or unset, means not yet. |
| `NEXT_PUBLIC_TESTFLIGHT_URL` | every install button | A public TestFlight link (`https://testflight.apple.com/join/...`). Optional. |
| `NEXT_PUBLIC_PLAY_LIVE` | the Android buttons and lines | `1` once Bird League is in production on Google Play. Until then home and `/support` say "Android: coming soon to Google Play", and after the App Store switch the invite pages add "On Android? Bird League is coming soon to Google Play." Then a "Get it on Google Play" button or link (SITE-ANDROID-1). Needs a redeploy. |
| `NEXT_PUBLIC_APP_STORE_PT` | the App Store buttons | Optional. Replaces the provider token (`pt=`) in `lib/install.ts`. The buttons on home, `/support` and `/firstbird` are campaign links: a visit from `birdleague.app/?ref=<channel>` carries that channel, any other the page's own name (`website`, `support`, `firstbird`), so App Analytics counts downloads by channel. |

### Where the install buttons go

Every "Get Bird League" and install button on the site (home, `/support`,
`/join/<CODE>`, `/d/<CODE>`, `/clan/<key>`) takes its link from one module,
`lib/install.ts`:

1. `NEXT_PUBLIC_APP_STORE_LIVE` is `1`: the App Store page, with the page's own
   label ("Get it on the App Store", or "Get it on the App Store to accept" on a duel).
2. Otherwise, `NEXT_PUBLIC_TESTFLIGHT_URL` is set: that link, labelled "Join
   the beta on TestFlight".
3. Otherwise: an email to birdleaguehq@gmail.com, subject "Bird League beta",
   labelled "Ask for an invite". The body already carries the league, seat or
   duel code from the page, so the person can be added by hand.

**Home and `/support` before launch (SITE-LAUNCH-1).** Until
`NEXT_PUBLIC_APP_STORE_LIVE` is `1`, these two pages and `/firstbird` show "Pre-order
on the App Store" with "opens Friday, January 1" by it, and no beta or invite wording
(PREORDER-1: Apple has taken pre-orders since 2026-12-26).
Once it is `1` they show "Download on the App Store", the menu on a computer gets
a "Get the app" button on every page, and `app/layout.tsx` adds Safari's App Store
banner (`apple-itunes-app`). The invite pages keep rule 3 until then, because a
person holding a three-day duel code cannot wait for launch.

**Every launch line names iPhone and Android** (Josef, 2026-12-19). A line that sends
people to a store says where Android users go too (`components/AndroidLine.tsx`
on the invite pages).

**Google Play day.** Set the build variable `NEXT_PUBLIC_PLAY_LIVE` to `1` in
Cloudflare and rebuild only after
https://play.google.com/store/apps/details?id=com.josef.birdleague loads the
Bird League page in a private window.

**Launch day.** Set the build variable `NEXT_PUBLIC_APP_STORE_LIVE` to `1` in
Cloudflare and rebuild only after https://apps.apple.com/app/id6778868680 loads
the Bird League page in a private window.

The home page's kickoff card (the January Open League and First Bird of 2027)
reads the visitor's clock: it changes wording at kickoff (Jan 2 00:00 UTC) and
stops showing when the season ends (Jan 30 00:00 UTC). It can be deleted after
that.

The App Store link takes pre-orders until release, which is why the pre-order button is the default.
Both variables are `NEXT_PUBLIC_` because the home page is a client component.
Next inlines them at build time, so **changing either needs a redeploy**.

## Link previews

Every page has an Open Graph and Twitter large image card, 1200 by 630, drawn by
`lib/og.tsx` (the horizon: a dusk sky over a dark ridge, with the logo rising
behind it). The routes are `opengraph-image.tsx` files: `app/` (the home card,
which `/support`, `/privacy`, `/terms` and `/export` inherit), `app/join/[code]/`,
`app/d/[code]/` and `app/clan/[key]/`. A dead, unknown or closed invite or duel
gets a neutral "Bird League invite" card, never an error. Rendered copies are in
`docs/og/`.

They are deliberately not prefixed `NEXT_PUBLIC_`: both Supabase values are
public-safe and already ship inside the iOS binary, but this code only runs on
the server, so there is no reason to inline them into the browser bundle too.

**Without `SUPABASE_URL` / `SUPABASE_ANON_KEY`, `/d/<CODE>` renders a "we cannot
load this challenge" card** rather than throwing. A duel link is something a
person was sent by a friend; a stack trace is a worse answer than a sentence.

**Without `APPLE_TEAM_ID`, the association file answers 503 on purpose.**
Serving a syntactically valid file with a placeholder Team ID is worse than
serving nothing, because Apple's CDN caches what it fetches and a device that
cached a wrong association will not retry on the timetable you want. The 503
carries `Cache-Control: no-store` and leaves nothing to invalidate.

After setting `APPLE_TEAM_ID` for the first time, check the file is live and is
being served as JSON over HTTPS with no redirect:

```bash
curl -sD - https://birdleague.app/.well-known/apple-app-site-association
```

The response must be `200`, `content-type: application/json`, and the `appIDs`
entry must read `<TEAM_ID>.com.josef.birdleague`.

## The docs/ mirror rule

**`docs/privacy.html`, `docs/support.html`, and `docs/terms.html` in the
`bird-league-app` repo are the source of record for the legal copy on
`/privacy`, `/support`, and `/terms`. This site mirrors them.**

The app repo needs its own copies because the same policy text is also compiled
into the app itself (`constants/legal-content.ts`, shown during signup), and
because the App Store submission checklist lives there. This site needs rendered
routes because Apple requires public URLs. Both have to say the same thing, and
Apple compares the hosted policy against the App Privacy answers.

So: a policy or support edit is a **two-repo change, in this order**.

1. Edit `docs/privacy.html`, `docs/support.html`, or `docs/terms.html` in
   `bird-league-app`. That is the edit of record.
2. Mirror the same wording into `app/privacy/page.tsx`, `app/support/page.tsx`,
   or `app/terms/page.tsx` here. Adapt markup only. Do not reword.
3. Check whether `constants/legal-content.ts` in the app also needs the change.
   It carries the in-app copy of the same text.

Never edit the copy on this side first. The pages here carry a comment saying
the same thing at the top of each file.

### Verifying parity

The app repo has `scripts/check-legal-parity.mjs`, which is the automated
backstop this rule went without until 2026-08-24. It compares the privacy policy
and the terms of service section by section across all three copies of each,
after stripping markup, unescaping
entities, dropping bullet glyphs, and collapsing whitespace, so only the prose is
compared and this side's JSX formatting is ignored by design. Exit 0 means
parity; exit 1 names the section and shows the first differing text.

Run it from the app repo checkout, after step 2 above and before committing
either side:

```bash
node ../bird-league/scripts/check-legal-parity.mjs
```

It assumes this repo is a sibling checkout and defaults to `../bird-league-site`.
Pass a path as the first argument if yours lives elsewhere. It covers `/privacy`
and `/terms`. `/support` is still unguarded, because its text has no counterpart
in `constants/legal-content.ts`.

## Development

```bash
npm run dev
```

Open http://localhost:3000.

```bash
npm run build
npm run lint
```
