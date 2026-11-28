# Round of Applause

A game-show wheel for thanking people. Spin it, it ticks its way round to someone, the APPLAUSE sign lights up, and the card you wrote for them appears.

## Using it

- **Spin** with the big red button, the Space bar, or by grabbing the wheel and flicking it (either direction).
- When it lands, the card shows that person's message. **Spin again** goes straight into the next spin; **Close** (or Esc) puts the wheel back.
- Nobody is ever picked twice in a row. Their wedge is veiled and the caption under the button says they're sitting out.
- The **Line-up** button (top right) shows who has been applauded and has a switch for *Everyone gets a turn first*. It starts on, so nobody comes up again until everyone has had their applause; switch it off and anyone can come up again, just never twice in a row.
- With that switch on, the last spin of each round, when everyone knows who's left, gets a twist: the wheel looks set to stop one short of them, hangs on the final peg for a second or two, then tips over onto them.
- The panel's **Edit** tab adds, removes and renames people and changes their messages. The wheel re-flows to fit as you go, and a removal can be undone. **Restore the people.js list** puts everything back.
- The music-note button plays an original theme tune. It's off until someone presses it; once on, it loops while the wheel waits, stops for the spin and the applause, and comes back when the card closes.
- Sound and full screen toggles sit beside it. History, the sound setting, the wheel's position and any edits are remembered in the browser.

## Your names and messages

Everything lives in [`people.js`](people.js).

```js
window.ROUND_OF_APPLAUSE = {
  signOff: 'From all of us',
  everyoneOncePerRound: true,
  people: [
    { name: 'Priya', message: 'For turning the quarter-end numbers round…' },
    { name: 'Tom', message: '…', from: 'From the data team', colour: '#1fb5f2' }
  ]
};
```

`from` and `colour` are optional per person. The wheel redraws itself for anything from 2 to 40 people, and long names shrink to fit.

The original placeholder list is kept in `people.sample.js`. To put it back on the wheel, change `people.js` to `people.sample.js` in the `<script>` tag near the end of `index.html`, or copy it over `people.js`.

Long messages are fine: the card widens and its type steps down just enough to keep the winning wedge in view.

`people.js` is the starting list for everyone who opens the page. Changes made under **Edit** are saved only in that browser, so other people won't see them. To change the list for everyone, edit `people.js`.

## Publishing

It's a static site with no build step or dependencies. In the repo's **Settings → Pages**, choose *Deploy from a branch*, `main`, `/ (root)`. It will be at `https://nihilisticiconoclast.github.io/round-of-applause/`.

Bear in mind that a Pages site is public, and so is everything in `people.js`.

## How it works

- **The spin is simulated, not animated.** [`js/physics.js`](js/physics.js) models the wheel's inertia, bearing friction and air drag, a peg on every wedge boundary, and a leather flapper that has to bend for each peg to slip past. That ratchet is why the wheel ticks, slows unevenly and sometimes rocks back off a peg at the end. Each spin is a genuine simulated throw. A throw that would land on someone who has to sit out is discarded before you see it, so what plays is always a real physical outcome. The one staged moment is the last spin of a round: the throw is chosen so the wheel only just fails to clear a peg, and that peg then catches the flapper for a second or two before letting go.
- **The wheel** is drawn on a canvas from pre-rendered layers ([`js/wheel.js`](js/wheel.js)), with rotational motion blur at speed and lighting that stays still while the face turns.
- **Sound** is synthesised in the browser ([`js/audio.js`](js/audio.js)): peg clicks, the bearing's whirr, a bell flourish and a clapping audience. Nothing is downloaded.
- **Type** is Big Shoulders Display and Fraunces, both SIL Open Font License, self-hosted in `fonts/`.

## Development

```sh
node tools/test-physics.js   # no back-to-back repeats, fair rounds, the last-name finale, determinism, drag
node tools/tune.js 12        # how spins feel for 12 names: lengths, click spacing, rock-backs
```
