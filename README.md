# Vani
Paste a URL, get the same content in a completely new design.

- App: https://easylandx.github.io/vani/
- Worker: https://vani.paniaguai.workers.dev

## Files
- index.html: the whole app
- worker.js: reads other websites for the app (goes on Cloudflare)
- favicon.svg, .nojekyll: for GitHub Pages

## AI
The Worker needs a Workers AI binding named `AI`
(Cloudflare > Workers > vani > Bindings > Add > Workers AI).
https://vani.paniaguai.workers.dev/?whoami=1 then shows "ai":true.

## Deploy
1. GitHub: create a public repo `vani` under `easylandx`, upload these files to the root,
   then Settings > Pages > Deploy from a branch > main, / (root).
2. Cloudflare: Workers & Pages > Create > Worker named `vani` > Edit code > paste worker.js > Deploy.
3. Check https://vani.paniaguai.workers.dev/?whoami=1 shows {"ok":true,"name":"vani"}.

## Roadmap
1. Done: AI art direction and optional copy tightening
3. Done: whole site (up to 8 pages, ZIP download)
4. Done: images saved with the site; publish to Surge (uses the Dropz Worker) (reuse Dropz)
5. Free / Pro
