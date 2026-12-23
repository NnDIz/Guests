# СВОИ — браузерный хоррор

Repository: **Guests**. The current in-game title in the HTML is **СВОИ**; confirm the final public title before the first release so the repository name, title screen, and store/itch page agree.

A 2D pixel-art survival horror game: продержись 10 минут, пока не вернутся родители. Игрок исследует дом, использует фонарик, следит за рассудком и пытается пережить появление трёх типов гостей.

## Features currently present in the source

- Дом с несколькими комнатами, дополнительным процедурным декором и следами повседневной жизни.
- Семь автономных аварийных ламп: включаются рядом клавишей E, имеют ограниченный заряд и отпугивают гостей в небольшой зоне света.
- Пролог с сообщением от мамы и поиском фонарика.
- Фонарик с направленным светом, нагревом и охлаждением.
- Шкала рассудка и эффекты низкого рассудка.
- Три типа противников: Наблюдатель, Скиталец и Жнец.
- Общая память противников и групповое преследование.
- Кровавая волна, звуковые эффекты, затемнение и экран завершения.

## Run locally

No package installation or build step is required.

```bash
python -m http.server 8000
```

Open `http://localhost:8000` in a desktop browser.

## Controls

- **WASD** — movement.
- **Shift** — sprint.
- **Hold left mouse button** — flashlight.
- **Space** — cool the overheated flashlight (press repeatedly as prompted).
- **Esc** — pause.
- **M** — toggle sound.
- **E** — switch a nearby emergency lamp on/off (limited battery, roughly 83 seconds per lamp).
- **Enter** — restart after the ending screen.

The current control scheme is keyboard and mouse. Mobile layout is being improved, but touch controls are not yet implemented.

## Project structure

- `index.html` — redirect to the main menu.
- `mainMenu.html` / `MainMenu_style.css` — title screen.
- `game.html` / `game_css.css` — game shell and HUD.
- `game-config.js` — game state, constants, and sprite loading.
- `game-rooms.js` — room layouts.
- `game-environment.js` — room dressing, emergency battery lamps, light-safe zones and interaction hints.
- `game-audio.js` — sound manager.
- `game-logic.js` — player, prologue, flashlight and gameplay logic.
- `game-core.js` — game loop, darkness, timer, pause and ending.
- `game-ai.js` — enemy group behavior.
- `game-fx.js` — procedural visuals.
- `Sprites/` and `Sounds/` — local game assets.

## Automated checks

GitHub Actions checks JavaScript syntax, HTML script/style references, game script order, and existence of every configured audio and furniture image asset. These checks do not replace playtesting in desktop browsers at different resolutions.


## Mobile support

The game includes a touch-first control layer for phones and tablets:
- Virtual analogue stick for movement, including diagonal movement.
- Hold-to-run and hold-to-use-flashlight controls.
- Context action button for house lights and prologue prompts.
- Pause control, safe-area insets, portrait fallback layout, and landscape-first presentation.
- Responsive main menu and game HUD.

Desktop keyboard and mouse controls remain available. Mobile controls are enabled on touch-capable devices and do not replace desktop input.
