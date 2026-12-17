import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { parseBadgeImageUrl } from '../src/lib/server/badge-image-url.js';

test('accepts a direct HTTPS image or a blank value', () => {
  assert.equal(
    parseBadgeImageUrl(' https://example.com/cover.webp?size=960 '),
    'https://example.com/cover.webp?size=960',
  );
  assert.equal(parseBadgeImageUrl(''), null);
  assert.equal(parseBadgeImageUrl(null), null);
});

test('rejects unsafe, malformed, or oversized image URLs', () => {
  for (const url of [
    'http://example.com/photo.png',
    '//example.com/photo.png',
    'javascript:alert(1)',
    'data:image/png;base64,abc',
    'https://user:pass@example.com/cover.jpg',
    'https://example.com/image with spaces.png',
    'https://',
    `https://example.com/${'a'.repeat(2048)}`,
  ]) {
    assert.equal(parseBadgeImageUrl(url), undefined);
  }
});
