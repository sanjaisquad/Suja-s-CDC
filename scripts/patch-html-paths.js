const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

function patch(file, mutator) {
  const full = path.join(root, file);
  let html = fs.readFileSync(full, 'utf8');
  const before = html;
  html = mutator(html);
  if (html === before) {
    console.warn('no changes:', file);
  } else {
    fs.writeFileSync(full, html);
    console.log('patched', file);
  }
}

function addStylesheet(html, href) {
  if (html.includes(href)) return html;
  return html.replace(
    /<link rel="stylesheet" href="css\/styles\.css"\s*\/?>/,
    `<link rel="stylesheet" href="css/styles.css" />\n  <link rel="stylesheet" href="${href}" />`
  );
}

function globalLogo(html) {
  return html
    .replaceAll('href="assets/logo.jpg"', 'href="assets/global/logo.jpg"')
    .replaceAll('src="assets/logo.jpg"', 'src="assets/global/logo.jpg"');
}

function sharedCss(html) {
  html = addStylesheet(html, 'css/responsive.css');
  return html;
}

patch('index.html', (html) => {
  html = globalLogo(html);
  html = addStylesheet(html, 'css/pages/home.css');
  html = addStylesheet(html, 'css/responsive.css');
  html = html.replace(
    /<img src="assets\/hero-sensory\.svg" alt="Therapy session">/,
    '<img src="assets/pages/home/living-therapy/card-feature-1.svg" alt="Therapy session" width="640" height="480">'
  );
  html = html.replaceAll(
    'src="assets/hero-sensory.svg" alt="Therapy 1"',
    'src="assets/pages/home/marquee/marquee-01.svg" alt="Therapy 1"'
  );
  html = html.replaceAll(
    'src="assets/hero-care.svg" alt="Therapy 2"',
    'src="assets/pages/home/marquee/marquee-02.svg" alt="Therapy 2"'
  );
  html = html.replaceAll(
    'src="assets/hero-speech.svg" alt="Therapy 3"',
    'src="assets/pages/home/marquee/marquee-03.svg" alt="Therapy 3"'
  );
  html = html.replaceAll(
    'src="assets/hero-sensory.svg" alt="Therapy 4"',
    'src="assets/pages/home/marquee/marquee-04.svg" alt="Therapy 4"'
  );
  html = html.replaceAll(
    'src="assets/hero-care.svg" alt="Therapy 5"',
    'src="assets/pages/home/marquee/marquee-05.svg" alt="Therapy 5"'
  );
  html = html.replaceAll(
    'src="assets/hero-speech.svg" alt="Therapy 6"',
    'src="assets/pages/home/marquee/marquee-06.svg" alt="Therapy 6"'
  );
  html = html.replaceAll(
    'src="assets/google-logo.svg"',
    'src="assets/global/google-logo.svg"'
  );
  html = html.replace(
    "src: '/snap-ribbon.bexode'",
    "src: 'assets/pages/home/reviews/snap-ribbon.bexode'"
  );

  // Strip inline hero CSS now living in css/pages/home.css
  html = html.replace(/  <style>[\s\S]*?  <\/style>\n/, '');

  // Semantic review fallback (no overflowing inline flex)
  html = html.replace(
    /<div style="width: 100%; overflow: hidden; padding: 1\.5rem 0 2\.5rem 0;">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>/,
    (match) => match // leave if regex too greedy — handled below
  );

  return html;
});

patch('about.html', (html) => {
  html = globalLogo(html);
  html = sharedCss(html);
  html = html.replace(
    'src="assets/Image_to_PDF_20261121_12_57_57_pdf_img1.jpg"',
    'src="assets/pages/about/approach/founder-portrait.jpg"'
  );
  return html;
});

