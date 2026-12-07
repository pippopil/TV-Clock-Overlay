import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSafeHttpsUrl,
  utf8ToBase64,
  validateReleaseTag,
  validateRepoName,
} from './githubBuilder';

test('validateRepoName enforces valid GitHub repository names', () => {
  assert.equal(validateRepoName('tv-clock-overlay'), null);
  assert.equal(validateRepoName('android_tv.clock'), null);
  assert.ok(validateRepoName(''));
  assert.ok(validateRepoName('bad repo/name'));
  assert.ok(validateRepoName('папка'));
});

test('validateReleaseTag allows empty or valid semantic tags and rejects invalid characters', () => {
  assert.equal(validateReleaseTag(''), null);
  assert.equal(validateReleaseTag('v1.0.1'), null);
  assert.ok(validateReleaseTag('v1.0 beta'));
  assert.ok(validateReleaseTag('тег'));
});

test('utf8ToBase64 encodes Cyrillic and ASCII strings without throwing', () => {
  const sample = 'TV Часы — Гомер с пончиком';
  const encoded = utf8ToBase64(sample);
  const decoded = Buffer.from(encoded, 'base64').toString('utf8');
  assert.equal(decoded, sample);
});

test('isSafeHttpsUrl accepts https URLs and rejects javascript or http schemes', () => {
  assert.equal(isSafeHttpsUrl('https://github.com/user/repo/releases'), true);
  assert.equal(isSafeHttpsUrl('http://github.com/user/repo'), false);
  assert.equal(isSafeHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpsUrl(undefined), false);
});
