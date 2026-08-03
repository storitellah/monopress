# Printing and Preflight

## Recommended workflow

1. Confirm the finished page dimensions with the printer.
2. Add **3 mm / 0.125 in bleed** unless the printer specifies otherwise.
3. Keep live text and logos inside the safe margin; extend backgrounds through the bleed.
4. Review the CMYK-safe preview, image effective resolution, overset text, transparency, and missing assets.
5. Export Print or Press PDF at 300 DPI with crop marks only when requested.

MonoPress' browser preview is not a replacement for a printer's ICC proof. Browsers render in RGB; CMYK-safe mode is a gamut warning approximation. Always request a physical proof for colour-critical work.

## Marks and imposition

Crop marks indicate trim; registration marks assist plate alignment; fold guides are non-printing unless explicitly enabled. Booklet imposition reorders pages into printer spreads and requires a page count divisible by four. Confirm creep, binding edge, spine width, paper stock, duplex tumble, and signature size with the finishing provider.

## Quality presets

- **Draft:** 72 DPI, quick review.
- **Web:** 144 DPI, compressed and screen-oriented.
- **Print:** 300 DPI, bleed-capable.
- **Press:** 300 DPI, maximum-quality assets and marks.
- **Maximum:** up to 600 DPI where source resolution and browser memory permit.
