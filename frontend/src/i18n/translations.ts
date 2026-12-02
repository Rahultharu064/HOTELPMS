// Lightweight translation dictionaries for the public website.
// Languages: English (en), Nepali (ne), Hindi (hi).

export type LanguageCode = 'en' | 'ne' | 'hi';

export interface LanguageMeta {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'ne', label: 'Nepali', nativeLabel: 'नेपाली' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export const isLanguageCode = (value: unknown): value is LanguageCode =>
  value === 'en' || value === 'ne' || value === 'hi';

type Dictionary = Record<string, string>;

const en: Dictionary = {
  'nav.home': 'Home',
  'nav.about': 'About',
  'nav.rooms': 'Rooms',
  'nav.facilities': 'Facilities',
  'nav.gallery': 'Gallery',
  'nav.contact': 'Contact',
  'nav.bookNow': 'Book now',
  'nav.signIn': 'Sign in',
  'nav.signUp': 'Sign up',
  'nav.myProfile': 'My profile',
  'nav.signOut': 'Sign out',
  'nav.allRooms': 'All rooms',
  'nav.standardRooms': 'Standard rooms',
  'nav.deluxeRooms': 'Deluxe rooms',
  'nav.suiteRooms': 'Suite rooms',
  'nav.hotelGallery': 'Hotel gallery',
  'nav.ourVenues': 'Our venues',
  'common.perNight': '/ night',
  'common.from': 'From',
  'common.night': 'night',
  'common.language': 'Language',
  'common.currency': 'Currency',
  'rooms.title': 'Our Rooms',
  'rooms.subtitle': 'Comfortable stays for every traveller',
  'booking.title': 'Book your stay',
  'booking.leadGuest': 'Lead guest details',
  'booking.yourStay': 'Your stay',
  'booking.datesGuests': 'Dates and guests',
  'booking.specialRequests': 'Special requests',
  'booking.payment': 'Payment',
  'booking.total': 'Total',
  'booking.confirmPay': 'Confirm & Pay',
  'booking.reference': 'Booking reference',
  'footer.rights': 'All rights reserved.',
};

const ne: Dictionary = {
  'nav.home': 'गृहपृष्ठ',
  'nav.about': 'हाम्रोबारे',
  'nav.rooms': 'कोठाहरू',
  'nav.facilities': 'सुविधाहरू',
  'nav.gallery': 'ग्यालरी',
  'nav.contact': 'सम्पर्क',
  'nav.bookNow': 'बुक गर्नुहोस्',
  'nav.signIn': 'साइन इन',
  'nav.signUp': 'साइन अप',
  'nav.myProfile': 'मेरो प्रोफाइल',
  'nav.signOut': 'साइन आउट',
  'nav.allRooms': 'सबै कोठाहरू',
  'nav.standardRooms': 'स्ट्यान्डर्ड कोठाहरू',
  'nav.deluxeRooms': 'डिलक्स कोठाहरू',
  'nav.suiteRooms': 'सुइट कोठाहरू',
  'nav.hotelGallery': 'होटल ग्यालरी',
  'nav.ourVenues': 'हाम्रा स्थलहरू',
  'common.perNight': '/ रात',
  'common.from': 'देखि',
  'common.night': 'रात',
  'common.language': 'भाषा',
  'common.currency': 'मुद्रा',
  'rooms.title': 'हाम्रा कोठाहरू',
  'rooms.subtitle': 'हरेक यात्रुका लागि आरामदायी बास',
  'booking.title': 'आफ्नो बास बुक गर्नुहोस्',
  'booking.leadGuest': 'मुख्य पाहुनाको विवरण',
  'booking.yourStay': 'तपाईंको बास',
  'booking.datesGuests': 'मिति र पाहुना',
  'booking.specialRequests': 'विशेष अनुरोध',
  'booking.payment': 'भुक्तानी',
  'booking.total': 'जम्मा',
  'booking.confirmPay': 'पुष्टि गरी भुक्तानी गर्नुहोस्',
  'booking.reference': 'बुकिङ सन्दर्भ',
  'footer.rights': 'सर्वाधिकार सुरक्षित।',
};

const hi: Dictionary = {
  'nav.home': 'होम',
  'nav.about': 'हमारे बारे में',
  'nav.rooms': 'कमरे',
  'nav.facilities': 'सुविधाएँ',
  'nav.gallery': 'गैलरी',
  'nav.contact': 'संपर्क',
  'nav.bookNow': 'बुक करें',
  'nav.signIn': 'साइन इन',
  'nav.signUp': 'साइन अप',
  'nav.myProfile': 'मेरी प्रोफ़ाइल',
  'nav.signOut': 'साइन आउट',
  'nav.allRooms': 'सभी कमरे',
  'nav.standardRooms': 'स्टैंडर्ड कमरे',
  'nav.deluxeRooms': 'डीलक्स कमरे',
  'nav.suiteRooms': 'सुइट कमरे',
  'nav.hotelGallery': 'होटल गैलरी',
  'nav.ourVenues': 'हमारे स्थल',
  'common.perNight': '/ रात',
  'common.from': 'से',
  'common.night': 'रात',
  'common.language': 'भाषा',
  'common.currency': 'मुद्रा',
  'rooms.title': 'हमारे कमरे',
  'rooms.subtitle': 'हर यात्री के लिए आरामदायक ठहराव',
  'booking.title': 'अपना ठहराव बुक करें',
  'booking.leadGuest': 'मुख्य अतिथि विवरण',
  'booking.yourStay': 'आपका ठहराव',
  'booking.datesGuests': 'तारीखें और मेहमान',
  'booking.specialRequests': 'विशेष अनुरोध',
  'booking.payment': 'भुगतान',
  'booking.total': 'कुल',
  'booking.confirmPay': 'पुष्टि करें और भुगतान करें',
  'booking.reference': 'बुकिंग संदर्भ',
  'footer.rights': 'सर्वाधिकार सुरक्षित।',
};

export const TRANSLATIONS: Record<LanguageCode, Dictionary> = { en, ne, hi };
