/**
 * Generates hi/ta/te locale map files from English sources with natural translations.
 * Run: node scripts/generate-indic-maps.cjs
 */
const fs = require('fs');
const path = require('path');

const { loadEn } = require('./load-en.cjs');
const en = loadEn();
const bnDir = path.join(__dirname, '../src/i18n/locales/maps/bn');
const partials = {
  hi: require('../src/i18n/locales/existing/hi-IN.partial.cjs'),
  ta: require('../src/i18n/locales/existing/ta-IN.partial.cjs'),
  te: require('../src/i18n/locales/existing/te-IN.partial.cjs'),
};

const DOMAIN_FILES = fs.readdirSync(bnDir).filter((f) => f.endsWith('.cjs'));

/** Exact key overrides where template translation is insufficient. */
const KEY_OVERRIDES = {
  'hi-IN': require('./indic-key-overrides/hi.cjs'),
  'ta-IN': require('./indic-key-overrides/ta.cjs'),
  'te-IN': require('./indic-key-overrides/te.cjs'),
};

function getPhrases(lang) {
  const tables = {
    'hi-IN': {
      Dashboard: 'डैशबोर्ड', Employees: 'कर्मचारी', Attendance: 'उपस्थिति', Leave: 'अवकाश',
      Notifications: 'सूचनाएँ', Reports: 'रिपोर्ट', Settings: 'सेटिंग्स', Administration: 'प्रशासन',
      'Workforce Intelligence': 'कार्यबल बुद्धिमत्ता', Admin: 'व्यवस्थापक', Manager: 'प्रबंधक',
      Employee: 'कर्मचारी', History: 'इतिहास', Approval: 'अनुमोदन', Profile: 'प्रोफ़ाइल',
      'Check In': 'चेक इन', 'Check Out': 'चेक आउट', 'Apply Leave': 'अवकाश आवेदन',
      'Save Changes': 'परिवर्तन सहेजें', Cancel: 'रद्द करें', Save: 'सहेजें', Loading: 'लोड हो रहा है',
      'Loading…': 'लोड हो रहा है…', Error: 'त्रुटि', Success: 'सफलता', Search: 'खोजें',
      Filters: 'फ़िल्टर', Reset: 'रीसेट', Export: 'निर्यात', Approve: 'अनुमोदित करें',
      Reject: 'अस्वीकार करें', Pending: 'लंबित', Approved: 'अनुमोदित', Rejected: 'अस्वीकृत',
      Present: 'उपस्थित', Absent: 'अनुपस्थित', Active: 'सक्रिय', Inactive: 'निष्क्रिय',
      Department: 'विभाग', Email: 'ईमेल', Password: 'पासवर्ड', Username: 'उपयोगकर्ता नाम',
      'Request Details': 'अनुरोध विवरण', 'No records found': 'कोई रिकॉर्ड नहीं मिला',
      'day(s)': 'दिन', employees: 'कर्मचारी', total: 'कुल', pending: 'लंबित',
      Processing: 'प्रसंस्करण', Confirm: 'पुष्टि करें', View: 'देखें', Edit: 'संपादित करें',
      Delete: 'हटाएँ', Close: 'बंद करें', Actions: 'कार्रवाई', Previous: 'पिछला', Next: 'अगला',
      Yes: 'हाँ', No: 'नहीं', All: 'सभी', None: 'कोई नहीं', Module: 'मॉड्यूल',
    },
    'ta-IN': {
      Dashboard: 'டாஷ்போர்டு', Employees: 'ஊழியர்கள்', Attendance: 'வருகை', Leave: 'விடுப்பு',
      Notifications: 'அறிவிப்புகள்', Reports: 'அறிக்கைகள்', Settings: 'அமைப்புகள்', Administration: 'நிர்வாகம்',
      'Workforce Intelligence': 'தொழிலாளர் நுண்ணறிவு', Admin: 'நிர்வாகி', Manager: 'மேலாளர்',
      Employee: 'ஊழியர்', History: 'வரலாறு', Approval: 'அனுமதி', Profile: 'சுயவிவரம்',
      'Check In': 'செக் இன்', 'Check Out': 'செக் அவுட்', 'Apply Leave': 'விடுப்பு விண்ணப்பம்',
      'Save Changes': 'மாற்றங்களை சேமி', Cancel: 'ரத்து', Save: 'சேமி', Loading: 'ஏற்றுகிறது',
      'Loading…': 'ஏற்றுகிறது…', Error: 'பிழை', Success: 'வெற்றி', Search: 'தேடு',
      Filters: 'வடிப்பான்கள்', Reset: 'மீட்டமை', Export: 'ஏற்றுமதி', Approve: 'அனுமதி',
      Reject: 'நிராகரி', Pending: 'நிலுவையில்', Approved: 'அனுமதிக்கப்பட்டது', Rejected: 'நிராகரிக்கப்பட்டது',
      Present: 'வருகை', Absent: 'வராதவர்', Active: 'செயலில்', Inactive: 'செயலற்ற',
      Department: 'துறை', Email: 'மின்னஞ்சல்', Password: 'கடவுச்சொல்', Username: 'பயனர் பெயர்',
      'Request Details': 'கோரிக்கை விவரங்கள்', 'No records found': 'பதிவுகள் இல்லை',
      'day(s)': 'நாள்(கள்)', employees: 'ஊழியர்கள்', total: 'மொத்தம்', pending: 'நிலுவையில்',
      Processing: 'செயலாக்கம்', Confirm: 'உறுதிப்படுத்து', View: 'காண்க', Edit: 'திருத்து',
      Delete: 'நீக்கு', Close: 'மூடு', Actions: 'செயல்கள்', Previous: 'முந்தைய', Next: 'அடுத்த',
      Yes: 'ஆம்', No: 'இல்லை', All: 'அனைத்தும்', None: 'எதுவுமில்லை', Module: 'தொகுதி',
    },
    'te-IN': {
      Dashboard: 'డాష్‌బోర్డ్', Employees: 'ఉద్యోగులు', Attendance: 'హాజరు', Leave: 'సెలవు',
      Notifications: 'నోటిఫికేషన్‌లు', Reports: 'రిపోర్టులు', Settings: 'సెట్టింగ్‌లు', Administration: 'పరిపాలన',
      'Workforce Intelligence': 'వర్క్‌ఫోర్స్ ఇంటెలిజెన్స్', Admin: 'అడ్మిన్', Manager: 'మేనేజర్',
      Employee: 'ఉద్యోగి', History: 'చరిత్ర', Approval: 'ఆమోదం', Profile: 'ప్రొఫైల్',
      'Check In': 'చెక్ ఇన్', 'Check Out': 'చెక్ అవుట్', 'Apply Leave': 'సెలవు దరఖాస్తు',
      'Save Changes': 'మార్పులను సేవ్ చేయండి', Cancel: 'రద్దు', Save: 'సేవ్', Loading: 'లోడ్ అవుతోంది',
      'Loading…': 'లోడ్ అవుతోంది…', Error: 'లోపం', Success: 'విజయం', Search: 'శోధన',
      Filters: 'ఫిల్టర్‌లు', Reset: 'రీసెట్', Export: 'ఎగుమతి', Approve: 'ఆమోదించు',
      Reject: 'తిరస్కరించు', Pending: 'పెండింగ్', Approved: 'ఆమోదించబడింది', Rejected: 'తిరస్కరించబడింది',
      Present: 'హాజరు', Absent: 'గైర్హాజరు', Active: 'సక్రియ', Inactive: 'నిష్క్రియ',
      Department: 'శాఖ', Email: 'ఇమెయిల్', Password: 'పాస్‌వర్డ్', Username: 'వినియోగదారు పేరు',
      'Request Details': 'అభ్యర్థన వివరాలు', 'No records found': 'రికార్డులు కనుగొనబడలేదు',
      'day(s)': 'రోజు(లు)', employees: 'ఉద్యోగులు', total: 'మొత్తం', pending: 'పెండింగ్',
      Processing: 'ప్రాసెస్ అవుతోంది', Confirm: 'నిర్ధారించు', View: 'చూడండి', Edit: 'సవరించు',
      Delete: 'తొలగించు', Close: 'మూసివేయి', Actions: 'చర్యలు', Previous: 'మునుపటి', Next: 'తదుపరి',
      Yes: 'అవును', No: 'కాదు', All: 'అన్నీ', None: 'ఏదీ లేదు', Module: 'మాడ్యూల్',
    },
  };
  return tables[lang] || {};
}

