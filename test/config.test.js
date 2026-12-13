import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the email and coerces the interval', () => {
  const config = normalizeConfig({
    email: ' me@example.com ',
    password: 'x',
    poll_frequency: '600',
  });
  assert.equal(config.email, 'me@example.com');
  assert.equal(config.poll_frequency, 600);
});

test('normalizeConfig falls back to the default for a bad interval', () => {
  assert.equal(normalizeConfig({ poll_frequency: 'abc' }).poll_frequency, 300);
});
