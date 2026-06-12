# NOVA Creative Studio — Agency Website

A complete, production-ready creative agency website built with HTML5, CSS3, and vanilla JavaScript (ES6+), animated with **GSAP + ScrollTrigger** and featuring an interactive **Three.js** 3D hero scene.

## Pages

| Page | File |
|---|---|
| Home (Three.js hero, services preview, featured work, testimonials) | `index.html` |
| Services overview | `services.html` |
| Logo Design · Web Design · eCommerce · Web Portal · Mobile Application · Digital Marketing · SEO · Video Animation | `service-*.html` (8 dedicated pages) |
| Portfolio (filterable gallery, 9 case studies) | `portfolio.html` |
| About (story, mission, values, team) | `about.html` |
| Packages (3 pricing tiers, add-ons, FAQ) | `packages.html` |
| Contact Us (validated form, info cards, socials) | `contact.html` |

## Running locally

It's a static site — any web server works:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

(Opening directly from `file://` also works; CDN assets require internet access.)

## Architecture

```
assets/
  css/style.css     Design system: tokens, components, responsive rules
  js/main.js        Nav + GSAP dropdown, scroll reveals, counters,
                    portfolio filter, card tilt, form validation
  js/hero3d.js      Three.js hero: particle shell + wireframe icosahedron
                    with mouse parallax
  img/favicon.svg
*.html              14 pages sharing identical header/nav/footer markup
```

GSAP 3.12, ScrollTrigger, and Three.js r149 load from cdnjs with `defer`; Space Grotesk + Inter come from Google Fonts.

## Performance & accessibility

- **Graceful degradation** — every animation has a fallback: content is fully visible and navigable with no JS, blocked CDNs, or no WebGL (the hero falls back to a CSS gradient).
- **`prefers-reduced-motion`** — disables GSAP/Three.js animation, removes the canvas, and shows all content immediately.
- **60fps-minded** — the Three.js render loop pauses when the tab is hidden *or* the hero is scrolled off-screen; pixel ratio capped at 2; particle count reduced on small screens; only `transform`/`opacity` are animated.
- **Responsive** — tested at 320, 375, 768, 1024, and 1440px; no horizontal overflow; nav tap targets ≥ 40px; mobile nav + services accordion.
- **Accessible** — semantic landmarks, one `h1` per page, skip link, `aria-expanded`/`aria-current`/`aria-haspopup` states, keyboard-dismissable dropdown (Escape), focus-visible styles, labeled form fields with inline `role="alert"` errors.

## Testing

The site was verified with headless Chromium (Playwright) across all 14 pages × 4 viewports: zero JS errors, zero horizontal overflow, no stuck-invisible content, plus interaction tests for the dropdown, mobile menu, portfolio filter, contact-form validation, GSAP reveal batches, and the Three.js render loop.
