# PlayGround

<!-- omgithub:readme:start -->
## 🚀 Build, play, and remix with OMGithub

**Created using [OMGithub.com](https://go.ondev.store/).**

[![OMGithub](https://img.shields.io/badge/OMGithub-Open%20project-orange?style=for-the-badge)](https://go.ondev.store/thesoft090-lang/PlayGround)
[![GitHub](https://img.shields.io/badge/GitHub-Source-181717?logo=github&style=for-the-badge)](https://github.com/thesoft090-lang/PlayGround)

- 🎮 [Open the project](https://go.ondev.store/thesoft090-lang/PlayGround).
- ✨ [Remix this project](https://go.ondev.store/thesoft090-lang/PlayGround?remix=1).
- 💻 [Explore the source](https://github.com/thesoft090-lang/PlayGround).
- 🛠️ [Check build runs](https://github.com/thesoft090-lang/PlayGround/actions).
- 🐛 [Report an issue](https://github.com/thesoft090-lang/PlayGround/issues).
- 👤 [Explore the creator's projects](https://go.ondev.store/thesoft090-lang).
- 🌍 [Create with OMGithub](https://go.ondev.store/).
<!-- omgithub:readme:end -->

## Silverpine: After Hours

A mobile-first, landscape 3D social-deduction game prototype set in a low-poly manor. Open `index.html` through a static web server; Three.js is loaded as an ES module from jsDelivr. No build step is required. The playable browser build runs a seven-character bot match locally, with randomized secret roles, a lobby countdown, win/loss screens, coin collection, and the sheriff's dropped revolver / deputy pickup loop.

### Controls

- **Mobile:** left virtual stick moves; drag the open right side to orbit; hold Sprint to move faster. Murderer gets Throw and Slash; Sheriff gets Shoot and Reload; Innocents get Interact / Pick Up when useful. Touch controls do not start a camera drag.
- **Desktop:** WASD / arrows move, drag the right half to look, Shift sprints, Q slashes, E performs the role action, and R reloads.
- Best played in landscape. The game requests a landscape orientation lock where supported and shows a rotate-device notice in portrait.

### Project layout

- `src/main.js` — app loop, input/button wiring, orientation request.
- `src/world.js` — Three.js low-poly manor, actor/coin/gun meshes, camera and lightweight rendering.
- `src/round.js` — local round state machine, bot behavior, role actions, coin and dropped-gun rules.
- `src/controls.js` — thumbstick, keyboard and isolated right-side camera touch zone.
- `src/ui.js`, `style.css`, `index.html` — safe-area HUD, touch actions, round reveal and summary.
- `server/round-authority.mjs` — framework-neutral server-authority starter for private role routing, movement bounds, validated melee/knife/raycast shots and gun pickup. Keep this core behind an authenticated WebSocket/room adapter before shipping online multiplayer; the standalone browser demo itself is bot-backed, not an online lobby.

### Round phases and authority

`Lobby → Assigning → Active → End → Lobby`. The demo assigns one Murderer, one Sheriff and Innocents at round start; the role-weighted selection uses collected coin wallet as a small future-round bias. The server starter stores roles only on the server and returns role assignments for private delivery. A production room adapter should accept player input/aim intents, rate-limit them, run `RoundAuthority` on the server, and broadcast only public positions, actions and eliminations. Never accept client-reported roles, hits, ammo, or pickup success.

### Mobile / performance notes

Landscape safe areas use `env(safe-area-inset-*)`. Touch controls and camera drag have separate pointer zones. The manor uses primitive low-poly geometry, no real-time shadow maps, a capped renderer pixel ratio, modest lights, and short-lived tracer objects. The demo targets a stable mobile 30 FPS baseline; verify on target devices before raising the pixel-ratio cap or adding effects.

