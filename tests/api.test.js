import test from 'node:test';
import assert from 'node:assert/strict';
import healthHandler from '../api/health.js';
import analyzeHandler from '../api/analyze.js';
import translateHandler from '../api/translate.js';
import { MOCK_DEMOS } from '../src/constants/mockDemos.js';

// Helper to mock req/res for Vercel serverless function testing
function createMockReqRes({ method = 'POST', body = {}, headers = {} } = {}) {
  const req = { method, body, headers };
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

test('1. Health Endpoint returns status: healthy', async () => {
  const { req, res } = createMockReqRes({ method: 'GET' });
  await healthHandler(req, res);

  assert.equal(res.getStatusCode(), 200);
  const data = res.getData();
  assert.equal(data.status, 'healthy');
  assert.equal(data.service, 'SafeAid API');
  assert.equal(typeof data.timestamp, 'string');
});

test('2. Empty Input Rejection', async () => {
  const { req, res } = createMockReqRes({
    method: 'POST',
    body: { description: '', category: '', imageBase64: null }
  });
  await analyzeHandler(req, res);

  assert.equal(res.getStatusCode(), 400);
  const data = res.getData();
  assert.ok(data.error.includes('Please describe the incident'));
});

test('3. Invalid Image MIME Type Rejection', async () => {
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

test('4. Oversized Image Rejection (> 4MB)', async () => {
  // Generate dummy string larger than 6MB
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

  assert.equal(res.getStatusCode(), 400);
  const data = res.getData();
  assert.ok(data.error.includes('exceeds the maximum limit'));
});

test('5. Gemini API Key Missing or Unconfigured Error Handling', async () => {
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

  assert.equal(res.getStatusCode(), 500);
  const data = res.getData();
  assert.ok(data.error.includes('GEMINI_API_KEY'));

  // Restore key
  if (origKey) process.env.GEMINI_API_KEY = origKey;
});

test('6. Translation Target Language Validation', async () => {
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

test('7. Structured Response & Safety Fields Validation across all Mock Scenarios', () => {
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
