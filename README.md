# Sierra McRay portfolio — alternative navigation (room + project grid)

A Sims-style Create-a-Sim portfolio: a 3D room with my Sim, three expertise bubbles
(Experience Design, Brand Design, Agent-Based Coding), case studies, an About page and a
"just for fun" gallery.

It's a plain static site: no build step, no framework.

## What's where

| Path | What it is |
|---|---|
| `index.html` | The page shell: logo, "go straight to my work", the room container |
| `js/site.js` | Everything else: the 3D room, case studies, About page, gallery, phone layout |
| `js/boot.js` | Starts the room once the scripts have loaded |
| `js/three.min.js`, `GLTFLoader.js`, `meshopt_decoder.js`, `RoomEnvironment.js` | three.js r147 (MIT) |
| `assets/` | Images, videos, 3D models and the resume PDF, named by ID |
| `vercel.json` | Long-term caching for assets |

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly from the file system won't
load the 3D models, because browsers block that. Use any local server.)

## Deploy

Import this repo in Vercel (Add New → Project). Framework preset: **Other**. No build
command, no output directory. Every push to a branch gets its own preview link; `main` is
the live site.
