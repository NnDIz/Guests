# Guests — Гости

A browser-based horror game project. The current repository contains a static HTML/CSS/JavaScript game; no bundler or package installation is required.

## Run locally

From the repository root, start a static server:

```bash
python -m http.server 8080
```

Open [http://localhost:8080/](http://localhost:8080/); the root page redirects to the title screen.

Opening the HTML file directly may work, but using a local server is more reliable for browser APIs and asset loading.

## Main files

- `mainMenu.html` / `MainMenu_style.css` — title screen.
- `game.html` / `game_css.css` — game screen and canvas UI.
- `game-config.js`, `game-rooms.js`, `game-audio.js`, `game-logic.js` — game configuration, room data, audio and runtime logic.
- `game_prologue.js` — prologue-related logic.

## Validation

GitHub Actions checks JavaScript syntax and verifies that local scripts and styles referenced by the HTML pages exist.

## Repository note

`main.py` currently contains a separate PyQt5 floating-launcher utility ("Мейсон"), not browser-game code. It is intentionally left untouched for now; it should be moved to its own repository or removed only after confirming it is not part of the material you want to preserve.
