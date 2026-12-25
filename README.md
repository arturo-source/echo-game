<img src="assets/icon.svg" width="64" height="64" alt="">

# Echo

A 2D stealth puzzle game played in the dark, where you only see what makes a sound.
Written in [Blood](https://github.com/anomalyco/blood); runs as a native program or in the browser.

**[Play it in the browser](https://arturo-source.github.io/echo-game/)** (with a keyboard or a gamepad) or get it from
**[Releases](https://github.com/arturo-source/echo-game/releases/latest)**:

- `echo.html`: the whole game in one file. Open it in a browser; it needs no server.
- `echo-linux-x86_64.tar.gz`: the native program for Linux. It needs SDL2 (`sudo apt install libsdl2-2.0-0`).

![A stone rings the bell: the gate opens, and the lost voice and the locked exit come into view](assets/screenshot.png)

The game starts in English; press **L** for Spanish, where it is called *Eco*. It remembers your choice.

## The idea

Every noise sends out a wave that lights up what it touches. The monsters are blind, but they hear
with that same wave: **if your light touches them, they heard you.** One distance field drives both
the picture and the hearing, so what you see is exactly what they can hear.

Each level hides a **lost voice**, a pink speech bubble that tells a piece of the story. The exit stays
locked until you pick it up, and once you have it, dying does not take it away. The title screen shows
which voices you have found, and lets you read them again.

The first nine levels each teach something, with a card at the start, and the tenth puts it all together. Then come **the depths**: six harder
levels with nothing new and nothing explained, where everything you know has to work together.

| Keyboard and mouse | Gamepad | Action |
|---|---|---|
| WASD / arrows | Left stick / D-pad | Walk |
| Shift | Tilt the stick gently, or LT / LB / B | Sneak: barely heard, barely seeing |
| Space (hold) | A (hold) | Whistle; the longer you hold, the further it carries |
| Click (hold to aim, release to throw) | RT / RB / X, aiming with the right stick | Throw a stone |
| E (hold) | The same, without the right stick | Throw the way you face |
| H | Start | Show the level's card again |
| R / Esc / N | Y / Select / R3 | Restart / back to the title / mute |
| L | Y on the title | Change language |
| F11 | | Full screen (native only) |

In the browser, sound only starts after a click or a key press; a gamepad button does not count.

**Floors.** Grass muffles steps, sheet metal booms, and the abyss returns neither the noise nor the
stone.

**Who is down there.** The *listener* goes to where the noise was. The *sleeper* ignores footsteps, but
a loud noise launches it at the source, where it falls asleep again. The *mimic* repeats what it hears
a second later, from where it stands, and other mimics repeat it in turn.

**What shuts the way.** *Crystal* gives way for a few seconds if you whistle up close. *Gates* open for
good when the bell rings, and only a stone reaches the bell. The stone bounces back towards you.

## Development

```sh
. ./env.sh        # finds Blood, LLVM and SDL2, including copies in your home directory
blood test        # includes a bot that beats all sixteen levels
blood lint
./build.sh        # writes dist/echo.html
./build-native.sh # writes dist/echo
```

You need [Blood](https://github.com/anomalyco/blood) (the version is pinned in `workspace.blood`) and Clang 19+ with `wasm-ld` (on Ubuntu 24.04, `sudo apt install clang-19 lld-19` and add
`/usr/lib/llvm-19/bin` to your `PATH`). The native build
uses the system SDL2 (`libsdl2-2.0-0`) and has only been tested on Linux x86-64.

| File | Contents |
|---|---|
| `src/tuning.blood` | The rules as numbers: speeds and reaches |
| `src/levels.blood` | The maps, drawn in characters, their legend and the story |
| `src/things.blood` | What each thing is called and does, for the cards |
| `src/lang.blood` | Languages; every text carries both versions together |
| `src/field.blood` | Sound propagation (eikonal equation by fast marching) |
| `src/world.blood` | The simulation: player, stones, waves and monsters |
| `src/render.blood`, `src/sprites.blood`, `src/font.blood` | Software rendering at 640x360, the drawings and the bitmap font |
| `src/audio.blood` | Synthesis of every sound, and the reverb |
| `src/game.blood`, `src/root.blood` | Screens, progress and the browser boundary |
| `web/` | Browser host: canvas, speaker and controls |
| `native/` | Desktop host, in Blood on top of SDL2 |

To add a level, draw it in `levels.blood` and adjust `LEVEL_COUNT`. The tests tell you if the map has
a gap in its border or an unreachable exit.

### Releasing

Every push to `main` and every pull request is checked, tested and built by GitHub Actions. To publish
a version, push a tag; it creates the release and updates the page in the browser:

```sh
git tag v0.1.0 && git push origin v0.1.0
```

## License

[MIT](LICENSE). The bitmap font comes from Adafruit GFX (BSD); see
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
