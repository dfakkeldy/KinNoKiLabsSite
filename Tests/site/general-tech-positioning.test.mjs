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
const generatedHome = readFileSync(new URL('../../Output/index.html', import.meta.url), 'utf8');
test('positions KinNoKi as the home of the apps, made by Dan Fakkeldy', () => {
  // The feed carries the site description, so that one stays as subscribers know it.
  assert.match(site, /KinNoKi Labs solves messy technical and operational problems with practical systems, automation, and custom software\./);
  assert.match(homeContent, /KinNoKi Labs makes apps for iPhone, iPad, Apple Watch and Mac/);
  assert.match(theme, /Apps for iPhone, iPad, Apple Watch and Mac · Nova Scotia/);
  assert.match(generatedHome, /Made in Cape Breton by <a[^>]*href="https:\/\/fakkeldy\.ca\/">Dan Fakkeldy<\/a>/);
  assert.doesNotMatch(theme, /Independent Apple-platform studio/);
  assert.doesNotMatch(site, /We build focused Apple-platform apps/);
});
