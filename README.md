<div align="center">

# 🏗 HomeLab Landing

**The public showcase for the HomeLab GitOps platform.**  
Vanilla static site, served by the HomeLab itself.

[![Publish Images](https://github.com/mateuseap/homelab-landing/actions/workflows/publish-images.yml/badge.svg)](https://github.com/mateuseap/homelab-landing/actions)
[![license](https://badgen.net/github/license/mateuseap/homelab-landing?color=5ba3b0)](LICENSE)
[![stars](https://badgen.net/github/stars/mateuseap/homelab-landing)](https://github.com/mateuseap/homelab-landing/stargazers)
[![visitors](https://visitor-badge.laobi.icu/badge?page_id=mateuseap.homelab-landing)](https://github.com/mateuseap/homelab-landing)

<img src="docs/assets/preview.webp" width="760" alt="The first screen of the page, in the dark theme: one VPS, declared in git, with the counts of apps, Applications and dashboards" />

<br />

</div>

---

## What this is

A single-page engineering showcase for the [HomeLab](https://github.com/mateuseap/homelab) platform, live at [homelab.mateuseap.com](https://homelab.mateuseap.com). It presents the deploy loop, the architecture, Core (the page the homelab is run from: operations, repairs of vulnerabilities, updates, addresses, new projects from templates built on Halora, and the notebook at home), the 27 apps running today, the platform layers (k3s, ArgoCD, Traefik, cert-manager, sealed-secrets, Google sign-in, Prometheus, Grafana, Loki, Alloy, nightly backups to Cloudflare R2, the streaming server beside the cluster), and the operations notes behind them.

It is a plain HTML, CSS, and JavaScript site with no build step and no framework. Internationalization (English, Brazilian Portuguese, Spanish) is a small set of JSON files swapped at runtime; light and dark themes are Halora tokens switched by `data-theme` on the root element. The design comes from [Halora](https://designsystem.lab.mateuseap.com), the Origin Labs design system, loaded from its versioned CDN (`halora@0.4.1`, pinned with Subresource Integrity hashes in `index.html`). `styles.css` only holds the page-specific layout: hero, deploy steps, architecture diagram and its stacked version, and the app grids. To upgrade Halora, change the version in both CDN URLs and recompute the two `integrity` hashes.

## Hosting

The site is packaged as a tiny nginx image (see the Dockerfile), published to GHCR by GitHub Actions on merge to main, and deployed on the HomeLab k3s cluster via ArgoCD (manifests live in the HomeLab repo under apps/landing). The showcase is served by the very platform it describes.

## Local preview

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Structure

| Path | What |
|------|------|
| index.html | The page, with data-i18n keys on translatable nodes, SEO tags and JSON-LD |
| styles.css | Design tokens, light and dark themes, responsive layout |
| app.js | Theme toggle, language switch, glass header, scroll reveals, inline diagram |
| i18n/ | en.json, pt.json, es.json |
| img/ | Core's pictures, one for each theme, with invented problems. Taken from the demo of the `core` repository (`CORE_STATUS=mock`) |
| architecture.svg | The architecture diagram, themed by the page. Drawn by `node docs/diagram.mjs`, where a new app is one line |
| favicon.svg, favicon.ico, apple-touch-icon.png, icon-*.png, manifest.webmanifest | Brand icons |
| previews/ | The source of the link previews, one page for each app, and `draw.mjs`, which turns them into pictures. Not shipped |
| img/cards/ | The pictures drawn from it: this page, and the apps that cannot carry their own |
| robots.txt, sitemap.xml | Crawler files |
| Dockerfile, docker/nginx.conf | The nginx image |

## Link previews

What a chat shows when the address of an app is pasted. There are two ways:

- **The app has its own repository**: it carries the tags in its HTML and the picture next to it (`og.jpg`). Draw it with `OUT=/tmp node previews/draw.mjs sotto` and copy the result.
- **The app is behind the login, or is not ours**: a chat would only see the login. The gateway sends whoever draws previews, and nobody else, to `docker/nginx.conf`, which answers with a title, a sentence and a picture of `img/cards/`. Nothing of the app is reachable that way.

For a new app of the second kind: a page in `previews/` (or a line in `previews/service.html`), `node previews/draw.mjs <name>`, two lines in `docker/nginx.conf`, and its name in `apps/landing/previews.yaml` of the HomeLab repository. A chat keeps the picture it saw for days: to replace one, give it a new name.

## Keeping facts current

The counts and versions on the page (30 apps, 35 ArgoCD Applications, 35 Grafana dashboards, 22 components followed by the updates, 9 routines, chart versions) come from the HomeLab repository. Update them together with the translations when that repository changes.

## Learn more

The platform itself is documented in the [HomeLab](https://github.com/mateuseap/homelab) repository.

## License

MIT, see [LICENSE](LICENSE).
