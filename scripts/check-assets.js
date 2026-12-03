const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const htmlFiles = fs.readdirSync(root).filter((f) => f.endsWith('.html'));
const missing = [];
const seen = new Set();

htmlFiles.forEach((file) => {
  const html = fs.readFileSync(path.join(root, file), 'utf8');
  const urls = [
    ...html.matchAll(/(?:src|href)=["']([^"']+\.(?:svg|png|jpe?g|webp|gif|ico|bexode|exode))["']/gi),
  ].map((m) => m[1]);
  urls.forEach((url) => {
    if (/^https?:/i.test(url)) return;
    const rel = url.split('?')[0].replace(/^\//, '');
    const full = path.join(root, rel);
    const key = `${file}:${rel}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (!fs.existsSync(full)) missing.push({ file, rel });
  });
});

if (missing.length) {
  console.error('Missing assets:');
  missing.forEach((m) => console.error(`  ${m.file} -> ${m.rel}`));
  process.exit(1);
}

console.log(`Checked ${seen.size} local media refs across ${htmlFiles.length} HTML files. All files exist.`);
