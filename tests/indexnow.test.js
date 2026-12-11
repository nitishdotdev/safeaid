import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { submitIndexNow } from '../scripts/indexnow.js';

const origin = 'https://getsafeaid.vercel.app';

function mockFetch({ keyVisible = true, pageStatus = 200, indexable = true, submissionStatus = 200 } = {}) {
  const calls = [];
  return {
    calls,
    async fetch(url, options) {
      calls.push({ url, options });
      assert.equal(options.redirect, 'manual');
      assert.ok(options.signal instanceof AbortSignal);
      if (options.method === 'POST') return new Response(null, { status: submissionStatus });
      if (url.endsWith('.txt')) {
        const key = url.split('/').at(-1).slice(0, -4);
        return new Response(keyVisible ? key : 'missing', { status: keyVisible ? 200 : 404 });
      }
      return new Response(`<link rel="canonical" href="${url}">`, {
        status: pageStatus, headers: indexable ? {} : { 'X-Robots-Tag': 'noindex' }
      });
    }
  };
}

test('IndexNow accepts single or multiple sitemap URLs and deduplicates mixed path and URL inputs', async () => {
  for (const [targets, urlList, status] of [
    [['/faq'], [origin + '/faq'], 200],
    [['/faq', origin + '/faq', '/how-it-works'], [origin + '/faq', origin + '/how-it-works'], 202]
  ]) {
    const mock = mockFetch({ submissionStatus: status });
    assert.deepEqual(await submitIndexNow(targets, mock.fetch), { status, count: urlList.length });
    const { url, options } = mock.calls.at(-1);
    const payload = JSON.parse(options.body);
    assert.equal(url, 'https://api.indexnow.org/indexnow');
    assert.deepEqual(payload.urlList, urlList);
    assert.equal(payload.host, 'getsafeaid.vercel.app');
    assert.match(payload.key, /^[a-f0-9]{32}$/);
    assert.equal(payload.keyLocation, `${origin}/${payload.key}.txt`);
    assert.equal(mock.calls[0].url, payload.keyLocation);
  }
});

test('IndexNow rejects APIs, previews, aliases, query variants and errors without network requests', async () => {
  const mock = mockFetch();
  for (const target of ['/api/health', 'https://safeaid-preview.vercel.app/faq', '/faq.html', '/faq?source=test', '/404.html']) {
    await assert.rejects(submitIndexNow([target], mock.fetch), /outside the canonical sitemap/);
  }
  await assert.rejects(submitIndexNow([], mock.fetch), /Pass one or more/);
  assert.equal(mock.calls.length, 0);
});

test('IndexNow skips submission for missing ownership, redirects and noindex responses', async () => {
  for (const [options, reason] of [
    [{ keyVisible: false }, /verification file/],
    [{ pageStatus: 308 }, /HTTP 308/],
    [{ indexable: false }, /indexable/]
  ]) {
    const mock = mockFetch(options);
    await assert.rejects(submitIndexNow(['/faq'], mock.fetch), reason);
    assert.ok(mock.calls.every(({ options }) => !options.method));
  }
  const throttled = mockFetch({ submissionStatus: 429 });
  await assert.rejects(submitIndexNow(['/faq'], throttled.fetch), /HTTP 429/);
  assert.equal(throttled.calls.filter(({ options }) => options.method === 'POST').length, 1);
});

test('search and user retrieval groups preserve API exclusions while training groups opt out', () => {
  const source = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
  const policies = new Map();
  for (const group of source.split(/\n\s*\n/)) {
    const rules = group.split('\n').filter((line) => /^(Allow|Disallow):/.test(line));
    for (const [, agent] of group.matchAll(/^User-agent: (.+)$/gm)) {
      assert.equal(policies.has(agent), false);
      policies.set(agent, rules);
    }
  }
  for (const agent of ['*', 'Googlebot', 'Bingbot', 'OAI-SearchBot', 'PerplexityBot', 'Claude-SearchBot',
    'ChatGPT-User', 'Perplexity-User', 'Claude-User', 'Applebot']) {
    assert.deepEqual(policies.get(agent), ['Allow: /', 'Disallow: /api$', 'Disallow: /api/', 'Disallow: /404.html']);
  }
  for (const agent of ['GPTBot', 'Google-Extended', 'ClaudeBot', 'CCBot', 'Applebot-Extended']) {
    assert.deepEqual(policies.get(agent), ['Disallow: /']);
  }
});
