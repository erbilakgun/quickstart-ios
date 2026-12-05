// dist-local/index.html → Turbo.html: simgeyi gömer, manifest bağlantısını kaldırır
// (file:// ile açılınca harici dosya gerektirmesin diye).
import { readFileSync, writeFileSync } from 'node:fs';
let html = readFileSync('dist-local/index.html', 'utf8');
const icon = 'data:image/svg+xml;base64,' + Buffer.from(readFileSync('public/icon.svg')).toString('base64');
html = html
  .replace(/<link rel="manifest"[^>]*>\s*/, '')
  .replace('href="./icon.svg"', `href="${icon}"`);
writeFileSync('Turbo.html', html);
console.log('Turbo.html hazır (' + Math.round(html.length / 1024) + ' KB)');
