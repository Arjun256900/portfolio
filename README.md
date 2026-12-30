# Portfolio

My portfolio site, built with React, TypeScript, Vite and [Motion](https://motion.dev).

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev      # local site with live reload
npm run build    # type check and production build in dist/
```

## Where things are

| To change | Open |
| --- | --- |
| Headline and opening photo | `src/Hero.tsx` |
| Results, experience, skills, contact | `src/Sections.tsx` |
| Projects and their demos | `src/Projects.tsx` |
| Opening animation | `src/Intro.tsx` (cards and timing are at the top) |
| The two lines that take turns under the headline | `src/Line.tsx` |
| Lead-in to the Instagram clone | `src/Prelude.tsx` (opening sentence), then `src/Tease.tsx` (captions are in `beats`) |
| The phone that comes apart | `src/Teardown.tsx` |
| Photo and video gallery | `src/Gallery.tsx` |
| Buttons and their hover | `src/Fluid.tsx` |
| Colours, type and layout | `src/styles.css` (colours are at the top) |
| Page title and description | `index.html` |

## Add photos and videos

```bash
npm run media:drive   # download new files from the public Drive folder into media-source/
npm run media         # resize them into public/media/ and update src/media.json
```

- You can also drop files straight into `media-source/`. Git ignores that folder.
- Videos need [ffmpeg](https://ffmpeg.org) installed.
- Names that start with `Syncorb` go to the Syncorb project. A name with `Me_Coding` becomes the opening photo, and one with `Avatar` goes beside the contact details. Everything else goes to the gallery.
- `npm run media` rebuilds the whole folder, so keep the originals in `media-source/`.
- Location data is removed from every file.

## Deploy on Vercel

Import the repository. Vercel detects Vite, so the default settings work: build command `npm run build`, output folder `dist`.
