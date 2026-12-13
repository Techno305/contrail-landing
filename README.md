# Contrail landing page

Marketing site for Contrail, operations software for air freight forwarders and GSAs. It is a static page: one HTML file, one stylesheet and one script. There is no build step and nothing to install.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy

Any static host works. Point it at the repo root with no build command.

- **Netlify:** drag the folder onto app.netlify.com/drop, or connect the repo with publish directory `/`.
- **Vercel:** import the repo. Framework preset "Other", no build command, output directory `/`.
- **GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / root.

## Structure

```
index.html              Page markup, all sections
assets/css/styles.css   Design tokens, components, scroll-driven motion
assets/js/film.js       The hero film: canvas drawing and scroll logic
assets/favicon.svg
```

## How the page works

**Design tokens.** Colours, spacing and fonts are CSS variables in the `:root` block at the top of `styles.css`. Change them there, not in individual elements.

**Hero film (`film.js`).** The hero is a canvas animation scrubbed by scroll, not a video. `#film-track` is a tall section and `#film-stage` sticks to the screen inside it. Scroll position through the track (0 to 1) drives one continuous shot:

| Scroll | Scene |
| --- | --- |
| 0.00 to 0.28 | Containers load through the 747F nose door |
| 0.28 to 0.46 | Door closes, loader leaves, camera pulls back |
| 0.46 to 0.74 | Takeoff roll, rotation, climb with trails |
| 0.74 to 1.00 | Dusk into night, route map FRA to HKG |

Useful places to edit:

- `KF`: camera keyframes `[progress, view width in metres, x offset, y offset]`. The camera follows a smooth curve through them.
- `pose()`: the aircraft's position and pitch over time.
- `WIN`: when each headline block fades in and out.
- `MASK`: a low-resolution land map used for the dot-matrix route map.

Scroll is eased toward the target position for a smooth glide. With `prefers-reduced-motion` the film jumps between the four scenes instead of playing.

**Pinned sections.** "Six jobs along the airway bill" and "Where is it? One line." use CSS scroll-driven animations (`animation-timeline`). Chrome, Edge and Safari 26+ play them. Other browsers, small screens and reduced motion get a stacked layout with the same content.

## Before going live

- The demo form and "Book a demo" buttons are not wired up. Connect them to a form service or CRM.
- "Log in", "About", "Careers", "Privacy", "Terms" and "Security" link to `#`.
- All rates, flights, AWB numbers, cut-offs and shipment data are samples and are labelled as such on the page.
- There are no customer logos or testimonials yet. Add real ones when you have them.
