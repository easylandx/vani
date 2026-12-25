# Vani
Paste a URL, get the same content in a completely new design.

- App: https://easylandx.github.io/vani/
- Worker: https://vani.paniaguai.workers.dev

## Files
- index.html: the whole app
- worker.js: reads other websites for the app (goes on Cloudflare)
- favicon.svg, .nojekyll: for GitHub Pages

## Deploy
1. GitHub: create a public repo `vani` under `easylandx`, upload these files to the root,
   then Settings > Pages > Deploy from a branch > main, / (root).
2. Cloudflare: Workers & Pages > Create > Worker named `vani` > Edit code > paste worker.js > Deploy.
3. Check https://vani.paniaguai.workers.dev/?whoami=1 shows {"ok":true,"name":"vani"}.

## Roadmap
1. AI art direction (layout, colours, optional copy tightening)
2. Whole site, not only one page
3. Publish in one click (reuse Dropz)
4. Free / Pro
