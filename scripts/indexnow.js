import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const origin = 'https://getsafeaid.vercel.app';
const endpoint = 'https://api.indexnow.org/indexnow';
const publicDir = new URL('../public/', import.meta.url);

function submission(targets) {
  if (!targets.length) throw new Error('Pass one or more changed canonical URLs or paths.');
  const sitemap = readFileSync(new URL('sitemap.xml', publicDir), 'utf8');
  const eligible = new Set([...sitemap.matchAll(/<loc>(https:\/\/getsafeaid\.vercel\.app\/(?:[a-z0-9.-]+\/)*[a-z0-9.-]*)<\/loc>/g)]
    .map((match) => match[1]));
  const urls = targets.map((target) => {
    const url = target.startsWith('/') && !target.startsWith('//') ? origin + target : target;
    if (!eligible.has(url)) throw new Error(`URL is outside the canonical sitemap: ${target}`);
    return url;
  });
  const keyFiles = readdirSync(publicDir).filter((filename) => /^[a-f0-9]{32}\.txt$/.test(filename));
  if (keyFiles.length !== 1) throw new Error('Expected exactly one IndexNow key file in public/.');
  const [filename] = keyFiles;
  const key = filename.slice(0, -4);
  if (readFileSync(new URL(filename, publicDir), 'utf8').trim() !== key) {
    throw new Error('IndexNow key file content differs from its filename.');
  }
  return { host: new URL(origin).hostname, key, keyLocation: `${origin}/${filename}`, urlList: [...new Set(urls)] };
}

export async function submitIndexNow(targets, request = fetch) {
  const payload = submission(targets);
  const getOptions = () => ({ redirect: 'manual', signal: AbortSignal.timeout(10_000) });
  const verification = await request(payload.keyLocation, getOptions());
  if (verification.status !== 200 || (await verification.text()).trim() !== payload.key) {
    throw new Error('The canonical verification file must return HTTP 200 with the expected key before submission.');
  }
  for (const url of payload.urlList) {
    const response = await request(url, getOptions());
    if (response.status !== 200 || /\bnoindex\b/i.test(response.headers.get('x-robots-tag') ?? '')) {
      throw new Error(`URL must be public and indexable with HTTP 200: ${url} (HTTP ${response.status})`);
    }
    const html = await response.text();
    if (!html.includes(`<link rel="canonical" href="${url}"`)
        || /<meta\s+name=["'](?:robots|bingbot)["'][^>]*\bnoindex\b/i.test(html)) {
      throw new Error(`URL does not declare an indexable self-canonical: ${url}`);
    }
  }

  const response = await request(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
    ...getOptions()
  });
  await response.body?.cancel();
  if (response.status === 200) return { status: 200, count: payload.urlList.length };
  if (response.status === 202) return { status: 202, count: payload.urlList.length };
  const failures = {
    400: 'Check the submission payload.',
    403: 'Check key ownership and public accessibility.',
    422: 'Check that each URL belongs to the key’s canonical host.',
    429: 'Wait before manually retrying.'
  };
  throw new Error(`IndexNow returned HTTP ${response.status}. ${failures[response.status] ?? 'Check service availability before manually retrying.'}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const { status, count } = await submitIndexNow(process.argv.slice(2));
    const result = status === 202 ? 'received, key validation pending' : 'accepted';
    console.log(`IndexNow HTTP ${status}: ${count} URL(s) ${result}.`);
  } catch (error) {
    console.error(`IndexNow submission stopped: ${error.message}`);
    process.exitCode = 1;
  }
}
