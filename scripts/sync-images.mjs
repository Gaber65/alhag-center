import fs from 'node:fs';
import path from 'node:path';

const IMAGES = [
  'bridal-turkish-towels.jpg',
  'family-gr-thermal-colors.jpg',
  'family-gr-thermal-pack.jpg',
  'family-winter-tracksuit.jpg',
  'school-pink-backpack.jpg',
  'school-stitch-trolley.jpg',
  'school-unicorn-trolley.jpg',
  'school-uniform-and-bag.jpg',
  'storefront-sign.jpg',
  'womens-embroidered-abayas.jpg',
  'womens-reception-abaya.jpg',
];

const targetDir = path.resolve(process.cwd(), 'public', 'images', 'products');
fs.mkdirSync(targetDir, { recursive: true });

const baseUrl = 'https://raw.githubusercontent.com/Gaber65/alhag-center/main/public/images/products';

await Promise.all(
  IMAGES.map(async (name) => {
    const dest = path.join(targetDir, name);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 5000) return;
    const res = await fetch(`${baseUrl}/${name}`);
    if (!res.ok) throw new Error(`Failed to fetch ${name}: ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
  })
);
