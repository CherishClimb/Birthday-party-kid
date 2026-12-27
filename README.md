# 独角兽大冒险生日会 · Einhorn-Abenteuer (0.5)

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

After one full load the finished version also works offline. Names, ages and progress stay on the device; there is no account, camera or microphone. "Read aloud" only uses voices installed on the device.

## How a game is built

Every game follows the same rhythm: **do something → get a surprise → move your body**. Each shows one job per age: the two-year-olds with a grown-up, the four-year-olds as a pair, the six-year-olds with a real challenge.

Stars are given by the host: for a right answer, for joining in, or at any moment with the star button at the top. Every star lights up at the castle.

| Game | Surprise | Movement |
| --- | --- | --- |
| Secret of the tree stump | a garbled sound (3 stars), a riddle (2), three shadows in the dark (1) | become what it was |
| Rainbow animals | an animal hatches from each colour | move like it |
| Crown workshop | the girl on the unicorn wears a crown too | show your crown's power |
| Transformation dance | spells dealt fresh each time; the six-year-old is the wizard | frog, robot, jelly, freeze … |
| Berry meadow | every berry enchants the whole painting | copy what happens, then really eat |
| Magic flight | space, sea or dinosaurs; a friend wakes up at the end | duck, dodge, float, tiptoe, dance |
| Mirror dance | shrink, then BOOM | mirror a partner |
| Star dance | the moon wakes | pick a star for the birthday child |
| Magic wheel, topping-rain cake | optional extras | |

## Files

- `src/app/`: screens, dialogs, settings, shared parts
- `src/game/`: rules and all texts, no React. New tasks go into `content.ts`, dances and spells into `session.ts`
- `src/games/`: one file per game
- `src/art/`, `src/fonts/`: paintings and typefaces
- `src/world/`: unicorn, dancer, painted landscapes, particles
- `src/finale/`: castle, song, candles, wishes, letter
- `src/audio/`, `src/styles/`, `public/`

## Checks

```sh
npm test                                                             # rules and texts
node scripts/browser-check.mjs http://127.0.0.1:4174/ test-results   # plays it in Chrome, with preview running
```

The second one plays every game and the finale and checks phone, tablet, laptop and TV sizes. To run only some parts, add names, for example `flight,snack`.

## Credits

Background music `public/audio/einhorn-groove.mp3` is an original instrumental made for this game; "Happy Birthday" and the sound effects are generated in the browser. The five mystery sounds are CC0, see [CREDITS.md](./public/sounds/CREDITS.md). Fonts: Alegreya and LXGW WenKai (SIL Open Font License 1.1, texts in `src/fonts/`). `storybook.woff2` is a subset of LXGW WenKai Medium: if a new Chinese character looks different from the others, it is missing there. The paintings in `src/art/` are based on storybook pictures supplied by the family.

Some files stay on the family computer (see `.gitignore`): the previous version in `_backup-v0.4/`, its pictures in `public/art/` and early planning notes.

## Publish

The site is the content of `dist/` on the `gh-pages` branch. After a change:

```sh
npm run build
node scripts/publish.mjs
```
