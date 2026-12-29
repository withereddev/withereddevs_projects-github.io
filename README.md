# WitheredDevs | Projects — GitHub Pages Website

Official GitHub Pages showcase for **WitheredDevs | Projects**: Minecraft Bedrock Add-Ons, Community Add-Ons, Maps, Team Credits & Rules.

## File Structure

- `index.html` — Main HTML layout
- `styles.css` — Wither-magenta themed layout, Minecraft fonts, pixel edges, and hover animations
- `mods-data.js` — All project info, downloads, videos, maps, rules, team credits, and countdown config
- `pages.js` — Subpages (Add-On pages, Maps, Rules, Admin Panel)
- `app.js` — Routing, filtering, live search, countdown timer, and hashed admin panel unlock
- `assets/` — Thumbnails, team avatars, custom pixel icons, and Minecraft OTF fonts
- `build-singletest.ps1` — Bundles everything into Desktop `withered-singletest.html` for local testing

## Publishing on GitHub Pages

1. Create a new **public** GitHub repository (e.g. `withered-devs-projects`).
2. Upload `index.html`, `styles.css`, `mods-data.js`, `pages.js`, `app.js`, and the `assets/` folder.
3. Go to **Settings → Pages → Branch: `main` / `/ (root)` → Save**.
