const fs = require('fs');
const path = require('path');

const stringsDir = path.join(__dirname, '../src/i18n/strings');
const enBase = require('../src/i18n/locales/existing/en-base.cjs');
const en = { ...enBase };

for (const file of fs.readdirSync(stringsDir).filter((f) => f.endsWith('.en.js'))) {
  const content = fs.readFileSync(path.join(stringsDir, file), 'utf8');
  const re = /'([^']+)':\s*'((?:\\'|[^'])*)'/g;
  let m;
  while ((m = re.exec(content)) !== null) {
    en[m[1]] = m[2].replace(/\\'/g, "'");
  }
}

console.log('Total EN keys:', Object.keys(en).length);
fs.writeFileSync(
  path.join(__dirname, '../src/i18n/locales/existing/en-all.cjs'),
  `module.exports = ${JSON.stringify(en, null, 2)};\n`,
);
