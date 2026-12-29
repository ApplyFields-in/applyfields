/**
 * Telugu for the error messages a citizen can get back on this site. The API answers in English only, so
 * each entry is a piece of its message (names and numbers in the message vary), and the first match wins.
 * `trError` in i18n.tsx uses this; a message that isn't here shows the page's own Telugu message instead.
 *
 * node apps/service/src/lib/server-errors.check.mjs fails when the API's wording no longer matches.
 */
export const SERVER_ERRORS: [en: string, te: string][] = [
  // Sign in
  ['Invalid email/phone or password', 'ఫోన్/ఈమెయిల్ లేదా పాస్‌వర్డ్ తప్పు. మళ్ళీ ప్రయత్నించండి.'],
  ['Incorrect OTP code', 'కోడ్ తప్పు. మళ్ళీ చూసి రాయండి.'],
  ['Invalid, expired, or non-existent OTP code', 'కోడ్ తప్పు, లేదా దాని గడువు ముగిసింది. కొత్త కోడ్ పంపండి.'],
  ['Too many failed attempts', 'చాలాసార్లు తప్పు కోడ్ రాశారు. కొత్త కోడ్ పంపండి.'],
  ['Too many codes requested', 'చాలా కోడ్‌లు అడిగారు. 15 నిమిషాల తర్వాత మళ్ళీ ప్రయత్నించండి.'],
  ['Text-message codes are not available yet', 'ఫోన్‌కు కోడ్ పంపడం ఇంకా లేదు. మీ ఈమెయిల్ వాడండి.'],
  ['No email or phone on this account', 'కోడ్ పంపడానికి ఈ ఖాతాలో ఈమెయిల్ లేదా ఫోన్ నంబర్ లేదు.'],
  ['This account is not active', 'ఈ ఖాతా పనిచేయడం లేదు. ApplyFields సహాయాన్ని సంప్రదించండి.'],
  ['No ApplyFields account uses this Google email', 'ఈ గూగుల్ ఈమెయిల్‌తో ApplyFields ఖాతా లేదు.'],
  ['Google sign-in is not configured', 'గూగుల్ సైన్ ఇన్ ఇప్పుడు పనిచేయడం లేదు. పాస్‌వర్డ్‌తో సైన్ ఇన్ చేయండి.'],
  ['Could not reach Google', 'గూగుల్‌కు చేరలేకపోయాం. మళ్ళీ ప్రయత్నించండి.'],
  ['Authentication token missing', 'దయచేసి సైన్ ఇన్ చేయండి.'],
  ['Invalid or expired token', 'మీ సైన్ ఇన్ గడువు ముగిసింది. మళ్ళీ సైన్ ఇన్ చేయండి.'],
  // Booking a time
  ['is full. Please choose another slot', 'ఆ సమయం నిండిపోయింది. వేరే సమయం ఎంచుకోండి.'],
  ['Cannot book a time slot that has already passed', 'ఆ సమయం దాటిపోయింది. వేరే సమయం ఎంచుకోండి.'],
  ['Selected time does not match an open slot', 'ఆ సమయం ఖాళీగా లేదు. వేరే సమయం ఎంచుకోండి.'],
  ['Invalid appointment time', 'సమయం సరిగ్గా లేదు. మళ్ళీ ఎంచుకోండి.'],
  ['Center is temporarily closed', 'కేంద్రం ఈ రోజు తాత్కాలికంగా మూసి ఉంది. వేరే రోజు లేదా వేరే కేంద్రం ఎంచుకోండి.'],
  ['Center is closed', 'ఆ రోజు కేంద్రం మూసి ఉంటుంది. వేరే రోజు ఎంచుకోండి.'],
  ['Partner center with ID', 'ఈ కేంద్రం ఇప్పుడు ApplyFields లో లేదు. వేరే కేంద్రం ఎంచుకోండి.'],
  // My bookings
  ['Cannot cancel booking in status', 'ఈ బుకింగ్‌ను ఇప్పుడు ఇక్కడ రద్దు చేయలేరు. కేంద్రానికి ఫోన్ చేయండి.'],
  ['You already have an open complaint', 'ఈ బుకింగ్‌పై మీ ఫిర్యాదు ఇప్పటికే మా దగ్గర ఉంది. దానికే సమాధానం ఇస్తాం.'],
  ['You are not authorized to', 'ఇది మీ బుకింగ్ కాదు. సరైన ఖాతాతో సైన్ ఇన్ చేయండి.'],
  ['No acknowledgment slip for this booking', 'ఈ బుకింగ్‌కు ఇంకా రసీదు లేదు.'],
  ['Not authorized to access this slip', 'ఈ రసీదు చూడటానికి సరైన ఖాతాతో సైన్ ఇన్ చేయండి.'],
  // Paying online
  ['Online payments are not set up yet', 'ఆన్‌లైన్ చెల్లింపు ఇంకా లేదు. కేంద్రంలో చెల్లించండి.'],
  ["it can't be paid online", 'ఈ బుకింగ్‌కు ఆన్‌లైన్‌లో చెల్లించలేరు.'],
  ['The centre has not set a price', 'కేంద్రం ఇంకా ధర చెప్పలేదు.'],
  ['This booking is already paid', 'ఈ బుకింగ్‌కు ఇప్పటికే చెల్లించారు.'],
  // Any booking action
  ['Booking not found', 'ఈ బుకింగ్ దొరకలేదు.'],
  ['Booking "', 'ఈ బుకింగ్ దొరకలేదు.'],
  // Profile and addresses
  ['addresses. Remove one to add another', 'ఇంక చిరునామాలు చేర్చలేరు. ఒకటి తీసివేసి మళ్ళీ చేర్చండి.'],
  ['User not found', 'ఈ ఖాతా దొరకలేదు. మళ్ళీ సైన్ ఇన్ చేయండి.'],
  // Anywhere
  ['Some fields are not valid', 'కొన్ని వివరాలు సరిగ్గా లేవు. సరిచూసి మళ్ళీ ప్రయత్నించండి.'],
  ['Too many requests', 'చాలాసార్లు ప్రయత్నించారు. ఒక నిమిషం ఆగి మళ్ళీ ప్రయత్నించండి.'],
];

