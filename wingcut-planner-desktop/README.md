# Wing-Cut Sleep Planner (desktop)

A weekly planner for Drosophila wing-cut sleep experiments, packaged as a macOS app.
Start a batch of flies and each protocol step (collection, wing-cut, recovery,
DAM loading, baseline, recording, unloading, analysis) is scheduled on the right day.

- `src/planner.html` – the planner page (same as the web version).
- `app/` – the Electron app: `main.js`, bundled fonts, and the generated `index.html`.
- `build/` – icon and build scripts.

## Build the .dmg files

Needs Node.js and `genisoimage` (on macOS or Linux).

```bash
npm install
npm run build:mac
```

The disk images for Apple Silicon and Intel Macs are written to `dist/`.
The app is not signed with an Apple Developer ID; see `build/READ ME FIRST.txt`
for how to open it the first time.
