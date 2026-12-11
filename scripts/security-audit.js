import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const secret = /AIza[0-9A-Za-z_-]{35}|(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{35,})|-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----/;
const serverOnly = /GEMINI_API_KEY|generativelanguage\.googleapis\.com/;

function report(path, finding) {
  console.error(`${finding} in ${path}`);
  process.exitCode = 1;
}

function scan(path) {
  if (!existsSync(path)) return;
  const text = readFileSync(path, 'utf8');
  if (secret.test(text)) report(path, 'Possible secret');
  if ((path.startsWith('src/') || path.startsWith('dist/')) && serverOnly.test(text)) {
    report(path, 'Server-only Gemini configuration');
  }
}

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' });
for (const path of files.split('\0').filter(Boolean)) {
  if (path !== 'scripts/security-audit.js') scan(path);
}
if (existsSync('dist')) {
  for (const path of readdirSync('dist', { recursive: true, withFileTypes: true })) {
    if (path.isFile()) scan(join(path.parentPath, path.name));
  }
}
const commits = execFileSync('git', ['log', '--all', '--format=%H'], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
for (const commit of commits) {
  const patch = execFileSync('git', ['show', '--format=', '--no-ext-diff', commit, '--', '.', ':(exclude)scripts/security-audit.js'], { encoding: 'utf8' });
  if (secret.test(patch)) report(commit, 'Possible historical secret');
}
if (!process.exitCode) console.log(`No matching secret signatures in source, available build output, or ${commits.length} reachable commit patches.`);
