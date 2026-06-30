/**
 * Seeds hi/ta/te locale map files from consolidated translation data.
 * Run: node scripts/seed-regional-maps.cjs
 */
const fs = require('fs');
const path = require('path');

const en = require('../src/i18n/locales/existing/en-all.cjs');

const DOMAIN_RULES = [
  { file: 'auth.cjs', match: (k) => k.startsWith('auth.') },
  { file: 'app.cjs', match: (k) => k.startsWith('app.') },
  { file: 'common.cjs', match: (k) => k.startsWith('common.') },
  { file: 'validation.cjs', match: (k) => k.startsWith('validation.') },
  { file: 'filter.cjs', match: (k) => k.startsWith('filter.') },
  { file: 'export.cjs', match: (k) => k.startsWith('export.') },
  { file: 'table.cjs', match: (k) => k.startsWith('table.') },
  { file: 'search.cjs', match: (k) => k.startsWith('search.') },
  { file: 'dashboard.cjs', match: (k) => k.startsWith('dashboard.') },
  { file: 'employee.cjs', match: (k) => k.startsWith('employee.') },
  { file: 'attendance.cjs', match: (k) => k.startsWith('attendance.') },
  { file: 'leave.cjs', match: (k) => k.startsWith('leave.') },
  { file: 'notifications.cjs', match: (k) => k.startsWith('notifications.') },
  { file: 'reports.cjs', match: (k) => k.startsWith('reports.') },
  { file: 'userMgmt.cjs', match: (k) => k.startsWith('userMgmt.') },
  { file: 'shift.cjs', match: (k) => k.startsWith('shift.') },
  { file: 'settings.cjs', match: (k) => k.startsWith('settings.') },
  { file: 'enum.cjs', match: (k) => k.startsWith('enum.') },
  {
    file: 'nav.cjs',
    match: (k) =>
      k.startsWith('nav.') ||
      k.startsWith('page.') ||
      k.startsWith('profile.') ||
      k.startsWith('theme.') ||
      k.startsWith('settingsNav.'),
  },
];

function writeDomainFile(outDir, file, entries) {
  const body = Object.entries(entries)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`)
    .join('\n');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, file), `module.exports = {\n${body}\n};\n`);
}

function seedLang(lang, translations) {
  const outDir = path.join(__dirname, `../src/i18n/locales/maps/${lang}`);
  const buckets = Object.fromEntries(DOMAIN_RULES.map((r) => [r.file, {}]));

  for (const [key, value] of Object.entries(translations)) {
    const rule = DOMAIN_RULES.find((r) => r.match(key));
    if (rule) buckets[rule.file][key] = value;
  }

  for (const [file, entries] of Object.entries(buckets)) {
    if (Object.keys(entries).length) writeDomainFile(outDir, file, entries);
  }

  const missing = Object.keys(en).filter((k) => !translations[k]);
  console.log(`${lang}: ${Object.keys(translations).length} keys, ${missing.length} missing`);
}

const hi = require('../src/i18n/locales/maps/hi/_all.cjs');
const ta = require('../src/i18n/locales/maps/ta/_all.cjs');
const te = require('../src/i18n/locales/maps/te/_all.cjs');

seedLang('hi', hi);
seedLang('ta', ta);
seedLang('te', te);
