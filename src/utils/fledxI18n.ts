export type FledxLang = 'en' | 'ar' | 'ur';

export interface FledxLangOption {
  code: FledxLang;
  label: string;
  nativeLabel: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
}

export const FLEDX_LANG_STORAGE_KEY = 'fledx_lang_v2';

export const FLEDX_LANG_OPTIONS: FledxLangOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', shortLabel: 'EN', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', shortLabel: 'AR', dir: 'rtl' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو', shortLabel: 'UR', dir: 'rtl' },
];

export function isValidFledxLang(val: unknown): val is FledxLang {
  return val === 'en' || val === 'ar' || val === 'ur';
}

export function getFledxLangDir(lang: FledxLang): 'ltr' | 'rtl' {
  return lang === 'ar' || lang === 'ur' ? 'rtl' : 'ltr';
}

export function isFledxRtl(lang: FledxLang): boolean {
  return getFledxLangDir(lang) === 'rtl';
}

export const FLEDX_TRANSLATIONS: Record<FledxLang, Record<string, string>> = {
  en: {
    // Common
    'common.language': 'Language',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.submit': 'Submit',
    'common.close': 'Close',
    'common.refresh': 'Refresh',
    'common.search': 'Search',
    'common.filter': 'Filters',
    'common.clearFilters': 'Clear Filters',
    'common.export': 'Export',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.view': 'View',
    'common.loading': 'Loading...',
    'common.retry': 'Retry',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.all': 'All',
    'common.status': 'Status',
    'common.actions': 'Actions',
    'common.date': 'Date',
    'common.notes': 'Notes',
    'common.remarks': 'Remarks',
    'common.signOut': 'Sign Out',
    'common.signIn': 'Sign In',
    'common.notifications': 'Notifications',
    'common.enablePush': 'Enable Push Alerts',
    'common.pushEnabled': 'Push Alerts Active',
    'common.pushUnsupported': 'Push Not Supported',
    'common.pushBlocked': 'Notifications Blocked',
    'common.pushUnavailable': 'Push Setup Pending',

    // Dashboard & KPIs
    'dash.title': 'Fleet Dashboard',
    'dash.totalRiders': 'Total Riders',
    'dash.totalBikes': 'Total Bikes',
    'dash.availableBikes': 'Available Bikes',
    'dash.assignedBikes': 'Assigned Bikes',
    'dash.underRepair': 'Under Repair',
    'dash.damagedBikes': 'Damaged Bikes',
    'dash.parkingBikes': 'Parking Bikes',
    'dash.pendingRequests': 'Pending Requests',
    'dash.newMessages': 'New Messages',
    'dash.openDisputes': 'Open Disputes',
    'dash.parkingWise': 'Parking-Wise Bikes',
    'dash.locationWise': 'Location-Wise Records',
    'dash.projectWise': 'Project-Wise Records',

    // Forms App
    'forms.title': 'FLEDX Forms App',
    'forms.subtitle': 'Complete Bike Management, Handover, Receiving, Transfers & Damage Reports',
    'forms.tabAllBikes': 'All Bikes',
    'forms.tabHandover': 'Handover',
    'forms.tabReceiving': 'Receiving',
    'forms.tabReturn': 'Bike Return',
    'forms.tabParkingTransfer': 'Parking Transfer',
    'forms.tabDamageReport': 'Damage Report',
    'forms.tabAddBike': 'Bike Entry',
    'forms.tabInspection': 'Inspection / Repair',
    'forms.bikeNumber': 'Bike Number',
    'forms.brand': 'Brand',
    'forms.owner': 'Owner',
    'forms.location': 'Location',
    'forms.parking': 'Parking',
    'forms.currentRider': 'Current Rider',
    'forms.riderId': 'Rider ID',
    'forms.project': 'Project',
    'forms.damageStatus': 'Damage Status',
    'forms.mechanic': 'Mechanic',
    'forms.lastService': 'Last Service',
    'forms.history': 'Complete Bike History',
    'forms.transferSubmit': 'Submit Parking Transfer',
    'forms.damageSubmit': 'Submit Damage Report',
    'forms.fromParking': 'From Parking',
    'forms.toParking': 'To Parking',
    'forms.severity': 'Severity',
    'forms.damageAreas': 'Damage Areas',

    // Rider App & Disputes
    'rider.title': 'FLEDX Rider App',
    'rider.myFines': 'My Traffic Fines',
    'rider.reportIssue': 'Report an Issue / Dispute Fine',
    'rider.myDisputes': 'My Disputes & Status',
    'rider.selectFine': 'Select Fine',
    'rider.explanation': 'Explain Your Issue',
    'rider.supportingPhotos': 'Supporting Photographs',
    'rider.submitDispute': 'Submit Dispute',
    'rider.adminReply': 'Admin Reply',
    'rider.noDisputes': 'No fine disputes submitted yet.',
    'rider.chatWith': 'Chatting With',
    'rider.designation': 'Designation',
    'rider.mobile': 'Mobile',

    // Dispute Statuses
    'dispute.Pending': 'Pending',
    'dispute.Under Review': 'Under Review',
    'dispute.Approved': 'Approved',
    'dispute.Rejected': 'Rejected',
    'dispute.Resolved': 'Resolved',

    // Admin Fines Disputes
    'admin.finesDisputesTab': 'Fine Disputes',
    'admin.reviewDispute': 'Review Dispute',
    'admin.internalNotes': 'Internal Notes (Admin Only)',
    'admin.saveDecision': 'Save Decision & Notify Rider',
  },
  ar: {
    'common.language': 'اللغة',
    'common.save': 'حفظ',
    'common.cancel': 'إلغاء',
    'common.submit': 'إرسال',
    'common.close': 'إغلاق',
    'common.refresh': 'تحديث',
    'common.search': 'بحث',
    'common.filter': 'تصفية',
    'common.clearFilters': 'مسح التصفية',
    'common.export': 'تصدير',
    'common.edit': 'تعديل',
    'common.delete': 'حذف',
    'common.view': 'عرض',
    'common.loading': 'جاري التحميل...',
    'common.retry': 'إعادة المحاولة',
    'common.yes': 'نعم',
    'common.no': 'لا',
    'common.all': 'الكل',
    'common.status': 'الحالة',
    'common.actions': 'الإجراءات',
    'common.date': 'التاريخ',
    'common.notes': 'ملاحظات',
    'common.remarks': 'تعليقات',
    'common.signOut': 'تسجيل الخروج',
    'common.signIn': 'تسجيل الدخول',
    'common.notifications': 'الإشعارات',
    'common.enablePush': 'تفعيل التنبيهات الفورية',
    'common.pushEnabled': 'التنبيهات مفعّلة',
    'common.pushUnsupported': 'الإشعارات غير مدعومة',
    'common.pushBlocked': 'الإشعارات محظورة',
    'common.pushUnavailable': 'إعداد التنبيهات معلق',

    'dash.title': 'لوحة تحكم الأسطول',
    'dash.totalRiders': 'إجمالي السائقين',
    'dash.totalBikes': 'إجمالي الدراجات',
    'dash.availableBikes': 'الدراجات المتاحة',
    'dash.assignedBikes': 'الدراجات المخصصة',
    'dash.underRepair': 'تحت الصيانة',
    'dash.damagedBikes': 'الدراجات المتضررة',
    'dash.parkingBikes': 'في المواقف',
    'dash.pendingRequests': 'الطلبات المعلقة',
    'dash.newMessages': 'رسائل جديدة',
    'dash.openDisputes': 'الاعتراضات المفتوحة',
    'dash.parkingWise': 'الدراجات حسب الموقف',
    'dash.locationWise': 'السجلات حسب الموقع',
    'dash.projectWise': 'السجلات حسب المشروع',

    'forms.title': 'تطبيق نماذج فليدكس',
    'forms.subtitle': 'إدارة الدراجات الكاملة، التسليم، الاستلام، النقل، وتقارير الأضرار',
    'forms.tabAllBikes': 'كل الدراجات',
    'forms.tabHandover': 'تسليم دراجة',
    'forms.tabReceiving': 'استلام دراجة',
    'forms.tabReturn': 'إرجاع دراجة',
    'forms.tabParkingTransfer': 'نقل موقف',
    'forms.tabDamageReport': 'تقرير ضرر',
    'forms.tabAddBike': 'إدخال دراجة',
    'forms.tabInspection': 'فحص / صيانة',
    'forms.bikeNumber': 'رقم الدراجة',
    'forms.brand': 'العلامة التجارية',
    'forms.owner': 'المالك',
    'forms.location': 'الموقع',
    'forms.parking': 'الموقف',
    'forms.currentRider': 'السائق الحالي',
    'forms.riderId': 'رقم السائق',
    'forms.project': 'المشروع',
    'forms.damageStatus': 'حالة الضرر',
    'forms.mechanic': 'الميكانيكي',
    'forms.lastService': 'آخر صيانة',
    'forms.history': 'السجل الكامل للدراجة',
    'forms.transferSubmit': 'تأكيد نقل الموقف',
    'forms.damageSubmit': 'إرسال تقرير الضرر',
    'forms.fromParking': 'من موقف',
    'forms.toParking': 'إلى موقف',
    'forms.severity': 'شدة الضرر',
    'forms.damageAreas': 'أماكن الضرر',

    'rider.title': 'تطبيق سائق فليدكس',
    'rider.myFines': 'مخالفاتي المرورية',
    'rider.reportIssue': 'الإبلاغ عن مشكلة / اعتراض على مخالفة',
    'rider.myDisputes': 'اعتراضاتي وحالتها',
    'rider.selectFine': 'اختر المخالفة',
    'rider.explanation': 'اشرح المشكلة بالتفصيل',
    'rider.supportingPhotos': 'صور داعمة',
    'rider.submitDispute': 'إرسال الاعتراض',
    'rider.adminReply': 'رد الإدارة',
    'rider.noDisputes': 'لم يتم تقديم أي اعتراضات بعد.',
    'rider.chatWith': 'محادثة مع',
    'rider.designation': 'المسمى الوظيفي',
    'rider.mobile': 'رقم الجوال',

    'dispute.Pending': 'قيد الانتظار',
    'dispute.Under Review': 'قيد المراجعة',
    'dispute.Approved': 'مقبول',
    'dispute.Rejected': 'مرفوض',
    'dispute.Resolved': 'تم الحل',

    'admin.finesDisputesTab': 'اعتراضات المخالفات',
    'admin.reviewDispute': 'مراجعة الاعتراض',
    'admin.internalNotes': 'ملاحظات داخلية (للإدارة فقط)',
    'admin.saveDecision': 'حفظ القرار وإشعار السائق',
  },
  ur: {
    'common.language': 'زبان',
    'common.save': 'محفوظ کریں',
    'common.cancel': 'منسوخ کریں',
    'common.submit': 'جمع کرائیں',
    'common.close': 'بند کریں',
    'common.refresh': 'تازہ کریں',
    'common.search': 'تلاش کریں',
    'common.filter': 'فلٹرز',
    'common.clearFilters': 'فلٹر صاف کریں',
    'common.export': 'برآمد کریں',
    'common.edit': 'ترمیم',
    'common.delete': 'حذف کریں',
    'common.view': 'دیکھیں',
    'common.loading': 'لوڈ ہو رہا ہے...',
    'common.retry': 'دوبارہ کوشش کریں',
    'common.yes': 'ہاں',
    'common.no': 'نہیں',
    'common.all': 'سب',
    'common.status': 'حیثیت',
    'common.actions': 'عمل',
    'common.date': 'تاریخ',
    'common.notes': 'نوٹس',
    'common.remarks': 'ریمارکس',
    'common.signOut': 'لاگ آؤٹ',
    'common.signIn': 'سائن ان',
    'common.notifications': 'اطلاعات',
    'common.enablePush': 'پش الرٹس آن کریں',
    'common.pushEnabled': 'پش الرٹس فعال ہیں',
    'common.pushUnsupported': 'پش سپورٹ نہیں ہے',
    'common.pushBlocked': 'اطلاعات بلاک ہیں',
    'common.pushUnavailable': 'پش سیٹ اپ باقی ہے',

    'dash.title': 'فلیٹ ڈیش بورڈ',
    'dash.totalRiders': 'کل رائیڈرز',
    'dash.totalBikes': 'کل بائیکس',
    'dash.availableBikes': 'دستیاب بائیکس',
    'dash.assignedBikes': 'تفویض شدہ بائیکس',
    'dash.underRepair': 'مرمت میں',
    'dash.damagedBikes': 'نقصان زدہ بائیکس',
    'dash.parkingBikes': 'پارکنگ میں',
    'dash.pendingRequests': 'زیر التواء درخواستیں',
    'dash.newMessages': 'نئے پیغامات',
    'dash.openDisputes': 'کھلے تنازعات',
    'dash.parkingWise': 'پارکنگ کے لحاظ سے بائیکس',
    'dash.locationWise': 'مقام کے لحاظ سے ریکارڈ',
    'dash.projectWise': 'پروجیکٹ کے لحاظ سے ریکارڈ',

    'forms.title': 'فلیڈکس فارمز ایپ',
    'forms.subtitle': 'مکمل بائیک مینجمنٹ، ہینڈ اوور، ریسیونگ، ٹرانسفر اور ڈیمیج رپورٹس',
    'forms.tabAllBikes': 'تمام بائیکس',
    'forms.tabHandover': 'ہینڈ اوور',
    'forms.tabReceiving': 'ریسیونگ',
    'forms.tabReturn': 'بائیک واپسی',
    'forms.tabParkingTransfer': 'پارکنگ ٹرانسفر',
    'forms.tabDamageReport': 'نقصان کی رپورٹ',
    'forms.tabAddBike': 'بائیک انٹری',
    'forms.tabInspection': 'معائنہ / مرمت',
    'forms.bikeNumber': 'بائیک نمبر',
    'forms.brand': 'برانڈ',
    'forms.owner': 'مالک',
    'forms.location': 'مقام',
    'forms.parking': 'پارکنگ',
    'forms.currentRider': 'موجودہ رائیڈر',
    'forms.riderId': 'رائیڈر آئی ڈی',
    'forms.project': 'پروجیکٹ',
    'forms.damageStatus': 'نقصان کی حیثیت',
    'forms.mechanic': 'مکینک',
    'forms.lastService': 'آخری سروس',
    'forms.history': 'مکمل بائیک ہسٹری',
    'forms.transferSubmit': 'پارکنگ ٹرانسفر محفوظ کریں',
    'forms.damageSubmit': 'نقصان رپورٹ جمع کرائیں',
    'forms.fromParking': 'کس پارکنگ سے',
    'forms.toParking': 'کس پارکنگ میں',
    'forms.severity': 'شدت',
    'forms.damageAreas': 'نقصان زدہ حصے',

    'rider.title': 'فلیڈکس رائیڈر ایپ',
    'rider.myFines': 'میرے ٹریفک جرمانے',
    'rider.reportIssue': 'مسئلہ رپورٹ کریں / جرمانہ چیلنج کریں',
    'rider.myDisputes': 'میرے اعتراضات اور اسٹیٹس',
    'rider.selectFine': 'جرمانہ منتخب کریں',
    'rider.explanation': 'مسئلہ کی تفصیل لکھیں',
    'rider.supportingPhotos': 'ثبوت کی تصاویر',
    'rider.submitDispute': 'اعتراض جمع کرائیں',
    'rider.adminReply': 'ایڈمن کا جواب',
    'rider.noDisputes': 'ابھی تک کوئی اعتراض جمع نہیں ہوا۔',
    'rider.chatWith': 'گفتگو جاری ہے',
    'rider.designation': 'عہدہ',
    'rider.mobile': 'موبائل نمبر',

    'dispute.Pending': 'زیر التواء',
    'dispute.Under Review': 'جائزہ جاری',
    'dispute.Approved': 'منظور',
    'dispute.Rejected': 'مسترد',
    'dispute.Resolved': 'حل شدہ',

    'admin.finesDisputesTab': 'جرمانے کے اعتراضات',
    'admin.reviewDispute': 'اعتراض کا جائزہ لیں',
    'admin.internalNotes': 'اندرونی نوٹس (صرف ایڈمن)',
    'admin.saveDecision': 'فیصلہ محفوظ کریں اور رائیڈر کو اطلاع دیں',
  },
};

export function translateFledx(lang: FledxLang, key: string, fallback?: string): string {
  const dict = FLEDX_TRANSLATIONS[lang] || FLEDX_TRANSLATIONS.en;
  if (dict[key]) return dict[key];
  if (FLEDX_TRANSLATIONS.en[key]) return FLEDX_TRANSLATIONS.en[key];
  return fallback || key;
}

export function loadStoredFledxLang(): FledxLang {
  try {
    if (typeof window === 'undefined') return 'en';
    const raw = window.localStorage.getItem(FLEDX_LANG_STORAGE_KEY);
    if (isValidFledxLang(raw)) return raw;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function persistFledxLang(lang: FledxLang): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(FLEDX_LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage errors
  }
}
