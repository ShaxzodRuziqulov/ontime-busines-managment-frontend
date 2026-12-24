// Backend'da hali tayyor bo'lmagan funksiyalar uchun bayroqlar.
// API tayyor bo'lganda .env da yoqiladi — kodni o'zgartirish shart emas.

/** SMS eslatma (navbatdan oldin mijozga SMS). Yoqish: VITE_SMS_REMINDERS=true */
export const SMS_REMINDERS_ENABLED = import.meta.env.VITE_SMS_REMINDERS === 'true'
