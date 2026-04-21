# ⚔ AXIOMWAR — Causal Time Chess

> Chess reimagined as a causal time engine. Rewind the past. Prophesy the future. Survive the paradox.

## What makes AXIOMWAR different

Standard chess has no memory and no foresight. AXIOMWAR has both:

| Mechanic | What it does |
|---|---|
| **Past Board** | Shows the board state from 2 moves ago — your memory of the timeline |
| **Future Board** | Shows current board with prophesy-locked squares overlaid |
| **↺ Rewind Token** (×3) | Undo the last 2 moves — but raises the Paradox Meter by 20% |
| **◈ Prophesy Token** (×2) | Lock any square — no piece can move into it — raises Paradox by 10% |
| **Paradox Meter** | Reaches 100% → timeline collapses, game ends in mutual loss |

## Install & Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Build for Production

```bash
npm run build
```

## Deploy to Vercel

```bash
npx vercel --prod
```

## Project Structure

```
axiomwar/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.js              # Game orchestrator
    ├── styles/
    │   └── main.css         # Full dark UI
    ├── engine/
    │   ├── temporal.js      # Core chess + temporal mechanics
    │   └── narrative.js     # Tiered prose system
    └── components/
        ├── board.js         # Board rendering
        └── hud.js           # HUD / UI updates
```

## Game Design Philosophy

The key insight: three parallel boards is a *spatial* solution to a *temporal* problem.
AXIOMWAR collapses this into **one board seen across three temporal views** — Past is memory,
Present is now, Future is prophecy. They causally flow into each other.

Rewind is powerful but costly. Prophesy is strategic. The Paradox Meter creates a resource
economy that doesn't exist in standard chess — you can break the rules of time, but not for free.
