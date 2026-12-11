import { readdirSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import axe from 'axe-core';
import sharp from 'sharp';

const widths = [320, 375, 390, 414, 768, 1024, 1280, 1440];
const pages = ['/', '/about.html', '/emergency-contacts.html', '/privacy.html', '/faq', '/how-it-works'];
for (const width of widths) {
  test(`navigation and layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of pages) {
      const response = await page.goto(path);
      expect(response.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://getsafeaid.vercel.app${path}`);
    }
    await page.getByRole('link', { name: 'SafeAid home' }).click();
    await expect(page).toHaveURL('/');
  });
}

test('offline escalation, labeled demo, keyboard-modal focus and emergency link', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'SOS Contacts' });
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const emergencyLink = dialog.getByRole('link', { name: 'Call 112 in India' });
  await expect(emergencyLink).toHaveAttribute('href', 'tel:112');
  expect(await emergencyLink.evaluate((link) => {
    const card = link.parentElement.getBoundingClientRect();
    const button = link.getBoundingClientRect();
    return button.left >= card.left && button.right <= card.right;
  })).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();

  await expect(page.getByRole('button', { name: 'Get Immediate Guidance' })).toBeDisabled();
  await page.locator('#incident-description').fill('Someone is not breathing');
  await page.route('**/api/analyze', () => { throw new Error('Offline escalation should not use the API'); });
  await page.getByRole('button', { name: 'Get Immediate Guidance' }).click();
  await expect(page.getByRole('alert')).toContainText('Call emergency services now');

  await page.getByRole('group', { name: 'Sample test scenarios' }).getByRole('button').first().click();
  await expect(page.getByRole('note', { name: 'Sample scenario notice' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Possible emergency' })).toHaveCount(0);
});

test('image selection and real local API failure show no generated assessment', async ({ page }) => {
  await page.goto('/');
  const png = await sharp({ create: { width: 12, height: 12, channels: 3, background: 'navy' } }).png().toBuffer();
  await page.locator('input[type=file]').setInputFiles({ name: 'synthetic.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByText('Photo attached')).toBeVisible();
  await page.locator('#incident-description').fill('A synthetic example of a small scratch');
  const response = page.waitForResponse('**/api/analyze');
  await page.getByRole('button', { name: 'Get Immediate Guidance' }).click();
  expect((await response).status()).toBe(503);
  await expect(page.getByRole('heading', { name: 'Analysis unavailable' })).toBeVisible();
  await expect(page.getByText('First-Aid & Hazard Guidance')).toHaveCount(0);
  await page.getByRole('button', { name: 'Remove attached image' }).click();
  await expect(page.getByText('Photo attached')).toHaveCount(0);
});

test('static assets, real 404, health and response headers from local build', async ({ page, request }) => {
  const consoleErrors = [];
  page.on('pageerror', (error) => consoleErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  const response = await page.goto('/');
  await expect(page.getByRole('button', { name: 'Get Immediate Guidance' })).toBeVisible();
  expect(consoleErrors).toEqual([]);
  const headers = response.headers();
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('no-referrer');
  expect(headers['permissions-policy']).toContain('geolocation=()');
  expect(headers['strict-transport-security']).toContain('max-age=');
  expect(headers['x-frame-options']).toBe('DENY');
  expect((await request.get('/not-a-real-page')).status()).toBe(404);
  expect((await request.get('/api/health')).ok()).toBe(true);
  for (const path of ['/sitemap.xml', '/robots.txt', '/llms.txt', '/404.html', '/site.webmanifest', '/social.png', '/icon-192.png', '/icon-512.png']) {
    expect((await request.get(path)).status()).toBe(200);
  }
});

test('WCAG A/AA automated checks on public pages', async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    const findings = await page.evaluate(async (source) => {
      // Playwright evaluation bypasses CSP for the scanner, without changing the page policy.
      (0, eval)(source);
      return (await window.axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations
        .map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target) }));
    }, axe.source);
    expect(findings, path).toEqual([]);
  }
});

test('mocked successful guidance can be translated and switched back to English', async ({ page }) => {
  const data = {
    urgency: 'LOW', emergency_required: false, situation_summary: 'Synthetic English summary',
    immediate_actions: ['Synthetic action'], do_not: ['Synthetic warning'],
    warning_signs: ['Synthetic sign'], seek_help: 'Synthetic follow-up'
  };
  await page.route('**/api/analyze', (route) => route.fulfill({ json: { success: true, data } }));
  await page.route('**/api/translate', (route) => {
    expect(route.request().postDataJSON().targetLanguage).toBe('hi');
    return route.fulfill({ json: { success: true, data: { ...data, situation_summary: 'कृत्रिम उदाहरण' } } });
  });
  await page.goto('/');
  await page.locator('#incident-description').fill('Synthetic test incident');
  await page.getByRole('button', { name: 'Get Immediate Guidance' }).click();
  await expect(page.getByText(data.situation_summary)).toBeVisible();
  await page.getByRole('button', { name: 'Translate to Hindi' }).click();
  await expect(page.getByText('कृत्रिम उदाहरण')).toBeVisible();
  await page.getByRole('button', { name: 'Translate to English' }).click();
  await expect(page.getByText(data.situation_summary)).toBeVisible();
});

