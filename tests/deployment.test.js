import test from 'node:test';
import assert from 'node:assert/strict';
import config from '../vercel.json' with { type: 'json' };
import { MAX_BODY } from '../server/http.js';
import { MAX_IMAGE_BYTES } from '../shared/limits.js';

test('application payload ceiling accommodates a maximum-size upload and report', () => {
  const encoded = 'A'.repeat(4 * Math.ceil(MAX_IMAGE_BYTES / 3));
  const body = {
    imageBase64: `data:image/jpeg;base64,${encoded}`,
    imageMimeType: 'image/jpeg',
    category: '\u0001'.repeat(80),
    description: '\u0001'.repeat(1500)
  };
  assert.ok(Buffer.byteLength(JSON.stringify(body)) <= MAX_BODY);
});

test('Vercel configuration applies crawler exclusions by host and matches the legacy alias only', () => {
  const crawlerRule = config.headers.find((rule) => rule.missing?.some((entry) => entry.type === 'host'));
  assert.equal(crawlerRule.source, '/:path*');
  assert.deepEqual(crawlerRule.missing, [{ type: 'host', value: 'getsafeaid.vercel.app' }]);
  assert.ok(crawlerRule.headers.some(({ key, value }) => key === 'X-Robots-Tag' && value.startsWith('noindex')));
  assert.ok(config.redirects.some(({ source, has, destination, permanent }) =>
    source === '/:path*' && permanent && destination === 'https://getsafeaid.vercel.app/:path*'
    && has.length === 1 && has[0].type === 'host' && has[0].value === 'safeaid-taupe.vercel.app'));
});
