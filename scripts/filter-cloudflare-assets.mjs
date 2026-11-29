#!/usr/bin/env node
import { readdir, rm, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const root = join(process.cwd(), '.open-next', 'assets');
const allowed = new Set([
  'logo.svg', 'robots.txt', 'sw.js',
  'models/main-building.glb',
  'models/main-building.mobile.glb',
  'models/apartments/ApartmentV2.fast.ksplat',
  'models/la_night_full.ksplat',
  'models/la_night_mobile.ksplat',
  'models/la_night_medium.ksplat',
  'models/la_night_decimated.ksplat',
  'hdri/citrus_orchard_puresky_4k.hdr',
  'hdri/citrus_orchard_puresky_2k.hdr',
  'hdri/citrus_orchard_puresky_1k.hdr',
]);

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(directory, entry.name);
    const rel = relative(root, path).split(sep).join('/');
    if (rel === '_next' || rel.startsWith('_next/')) continue;
    if (entry.isDirectory()) {
      if (rel === 'images' || rel.startsWith('images/')) continue;
      await walk(path);
      if ((await readdir(path)).length === 0) await rm(path, { recursive: true, force: true });
      continue;
    }
    if (allowed.has(rel) || rel === '_headers') continue;
    await rm(path, { force: true });
  }
}

try {
  if (!(await stat(root)).isDirectory()) throw new Error(`${root} is not a directory`);
  await walk(root);
  console.log('Filtered OpenNext public assets to the deployment allowlist.');
} catch (error) {
  console.error('Cloudflare asset filtering failed:', error);
  process.exit(1);
}
