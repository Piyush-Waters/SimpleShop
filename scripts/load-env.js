const fs = require('fs');
const path = require('path');

const envPath = path.resolve(__dirname, '../.env');
const outputDir = path.resolve(__dirname, '../src/environments');
const outputPath = path.join(outputDir, 'environment.ts');

let apiUrl = '';

if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...rest] = trimmed.split('=');
    if (key.trim() === 'API_URL') {
      apiUrl = rest.join('=').trim().replace(/^["']|["']$/g, '');
    }
  }
} else if (process.env.API_URL) {
  apiUrl = process.env.API_URL;
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(
  outputPath,
  `// Auto-generated from .env by scripts/load-env.js\nexport const environment = {\n  apiUrl: '${apiUrl}',\n};\n`,
  'utf8'
);

console.log('Generated src/environments/environment.ts from .env');
