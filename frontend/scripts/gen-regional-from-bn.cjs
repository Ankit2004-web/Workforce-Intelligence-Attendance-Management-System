/**
 * Generates hi/ta/te domain maps from bn maps using regional translation tables.
 * Run: node scripts/gen-regional-from-bn.cjs
 */
const fs = require('fs');
const path = require('path');

const bnDir = path.join(__dirname, '../src/i18n/locales/maps/bn');
const tables = {
  hi: require('./locale-data/regional-hi.cjs'),
  ta: require('./locale-data/regional-ta.cjs'),
  te: require('./locale-data/regional-te.cjs'),
};

const SKIP = {
  hi: new Set(['nav.cjs', 'app.cjs', 'common.cjs', 'validation.cjs', 'filter.cjs', 'export.cjs', 'table.cjs', 'search.cjs', 'auth.cjs', 'enum.cjs']),
  ta: new Set(),
  te: new Set(),
};

function writeDomain(outDir, file, entries) {
  const body = Object.entries(entries)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`)
    .join('\n');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, file), `module.exports = {\n${body}\n};\n`);
}

for (const lang of ['hi', 'ta', 'te']) {
  const table = tables[lang];
  const outDir = path.join(__dirname, `../src/i18n/locales/maps/${lang}`);
  const skip = SKIP[lang];

  for (const file of fs.readdirSync(bnDir).filter((f) => f.endsWith('.cjs'))) {
    if (skip.has(file)) continue;
    const bn = require(path.join(bnDir, file));
    const out = {};
    for (const key of Object.keys(bn)) {
      if (table[key]) out[key] = table[key];
    }
    if (Object.keys(out).length) writeDomain(outDir, file, out);
  }
  console.log(`${lang}: generated from regional table`);
}
