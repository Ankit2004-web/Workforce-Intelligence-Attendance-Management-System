/**

 * Generates complete locale map files from English using override maps.

 * Run: node scripts/bulk-translate.cjs

 */

const fs = require('fs');

const path = require('path');



const { loadEn } = require('./load-en.cjs');
const en = loadEn();

const hiPartial = require('../src/i18n/locales/existing/hi-IN.partial.cjs');

const taPartial = require('../src/i18n/locales/existing/ta-IN.partial.cjs');

const tePartial = require('../src/i18n/locales/existing/te-IN.partial.cjs');



const MAPS_ROOT = path.join(__dirname, '../src/i18n/locales/maps');



/** @param {string} langDir e.g. 'bn', 'hi' */

function loadMapOverrides(langDir) {

  const dir = path.join(MAPS_ROOT, langDir);

  if (!fs.existsSync(dir)) return {};



  const merged = {};

  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.cjs')).sort()) {

    Object.assign(merged, require(path.join(dir, file)));

  }

  return merged;

}



const PHRASES = {

  'hi-IN': {

    Dashboard: 'डैशबोर्ड',

    Employees: 'कर्मचारी',

    Attendance: 'उपस्थिति',

    Leave: 'अवकाश',

    Notifications: 'सूचनाएँ',

    Reports: 'रिपोर्ट',

    Settings: 'सेटिंग्स',

    Administration: 'प्रशासन',

    'Sign In': 'साइन इन',

    'Sign in': 'साइन इन करें',

    Cancel: 'रद्द करें',

    Save: 'सहेजें',

    Loading: 'लोड हो रहा है',

    'Loading…': 'लोड हो रहा है…',

    Error: 'त्रुटि',

    Success: 'सफलता',

    Close: 'बंद करें',

    View: 'देखें',

    Edit: 'संपादित करें',

    Delete: 'हटाएँ',

    Approve: 'अनुमोदित करें',

    Reject: 'अस्वीकार करें',

    Export: 'निर्यात',

    Previous: 'पिछला',

    Next: 'अगला',

    Actions: 'कार्रवाई',

    Search: 'खोजें',

    Filters: 'फ़िल्टर',

    Reset: 'रीसेट',

    Active: 'सक्रिय',

    Inactive: 'निष्क्रिय',

    Pending: 'लंबित',

    Approved: 'अनुमोदित',

    Rejected: 'अस्वीकृत',

    Present: 'उपस्थित',

    Absent: 'अनुपस्थित',

    Late: 'देर से',

    Profile: 'प्रोफ़ाइल',

    Email: 'ईमेल',

    Password: 'पासवर्ड',

    Username: 'उपयोगकर्ता नाम',

    Department: 'विभाग',

    Manager: 'प्रबंधक',

    Employee: 'कर्मचारी',

    History: 'इतिहास',

    Approval: 'अनुमोदन',

    'Check In': 'चेक इन',

    'Check Out': 'चेक आउट',

    'Apply Leave': 'अवकाश आवेदन',

    'No records found': 'कोई रिकॉर्ड नहीं मिला',

    'Save Changes': 'परिवर्तन सहेजें',

    Admin: 'व्यवस्थापक',

    'Request Details': 'अनुरोध विवरण',

    Report: 'रिपोर्ट',

    'Work Hours': 'कार्य घंटे',

    Reason: 'कारण',

    Name: 'नाम',

    Date: 'तिथि',

    Status: 'स्थिति',

    Type: 'प्रकार',

    Description: 'विवरण',

    Submit: 'जमा करें',

    Confirm: 'पुष्टि करें',

    Processing: 'प्रसंस्करण',

    'Failed to': 'विफल:',

    'Unable to': 'अक्षम:',

    'Workforce Intelligence': 'कार्यबल बुद्धिमत्ता',

    'Good Morning': 'सुप्रभात',

    'Good Afternoon': 'शुभ दोपहर',

    'Good Evening': 'शुभ संध्या',

    'Welcome Back!': 'वापस स्वागत है!',

    'Management System': 'प्रबंधन प्रणाली',

    'System Health': 'सिस्टम स्वास्थ्य',

    Healthy: 'स्वस्थ',

    Degraded: 'क्षीण',

    Down: 'बंद',

    'Last Sync': 'अंतिम सिंक',

    'Just now': 'अभी',

    'Secure & Trusted': 'सुरक्षित और विश्वसनीय',

    'Privacy Policy': 'गोपनीयता नीति',

    'Terms of Use': 'उपयोग की शर्तें',

    'Email Address': 'ईमेल पता',

    'Enter your email address': 'अपना ईमेल पता दर्ज करें',

    'Enter your password': 'अपना पासवर्ड दर्ज करें',

    'Remember me': 'मुझे याद रखें',

    'Forgot Password': 'पासवर्ड भूल गए',

    'Sign in to continue to your account': 'अपने खाते में जारी रखने के लिए साइन इन करें',

    'All rights reserved.': 'सर्वाधिकार सुरक्षित।',

    'WFI Support': 'WFI सहायता',

    Enterprise: 'एंटरप्राइज',

    Analytics: 'विश्लेषण',

  },

  'bn-IN': {

    Dashboard: 'ড্যাশবোর্ড',

    Employees: 'কর্মচারী',

    Attendance: 'উপস্থিতি',

    Leave: 'ছুটি',

    Notifications: 'বিজ্ঞপ্তি',

    Reports: 'রিপোর্ট',

    Settings: 'সেটিংস',

    Administration: 'প্রশাসন',

    'Sign In': 'সাইন ইন',

    'Sign in': 'সাইন ইন করুন',

    Cancel: 'বাতিল',

    Save: 'সংরক্ষণ',

    Loading: 'লোড হচ্ছে',

    'Loading…': 'লোড হচ্ছে…',

    Error: 'ত্রুটি',

    Success: 'সফল',

    Close: 'বন্ধ',

    View: 'দেখুন',

    Edit: 'সম্পাদনা',

    Delete: 'মুছুন',

    Approve: 'অনুমোদন',

    Reject: 'প্রত্যাখ্যান',

    Export: 'রপ্তানি',

    Previous: 'পূর্ববর্তী',

    Next: 'পরবর্তী',

    Actions: 'কার্যক্রম',

    Search: 'অনুসন্ধান',

    Filters: 'ফিল্টার',

    Reset: 'রিসেট',

    Active: 'সক্রিয়',

    Inactive: 'নিষ্ক্রিয়',

    Pending: 'মুলতুবি',

    Approved: 'অনুমোদিত',

    Rejected: 'প্রত্যাখ্যাত',

    Present: 'উপস্থিত',

    Absent: 'অনুপস্থিত',

    Late: 'বিলম্ব',

    Profile: 'প্রোফাইল',

    Email: 'ইমেইল',

    Password: 'পাসওয়ার্ড',

    Username: 'ব্যবহারকারীর নাম',

    Department: 'বিভাগ',

    Manager: 'ম্যানেজার',

    Employee: 'কর্মচারী',

    History: 'ইতিহাস',

    Approval: 'অনুমোদন',

    'Check In': 'চেক ইন',

    'Check Out': 'চেক আউট',

    'Apply Leave': 'ছুটি আবেদন',

    'No records found': 'কোনো রেকর্ড পাওয়া যায়নি',

    'Save Changes': 'পরিবর্তন সংরক্ষণ',

    Admin: 'অ্যাডমিন',

    'Request Details': 'অনুরোধের বিবরণ',

    Report: 'রিপোর্ট',

    'Work Hours': 'কাজের ঘণ্টা',

    Reason: 'কারণ',

    Name: 'নাম',

    Date: 'তারিখ',

    Status: 'অবস্থা',

    Type: 'ধরন',

    Description: 'বিবরণ',

    Submit: 'জমা দিন',

    Confirm: 'নিশ্চিত করুন',

    Processing: 'প্রক্রিয়াকরণ',

    'Failed to': 'ব্যর্থ:',

    'Unable to': 'অক্ষম:',

    'Workforce Intelligence': 'কর্মী বুদ্ধিমত্তা',

    'Good Morning': 'সুপ্রভাত',

    'Good Afternoon': 'শুভ অপরাহ্ন',

    'Good Evening': 'শুভ সন্ধ্যা',

    'Welcome Back!': 'আবার স্বাগতম!',

    'Management System': 'ব্যবস্থাপনা সিস্টেম',

    'System Health': 'সিস্টেম স্বাস্থ্য',

    Healthy: 'সুস্থ',

    Degraded: 'অবনত',

    Down: 'বন্ধ',

    'Last Sync': 'শেষ সিঙ্ক',

    'Just now': 'এই মাত্র',

    'Secure & Trusted': 'নিরাপদ ও বিশ্বস্ত',

    'Privacy Policy': 'গোপনীয়তা নীতি',

    'Terms of Use': 'ব্যবহারের শর্তাবলী',

    'Email Address': 'ইমেইল ঠিকানা',

    'Enter your email address': 'আপনার ইমেইল ঠিকানা লিখুন',

    'Enter your password': 'আপনার পাসওয়ার্ড লিখুন',

    'Remember me': 'আমাকে মনে রাখুন',

    'Forgot Password': 'পাসওয়ার্ড ভুলে গেছেন',

    'Sign in to continue to your account': 'আপনার অ্যাকাউন্টে চালিয়ে যেতে সাইন ইন করুন',

    'All rights reserved.': 'সর্বস্বত্ব সংরক্ষিত।',

    'WFI Support': 'WFI সহায়তা',

    Enterprise: 'এন্টারপ্রাইজ',

    Analytics: 'বিশ্লেষণ',

  },

  'ta-IN': {

    Dashboard: 'டாஷ்போர்டு',

    Employees: 'ஊழியர்கள்',

    Attendance: 'வருகை',

    Leave: 'விடுப்பு',

    Notifications: 'அறிவிப்புகள்',

    Reports: 'அறிக்கைகள்',

    Settings: 'அமைப்புகள்',

    Administration: 'நிர்வாகம்',

    'Sign In': 'உள்நுழை',

    'Sign in': 'உள்நுழைய',

    Cancel: 'ரத்து',

    Save: 'சேமி',

    Loading: 'ஏற்றுகிறது',

    'Loading…': 'ஏற்றுகிறது…',

    Error: 'பிழை',

    Success: 'வெற்றி',

    Close: 'மூடு',

    View: 'காண்க',

    Edit: 'திருத்து',

    Delete: 'நீக்கு',

    Approve: 'அனுமதி',

    Reject: 'நிராகரி',

    Export: 'ஏற்றுமதி',

    Previous: 'முந்தைய',

    Next: 'அடுத்த',

    Actions: 'செயல்கள்',

    Search: 'தேடு',

    Filters: 'வடிப்பான்கள்',

    Reset: 'மீட்டமை',

    Active: 'செயலில்',

    Inactive: 'செயலற்ற',

    Pending: 'நிலுவையில்',

    Approved: 'அனுமதிக்கப்பட்டது',

    Rejected: 'நிராகரிக்கப்பட்டது',

    Present: 'வருகை',

    Absent: 'வராதவர்',

    Late: 'தாமதம்',

    Profile: 'சுயவிவரம்',

    Email: 'மின்னஞ்சல்',

    Password: 'கடவுச்சொல்',

    Username: 'பயனர் பெயர்',

    Department: 'துறை',

    Manager: 'மேலாளர்',

    Employee: 'ஊழியர்',

    History: 'வரலாறு',

    Approval: 'அனுமதி',

    'Check In': 'செக் இன்',

    'Check Out': 'செக் அவுட்',

    'Apply Leave': 'விடுப்பு விண்ணப்பம்',

    'No records found': 'பதிவுகள் இல்லை',

    'Save Changes': 'மாற்றங்களை சேமி',

    Admin: 'நிர்வாகி',

    'Request Details': 'கோரிக்கை விவரங்கள்',

    Report: 'அறிக்கை',

    'Work Hours': 'வேலை நேரம்',

    Reason: 'காரணம்',

    Name: 'பெயர்',

    Date: 'தேதி',

    Status: 'நிலை',

    Type: 'வகை',

    Description: 'விளக்கம்',

    Submit: 'சமர்ப்பி',

    Confirm: 'உறுதிப்படுத்து',

    Processing: 'செயலாக்கம்',

    'Failed to': 'தோல்வி:',

    'Unable to': 'முடியவில்லை:',

    'Workforce Intelligence': 'தொழிலாளர் நுண்ணறிவு',

    'Good Morning': 'காலை வணக்கம்',

    'Good Afternoon': 'மதிய வணக்கம்',

    'Good Evening': 'மாலை வணக்கம்',

    'Welcome Back!': 'மீண்டும் வரவேற்கிறோம்!',

    'Management System': 'மேலாண்மை அமைப்பு',

    'System Health': 'கணினி ஆரோக்கியம்',

    Healthy: 'ஆரோக்கியமானது',

    Degraded: 'குறைந்த செயல்திறன்',

    Down: 'செயலிழந்தது',

    'Last Sync': 'கடைசி ஒத்திசைவு',

    'Just now': 'இப்போதுதான்',

    'Secure & Trusted': 'பாதுகாப்பான & நம்பகமான',

    'Privacy Policy': 'தனியுரிமைக் கொள்கை',

    'Terms of Use': 'பயன்பாட்டு விதிமுறைகள்',

    'Email Address': 'மின்னஞ்சல் முகவரி',

    'Enter your email address': 'உங்கள் மின்னஞ்சல் முகவரியை உள்ளிடவும்',

    'Enter your password': 'உங்கள் கடவுச்சொல்லை உள்ளிடவும்',

    'Remember me': 'என்னை நினைவில் வை',

    'Forgot Password': 'கடவுச்சொல் மறந்துவிட்டதா',

    'Sign in to continue to your account': 'உங்கள் கணக்கில் தொடர உள்நுழையவும்',

    'All rights reserved.': 'அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',

    'WFI Support': 'WFI ஆதரவு',

    Enterprise: 'நிறுவன',

    Analytics: 'பகுப்பாய்வு',

  },

  'te-IN': {

    Dashboard: 'డాష్‌బోర్డ్',

    Employees: 'ఉద్యోగులు',

    Attendance: 'హాజరు',

    Leave: 'సెలవు',

    Notifications: 'నోటిఫికేషన్‌లు',

    Reports: 'రిపోర్టులు',

    Settings: 'సెట్టింగ్‌లు',

    Administration: 'పరిపాలన',

    'Sign In': 'సైన్ ఇన్',

    'Sign in': 'సైన్ ఇన్ చేయండి',

    Cancel: 'రద్దు',

    Save: 'సేవ్',

    Loading: 'లోడ్ అవుతోంది',

    'Loading…': 'లోడ్ అవుతోంది…',

    Error: 'లోపం',

    Success: 'విజయం',

    Close: 'మూసివేయి',

    View: 'చూడండి',

    Edit: 'సవరించు',

    Delete: 'తొలగించు',

    Approve: 'ఆమోదించు',

    Reject: 'తిరస్కరించు',

    Export: 'ఎగుమతి',

    Previous: 'మునుపటి',

    Next: 'తదుపరి',

    Actions: 'చర్యలు',

    Search: 'శోధన',

    Filters: 'ఫిల్టర్‌లు',

    Reset: 'రీసెట్',

    Active: 'సక్రియ',

    Inactive: 'నిష్క్రియ',

    Pending: 'పెండింగ్',

    Approved: 'ఆమోదించబడింది',

    Rejected: 'తిరస్కరించబడింది',

    Present: 'హాజరు',

    Absent: 'గైర్హాజరు',

    Late: 'ఆలస్యం',

    Profile: 'ప్రొఫైల్',

    Email: 'ఇమెయిల్',

    Password: 'పాస్‌వర్డ్',

    Username: 'వినియోగదారు పేరు',

    Department: 'శాఖ',

    Manager: 'మేనేజర్',

    Employee: 'ఉద్యోగి',

    History: 'చరిత్ర',

    Approval: 'ఆమోదం',

    'Check In': 'చెక్ ఇన్',

    'Check Out': 'చెక్ అవుట్',

    'Apply Leave': 'సెలవు దరఖాస్తు',

    'No records found': 'రికార్డులు కనుగొనబడలేదు',

    'Save Changes': 'మార్పులను సేవ్ చేయండి',

    Admin: 'అడ్మిన్',

    'Request Details': 'అభ్యర్థన వివరాలు',

    Report: 'రిపోర్ట్',

    'Work Hours': 'పని గంటలు',

    Reason: 'కారణం',

    Name: 'పేరు',

    Date: 'తేదీ',

    Status: 'స్థితి',

    Type: 'రకం',

    Description: 'వివరణ',

    Submit: 'సమర్పించు',

    Confirm: 'నిర్ధారించు',

    Processing: 'ప్రాసెస్ అవుతోంది',

    'Failed to': 'విఫలమైంది:',

    'Unable to': 'సాధ్యం కాలేదు:',

    'Workforce Intelligence': 'వర్క్‌ఫోర్స్ ఇంటెలిజెన్స్',

    'Good Morning': 'శుభోదయం',

    'Good Afternoon': 'శుభ మధ్యాహ్నం',

    'Good Evening': 'శుభ సాయంత్రం',

    'Welcome Back!': 'మళ్లీ స్వాగతం!',

    'Management System': 'నిర్వహణ వ్యవస్థ',

    'System Health': 'సిస్టమ్ ఆరోగ్యం',

    Healthy: 'ఆరోగ్యకరం',

    Degraded: 'తగ్గిన స్థితి',

    Down: 'పని చేయడం లేదు',

    'Last Sync': 'చివరి సమకాలీకరణ',

    'Just now': 'ఇప్పుడే',

    'Secure & Trusted': 'సురక్షిత & విశ్వసనీయ',

    'Privacy Policy': 'గోప్యతా విధానం',

    'Terms of Use': 'వినియోగ నిబంధనలు',

    'Email Address': 'ఇమెయిల్ చిరునామా',

    'Enter your email address': 'మీ ఇమెయిల్ చిరునామాను నమోదు చేయండి',

    'Enter your password': 'మీ పాస్‌వర్డ్‌ను నమోదు చేయండి',

    'Remember me': 'నన్ను గుర్తుంచుకో',

    'Forgot Password': 'పాస్‌వర్డ్ మరచిపోయారా',

    'Sign in to continue to your account': 'మీ ఖాతాలో కొనసాగడానికి సైన్ ఇన్ చేయండి',

    'All rights reserved.': 'అన్ని హక్కులు కాపాడబడ్డాయి.',

    'WFI Support': 'WFI మద్దతు',

    Enterprise: 'ఎంటర్‌ప్రైజ్',

    Analytics: 'Analytics',

  },

};



