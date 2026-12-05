# preview — SpringTeasers preview hub

Shared GitHub Pages hub for teaser sites. `preview.springwebsites.com` is served from
this repo (`main`, path `/`) via the root `CNAME`.

Each teaser lives in its own subfolder, so every site gets a unique address:

| Teaser | URL | Folder |
|---|---|---|
| Juanes Home Improvement, LLC | https://preview.springwebsites.com/juanes-home-improvement/ | `juanes-home-improvement/` |
| Columbus Square Auto, Inc. | https://preview.springwebsites.com/columbus-square-auto/ | `columbus-square-auto/` |
| JD Auto Repair LLC | https://preview.springwebsites.com/jd-auto-repair/ | `jd-auto-repair/` |
| Perfection Automotive LLC | https://preview.springwebsites.com/perfection-automotive/ | `perfection-automotive/` |
| R-C Automotive Service | https://preview.springwebsites.com/rc-automotive-services/ | `rc-automotive-services/` |
| AJP Electric | https://preview.springwebsites.com/ajp-electric/ | `ajp-electric/` |
| The Rock Church (Wallingford Church of the Nazarene) | https://preview.springwebsites.com/wallingford-nazarene-church/ | `wallingford-nazarene-church/` |
| BEM Haiti (Bethesda Evangelical Mission) | https://preview.springwebsites.com/bemhaiti/ | `bemhaiti/` |
| GASFCO (Great American Street Food Company) | https://preview.springwebsites.com/gasfco/ | `gasfco/` |
| Frenchy’s Auto Repair (Wallingford, CT) | https://preview.springwebsites.com/frenchys-auto-repair/ | `frenchys-auto-repair/` |
| The North House (Avon, CT) | https://preview.springwebsites.com/the-north-house/ | `the-north-house/` |
| luinobrega.com Astro rebuild (review only, not listed on the hub page; built from Spring-Hostinger/luinobrega.com branch claude/astro-rebuild with scripts/build-preview.mjs) | https://preview.springwebsites.com/luinobrega-astro/ | `luinobrega-astro/` |
| springwebsites.com Astro rebuild (review only, not listed on the hub page; built from Spring-Hostinger/springwebsites.com branch claude/astro-rebuild with scripts/build-preview.mjs; the contact form does not send here) | https://preview.springwebsites.com/springwebsites-astro/ | `springwebsites-astro/` |
| springinnovation.com Astro rebuild (review only, not listed on the hub page; built from Spring-Hostinger/springinnovation.com branch claude/astro-rebuild with astro/scripts/build-preview.mjs; the contact form does not send here) | https://preview.springwebsites.com/springinnovation-astro/ | `springinnovation-astro/` |

## Why this exists

A GitHub Pages **project** repo with a `CNAME` serves at the domain **root**, not at a
path. Multiple teaser repos claiming `preview.springwebsites.com` therefore collided at
`https://preview.springwebsites.com/`. Teaser repos must NOT contain a `CNAME`; they
publish their files into a subfolder here instead.

## Adding a teaser

1. Create `{slug}/` in this repo.
2. Copy the teaser's `index.html` and `styles.css` into it (never `CNAME`, never `README.md`).
3. Add a card linking to `/{slug}/` in the root `index.html`.
4. Commit and push to `main`.
5. Delete any `CNAME` from the original teaser repo so it stops claiming the domain root.

Assets must be referenced relatively so the site works under `/{slug}/`.
