'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const required = JSON.parse(fs.readFileSync(path.join(__dirname, 'protected-media.json'), 'utf8'));
const errors = [];
for (const [file, expected] of Object.entries(required.files)) {
  const target = path.join(root, file);
  try {
    const bytes = fs.readFileSync(target);
    if (bytes.length !== expected.bytes) errors.push('SIZE: ' + file);
    if (crypto.createHash('sha256').update(bytes).digest('hex') !== expected.sha256) errors.push('HASH: ' + file);
  } catch (e) { errors.push('MISSING: ' + file); }
}
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const films = [...html.matchAll(/<video\b[^>]*>[\s\S]*?<\/video>/gi)].map(m => m[0]);
for (const file of required.homepageFilms) {
  if (!films.some(v => /\bcontrols(?:\s|=|>)/i.test(v) && v.includes('src="' + file + '"'))) errors.push('NO PLAYABLE VIDEO: ' + file);
}
for (const file of required.homepageImages) {
  if (!new RegExp('<img\\b[^>]*\\bsrc="' + file.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&') + '"', 'i').test(html)) errors.push('NO HOMEPAGE IMAGE: ' + file);
}
for (const match of html.matchAll(/\b(?:src|poster|href)="\/?(assets\/[^"?#]+)"/gi)) {
  if (!fs.existsSync(path.join(root, match[1]))) errors.push('BROKEN HOMEPAGE ASSET: ' + match[1]);
}
if (!/\bid="films"/.test(html) || !html.includes('href="#films"')) errors.push('MISSING FILM SECTION OR NAV LINK');
if (errors.length) { console.error('MEDIA RELEASE BLOCKED\n' + [...new Set(errors)].join('\n')); process.exit(1); }
console.log('MEDIA GUARD PASS: ' + Object.keys(required.files).length + ' protected assets, ' + required.homepageFilms.length + ' playable homepage films, ' + required.homepageImages.length + ' visible image references.');