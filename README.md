# 独角兽大冒险生日会 · Einhorn-Abenteuer (0.6)

A shared-screen birthday adventure for children aged 2, 4 and 6 and their grown-ups, in Chinese and German. A girl on a unicorn flies through a painted, rose-coloured storybook forest, from game to game, to the birthday castle, where everyone celebrates the birthday child.

Play it online: https://cherishclimb.github.io/Birthday-party-kid/

How to host the party (in Chinese): [BIRTHDAY-ADVENTURE.md](./BIRTHDAY-ADVENTURE.md). Printable crowns: [Unicorn-Crown-Craft-Kit.pdf](./Unicorn-Crown-Craft-Kit.pdf) (rebuild with `node scripts/create-crown-kit.mjs`).

## Run it

```sh
npm install
npm run dev                          # while working on it
npm run build
npm run preview -- --port 4174       # the finished version: http://127.0.0.1:4174/
```

After one full load the finished version also works offline. Names, ages and progress stay on the device; there is no account, camera or microphone. The speech bubble at the top switches all explanations (text and voice) off and on during a game. "Read aloud" only uses voices installed on the device.

## How a game is built

It is a loud party, so nobody should have to read or explain. Every screen shows **one picture, one short line, one big button**; the rule plays by itself before the game starts. In the movement games three figures of different height, marked 2, 4 and 6, show how each age does the same move.

Stars are given by the host: for a right answer, for joining in, or at any moment with the star button at the top. Stars and flowers caught by jumping between the games fly into the same number.

| Game | What happens |
| --- | --- |
| What do I hear? | a clear animal call and three or four animals; a wrong one answers with its own voice and costs one of three stars; then everybody calls and moves like the right one |
| Freeze dance | music on: become a frog, a robot, a butterfly … music off: nobody moves |
| My unicorn | every child picks a unicorn, feeds it super fruit (bigger, smaller, round, somersault, flying; each one also colours mane and tail), adds one ornament; grass makes a round one slim again and an arrow takes back the last step; it carries the child's name and becomes their portrait in the whole game |
| Magic mirror | mum and little one, friend and friend: the one with the star leads, then they swap; five stamps, five high fives, a hug |
| Colour hunt | find something in that colour in the room; each colour lights a band of the rainbow |
| Story flight | space, sea or dinosaurs; seven scenes to dance, each with its own music |
| Birthday wheel | children take turns; twelve tasks around the birthday child |
| Crown workshop | optional extra |
| Birthday castle | everyone decorates the cake together, then song, candles, wishes and a letter |

## Files

- `src/app/`: screens, dialogs, settings, shared parts
- `src/game/`: rules and all texts, no React. New tasks go into `content.ts`, dances into `session.ts`, the moves of each age into `movements.ts`
- `src/games/`: one file per game
- `src/art/`, `src/fonts/`: paintings and typefaces
- `src/world/`: unicorn, the children's unicorns (`Foal.tsx`), dancing figures (`Dancer.tsx`, `Figures.tsx`), painted landscapes, particles
- `src/finale/`: castle, song, candles, wishes, letter
- `src/audio/`, `src/styles/`, `public/`

## Checks

```sh
npm test                                                             # rules and texts
node scripts/browser-check.mjs http://127.0.0.1:4174/ test-results   # plays it in Chrome, with preview running
```

The second one plays every game and the finale and checks phone, tablet, laptop and TV sizes. To run only some parts, add names, for example `flight,feeding`. `whole party` plays everything from start to finale at full length and takes about six minutes.

## Credits

Background music `public/audio/einhorn-groove.mp3` is an original instrumental made for this game, and so are the loops for the movement games and the feeding (`freeze`, `mirror`, `feed`, `story-*`); "Happy Birthday" and the sound effects are generated in the browser. The animal voices are CC0, see [CREDITS.md](./public/sounds/CREDITS.md). Fonts: Alegreya and LXGW WenKai (SIL Open Font License 1.1, texts in `src/fonts/`). `storybook.woff2` is a subset of LXGW WenKai Medium: if a new Chinese character looks different from the others, it is missing there. The little unicorn (`kid-*.webp`) is assembled from the family's painting in layers, so it can nod, grow and wear things. The snacks and cake decorations come from public-domain pictures, see [src/art/CREDITS.md](./src/art/CREDITS.md). The other paintings in `src/art/` are based on storybook pictures supplied by the family.

Some files stay on the family computer (see `.gitignore`): the previous version in `_backup-v0.4/`, its pictures in `public/art/` and early planning notes.

## Publish

The site is the content of `dist/` on the `gh-pages` branch. After a change:

```sh
npm run build
node scripts/publish.mjs
```