const TEMPLATES = {
  'hi-IN': [
    [/^Failed to load (.+)$/, '$1 लोड करने में विफल'],
    [/^Unable to load (.+)\.$/, '$1 लोड नहीं हो सका।'],
    [/^Unable to save (.+)\.$/, '$1 सहेज नहीं सका।'],
    [/^Unable to (.+)\.$/, '$1 करने में असमर्थ।'],
    [/^Loading (.+)\.\.\.$/, '$1 लोड हो रहा है...'],
    [/^Loading (.+)…$/, '$1 लोड हो रहा है…'],
    [/^No (.+) found$/, 'कोई $1 नहीं मिला'],
    [/^No (.+) match your filters$/, 'आपके फ़िल्टर से कोई $1 मेल नहीं खाता'],
    [/^Select a (.+) to (.+)$/, '$2 के लिए $1 चुनें'],
    [/^Export (.+)$/, '$1 निर्यात करें'],
    [/^(.+) saved successfully\.$/, '$1 सफलतापूर्वक सहेजा गया।'],
    [/^(.+) has been (.+)\.$/, '$1 $2 हो गया है।'],
    [/^Please (.+)\.$/, 'कृपया $1।'],
    [/^Are you sure you want to (.+)\?$/, 'क्या आप वाकई $1 चाहते हैं?'],
  ],
  'ta-IN': [
    [/^Failed to load (.+)$/, '$1 ஏற்ற முடியவில்லை'],
    [/^Unable to load (.+)\.$/, '$1 ஏற்ற முடியவில்லை.'],
    [/^Unable to save (.+)\.$/, '$1 சேமிக்க முடியவில்லை.'],
    [/^Unable to (.+)\.$/, '$1 செய்ய முடியவில்லை.'],
    [/^Loading (.+)\.\.\.$/, '$1 ஏற்றப்படுகிறது...'],
    [/^Loading (.+)…$/, '$1 ஏற்றப்படுகிறது…'],
    [/^No (.+) found$/, '$1 இல்லை'],
    [/^No (.+) match your filters$/, 'உங்கள் வடிப்பான்களுடன் $1 பொருந்தவில்லை'],
    [/^Export (.+)$/, '$1 ஏற்றுமதி'],
    [/^(.+) saved successfully\.$/, '$1 வெற்றிகரமாக சேமிக்கப்பட்டது.'],
    [/^Please (.+)\.$/, 'தயவுசெய்து $1.'],
  ],
  'te-IN': [
    [/^Failed to load (.+)$/, '$1 లోడ్ చేయడం విఫలమైంది'],
    [/^Unable to load (.+)\.$/, '$1 లోడ్ చేయలేకపోయింది.'],
    [/^Unable to save (.+)\.$/, '$1 సేవ్ చేయలేకపోయింది.'],
    [/^Unable to (.+)\.$/, '$1 చేయలేకపోయింది.'],
    [/^Loading (.+)\.\.\.$/, '$1 లోడ్ అవుతోంది...'],
    [/^Loading (.+)…$/, '$1 లోడ్ అవుతోంది…'],
    [/^No (.+) found$/, '$1 కనుగొనబడలేదు'],
    [/^No (.+) match your filters$/, 'మీ ఫిల్టర్‌లకు $1 సరిపోలలేదు'],
    [/^Export (.+)$/, '$1 ఎగుమతి'],
    [/^(.+) saved successfully\.$/, '$1 విజయవంతంగా సేవ్ చేయబడింది.'],
    [/^Please (.+)\.$/, 'దయచేసి $1.'],
  ],
};

