# MonoPress Studio by Storitellah

MonoPress Studio is a lightweight, local-first editorial workspace for magazines, newsletters, reports, journals, catalogues, and newspapers. It uses semantic HTML, modern CSS, and dependency-free JavaScript, so it can be deployed as a static site.

## Run locally

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`. No build step, account, or server is required. Projects are saved to browser local storage. Use **Open** for validated MonoPress JSON project files.

Run the dependency-free editor model tests before deployment:

```bash
npm test
```

## Deploy

- **GitHub Pages:** publish the repository root from the default branch in *Settings → Pages*.
- **Cloudflare Pages:** connect the repository, select *None* as the framework preset, leave the build command empty, and use `/` as the output directory.
- See [DEPLOYMENT.md](DEPLOYMENT.md) for headers and production checks.

## Creating a publication

1. Choose **New**, then select a publication size and facing-page mode.
2. Add or reorder pages from the left Pages rail or bottom timeline.
3. Select or tab to any text on the canvas and type directly. The typography and appearance inspector updates the selected content live.
4. Toggle guides and grids above the canvas. Master-page furniture is identified in Layers.
5. Choose **Export** and select the destination quality. See [PRINTING.md](PRINTING.md).

Template authoring is documented in [TEMPLATE-GUIDE.md](TEMPLATE-GUIDE.md), while editing, mobile gestures, and shortcuts are covered by [USER-GUIDE.md](USER-GUIDE.md).

## Keyboard shortcuts

| Action | Shortcut |
| --- | --- |
| Save locally | `Ctrl/Cmd + S` |
| Undo | `Ctrl/Cmd + Z` |
| Redo | `Ctrl/Cmd + Shift + Z` |
| Close dialog | `Escape` |

## Performance and privacy

The application has no analytics, ads, authentication, or runtime backend. Keep image source files sensibly sized, use WebP for working previews, paginate very long projects, and reserve full-resolution sources for final export. Imported project files are type-, size-, and structure-validated. SVG uploads should be rasterised or passed through a strict allow-list sanitizer before future insertion into the DOM.

Created by [Storitellah](https://storitellah.com).