test('discovery files and homepage structured data describe canonical public content', async ({ page, request }) => {
  const origin = 'https://getsafeaid.vercel.app';
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const entries = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(entries.sort()).toEqual(pages.map((path) => origin + path).sort());

  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toMatch(/^Disallow: \/api\/$/m);
  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`);
  const llms = await (await request.get('/llms.txt')).text();
  for (const url of entries) expect(llms).toContain(`(${url})`);

  await page.goto('/');
  const app = page.locator('[itemscope][itemtype="https://schema.org/WebApplication"]');
  await expect(app.locator('[itemprop=name]')).toHaveText('SafeAid');
  await expect(app.locator('[itemprop=description]')).toBeVisible();
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `${origin}/`);
});

test('public JSON-LD resolves canonical entities and matches visible FAQ and breadcrumbs', async ({ page, request }) => {
  const origin = 'https://getsafeaid.vercel.app';
  const seen = new Map();
  const htmlErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') htmlErrors.push(message.text());
  });
  for (const path of pages) {
    const url = origin + path;
    await page.goto(path);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
    const { '@context': context, '@graph': graph } = JSON.parse(
      await page.locator('script[type="application/ld+json"]').textContent()
    );
    expect(context).toBe('https://schema.org');
    const nodes = new Map(graph.map((node) => [node['@id'], node]));
    expect(nodes.size).toBe(graph.length);
    for (const [id, node] of nodes) {
      expect(id).toMatch(/^https:\/\/getsafeaid\.vercel\.app\//);
      if (seen.has(id)) expect(node).toEqual(seen.get(id));
      seen.set(id, node);
      for (const relation of ['isPartOf', 'publisher', 'breadcrumb', 'about', 'mainEntity']) {
        const reference = node[relation]?.['@id'];
        if (reference) expect(nodes.has(reference)).toBe(true);
      }
    }
    expect(nodes.get(origin + '/#website')['@type']).toBe('WebSite');
    expect(nodes.get(origin + '/#organization')['@type']).toBe('Organization');
    expect(nodes.get(origin + '/#app')['@type']).toBe('WebApplication');
    const current = nodes.get(url + '#webpage');
    expect(current.url).toBe(url);
    expect(current['@type']).toBe(path === '/faq' ? 'FAQPage' : path === '/about.html' ? 'AboutPage' : 'WebPage');
    expect(current.description).toBe(await page.locator('meta[name=description]').getAttribute('content'));
    if (path !== '/') {
      const crumbs = nodes.get(current.breadcrumb['@id']);
      expect(crumbs['@type']).toBe('BreadcrumbList');
      expect(crumbs.itemListElement.map(({ item }) => item)).toEqual([origin + '/', url]);
      await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).locator('[aria-current]')).toHaveText(current.name);
    }
    if (path === '/faq') {
      const visible = await page.locator('main section').evaluateAll((sections) => sections.map((section) => ({
        question: section.querySelector('h2').textContent.trim(),
        answer: section.querySelector('p').textContent.trim()
      })));
      expect(visible).toHaveLength(12);
      expect(current.mainEntity.map(({ name, acceptedAnswer }) => ({
        question: name, answer: acceptedAnswer.text
      }))).toEqual(visible);
      expect(current.mainEntity.every((node) => node['@type'] === 'Question' && node.acceptedAnswer['@type'] === 'Answer')).toBe(true);
    }
    for (const link of await page.locator('a[href^="/"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')))) {
      expect(pages).toContain(link);
    }
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'FAQ', exact: true })).toHaveAttribute('href', '/faq');
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'How it works', exact: true })).toHaveAttribute('href', '/how-it-works');
  }
  expect(htmlErrors).toEqual([]);

  for (const path of ['/faq', '/how-it-works']) {
    const alias = await request.get(path + '.html?ref=legacy', { maxRedirects: 0 });
    expect(alias.status()).toBe(308);
    expect(alias.headers().location).toBe(path + '?ref=legacy');
  }

  const names = readdirSync(new URL('../../public/', import.meta.url)).filter((name) => /^[a-f0-9]{32}\.txt$/.test(name));
  expect(names).toHaveLength(1);
  const verification = await request.get('/' + names[0], { maxRedirects: 0 });
  expect(verification.status()).toBe(200);
  expect((await verification.text()).trim()).toBe(names[0].slice(0, -4));
});
