# Nadeer E P — Personal Portfolio

> Founding Engineer, Flutter & Full-Stack Developer

A one-page portfolio told as a sea crossing: a wooden ship from Beypore carries seven apps and websites from Kozhikode to Dubai, and meets a canoe with two open-source packages on the way. Visitors open crates, look at the stack below deck, write a price on a sail, point at signal flags and label their own crate. Built with Next.js, React and three.js.

- **Website:** [www.nadeerep.in](https://www.nadeerep.in)
- **Contact:** nadeerep.dev@gmail.com

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build, then: npm start
```

## Where things are

| To change                                     | Open                                                  |
| --------------------------------------------- | ----------------------------------------------------- |
| Words, links, apps, packages, tools, jobs     | `components/crossing/content.ts`                      |
| The sections and their controls               | `components/crossing/scenes/`                         |
| The 3D scene                                  | `components/crossing/stage/`                          |
| Camera positions, for wide and narrow screens | `components/crossing/stage/rig.ts`                    |
| How far and how fast the ship sails           | `components/crossing/stage/voyage.ts`                 |
| What the ship sails past                      | `components/crossing/stage/passing.ts`                |
| When morning, evening and night begin         | `components/crossing/daytime.ts`                      |
| Colours of the 3D scene for each time of day  | `components/crossing/stage/palette.ts`                |
| Layout, type and page colours                 | `components/crossing/crossing.css`                    |
| Titles, search and share data                 | `app/layout.tsx`, `app/sitemap.ts`, `public/llms.txt` |
| Pictures                                      | `public/crossing/`                                    |

## How it works

- Every text is in the HTML, and the sections work without the 3D scene. The scene loads after the page; it only draws, and reports what the visitor touches.
- Visitors without WebGL, with less motion switched on, or with data saving on see still pictures from `public/crossing/stills/` instead. So does a tab in which the browser has crashed the page twice.
- The sky follows the visitor's own clock: sunrise, day, sunset, or night with a moon. Add `?hour=17.5` to the address to see another hour, here half past five in the evening.
- The page scrolls at once, and the ship sails after it at its own calm speed. One swipe goes to one section. Coasts, boats and buoys pass by, so every change of section is a stretch of the voyage. A wave covers the change to the map.
- The scene draws every pixel of a phone screen, and fewer when a device cannot keep up.

## The photo

The porthole in the About section shows `PROFILE.portrait` from `content.ts`:

- `picture` is the whole photo. Search engines get this one.
- `layers` holds the same photo without its background, and the cabin behind it. The two move a little against each other when the view turns.

To change the photo, replace `public/crossing/portrait.webp`. Then replace `portrait-cutout.webp` too, or delete `layers`, and the porthole shows the whole photo. An upright photo with the face in the upper half fits the round window best. If a file is missing, the console says so.

Use a real photo. Cropping, sharpening and a new background are fine; an AI-redrawn or retouched face is not.
