# Signal Lost

A first-person mystery set on five islands that should not be answering the radio. Runs in a browser with no build step.

## Play it locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Controls

| | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move or steer | WASD or arrows, Shift to hurry | Left side of the screen |
| Look | Mouse | Right side of the screen |
| Use | E or click | Use button |
| Satchel, chart, torch | Tab, M, F | Buttons at top right |
| Boat radio | R at the helm | Radio button |
| Show the controls | H, or the Controls tab at top left | Controls tab |

## Layout

- `docs/DESIGN.md`: the design rules everything follows
- `docs/ECHO_ENGINE.md`: how the world remembers
- `js/story.js`: every document, tape, conversation and ending
- `js/story-late.js`: later crew contacts, earlier operators, sea finds
- `js/sea.js`: sites at sea, boxes found by ear, bad nights, changes at Alpha
- `js/islands.js`: the second location on each island, telescope, hydrophone, monitors
- `js/pace.js`: when the world may turn strange, repairs, station sheets, small talk
- `js/last.js`: the typewriter, the crossing, and what holds the endings back
- `docs/PACING.md`: how the opening is paced
- `js/world.js`: islands, sea, sky, weather
- `js/echo.js`, `js/audio.js`, `js/ui.js`, `js/main.js`: echoes, sound, panels, player and boat
- `vendor/`: three.js r128 (MIT)

## Check the written material

```bash
node tests/content.js
```

Progress is saved in the browser. Voices are synthesised murmur with captions; there are no recorded performances yet.
