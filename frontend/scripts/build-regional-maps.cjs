/**
 * Builds hi/ta/te domain map files from bn maps + regional overrides.
 * Run: node scripts/build-regional-maps.cjs
 */
const fs = require('fs');
const path = require('path');

const bnDir = path.join(__dirname, '../src/i18n/locales/maps/bn');
const en = require('../src/i18n/locales/existing/en-all.cjs');

const hiPartial = require('../src/i18n/locales/existing/hi-IN.partial.cjs');
const taPartial = require('../src/i18n/locales/existing/ta-IN.partial.cjs');
const tePartial = require('../src/i18n/locales/existing/te-IN.partial.cjs');

const REGIONAL = {
  hi: require('./locale-data/regional-hi.cjs'),
  ta: require('./locale-data/regional-ta.cjs'),
  te: require('./locale-data/regional-te.cjs'),
};

const PARTIALS = { hi: hiPartial, ta: taPartial, te: tePartial };

function loadBn() {
  const map = {};
  for (const f of fs.readdirSync(bnDir).filter((x) => x.endsWith('.cjs'))) {
    Object.assign(map, require(path.join(bnDir, f)));
  }
  return map;
}

function domainForKey(key) {
  const rules = [
    ['auth.cjs', (k) => k.startsWith('auth.')],
    ['app.cjs', (k) => k.startsWith('app.')],
    ['common.cjs', (k) => k.startsWith('common.')],
    ['validation.cjs', (k) => k.startsWith('validation.')],
    ['filter.cjs', (k) => k.startsWith('filter.')],
    ['export.cjs', (k) => k.startsWith('export.')],
    ['table.cjs', (k) => k.startsWith('table.')],
    ['search.cjs', (k) => k.startsWith('search.')],
    ['dashboard.cjs', (k) => k.startsWith('dashboard.')],
    ['employee.cjs', (k) => k.startsWith('employee.')],
    ['attendance.cjs', (k) => k.startsWith('attendance.')],
    ['leave.cjs', (k) => k.startsWith('leave.')],
    ['notifications.cjs', (k) => k.startsWith('notifications.')],
    ['reports.cjs', (k) => k.startsWith('reports.')],
    ['userMgmt.cjs', (k) => k.startsWith('userMgmt.')],
    ['shift.cjs', (k) => k.startsWith('shift.')],
    ['settings.cjs', (k) => k.startsWith('settings.')],
    ['enum.cjs', (k) => k.startsWith('enum.')],
    [
      'nav.cjs',
      (k) =>
        k.startsWith('nav.') ||
        k.startsWith('page.') ||
        k.startsWith('profile.') ||
        k.startsWith('theme.') ||
        k.startsWith('settingsNav.'),
    ],
  ];
  return rules.find(([, m]) => m(key))?.[0];
}

function writeFile(outDir, file, entries) {
  const body = Object.entries(entries)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`)
    .join('\n');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, file), `module.exports = {\n${body}\n};\n`);
}

const bn = loadBn();

for (const lang of ['hi', 'ta', 'te']) {
  const outDir = path.join(__dirname, `../src/i18n/locales/maps/${lang}`);
  const regional = REGIONAL[lang];
  const partial = PARTIALS[lang];
  const buckets = {};

  for (const key of Object.keys(en)) {
    if (partial[key]) continue;
    const value = regional[key];
    if (!value) continue;
    const file = domainForKey(key);
    if (!file) continue;
    (buckets[file] ??= {})[key] = value;
  }

  for (const [file, entries] of Object.entries(buckets)) {
    writeFile(outDir, file, entries);
  }

  const merged = { ...partial };
  for (const f of fs.readdirSync(outDir).filter((x) => x.endsWith('.cjs'))) {
    Object.assign(merged, require(path.join(outDir, f)));
  }
  const missing = Object.keys(en).filter((k) => !merged[k]);
  console.log(`${lang}: ${Object.keys(merged).length} keys, ${missing.length} missing`);
}
