import sharp from 'sharp';
import test from 'node:test';
import assert from 'node:assert/strict';
import healthHandler from '../api/health.js';
import analyzeHandler from '../api/analyze.js';
import translateHandler from '../api/translate.js';
import { MOCK_DEMOS } from '../src/constants/mockDemos.js';
import { QUICK_CATEGORIES } from '../src/constants/categories.js';
import { EMERGENCY_CONTACTS, CAMPUS_CONTACT_GUIDANCE } from '../src/constants/emergencyContacts.js';
import { readFileSync } from 'node:fs';
import { SUPPORTED_LANGUAGES } from '../src/constants/languages.js';

let testAddress = 0;

// Helper to mock req/res for Vercel serverless function testing
function createMockReqRes({ method = 'POST', body = {}, headers = {} } = {}) {
  const req = { method, body, headers: { 'content-type': 'application/json', ...headers }, socket: { remoteAddress: `127.0.0.${++testAddress}` } };
  let statusCode = 200;
  let responseData = null;

  const res = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      responseData = data;
      return this;
    },
    getStatusCode() {
      return statusCode;
    },
    getData() {
      return responseData;
    }
  };

  return { req, res };
}

test('1. Health Endpoint returns status: healthy with metadata', async () => {
  const { req, res } = createMockReqRes({ method: 'GET' });
  await healthHandler(req, res);

  assert.equal(res.getStatusCode(), 200);
  const data = res.getData();
  assert.equal(data.status, 'healthy');
  assert.equal(data.service, 'SafeAid API');
  assert.equal(typeof data.timestamp, 'string');
  assert.equal(typeof data.version, 'string');
});

test('2. Reject non-POST methods on /api/analyze and /api/translate', async () => {
  const { req: getReq, res: getRes } = createMockReqRes({ method: 'GET' });
  await analyzeHandler(getReq, getRes);
  assert.equal(getRes.getStatusCode(), 405);

  const { req: transReq, res: transRes } = createMockReqRes({ method: 'GET' });
  await translateHandler(transReq, transRes);
  assert.equal(transRes.getStatusCode(), 405);
});

test('3. Empty Input Rejection on /api/analyze', async () => {
  const { req, res } = createMockReqRes({
    method: 'POST',
    body: { description: '', category: '', imageBase64: null }
  });
  await analyzeHandler(req, res);

  assert.equal(res.getStatusCode(), 400);
  const data = res.getData();
  assert.ok(data.error.includes('Please describe the incident'));
});

test('4. Oversized Description Rejection (> 1500 chars)', async () => {
  const longDesc = 'A'.repeat(1501);
  const { req, res } = createMockReqRes({
    method: 'POST',
    body: { description: longDesc }
  });
  await analyzeHandler(req, res);

  assert.equal(res.getStatusCode(), 400);
  const data = res.getData();
  assert.ok(data.error.includes('maximum allowed length'));
});

test('5. Invalid Image MIME Type Rejection', async () => {
  const { req, res } = createMockReqRes({
    method: 'POST',
    body: {
      description: 'Minor burn on thumb',
      imageBase64: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      imageMimeType: 'image/gif'
    }
  });
  await analyzeHandler(req, res);

  assert.equal(res.getStatusCode(), 400);
  const data = res.getData();
  assert.ok(data.error.includes('Invalid image format'));
});

test('6. Oversized Request Rejection (> 4.25 MB)', async () => {
  const largeBase64 = 'a'.repeat(7 * 1024 * 1024);
  const { req, res } = createMockReqRes({
    method: 'POST',
    body: {
      description: 'Chemical splash',
      imageBase64: `data:image/jpeg;base64,${largeBase64}`,
      imageMimeType: 'image/jpeg'
    }
  });
  await analyzeHandler(req, res);

  assert.equal(res.getStatusCode(), 413);
  const data = res.getData();
  assert.ok(data.error.includes('Request is too large'));
});

