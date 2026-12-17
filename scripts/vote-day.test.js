import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { parseVoteDay, utcDay } from '../src/lib/server/vote-day.js';

test('voting opens a new day at midnight UTC', () => {
  assert.equal(
    utcDay(new Date('2026-12-17T23:59:59.999Z')).toISOString(),
    '2026-12-17T00:00:00.000Z',
  );
  assert.equal(
    utcDay(new Date('2026-12-18T00:00:00.000Z')).toISOString(),
    '2026-12-18T00:00:00.000Z',
  );
  assert.equal(
    utcDay(new Date('2026-12-17T18:00:00-06:00')).toISOString(),
    '2026-12-18T00:00:00.000Z',
  );
});

test('vote dates must be real ISO calendar dates', () => {
  assert.equal(parseVoteDay('2024-02-29')?.toISOString(), '2024-02-29T00:00:00.000Z');
  for (const invalid of ['2026-02-29', '2026-13-01', '2026-1-1', '2026-12-17T00:00:00Z', '']) {
    assert.equal(parseVoteDay(invalid), null);
  }
});
