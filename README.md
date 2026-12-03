# Suja's Child Development Centre — Official Website

Responsive, mobile-first static website for **Suja's Child Development Centre (SCDC)**, Perumbakkam, Chennai, led by **Dr. J. Jansirani, B.O.T., M.Sc. (Psychology)**.

Built with pure HTML5, modular CSS, and vanilla JavaScript (plus a Three.js/Exode snap-ribbon review widget) following an **Ecolevision-inspired** aesthetic — generous rounded surfaces, bold geometric typography (`Plus Jakarta Sans`), playful multi-accent palette, interactive conveyor-belt galleries, and zero-backend consultation redirection via WhatsApp & Email.

---

## 🎨 Design System & Palette

Defined in [css/tokens.css](css/tokens.css):

- **Primary Text / Deep Forest:** `--color-gable` (`#162A24`) & `--color-forest` (`#13322B`)
- **Main Background (Warm Cream):** `--color-bg` / `--color-ecru` (`#F7F5EE`)
- **Primary Accent (Sky Blue):** `--color-primary` (`#1FA2F3`) / Light (`#D0E5F4`)
- **Electric Lime Accent:** `--color-accent` (`#B8E619`) / Light (`#DEF2AC`)
- **Secondary Accents:** Magenta (`#E91E8C`), Leaf Green (`#5E9E2A`), Tangerine (`#FFA06A`)
- **Font Stack:** `'Plus Jakarta Sans', system-ui, sans-serif`

---

## 📄 Pages

| File | Purpose |
| :--- | :--- |
| `index.html` | Home page: hero, Living Therapy card, Home conveyor belt, stats, Snap-Ribbon Google reviews |
| `about.html` | Soft sky-blue curved hero, Holistic Development, Our Approach (with Clinical Therapy Domains), Early Intervention benefits |
| `services.html` | Soft sage curved hero, Our Paediatric Services overview, and detailed therapy pillars |
| `early-intervention.html` | Dedicated Early Intervention & Neuro-Developmental Therapy page (0–6 years) |
| `gallery.html` | Hero mosaic, interactive category filters, two infinite conveyor-belt streams, and video spotlight |
| `contact.html` | Zero-backend WhatsApp & Email consultation form, centre gallery, and Google Maps embed |
| `privacy-policy.html` | Privacy Policy |
| `terms-of-use.html` | Terms of Use |

---

## 🚀 Key Features

1. **Smart Desktop Navbar & Mobile Curtain Menu:**
   - Desktop: Floating pill header with active page black underline (`is-active`), right-side **Contact** pill button, and automatic hide-on-scroll when reaching the footer.
   - Mobile: Fullscreen `clip-path` curtain navigation drawer (`#mobileNav`) with accessible focus management and touch-friendly targets.

2. **Dynamic Conveyor-Belt Marquees:**
   - Home marquee (`assets/pages/home/marquee/`) and Gallery Streams 01 & 02 (`assets/pages/gallery/stream-01/`, `assets/pages/gallery/stream-02/`) automatically sync with `assets/manifest.json` via `initDynamicConveyors()` in `js/main.js`.

3. **Zero-Backend WhatsApp & Email Consultation Engine:**
   - Client-side validation for name, 10-digit phone number, email (when sending via email), and message.
   - **WhatsApp:** Auto-formats enquiry details into a `wa.me/918682870313` link.
   - **Email:** Compiles subject and body into a pre-filled `mailto:sujascdc0313@gmail.com` link.

4. **Consistent Footer & Mobile Alignment:**
   - Boldly highlights the active page in the footer navigation, displays scaled decorative shapes on mobile, and centers the `Built by Beyaincorp.com` credit below the copyright bar.

---

## 📁 Project & Asset Structure

```text
Suja's Child Dev Center/
├── index.html
├── about.html
├── services.html
├── early-intervention.html
├── gallery.html
├── contact.html
├── privacy-policy.html
├── terms-of-use.html
├── server.js                      # Zero-dependency local static server (port 3000)
├── vercel.json                    # Vercel clean URLs config
├── package.json                   # Scripts: start, dev, sync:assets, check:assets, build
├── css/
│   ├── tokens.css                 # Design tokens (colors, spacing, radii, z-index, motion)
│   ├── styles.css                 # Core component & page styles
│   ├── responsive.css             # Mobile-first overrides & breakpoint refinements
│   └── pages/
│       └── home.css               # Home-specific layout styles
├── js/
│   ├── main.js                    # Header, active nav, fallbacks, dynamic conveyors, forms, lightbox
│   └── snap-ribbon.bundle.js      # Interactive 3D Google reviews ribbon
├── scripts/
│   ├── sync-assets.js             # Scans assets/ and updates assets/manifest.json
│   ├── check-assets.js            # Verifies all local media references across all HTML files
│   ├── reorganize-assets.js       # Asset folder migration helper
│   └── patch-html-paths.js        # HTML asset path migration helper
└── assets/
    ├── manifest.json              # Auto-generated media index for conveyor belts
    ├── global/                    # Shared logos, Google badge, brochure banner, SVG library
    └── pages/
        ├── home/                  # hero/, living-therapy/, marquee/, reviews/, videos/
        ├── about/                 # hero/, approach/, benefits/
        ├── services/              # hero/, pillars/
        ├── gallery/               # hero/, stream-01/, stream-02/, videos/
        ├── contact/               # gallery/
        └── early-intervention/    # hero/
```

---

## 🖼️ Drop-In Image & Conveyor-Belt Workflow

- **Replace an existing image (zero code changes):** Overwrite the file inside its dedicated folder keeping the exact same filename (for example, `assets/pages/about/approach/founder-portrait.jpg` or `assets/pages/home/marquee/marquee-01.svg`).
- **Add new images to a conveyor belt:** Drop new image files into `assets/pages/home/marquee/`, `assets/pages/gallery/stream-01/`, or `assets/pages/gallery/stream-02/`, then run:
  ```bash
  node scripts/sync-assets.js
  node scripts/check-assets.js
  ```
  This updates `assets/manifest.json` so `initDynamicConveyors()` renders all images in those folders automatically.

---

## 💻 Local Development & Verification

Start the local static server:
```bash
node server.js
```
Then open `http://localhost:3000/` in your browser.

Verify all asset paths and sync the manifest before deploying:
```bash
node scripts/sync-assets.js
node scripts/check-assets.js
```

---

## 🌐 Deployment

- **GitHub Pages:** Push to `main` and enable **Settings > Pages > Deploy from a branch (`main` / `/ (root)`)**.
- **Vercel:** Ready out of the box with `vercel.json` (`cleanUrls: true`, `trailingSlash: false`).
