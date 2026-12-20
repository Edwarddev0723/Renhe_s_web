// Run after astro build to check the actual GitHub Pages URLs.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import config from '../astro.config.mjs';

const base = config.base.replace(/\/$/, '') + '/';
const pages = readdirSync('dist', { recursive: true }).filter(file => file !== 'admin/index.html' && file.endsWith('index.html'));
assert(pages.includes('index.html') && pages.includes('en/index.html'));
for (const file of pages) {
  const html = readFileSync('dist/' + file, 'utf8');
  const path = file.slice(0, -'index.html'.length);
  const slug = path.replace(/^en\//, '');
  const target = path === slug ? 'en/' + slug : slug;
  assert(pages.includes(target + 'index.html'), file);
  assert.equal(html.match(/<a class="nav__lang" href="([^"]+)"/)?.[1], base + target, file);
  assert.equal(html.match(/data-href="([^"]+)" data-keywords="language /)?.[1], base + target, file);
  for (const [lang, prefix] of [['zh-Hant-TW', ''], ['en', 'en/']]) {
    assert(html.includes(`hreflang="${lang}" href="${config.site}${base}${prefix}${slug}"`), file);
  }
}
console.log(`Verified language links on ${pages.length} pages`);