const LOCALE_MAP_DIRS = {

  'bn-IN': 'bn',

  'hi-IN': 'hi',

  'ta-IN': 'ta',

  'te-IN': 'te',

};



const INDIC_KEY_OVERRIDES = {
  'bn-IN': require('./indic-key-overrides/bn.cjs'),
  'hi-IN': require('./indic-key-overrides/hi.cjs'),
  'ta-IN': require('./indic-key-overrides/ta.cjs'),
  'te-IN': require('./indic-key-overrides/te.cjs'),
};

const LOGIN_LEGAL_OVERRIDES = require('./indic-key-overrides/login-legal.cjs');

function getKeyOverrides(locale) {
  const dir = LOCALE_MAP_DIRS[locale];
  return {
    ...(dir ? loadMapOverrides(dir) : {}),
    ...(INDIC_KEY_OVERRIDES[locale] || {}),
    ...(LOGIN_LEGAL_OVERRIDES[locale] || {}),
  };
}

const KEY_OVERRIDES = Object.fromEntries(
  Object.keys(LOCALE_MAP_DIRS).map((locale) => [locale, getKeyOverrides(locale)]),
);



function translatePhrase(lang, text) {

  if (!text || typeof text !== 'string') return text;

  const dict = PHRASES[lang];

  if (!dict) return text;

  let result = text;

  const sorted = Object.keys(dict).sort((a, b) => b.length - a.length);

  for (const phrase of sorted) {

    result = result.split(phrase).join(dict[phrase]);

  }

  return result;

}



