/**
 * Scans assets/global and assets/pages/* and generates assets/manifest.json
 * so conveyor belts and galleries can dynamically reflect dropped-in files.
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const assetsDir = path.join(root, 'assets');
const manifestPath = path.join(assetsDir, 'manifest.json');

const MEDIA_EXTS = new Set(['.svg', '.png', '.jpg', '.jpeg', '.webp', '.avif', '.gif', '.mp4', '.webm']);

const manifest = {
  generatedAt: new Date().toISOString(),
  folders: {},
};

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (MEDIA_EXTS.has(ext)) {
        files.push(entry.name);
      }
    }
  }
  if (files.length > 0 || dir.includes(`${path.sep}pages${path.sep}`)) {
    const relDir = path.relative(root, dir).replace(/\\/g, '/');
    files.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }));
    manifest.folders[relDir] = files;
  }
}

walk(assetsDir);

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`Synced ${Object.keys(manifest.folders).length} asset folders into assets/manifest.json`);
