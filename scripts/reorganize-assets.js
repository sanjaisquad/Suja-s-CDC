/**
 * One-time asset reorganizer. Safe to re-run (copies overwrite).
 * Copies existing media into the per-page / per-section drop-in tree.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const assets = path.join(root, 'assets');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyIfExists(fromRel, toRel) {
  const from = path.join(root, fromRel);
  const to = path.join(root, toRel);
  ensureDir(path.dirname(to));
  if (!fs.existsSync(from)) {
    console.warn('MISSING source:', fromRel);
    return false;
  }
  fs.copyFileSync(from, to);
  console.log('copied', fromRel, '->', toRel);
  return true;
}

const dirs = [
  'assets/global',
  'assets/global/illustrations',
  'assets/pages/home/hero',
  'assets/pages/home/living-therapy',
  'assets/pages/home/marquee',
  'assets/pages/home/reviews',
  'assets/pages/about/hero',
  'assets/pages/about/approach',
  'assets/pages/services/hero',
  'assets/pages/gallery/hero',
  'assets/pages/gallery/stream-01',
  'assets/pages/gallery/stream-02',
  'assets/pages/contact/gallery',
  'assets/pages/early-intervention/hero',
];

dirs.forEach((d) => ensureDir(path.join(root, d)));

// Shared brand
copyIfExists('assets/logo.jpg', 'assets/global/logo.jpg');
copyIfExists('assets/logo-tagline.jpg', 'assets/global/logo-tagline.jpg');
copyIfExists('assets/google-logo.svg', 'assets/global/google-logo.svg');
copyIfExists('assets/brochure-banner.jpg', 'assets/global/brochure-banner.jpg');

// Illustration library (source copies; page slots may be replaced independently)
[
  'hero-sensory.svg',
  'hero-care.svg',
  'hero-speech.svg',
  'therapy-ot.svg',
  'therapy-speech.svg',
  'therapy-ei.svg',
  'therapy-se.svg',
].forEach((name) => {
  copyIfExists(`assets/${name}`, `assets/global/illustrations/${name}`);
});

// Home
copyIfExists('assets/hero-sensory.svg', 'assets/pages/home/living-therapy/card-feature-1.svg');
copyIfExists('assets/hero-sensory.svg', 'assets/pages/home/marquee/marquee-01.svg');
copyIfExists('assets/hero-care.svg', 'assets/pages/home/marquee/marquee-02.svg');
copyIfExists('assets/hero-speech.svg', 'assets/pages/home/marquee/marquee-03.svg');
copyIfExists('assets/hero-sensory.svg', 'assets/pages/home/marquee/marquee-04.svg');
copyIfExists('assets/hero-care.svg', 'assets/pages/home/marquee/marquee-05.svg');
copyIfExists('assets/hero-speech.svg', 'assets/pages/home/marquee/marquee-06.svg');
copyIfExists('assets/google_review.exode', 'assets/pages/home/reviews/google-review.exode');
copyIfExists('snap-ribbon.bexode', 'assets/pages/home/reviews/snap-ribbon.bexode');
copyIfExists('snap-ribbon.exode', 'assets/pages/home/reviews/snap-ribbon.exode');
copyIfExists('snap-ribbon-direct.bexode', 'assets/pages/home/reviews/snap-ribbon-direct.bexode');
copyIfExists('snap-ribbon.json', 'assets/pages/home/reviews/snap-ribbon.json');

// About
const founderJpg = 'assets/Image_to_PDF_20261121_12_57_57_pdf_img1.jpg';
copyIfExists(founderJpg, 'assets/pages/about/approach/founder-portrait.jpg');
copyIfExists('assets/hero-care.svg', 'assets/pages/about/approach/founder-portrait.svg');
if (!fs.existsSync(path.join(root, 'assets/pages/about/approach/founder-portrait.svg'))) {
  copyIfExists('assets/global/illustrations/hero-care.svg', 'assets/pages/about/approach/founder-portrait.svg');
}

// Gallery hero mosaic
copyIfExists('assets/hero-sensory.svg', 'assets/pages/gallery/hero/gallery-hero-1.svg');
copyIfExists('assets/hero-care.svg', 'assets/pages/gallery/hero/gallery-hero-2.svg');
copyIfExists('assets/hero-speech.svg', 'assets/pages/gallery/hero/gallery-hero-3.svg');

// Gallery stream 01
copyIfExists('assets/hero-sensory.svg', 'assets/pages/gallery/stream-01/gallery-01.svg');
copyIfExists('assets/hero-care.svg', 'assets/pages/gallery/stream-01/gallery-02.svg');
copyIfExists('assets/hero-speech.svg', 'assets/pages/gallery/stream-01/gallery-03.svg');
copyIfExists('assets/therapy-ei.svg', 'assets/pages/gallery/stream-01/gallery-04.svg');
copyIfExists('assets/therapy-ot.svg', 'assets/pages/gallery/stream-01/gallery-05.svg');
copyIfExists('assets/therapy-se.svg', 'assets/pages/gallery/stream-01/gallery-06.svg');

// Gallery stream 02
copyIfExists('assets/therapy-speech.svg', 'assets/pages/gallery/stream-02/gallery-01.svg');
copyIfExists('assets/hero-sensory.svg', 'assets/pages/gallery/stream-02/gallery-02.svg');
copyIfExists('assets/hero-care.svg', 'assets/pages/gallery/stream-02/gallery-03.svg');
copyIfExists('assets/hero-speech.svg', 'assets/pages/gallery/stream-02/gallery-04.svg');
copyIfExists('assets/therapy-ei.svg', 'assets/pages/gallery/stream-02/gallery-05.svg');
copyIfExists('assets/therapy-ot.svg', 'assets/pages/gallery/stream-02/gallery-06.svg');

// Contact
copyIfExists('assets/hero-sensory.svg', 'assets/pages/contact/gallery/gallery-01.svg');
copyIfExists('assets/hero-care.svg', 'assets/pages/contact/gallery/gallery-02.svg');
copyIfExists('assets/hero-speech.svg', 'assets/pages/contact/gallery/gallery-03.svg');

// Early intervention
copyIfExists('assets/hero-care.svg', 'assets/pages/early-intervention/hero/hero-main.svg');

// Remove relocated root-level ribbon files (copies now live under assets/)
[
  'snap-ribbon.bexode',
  'snap-ribbon.exode',
  'snap-ribbon-direct.bexode',
  'snap-ribbon.json',
].forEach((name) => {
  const p = path.join(root, name);
  if (fs.existsSync(p)) {
    fs.unlinkSync(p);
    console.log('removed root', name);
  }
});

// Remove old flat asset files that now live in the tree
[
  'hero-sensory.svg',
  'hero-care.svg',
  'hero-speech.svg',
  'therapy-ot.svg',
  'therapy-speech.svg',
  'therapy-ei.svg',
  'therapy-se.svg',
  'google-logo.svg',
  'google_review.exode',
  'logo.jpg',
  'logo-tagline.jpg',
  'brochure-banner.jpg',
  'Image_to_PDF_20261121_12_57_57_pdf_img1.jpg',
].forEach((name) => {
  const p = path.join(assets, name);
  if (fs.existsSync(p) && fs.statSync(p).isFile()) {
    fs.unlinkSync(p);
    console.log('removed flat', name);
  }
});

console.log('Asset reorganize complete.');
