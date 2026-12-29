import type { Texts } from './he';

export const en: Texts = {
  brand: 'Order a Clean', tagline: 'A sparkling home starts with the right match.',
  nav: { home: 'Home', search: 'Search', bookings: 'Bookings', requests: 'Requests', calendar: 'Calendar', profile: 'My profile', profileShort: 'Profile', notifications: 'Notifications', login: 'Sign in', logout: 'Sign out', register: 'Sign up', language: 'Language', dark: 'Dark theme', light: 'Light theme', up: 'Up', down: 'Down' },
  common: { save: 'Save', saved: 'Saved', cancel: 'Cancel', close: 'Close', remove: 'Remove', retry: 'Try again', any: 'Any', hours: '{{n}} h', perHour: 'per hour', transport: 'travel', noTransport: 'no travel fee', optional: 'optional', increase: 'More', decrease: 'Less', from: 'From', to: 'To', phone: 'Phone', whatsapp: 'WhatsApp', name: 'Name', password: 'Password', city: 'City', address: 'Address', date: 'Date', time: 'Time', duration: 'Duration', frequency: 'How often', languages: 'Languages', notFound: 'Page not found' },
  home: {
    who: 'Sign up in a minute. Who are you?', browse: 'Look around first, without signing up',
    title: 'A cleaning lady who fits your home', subtitle: 'Choose a city, time and frequency, see the price up front and send a request straight to her. No middleman.',
    find: 'Find a cleaning lady', how: 'How it works',
    clientTab: 'For clients', cleanerTab: 'For cleaning ladies',
    c1t: 'Search', c1: 'City, day, time and frequency', c2t: 'Send a request', c2: 'She gets a notification in the app', c3t: 'Get started', c3: 'She agrees and you see her phone number',
    w1t: 'Sign up', w1: 'Cities, languages and your price in each city', w2t: 'Get requests', w2: 'Only in the hours you set in your calendar', w3t: 'Agree', w3: 'Name, phone and map location open to you',
    privacyT: 'Phones stay private', privacy: 'Numbers and addresses open only after a yes', priceT: 'Prices known up front', price: 'Per hour and for travel, city by city', langT: 'They speak your language', lang: 'Eight languages to choose from',
  },
  auth: {
    loginTitle: 'Good to see you again', registerTitle: 'Nice to meet you', iAmCleaner: 'I clean', iAmCleanerHint: 'Get work', iAmClient: 'I am a client', iAmClientHint: 'Find a cleaning lady',
    passwordHint: 'At least 8 characters', passwordHintTest: 'Test mode: 4 characters are enough, for example demo', phoneHint: 'An Israeli number, for example 050-1234567. We will send a code to it', showPassword: 'Show password', submitLogin: 'Sign in', submitRegister: 'Continue', noAccount: 'No account yet?', haveAccount: 'Already have an account?', forgot: 'Forgot your password?', forgotTitle: 'Choose a new password', forgotHint: 'We will send a code to your phone, then you can choose a new password.', sendCode: 'Send me a code', newPassword: 'New password', codeTitle: 'Enter the code', codeSms: 'We sent a code by SMS to', codeCall: 'We will call and read the code to', codeLabel: '6-digit code', codeValid: 'The code works for {{n}} minutes', resend: 'Send a new code', resendIn: 'New code in {{n}} s', changePhone: 'Correct the number', confirm: 'Confirm', savePassword: 'Save and sign in', testMode: 'Test mode: no message was sent. The code is',
  },
  profile: {
    nameHint: 'What should people call you? First name is enough',
    account: 'Personal details', phoneFixed: 'You sign in with this phone', cleanerIntro: 'All of this appears in search, except your phone', clientIntro: 'These details fill in every search and request for you',
    languages: 'Which languages are you comfortable speaking?', cities: 'Cities and prices', citiesHint: 'Each city has its own hourly price and travel fee', addCity: 'Add a city', noCities: 'No cities chosen yet',
    workDays: 'Working days and hours', notWorking: 'Not working', contact: 'Contact', method: 'How do you like to be contacted?', contactHours: 'When may people contact you?', about: 'A few words about you', aboutHint: 'Experience, what you enjoy doing, what people should know',
    visible: 'Show me in search', visibleHint: 'Turn this off any time, for example on holiday', needLanguage: 'Choose at least one language', needCity: 'Add at least one city', needDay: 'Choose at least one working day', needHours: 'The end must be after the start',
    home: 'Home', usual: 'When does it usually suit you?', preferredDay: 'Preferred day',
    useLocation: 'My current location', locationSet: 'Exact location saved', locationFailed: 'Could not get your location. Please type the address', addressPrivate: 'Only a cleaning lady who agreed sees the address',
    pushTitle: 'Phone notifications', pushOn: 'Notifications are on for this device', pushOff: 'Know right away about a request or an answer', pushEnable: 'Turn on', pushDisable: 'Turn off', pushBlocked: 'Notifications are blocked in the browser settings', pushUnsupported: 'On iPhone, add the app to the Home Screen first', pushServerOff: 'The server is not set up for phone notifications yet', pushFailed: 'Could not turn on notifications on this device',
  },
  city: { placeholder: 'Type a city', add: 'Add "{{name}}"', none: 'No such city in the list', signIn: 'Sign in to add a city' },
  search: {
    title: 'Find a cleaning lady', submit: 'Search', results: '{{n}} found', sorted: 'Lowest visit total first', chooseCity: 'Choose a city to start', chooseCityHint: 'Add a day and time to see only those who are free',
    empty: 'Nobody matches right now', emptyHint: 'Try another time or day, or remove a filter', total: 'per visit', request: 'Send request', days: 'Working days', cleanerCannot: 'You need a client account to send a request',
  },
  request: { title: 'Request to {{name}}', note: 'Anything she should know?', noteHint: 'Apartment size, floor, pets', send: 'Send', sent: 'Request sent. We will tell you when she answers', summary: 'Total per visit', privacy: 'She sees your name, phone and address only if she agrees' },
  bookings: {
    pending: 'Waiting', active: 'Agreed', history: 'History', emptyPending: 'No requests are waiting', emptyActive: 'No agreed cleanings yet', emptyHistory: 'History is empty', newClient: 'New client',
    accept: 'I agree', decline: 'Not for me', cancelRequest: 'Cancel request', cancelVisit: 'Cancel cleaning', confirmCancel: 'Cancel it?', confirmCancelText: 'The other side will be notified. For a regular cleaning, all following visits are cancelled too.', keep: 'Keep it', yesCancel: 'Yes, cancel',
    accepted: 'Great! You can both see the contact details now', declined: 'Request declined', cancelled: 'Cancelled', hiddenUntil: 'Name, phone and location open after you agree', waiting: 'Waiting for her answer', call: 'Call', sms: 'SMS', preferred: 'preferred', contactBetween: 'Best between {{from}} and {{to}}', map: 'Google Maps', waze: 'Waze', mapTitle: 'Map', firstVisit: 'First visit: {{date}}',
  },
  status: { PENDING: 'Waiting', ACCEPTED: 'Agreed', DECLINED: 'Declined', CANCELLED: 'Cancelled', EXPIRED: 'Expired' },
  freq: { ONE_TIME: 'One time', WEEKLY: 'Every week', BIWEEKLY: 'Every 2 weeks', MONTHLY: 'Every 4 weeks' },
  lang: { HEBREW: 'Hebrew', RUSSIAN: 'Russian', ENGLISH: 'English', UKRAINIAN: 'Ukrainian', ROMANIAN: 'Romanian', GERMAN: 'German', FRENCH: 'French', YIDDISH: 'Yiddish' },
  method: { PHONE: 'Call', WHATSAPP: 'WhatsApp', SMS: 'SMS' },
  day: { SUNDAY: 'Sunday', MONDAY: 'Monday', TUESDAY: 'Tuesday', WEDNESDAY: 'Wednesday', THURSDAY: 'Thursday', FRIDAY: 'Friday', SATURDAY: 'Saturday' },
  dayShort: { SUNDAY: 'Sun', MONDAY: 'Mon', TUESDAY: 'Tue', WEDNESDAY: 'Wed', THURSDAY: 'Thu', FRIDAY: 'Fri', SATURDAY: 'Sat' },
  calendar: { title: 'My calendar', prev: 'Previous month', next: 'Next month', today: 'Today', confirmed: 'Agreed', waiting: 'Waiting', dayOff: 'Day off', makeOff: 'Take this day off', undoOff: 'Remove day off', nothing: 'No cleanings on this day', works: 'Working {{from}}–{{to}}', noWork: 'Not a working day', editHours: 'Edit hours' },
  notif: { title: 'Notifications', empty: 'No notifications yet', NEW_REQUEST: 'A new request is waiting for your answer', REQUEST_ACCEPTED: 'Your request was accepted, you can get in touch', REQUEST_DECLINED: 'Your request was declined, you can look for someone else', BOOKING_CANCELLED: 'A cleaning or request was cancelled', fresh: 'There is news', open: 'Open' },
  error: {
    PHONE_NOT_SUPPORTED: 'Only Israeli phone numbers can be used', PHONE_UNKNOWN: 'This number is not registered', CODE_WRONG: 'The code is wrong or has expired', CODE_LOCKED: 'Too many wrong codes. Ask for a new one', SMS_UNAVAILABLE: 'Codes cannot be sent or checked right now. Please try a little later',
    NAME_MISSING: 'Please fill in your name in the profile first',
    VALIDATION: 'Some details are not valid', PHONE_INVALID: 'The phone number is not valid', CITY_UNKNOWN: 'Unknown city', DATE_IN_PAST: 'This date or time has passed', BAD_CREDENTIALS: 'Wrong phone number or password', UNAUTHORIZED: 'Please sign in again', FORBIDDEN: 'This is not available for your account', NOT_FOUND: 'Not found', PHONE_TAKEN: 'This number is already registered. Try signing in', CLEANER_UNAVAILABLE: 'She is no longer free at this time', DUPLICATE_REQUEST: 'You already sent this request', TOO_MANY_PENDING: 'Too many requests are waiting. Wait for an answer or cancel one', STATUS_CHANGED: 'This request has already changed', TIME_CONFLICT: 'You already agreed to another cleaning at this time', RATE_LIMITED: 'Too many attempts. Wait a little', INTERNAL: 'Something went wrong. Please try again', OFFLINE: 'No connection to the server',
  },
};
