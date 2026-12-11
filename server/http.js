import { isIP } from 'node:net';

export const MAX_BODY = 4_250_000;
export const MAX_TRANSLATION_BODY = 64_000;

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function reply(res, status, data) {
  res.setHeader?.('Cache-Control', 'no-store');
  return res.status(status).json(data);
}

export function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export async function readJson(req, maxBytes) {
  const headers = req.headers || {};
  if (headers['content-encoding'] && headers['content-encoding'] !== 'identity') {
    throw new RequestError(415, 'Send an uncompressed JSON request.');
  }
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(headers['content-type'] || '')) {
    throw new RequestError(415, 'Send an application/json request.');
  }
  if (Number(headers['content-length']) > maxBytes) {
    throw new RequestError(413, 'Request is too large.');
  }
  let value;
  try {
    value = req.body;
  } catch (error) {
    if (error instanceof SyntaxError) throw new RequestError(400, 'Send a valid JSON object.');
    throw error;
  }
  if (value === undefined && req[Symbol.asyncIterator]) {
    const chunks = [];
    let size = 0;
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      size += chunk.length;
      if (size > maxBytes) throw new RequestError(413, 'Request is too large.');
      chunks.push(chunk);
    }
    value = Buffer.concat(chunks, size).toString('utf8');
  }
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  if (Buffer.byteLength(serialized || '') > maxBytes) {
    throw new RequestError(413, 'Request is too large.');
  }
  try {
    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    if (isRecord(parsed)) return parsed;
  } catch {
    // Use the same response for malformed JSON and invalid top-level values.
  }
  throw new RequestError(400, 'Send a valid JSON object.');
}

export function validateOrigin(req) {
  const { origin, host } = req.headers || {};
  if (!origin) return;
  const expected = process.env.VERCEL ? `https://${host}` : `http://${host}`;
  if (origin !== expected) throw new RequestError(403, 'Request origin is not allowed.');
}

const budgets = new Map();
const WINDOW_MS = 60_000;
const MAX_CLIENTS = 2_048;
const MAX_ACTIVE = 6;
let active = 0;

export function applyBudget(req, res, route, limit) {
  const platformIP = process.env.VERCEL ? req.headers?.['x-vercel-forwarded-for'] : undefined;
  const peer = process.env.VERCEL ? platformIP : req.socket?.remoteAddress;
  const key = `${route}:${typeof peer === 'string' && isIP(peer) ? peer : 'unknown'}`;
  const now = Date.now();
  for (const [client, budget] of budgets) {
    if (budget.reset <= now && budget.active === 0) budgets.delete(client);
  }
  let budget = budgets.get(key);
  if (!budget) {
    if (budgets.size >= MAX_CLIENTS) {
      res.setHeader?.('Retry-After', '60');
      throw new RequestError(429, 'Too many requests. Try again shortly.');
    }
    budget = { reset: now + WINDOW_MS, used: 0, active: 0 };
    budgets.set(key, budget);
  }
  if (budget.reset <= now) {
    budget.used = 0;
    budget.reset = now + WINDOW_MS;
  }
  if (budget.used >= limit || budget.active >= 2 || active >= MAX_ACTIVE) {
    res.setHeader?.('Retry-After', String(budget.used >= limit ? Math.ceil((budget.reset - now) / 1000) : 2));
    throw new RequestError(429, 'Too many requests. Try again shortly.');
  }
  budget.used++;
  budget.active++;
  active++;
  return () => {
    budget.active--;
    active--;
  };
}

export function onlyKeys(value, fields) {
  return Object.keys(value).every((field) => fields.includes(field));
}

export function postHandler(route, maxBytes, action) {
  return async (req, res) => {
    if (req.method !== 'POST') {
      res.setHeader?.('Allow', 'POST');
      return reply(res, 405, { error: 'Method not allowed. Use POST.' });
    }
    const start = Date.now();
    let release;
    const disconnected = new AbortController();
    const onClose = () => {
      if (!res.writableEnded) disconnected.abort();
    };
    res.once?.('close', onClose);
    try {
      validateOrigin(req);
      const body = await readJson(req, maxBytes);
      const result = await action(body, res, () => {
        release = applyBudget(req, res, route, route === 'analyze' ? 8 : 12);
      }, disconnected.signal);
      if (release) console.info(JSON.stringify({ event: 'api_complete', route, ms: Date.now() - start }));
      return result;
    } catch (error) {
      if (error instanceof RequestError) {
        if (error.status === 429 || error.status >= 500) {
          console.warn(JSON.stringify({ event: 'api_failure', route, status: error.status, ms: Date.now() - start }));
        }
        return reply(res, error.status, { error: error.message });
      }
      console.error(JSON.stringify({ event: 'unexpected_api_failure', route, ms: Date.now() - start }));
      return reply(res, 500, { error: 'Service unavailable. If anyone is in danger, call local emergency services.' });
    } finally {
      res.off?.('close', onClose);
      release?.();
    }
  };
}
