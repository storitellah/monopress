# Template Guide

Templates are plain data records described in `templates/catalog.json`. Every record has a stable ID, category, title, page role, grid, and editable element list. The starter catalogue defines ten families and generates 25 numbered variants per family—**250 editable template records** in total.

## Template anatomy

```json
{"id":"editorial-magazine-01","category":"Editorial Magazine","title":"Cover Story 01","role":"cover","grid":"six-column","editable":true}
```

Use semantic roles (`cover`, `contents`, `feature`, `interview`, `report`, `gallery`) and one of the grid presets (`single`, `two-column`, `six-column`, `modular`, `baseline`, `newspaper`). Template artwork should reference locally hosted, reuse-licensed assets and include attribution metadata.

## Adding a family

1. Add a family to `templates/catalog.json` with its variant count and supported roles.
2. Create preview artwork at a 3:4 aspect ratio and optimise it below 80 KB.
3. Confirm all text, images, shapes, and furniture remain editable.
4. Test light/dark workspace previews, master relinking, page resize, and print preflight.