test('7. Missing Guidance in Translation Request Rejection', async () => {
  const { req, res } = createMockReqRes({
    method: 'POST',
    body: { targetLanguage: 'hi' }
  });
  await translateHandler(req, res);

  assert.equal(res.getStatusCode(), 400);
  const data = res.getData();
  assert.ok(data.error.includes('required'));
});

test('8. Translation Target Language Validation (Invalid Code)', async () => {
  const { req, res } = createMockReqRes({
    method: 'POST',
    body: {
      guidance: { situation_summary: 'Test summary' },
      targetLanguage: 'invalid_lang_code'
    }
  });
  await translateHandler(req, res);

  assert.equal(res.getStatusCode(), 400);
  const data = res.getData();
  assert.ok(data.error.includes('Unsupported target language'));
});

test('9. English Identity Passthrough in Translation Handler', async () => {
  const sampleGuidance = {
    situation_summary: 'Minor finger cut',
    immediate_actions: ['Wash with clean water', 'Apply bandage'],
    do_not: ['Do not apply dirt'],
    warning_signs: ['Numbness'],
    seek_help: 'Campus clinic'
  };

  const { req, res } = createMockReqRes({
    method: 'POST',
    body: {
      guidance: sampleGuidance,
      targetLanguage: 'en'
    }
  });
  await translateHandler(req, res);

  assert.equal(res.getStatusCode(), 200);
  const data = res.getData();
  assert.equal(data.success, true);
  assert.equal(data.data.situation_summary, sampleGuidance.situation_summary);
  assert.deepEqual(data.data.immediate_actions, sampleGuidance.immediate_actions);
});

test('10. Gemini API Key Missing or Unconfigured Error Handling', async () => {
  const origKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  const { req, res } = createMockReqRes({
    method: 'POST',
    body: {
      description: 'Laceration on finger',
      category: 'Bleeding'
    }
  });
  await analyzeHandler(req, res);

  assert.equal(res.getStatusCode(), 503);
  const data = res.getData();
  assert.ok(!data.error.includes('GEMINI_API_KEY'), 'Must not expose configuration names');
  assert.ok(data.error.includes('This is not a medical assessment'));

  // Restore key
  if (origKey) process.env.GEMINI_API_KEY = origKey;
});

test('11. Structured Response & Safety Fields Validation across all Mock Scenarios', () => {
  const VALID_URGENCIES = ['LOW', 'MODERATE', 'HIGH', 'EMERGENCY'];

  assert.ok(MOCK_DEMOS.length >= 3, 'Must contain at least 3 evaluation scenarios');

  for (const demo of MOCK_DEMOS) {
    const data = demo.data;
    assert.ok(VALID_URGENCIES.includes(data.urgency), `Invalid urgency ${data.urgency}`);
    assert.equal(typeof data.situation_summary, 'string');
    assert.ok(data.situation_summary.length > 0);
    assert.ok(Array.isArray(data.immediate_actions) && data.immediate_actions.length > 0);
    assert.ok(Array.isArray(data.do_not) && data.do_not.length > 0);
    assert.ok(Array.isArray(data.warning_signs) && data.warning_signs.length > 0);
    assert.equal(typeof data.seek_help, 'string');
    assert.equal(typeof data.emergency_required, 'boolean');
  }
});

test('12. Category Presets and Prompt Starters Integrity', () => {
  assert.ok(QUICK_CATEGORIES.length >= 6, 'Must have at least 6 quick-help categories');
  const requiredCategories = ['Injury', 'Burn', 'Bleeding', 'Fall', 'Chemical/Safety Hazard', 'Other'];

  const labels = QUICK_CATEGORIES.map(c => c.label);
  for (const reqCat of requiredCategories) {
    assert.ok(labels.includes(reqCat), `Missing required category: ${reqCat}`);
  }
});

test('13. Emergency Contacts Directory Structure and Dialable URIs', () => {
  assert.ok(EMERGENCY_CONTACTS.length >= 1, 'Must include the verified 112 number');
  for (const contact of EMERGENCY_CONTACTS) {
    assert.ok(contact.id && contact.name && contact.role && contact.phone && contact.rawPhone);
    assert.match(contact.rawPhone, /^[0-9+]+$/, `Invalid raw phone number: ${contact.rawPhone}`);
  }
});