function generateLocale(lang, partial = {}) {

  const overrides = KEY_OVERRIDES[lang] || {};

  const out = { ...partial };

  for (const [key, value] of Object.entries(en)) {

    if (overrides[key]) {

      out[key] = overrides[key];

      continue;

    }

    if (out[key] && out[key] !== value) continue;

    out[key] = translatePhrase(lang, value);

  }

  return out;
}



const locales = {

  'bn-IN': generateLocale('bn-IN'),

  'hi-IN': generateLocale('hi-IN', hiPartial),

  'ta-IN': generateLocale('ta-IN', taPartial),

  'te-IN': generateLocale('te-IN', tePartial),

};



const outDir = path.join(__dirname, '../src/i18n/locales');

fs.mkdirSync(outDir, { recursive: true });



for (const [code, data] of Object.entries(locales)) {

  const body = Object.entries(data)

    .sort(([a], [b]) => a.localeCompare(b))

    .map(([k, v]) => `  '${k}': ${JSON.stringify(v)},`)

    .join('\n');

  fs.writeFileSync(path.join(outDir, `${code}.js`), `export default {\n${body}\n};\n`);

  const overrideCount = Object.keys(KEY_OVERRIDES[code] || {}).length;

  console.log(`Wrote ${code}.js (${Object.keys(data).length} keys, ${overrideCount} map overrides)`);

}