function applyPhrases(lang, text) {
  const dict = getPhrases(lang);
  let result = text;
  for (const phrase of Object.keys(dict).sort((a, b) => b.length - a.length)) {
    result = result.split(phrase).join(dict[phrase]);
  }
  return result;
}

function translateText(lang, key, text) {
  const keyOverrides = KEY_OVERRIDES[lang] || {};
  if (keyOverrides[key]) return keyOverrides[key];

  let result = text;
  for (const [pattern, replacement] of TEMPLATES[lang] || []) {
    if (pattern.test(result)) {
      result = result.replace(pattern, replacement);
      break;
    }
  }
  return applyPhrases(lang, result);
}

function writeMapFile(langCode, langDir, fileName, entries) {
  const outDir = path.join(__dirname, '../src/i18n/locales/maps', langDir);
  fs.mkdirSync(outDir, { recursive: true });
  const lines = Object.entries(entries)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`)
    .join('\n');
  fs.writeFileSync(path.join(outDir, fileName), `module.exports = {\n${lines}\n};\n`);
}

const langConfigs = [
  { code: 'hi-IN', dir: 'hi', partial: partials.hi },
  { code: 'ta-IN', dir: 'ta', partial: partials.ta },
  { code: 'te-IN', dir: 'te', partial: partials.te },
];

const NAV_EXTRA = {
  hi: {
    'profile.pictureTitle': 'प्रोफ़ाइल चित्र',
    'profile.pictureHint': 'अपनी प्रोफ़ाइल के लिए एक पेशेवर फ़ोटो अपलोड करें। JPG, PNG, या WebP अधिकतम 2 MB।',
    'profile.uploadPhoto': 'फ़ोटो अपलोड करें',
    'profile.changePhoto': 'फ़ोटो बदलें',
    'profile.removePhoto': 'फ़ोटो हटाएँ',
    'profile.uploadAriaLabel': 'प्रोफ़ाइल चित्र अपलोड करें',
    'profile.imageTypeError': 'कृपया JPG, PNG, या WebP छवि अपलोड करें।',
    'profile.imageSizeError': 'छवि 2 MB या उससे छोटी होनी चाहिए।',
    'profile.imageReadError': 'चयनित छवि पढ़ नहीं सकी। कृपया पुनः प्रयास करें।',
  },
  ta: {
    'profile.pictureTitle': 'சுயவிவர படம்',
    'profile.pictureHint': 'உங்கள் சுயவிவரத்திற்கு தொழில்முறை புகைப்படத்தை பதிவேற்றவும். JPG, PNG, அல்லது WebP அதிகபட்சம் 2 MB.',
    'profile.uploadPhoto': 'படம் பதிவேற்று',
    'profile.changePhoto': 'படம் மாற்று',
    'profile.removePhoto': 'படம் நீக்கு',
    'profile.uploadAriaLabel': 'சுயவிவர படம் பதிவேற்று',
    'profile.imageTypeError': 'JPG, PNG, அல்லது WebP படத்தை பதிவேற்றவும்.',
    'profile.imageSizeError': 'படம் 2 MB அல்லது அதற்கும் குறைவாக இருக்க வேண்டும்.',
    'profile.imageReadError': 'தேர்ந்தெடுத்த படத்தை படிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
  },
  te: {
    'profile.pictureTitle': 'ప్రొఫైల్ చిత్రం',
    'profile.pictureHint': 'మీ ప్రొఫైల్ కోసం ప్రొఫెషనల్ ఫోటో అప్‌లోడ్ చేయండి. JPG, PNG, లేదా WebP గరిష్టంగా 2 MB.',
    'profile.uploadPhoto': 'ఫోటో అప్‌లోడ్',
    'profile.changePhoto': 'ఫోటో మార్చు',
    'profile.removePhoto': 'ఫోటో తొలగించు',
    'profile.uploadAriaLabel': 'ప్రొఫైల్ చిత్రం అప్‌లోడ్',
    'profile.imageTypeError': 'దయచేసి JPG, PNG, లేదా WebP చిత్రం అప్‌లోడ్ చేయండి.',
    'profile.imageSizeError': 'చిత్రం 2 MB లేదా అంతకంటే తక్కువగా ఉండాలి.',
    'profile.imageReadError': 'ఎంచుకున్న చిత్రాన్ని చదవలేకపోయింది. మళ్లీ ప్రయత్నించండి.',
  },
};

for (const { code, dir, partial } of langConfigs) {
  const extra = NAV_EXTRA[dir] || {};
  let total = 0;
  for (const fileName of DOMAIN_FILES) {
    const bnKeys = Object.keys(require(path.join(bnDir, fileName)));
    const entries = {};
    for (const key of bnKeys) {
      if (partial[key]) {
        entries[key] = partial[key];
      } else if (extra[key]) {
        entries[key] = extra[key];
      } else if (en[key]) {
        entries[key] = translateText(code, key, en[key]);
      }
    }
    writeMapFile(code, dir, fileName, entries);
    total += Object.keys(entries).length;
  }
  console.log(`Generated ${dir}/ maps (${total} entries across ${DOMAIN_FILES.length} files)`);
}
