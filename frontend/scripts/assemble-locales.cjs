const fs = require('fs');
const path = require('path');

const en = require('../../existing/en-all.cjs');
const bnNav = require('../bn/nav.cjs');
const bnAuth = require('./bn/auth.cjs');

const MAP_DIRS = {
  'bn-IN': path.join(__dirname, '../maps/bn'),
  'hi-IN': path.join(__dirname, '../maps/hi'),
  'ta-IN': path.join(__dirname, '../maps/ta'),
  'te-IN': path.join(__dirname, '../maps/te'),
};

const PARTIALS = {
  'hi-IN': require('../../existing/hi-IN.partial.cjs'),
  'ta-IN': require('../../existing/ta-IN.partial.cjs'),
  'te-IN': require('../../existing/te-IN.partial.cjs'),
};

function loadMaps(dir) {
  if (!fs.existsSync(dir)) return {};
  const map = {};
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.cjs'))) {
    Object.assign(map, require(path.join(dir, file)));
  }
  return map;
}

function writeLocale(code, map) {
  const data = {};
  const missing = [];
  for (const key of Object.keys(en).sort()) {
    if (map[key]) data[key] = map[key];
    else missing.push(key);
  }
  const outDir = path.join(__dirname, '../../locales');
  fs.mkdirSync(outDir, { recursive: true });
  const body = Object.entries(data)
    .map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`)
    .join('\n');
  fs.writeFileSync(path.join(outDir, `${code}.js`), `export default {\n${body}\n};\n`);
  console.log(`${code}: ${Object.keys(data).length} keys, ${missing.length} missing`);
  if (missing.length) {
    fs.writeFileSync(
      path.join(__dirname, `missing-${code}.json`),
      JSON.stringify(missing, null, 2),
    );
  }
}

for (const [code, dir] of Object.entries(MAP_DIRS)) {
  const map = { ...PARTIALS[code], ...loadMaps(dir) };
  writeLocale(code, map);
}
