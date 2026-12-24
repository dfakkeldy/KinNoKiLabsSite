import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const theme = readFileSync(
  new URL('../../Sources/KinNoKiLabsSite/Theme/KinNoKiTheme.swift', import.meta.url),
  'utf8',
);
const site = readFileSync(
  new URL('../../Sources/KinNoKiLabsSite/main.swift', import.meta.url),
  'utf8',
);
const homeContent = readFileSync(new URL('../../Content/index.md', import.meta.url), 'utf8');
const servicesContent = readFileSync(new URL('../../Content/services.md', import.meta.url), 'utf8');
const aboutContent = readFileSync(new URL('../../Content/about.md', import.meta.url), 'utf8');
const generatedHome = readFileSync(new URL('../../Output/index.html', import.meta.url), 'utf8');
const generatedServices = readFileSync(
  new URL('../../Output/services/index.html', import.meta.url),
  'utf8',
);
const generatedAbout = readFileSync(
  new URL('../../Output/about/index.html', import.meta.url),
  'utf8',
);

test('positions KinNoKi as the home of the apps, made by Dan Fakkeldy', () => {
  // The feed carries the site description, so that one stays as subscribers know it.
  assert.match(site, /KinNoKi Labs solves messy technical and operational problems with practical systems, automation, and custom software\./);
  assert.match(homeContent, /KinNoKi Labs makes apps for iPhone, iPad, Apple Watch and Mac/);
  assert.match(theme, /Apps for iPhone, iPad, Apple Watch and Mac · Nova Scotia/);
  assert.match(generatedHome, /Made in Cape Breton by <a[^>]*href="https:\/\/fakkeldy\.ca\/">Dan Fakkeldy<\/a>/);
  assert.doesNotMatch(theme, /Independent Apple-platform studio/);
  assert.doesNotMatch(site, /We build focused Apple-platform apps/);
});

test('makes the services page problem-first and technology-flexible', () => {
  for (const phrase of [
    'When the tools stop lining up, I make the work make sense.',
    'Technical Workflow Diagnostic',
    'Systems Cleanup &amp; Automation',
    'Practical Tools &amp; Knowledge Systems',
    'What’s tangled?',
    'Spreadsheets',
    'Documents &amp; files',
    'Websites &amp; tools',
    'Mobile or custom software',
    'Apple release support — when that is the actual problem',
  ]) {
    assert.match(generatedServices, new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  assert.match(
    servicesContent,
    /The technology follows the problem: clean up what exists, connect the right pieces, and build something new only when it earns its place\./,
  );
  assert.doesNotMatch(generatedServices, /Repeated operational work, turned into practical software\./);
});

test('describes Apple work as proof and an optional specialty', () => {
  assert.match(
    generatedAbout,
    /The Apple apps are visible proof of that work, not the boundary of it\./,
  );
  assert.match(aboutContent, /Apple work is proof of technical depth and an optional specialty/);
  assert.match(theme, /Problem-first/);
  assert.doesNotMatch(
    generatedAbout,
    /is one person building focused Apple-platform apps — iOS, macOS, and watchOS — and practical software systems/,
  );
});

test('states bid-room work without claiming a span of years', () => {
  for (const source of [theme, aboutContent, generatedAbout]) {
    assert.match(source, /I worked in bid rooms/);
    assert.doesNotMatch(source, /years in bid rooms/i);
  }
});