const OFFLINE = 'సర్వర్‌కు చేరలేకపోయాం. మీ ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.';
const DOWN = 'సర్వర్‌లో సమస్య ఉంది. కొంచెం తర్వాత మళ్ళీ ప్రయత్నించండి.';

/** Messages that don't come from our API's code: this site's own, the browser's and the server framework's. */
const OTHER_ERRORS: [en: string, te: string][] = [
  ['Please sign in to download', 'PDF డౌన్‌లోడ్ చేయడానికి సైన్ ఇన్ చేయండి.'],
  ['ThrottlerException', 'చాలాసార్లు ప్రయత్నించారు. ఒక నిమిషం ఆగి మళ్ళీ ప్రయత్నించండి.'],
  ['Request failed (5', DOWN], // 5xx without a message
  ['nternal server error', DOWN],
  ['Could not reach the server', OFFLINE],
  ['Failed to fetch', OFFLINE], // Chrome
  ['Load failed', OFFLINE], // Safari
  ['NetworkError', OFFLINE], // Firefox
  ['timed out', OFFLINE],
  ['Could not load Razorpay', 'చెల్లింపు పేజీ తెరుచుకోలేదు. మీ ఇంటర్నెట్ చూసి మళ్ళీ ప్రయత్నించండి.'],
];

export function serverErrorTe(message: string | null | undefined): string | undefined {
  if (!message) return undefined;
  return [...SERVER_ERRORS, ...OTHER_ERRORS].find(([en]) => message.includes(en))?.[1];
}