test('14. Supported Languages Configuration and Flag Icons', () => {
  const expectedCodes = ['en', 'hi', 'bn', 'ta'];
  assert.equal(SUPPORTED_LANGUAGES.length, expectedCodes.length);
  for (const lang of SUPPORTED_LANGUAGES) {
    assert.ok(expectedCodes.includes(lang.code), `Unexpected language code: ${lang.code}`);
    assert.ok(lang.label && lang.native && lang.flag);
  }
});

// ---- Regression tests: unverified emergency numbers and sample-output labelling ----

test('R1. Only verified emergency numbers are published (112, India)', () => {
  const phones = EMERGENCY_CONTACTS.map((c) => c.rawPhone);
  assert.deepEqual(phones, ['112']);
  for (const c of EMERGENCY_CONTACTS) {
    assert.match(c.applicability, /India/, '112 must be labelled as India-only');
  }
});

test('R2. Unverified campus numbers never reappear in source code', () => {
  const files = [
    'src/constants/emergencyContacts.js', 'src/constants/mockDemos.js', 'src/App.jsx',
    'src/components/EmergencyContactsDrawer.jsx', 'src/components/GuidanceResult.jsx',
    'api/analyze.js', 'api/translate.js', 'README.md'
  ];
  for (const f of files) {
    const text = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /1800[- ]?111[- ]?999|1800[- ]?222[- ]?888|1800111999|1800222888/, `Placeholder number found in ${f}`);
  }
});

test('R3. Campus guidance tells users to verify contacts rather than showing numbers', () => {
  assert.match(CAMPUS_CONTACT_GUIDANCE, /not been verified/);
});

test('R4. Sample scenarios are labelled and cannot be presented as live assessments', () => {
  const app = readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /Sample scenario/, 'Sample banner must exist');
  assert.match(app, /setIsDemo\(true\)/, 'Loading a demo must set isDemo');
  assert.match(app, /setIsDemo\(false\);\s*setGuidanceData\(result\.data\)/, 'Live results must clear isDemo');
  assert.doesNotMatch(app, /Load Sample Assessment Protocol/, 'Canned fallback button must not return');
});

test('R5. API failures return a non-assessment error and never guidance data', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const { req, res } = createMockReqRes({ body: { description: 'cut on hand' } });
    await analyzeHandler(req, res);
    assert.equal(res.getStatusCode(), 503);
    assert.doesNotMatch(res.getData().error, /GEMINI|env|Vercel/i, 'Config details must not leak');
    const data = res.getData();
    assert.equal(data.success, undefined, 'Failure must not be marked successful');
    assert.equal(data.data, undefined, 'Failure must not include assessment data');
    assert.equal(typeof data.error, 'string', 'Failure must return an error message');
  } finally {
    if (prev !== undefined) process.env.GEMINI_API_KEY = prev;
  }
});

test('R6. Oversized images are rejected with the body-size response', async () => {
  const { req, res } = createMockReqRes({ body: { description: 'burn', imageBase64: 'A'.repeat(6 * 1024 * 1024), imageMimeType: 'image/png' } });
  await analyzeHandler(req, res);
  assert.equal(res.getStatusCode(), 413);
  assert.match(res.getData().error, /too large/);
});

test('R7. Valid images within the 3 MiB limit pass validation (reach the key check)', async () => {
  const prev = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  try {
    const image = await sharp({ create: { width: 2, height: 2, channels: 3, background: 'red' } }).png().toBuffer();
    const { req, res } = createMockReqRes({ body: { description: 'burn', imageBase64: image.toString('base64'), imageMimeType: 'image/png' } });
    await analyzeHandler(req, res);
    assert.equal(res.getStatusCode(), 503);
  } finally {
    if (prev !== undefined) process.env.GEMINI_API_KEY = prev;
  }
});
