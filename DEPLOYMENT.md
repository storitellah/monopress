# Deployment

## Cloudflare Pages

Connect the GitHub repository in Cloudflare Pages. Choose no framework, no build command, and repository root as the output. The included `_headers` provides a conservative static-site security policy. Deploy previews should be checked on desktop, tablet, and mobile before promotion.

## GitHub Pages

In repository **Settings → Pages**, deploy from the root of the default branch. Custom domains should enforce HTTPS. Because all paths are relative, the studio also works below a repository subpath.

## Production checklist

- HTTPS is enforced and `_headers` is active on Cloudflare.
- No console errors, mixed content, trackers, or third-party scripts.
- Keyboard navigation and reduced motion are verified.
- Project open/save and export preflight operate offline after first load.
- Cache headers are versioned before changing long-lived assets.
