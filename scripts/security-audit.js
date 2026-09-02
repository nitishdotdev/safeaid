import fs from 'fs';
import path from 'path';

const patterns = [
  { name: 'Google API Key Prefix', regex: /AIza[0-9A-Za-z-_]{35}/g },
  { name: 'Hardcoded Secret/Key Assignment', regex: /(api[_-]?key|secret|password|token|private[_-]?key)\s*[:=]\s*['"`][a-zA-Z0-9_\-]{8,}['"`]/gi },
  { name: 'dangerouslySetInnerHTML in Source Code', regex: /dangerouslySetInnerHTML/g, fileExts: ['.js', '.jsx', '.ts', '.tsx', '.html'] },
  { name: 'Localhost in Client Source', regex: /http:\/\/localhost/g, scope: 'src' }
];

function scanDir(dir) {
  const items = fs.readdirSync(dir);
  for (const item of items) {
    if (item === 'node_modules' || item === 'dist' || item === '.git') continue;
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      scanDir(fullPath);
    } else {
      const content = fs.readFileSync(fullPath, 'utf8');
      const relativePath = path.relative('.', fullPath).replace(/\\/g, '/');

      // Ignore example files, scripts, or test fixtures
      if (relativePath === '.env.example' || relativePath.startsWith('scripts/') || relativePath.startsWith('tests/')) continue;

      for (const pattern of patterns) {
        if (pattern.scope === 'src' && !relativePath.startsWith('src/')) continue;
        if (pattern.fileExts && !pattern.fileExts.includes(path.extname(relativePath))) continue;

        const matches = content.match(pattern.regex);
        if (matches) {
          console.error(`[SECURITY WARNING] Pattern "${pattern.name}" matched in ${relativePath}:`, matches);
          process.exitCode = 1;
        }
      }
    }
  }
}

console.log('Running SafeAid Security Audit...');
scanDir('.');
if (!process.exitCode) {
  console.log('✅ Security Audit Passed: Zero exposed API keys, zero secrets, zero raw HTML injection, zero hardcoded localhost URLs in client code.');
}
