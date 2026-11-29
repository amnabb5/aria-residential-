#!/usr/bin/env node
import { spawn } from 'node:child_process';

const cli = 'node_modules/@opennextjs/cloudflare/dist/cli/index.js';
const child = spawn(process.execPath, [cli, 'build'], {
  stdio: 'inherit',
  env: { ...process.env, CLOUDFLARE_BUILD: '1' },
});

child.on('error', (error) => {
  console.error('Could not start OpenNext Cloudflare build:', error);
  process.exitCode = 1;
});
child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else if (code !== 0) process.exitCode = code ?? 1;
});

await new Promise((resolve) => child.once('exit', resolve));
if (process.exitCode) process.exit(process.exitCode);

const filter = spawn(process.execPath, ['scripts/filter-cloudflare-assets.mjs'], { stdio: 'inherit' });
filter.on('error', (error) => {
  console.error('Could not start Cloudflare asset filtering:', error);
  process.exitCode = 1;
});
await new Promise((resolve) => filter.once('exit', resolve));
if (process.exitCode) process.exit(process.exitCode);