patch('gallery.html', (html) => {
  html = globalLogo(html);
  html = sharedCss(html);
  html = html.replace(
    '<img src="assets/hero-sensory.svg" alt="Sensory integration therapy setup" loading="eager" />',
    '<img src="assets/pages/gallery/hero/gallery-hero-1.svg" alt="Sensory integration therapy setup" width="800" height="600" loading="eager" />'
  );
  html = html.replace(
    '<img src="assets/hero-care.svg" alt="Therapist guiding a child through developmental milestone play"',
    '<img src="assets/pages/gallery/hero/gallery-hero-2.svg" alt="Therapist guiding a child through developmental milestone play" width="800" height="600"'
  );
  html = html.replace(
    '<img src="assets/hero-speech.svg" alt="Speech and language therapy session" loading="eager" />',
    '<img src="assets/pages/gallery/hero/gallery-hero-3.svg" alt="Speech and language therapy session" width="800" height="600" loading="eager" />'
  );

  const stream1 = [
    ['hero-sensory.svg', 'Vestibular Swing Practice', 'gallery-01.svg'],
    ['hero-care.svg', 'Fine Motor Dexterity Practice', 'gallery-02.svg'],
    ['hero-speech.svg', 'Phonological Clarity Training', 'gallery-03.svg'],
    ['therapy-ei.svg', 'Early Infant Tracking', 'gallery-04.svg'],
    ['therapy-ot.svg', 'Postural Balance & Core Tone', 'gallery-05.svg'],
    ['therapy-se.svg', 'School Readiness', 'gallery-06.svg'],
  ];
  stream1.forEach(([file, alt, dest]) => {
    html = html.replaceAll(
      `src="assets/${file}" alt="${alt}"`,
      `src="assets/pages/gallery/stream-01/${dest}" alt="${alt}"`
    );
  });

  const stream2 = [
    ['therapy-speech.svg', 'Expressive Language Stimulation', 'gallery-01.svg'],
    ['hero-sensory.svg', 'Tactile Texture Wall', 'gallery-02.svg'],
    ['hero-care.svg', 'Postural Alignment & Seating', 'gallery-03.svg'],
    ['hero-speech.svg', 'AAC & Picture Communication', 'gallery-04.svg'],
    ['therapy-ei.svg', 'Joint Attention Developmental Games', 'gallery-05.svg'],
    ['therapy-ot.svg', 'Bilateral Coordination Exercise', 'gallery-06.svg'],
  ];
  stream2.forEach(([file, alt, dest]) => {
    html = html.replaceAll(
      `src="assets/${file}" alt="${alt}"`,
      `src="assets/pages/gallery/stream-02/${dest}" alt="${alt}"`
    );
  });
  return html;
});

patch('contact.html', (html) => {
  html = globalLogo(html);
  html = sharedCss(html);
  html = html.replace(
    '<img src="assets/hero-sensory.svg" alt="Therapy room">',
    '<img src="assets/pages/contact/gallery/gallery-01.svg" alt="Therapy room" width="640" height="480">'
  );
  html = html.replace(
    '<img src="assets/hero-care.svg" alt="Child therapy session">',
    '<img src="assets/pages/contact/gallery/gallery-02.svg" alt="Child therapy session" width="640" height="480">'
  );
  html = html.replace(
    '<img src="assets/hero-speech.svg" alt="Speech therapy">',
    '<img src="assets/pages/contact/gallery/gallery-03.svg" alt="Speech therapy" width="640" height="480">'
  );
  return html;
});

patch('early-intervention.html', (html) => {
  html = globalLogo(html);
  html = sharedCss(html);
  html = html.replace(
    '<img src="assets/hero-care.svg" alt="Early Intervention therapy">',
    '<img src="assets/pages/early-intervention/hero/hero-main.svg" alt="Early Intervention therapy" width="800" height="600">'
  );
  return html;
});

['services.html', 'privacy-policy.html', 'terms-of-use.html'].forEach((file) => {
  patch(file, (html) => sharedCss(globalLogo(html)));
});
