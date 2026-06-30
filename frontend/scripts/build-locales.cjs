#!/usr/bin/env node
/**
 * Generates complete locale JS files from English keys using locale maps.
 * Run: node scripts/build-locales.cjs
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const stringsDir = path.join(ROOT, 'src/i18n/strings');
const localesDir = path.join(ROOT, 'src/i18n/locales');

function parseEnFiles() {
  const en = {};
  for (const file of fs.readdirSync(stringsDir).filter((f) => f.endsWith('.en.js'))) {
    const content = fs.readFileSync(path.join(stringsDir, file), 'utf8');
    const re = /'([^']+)':\s*(['"`])((?:\\.|(?!\2).)*)\2/g;
    let m;
    while ((m = re.exec(content)) !== null) {
      en[m[1]] = m[3].replace(/\\'/g, "'").replace(/\\n/g, '\n');
    }
  }
  return en;
}

const enBase = require('../src/i18n/locales/existing/en-base.cjs');
const en = { ...enBase, ...parseEnFiles() };

const LOCALE_MAPS = {
  'bn-IN': require('../src/i18n/locales/existing/bn-IN.map.cjs'),
  'hi-IN': {
    ...require('../src/i18n/locales/existing/hi-IN.partial.cjs'),
    ...require('../src/i18n/locales/existing/hi-IN.map.cjs'),
  },
  'ta-IN': {
    ...require('../src/i18n/locales/existing/ta-IN.partial.cjs'),
    ...require('../src/i18n/locales/existing/ta-IN.map.cjs'),
  },
  'te-IN': {
    ...require('../src/i18n/locales/existing/te-IN.partial.cjs'),
    ...require('../src/i18n/locales/existing/te-IN.map.cjs'),
  },
};

function writeLocale(code, map) {
  const data = {};
  const missing = [];
  for (const key of Object.keys(en).sort()) {
    if (map[key]) data[key] = map[key];
    else missing.push(key);
  }
  if (missing.length) {
    console.error(`${code}: missing ${missing.length} keys`);
    process.exitCode = 1;
  }
  const body = Object.entries(data)
    .map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`)
    .join('\n');
  fs.mkdirSync(localesDir, { recursive: true });
  fs.writeFileSync(path.join(localesDir, `${code}.js`), `export default {\n${body}\n};\n`);
  console.log(`${code}: ${Object.keys(data).length} keys`);
}

for (const code of Object.keys(LOCALE_MAPS)) {
  writeLocale(code, LOCALE_MAPS[code]);
}
