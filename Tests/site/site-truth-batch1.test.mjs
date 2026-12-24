import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

// Factual corrections from the October 2026 site review: Routey is
// discontinued, source licences vary, unknown paths get a real 404, and static apps are in the
// sitemap.

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

const theme = read('Sources/KinNoKiLabsSite/Theme/KinNoKiTheme.swift');
const home = read('Output/index.html');
const apps = read('Output/apps/index.html');
const support = read('Output/support/index.html');
const routey = read('Output/apps/routey/index.html');
const sitemap = read('Output/sitemap.xml');
const feed = read('Output/feed.rss');

test('Routey is gone from the homepage, apps listing, and support page', () => {
  for (const html of [home, apps, support]) {
    assert.doesNotMatch(html, /\/apps\/routey/);
    assert.doesNotMatch(html, /Routey/);
  }
  assert.match(home, /href="https:\/\/github\.com\/dfakkeldy"[^>]*>Source is public on GitHub; licences vary<\/a>/);
  assert.match(home, /href="https:\/\/apps\.apple\.com\/ca\/app\/macromark\/id6785081218"[^>]*>MacroMark 1\.0 on the App Store<\/a>/);
  assert.match(apps, /Four apps, honestly labelled\./);
  assert.doesNotMatch(apps, /statused/);
  assert.match(apps, /Echo, MacroMark, Turn Timer and NS Marks The Spot are on the App Store\./);
  assert.match(apps, /class="status-legend"/);
  assert.doesNotMatch(home, /4 apps in development/);
  assert.doesNotMatch(home, /4 in TestFlight/);
  assert.doesNotMatch(apps, /none are on the App Store yet/);
  for (const source of [theme, home, apps]) {
    assert.doesNotMatch(source, /\b5 apps\b|\b5 in TestFlight\b|Five apps|All five/);
  }
});

test('the Routey page stays reachable but unlisted', () => {
  assert.match(routey, /<meta name="robots" content="noindex"\/>/);
  assert.doesNotMatch(sitemap, /apps\/routey/);
  // The July 5 post body still links the page; only the item itself is dropped.
  assert.doesNotMatch(feed, /<guid[^>]*>https:\/\/kinnokilabs\.com\/apps\/routey<\/guid>/);
  assert.doesNotMatch(home, /<meta name="robots"/);
});

test('open-source claims say the source is public and licences vary', () => {
  for (const source of [theme, home, apps]) {
    assert.doesNotMatch(source, /Every one is open source/);
    assert.doesNotMatch(source, /Open source on GitHub/);
  }
  assert.match(home, /Source is public on GitHub; licences vary/);
  assert.match(apps, /Source is public on GitHub; licences vary\./);
});

test('the tender pages are gone and their old addresses go to fakkeldy.ca', () => {
  assert.ok(!existsSync(new URL('../../Output/tenders', import.meta.url)), 'Output/tenders must not be published');
  const redirects = read('Output/_redirects');
  assert.match(redirects, /^\/tenders https:\/\/fakkeldy\.ca\/tenders\/ 301$/m);
  assert.match(redirects, /^\/tenders\/\* https:\/\/fakkeldy\.ca\/tenders\/ 301$/m);
  assert.doesNotMatch(sitemap, /\/tenders/);
  for (const page of ['index.html', 'services/index.html', 'about/index.html', 'apps/index.html', '404.html']) {
    assert.doesNotMatch(read(`Output/${page}`), /href="\/tenders|Tender Starter|worked tender/i, page);
  }
});

test('the other pages that moved redirect straight to fakkeldy.ca, and nothing here links their old addresses', () => {
  const redirects = read('Output/_redirects');
  assert.equal(redirects, read('Resources/_redirects'));
  const moved = { services: 'services/', about: 'about/', gis: 'maps/', gas: 'gas/', fishing: 'fishing/' };
  for (const [old, page] of Object.entries(moved)) {
    const splat = ['gas', 'fishing'].includes(old) ? ':splat' : '';
    assert.ok(redirects.includes(`\n/${old} https://fakkeldy.ca/${page} 301\n`), old);
    assert.ok(redirects.includes(`\n/${old}/* https://fakkeldy.ca/${page}${splat} 301\n`), `${old}/*`);
    assert.doesNotMatch(sitemap, new RegExp(`kinnokilabs\\.com/${old}[/<]`), old);
  }
  for (const page of ['index.html', 'apps/index.html', 'support/index.html', 'taxsale/index.html', 'privacy/index.html', '404.html']) {
    const html = read(`Output/${page}`);
    assert.doesNotMatch(html, /href="\/(?:services|about|gis|gas|fishing)[/"#]/, page);
    assert.match(html, /Made by <a href="https:\/\/fakkeldy\.ca\/">Dan Fakkeldy<\/a>/, page);
  }
});

test('generated styles match the source CSS', () => {
  assert.equal(read('Output/styles.css'), read('Resources/styles.css'));
});

test('about and services name Dan, with no photo of him', () => {
  const about = read('Output/about/index.html');
  const services = read('Output/services/index.html');
  assert.match(about, /I'm Dan Fakkeldy\. <strong[^>]*>KinNoKi Labs<\/strong> is my one-person studio/);
  assert.match(services, /I'm Dan Fakkeldy\. I trace how the work actually moves/);
  for (const html of [about, services]) {
    assert.doesNotMatch(html, /<img[^>]*alt="[^"]*\b(Dan Fakkeldy|portrait|headshot)\b/i);
  }
});

test('a top-level 404 page exists with site chrome, noindex, and no canonical', () => {
  const url = new URL('../../Output/404.html', import.meta.url);
  assert.ok(existsSync(url), 'Cloudflare Pages needs Output/404.html to stop serving the homepage for unknown paths');
  const html = readFileSync(url, 'utf8');
  assert.match(html, /<title>Page not found — KinNoKi Labs<\/title>/);
  assert.match(html, /<meta name="robots" content="noindex"\/>/);
  assert.doesNotMatch(html, /rel="canonical"/);
  assert.doesNotMatch(html, /og:url/);
  assert.match(html, /class="site-header"/);
  assert.match(html, /class="site-footer"/);
  assert.match(html, /<link rel="stylesheet" href="\/styles\.css"/);
  assert.doesNotMatch(sitemap, /404/);
});

test('sitemap lists the static Listening Rooms and NS Marks map routes', () => {
  for (const path of ['listen/', 'fiction/', 'apps/nsmarksthespot/map/']) {
    assert.match(sitemap, new RegExp(`<loc>https://kinnokilabs\\.com/${path.replaceAll('/', '\\/')}</loc>`));
    assert.ok(existsSync(new URL(`../../Output/${path}index.html`, import.meta.url)), `${path} must be a real page`);
  }
  assert.match(sitemap, /<\/urlset>$/);
});

test('the footer site map links the Fiction Listening Room and Tax Sale Hub', () => {
  assert.match(sitemap, /<loc>https:\/\/kinnokilabs\.com\/taxsale<\/loc>/);
  for (const html of [home, apps, support]) {
    const footer = html.slice(html.indexOf('class="site-footer"'));
    assert.match(footer, /<a href="\/fiction\/">Fiction Listening Room<\/a>/);
    assert.match(footer, /<a href="\/taxsale\/">Tax Sale Hub<\/a>/);
    assert.match(footer, /<a href="https:\/\/fakkeldy\.ca\/fishing\/">Fishing map<\/a>/);
  }
});
