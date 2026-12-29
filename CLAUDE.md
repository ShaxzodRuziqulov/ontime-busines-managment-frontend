# OnTime — biznes boshqaruv paneli (frontend)

Vue 3 + TypeScript + Vite + Pinia + vue-i18n (uz, uz-Cyrl, ru, en) + Tailwind. PWA (vite-plugin-pwa).

- API manzili: `VITE_API_BASE_URL` (`.env`). Backend kodi bu repoda yo'q.
- Mijozlar navbat oladigan ilova — alohida loyiha (`VITE_CLIENT_APP_URL`).
- Tekshiruv: `npx vue-tsc --noEmit -p tsconfig.app.json` va `npm run build`. ESLint sozlanmagan.
- Yangi matn qo'shilsa — 4 ta tilga ham (`src/i18n/locales/*.json`).

---

# API kelganda almashtiriladigan joylar (qo'llanma)

Quyidagilar hozir **backend'da kerakli API bo'lmagani uchun faqat frontend'da** qilingan.
Backend tayyor bo'lganda shu ro'yxat bo'yicha almashtiriladi. Har bandda: hozir qanday ishlaydi,
backend'dan nima kerak, frontend'da nima o'zgaradi.

## 1. Navbatlarning real-time yangilanishi (polling → WebSocket/SSE)

**Hozir:** `src/composables/useLiveRefresh.ts`
- `useLiveRefresh(refresh, paused)` — har `LIVE_REFRESH_MS` (15 s) da ro'yxatni qayta so'raydi.
  Tab yashirin bo'lsa so'ramaydi; tabga qaytganda / internet tiklanganda darhol so'raydi;
  modal ochiq yoki saqlanayotgan bo'lsa (`paused()`) o'tkazib yuboradi.
- `useNewBookingNotifier()` — eski va yangi ro'yxatni solishtiradi:
  - yangi ID (oxirgi 10 daqiqada yaratilgan) → "Yangi navbat: {name}" (info toast);
  - holati `CANCELLED_BY_CUSTOMER` ga o'tgan → "{name} navbatini bekor qildi" (warning toast).
- Ulangan sahifalar: `BookingsView.vue`, `ScheduleView.vue`, `StaffPortalView.vue`, `StaffScheduleView.vue`.
  `DashboardView.vue` ulanmagan.

**Kamchiligi:** 0–15 s kechikish; har ochiq tab 15 s da bitta so'rov yuboradi; o'zgarish faqat
joriy sahifa/kun ichida aniqlanadi.

**Backend'dan kerak:** biznes bo'yicha hodisalar oqimi — WebSocket (STOMP) yoki SSE.
Masalan: `booking.created`, `booking.updated` (status bilan), `booking.deleted`; kanal `businessId`
(xodim uchun `staffId`) bo'yicha, JWT bilan himoyalangan.
Oraliq yechim sifatida: `GET /bookings/changes?businessId=&since=` — faqat o'zgarganlarni qaytaradi.

**Frontend'da o'zgaradi:** faqat `useLiveRefresh.ts` ichi (sahifalardagi chaqiruvlar o'zgarmaydi):
`setInterval` o'rniga obuna; hodisa kelganda `refresh()` chaqiriladi yoki ro'yxat to'g'ridan-to'g'ri
yangilanadi. Toastlar hodisa turidan olinadi — ro'yxatni solishtirish (`useNewBookingNotifier`) kerak bo'lmay qoladi.
Ulanish uzilganda zaxira sifatida polling qoldirilsa bo'ladi.

## 2. Support: o'qilmagan javoblar belgisi

**Hozir:** `src/composables/useSupportUnread.ts`, `src/composables/supportUnreadSetup.ts`
- Belgi frontend'da hisoblanadi: murojaatdagi oxirgi "qarshi tomon" xabari shu qurilmada
  murojaat oxirgi ochilgan vaqtdan keyin kelgan bo'lsa — o'qilmagan. Holat `localStorage` da.
- Har 60 s da va ilovaga qaytilganda yangilanadi.
- **Kamchiligi:** boshqa qurilma/brauzerda holat boshqacha.

**Backend'dan kerak:** (manzillar taxminiy, `src/api/support.ts` da yozilgan)
- `GET /support/tickets/unread-count`, `POST /support/tickets/{id}/read`
- `GET /admin/support-tickets/unread-count`, `POST /admin/support-tickets/{id}/read`
- murojaat obyektida `unread: boolean` maydoni (ixtiyoriy).

**Frontend'da o'zgaradi:** `.env` da `VITE_SUPPORT_UNREAD_API=true`. Kod o'zgarmaydi
(manzillar backend bilan boshqacha kelishilsa — `src/api/support.ts`).

## 3. SMS eslatma

**Hozir:** `src/api/reminders.ts`, `src/config/features.ts`, `src/components/common/SmsReminderButton.vue`.
`VITE_SMS_REMINDERS=true` bo'lmaguncha tugma kulrang, "tez orada" nuqtasi bilan ko'rinadi va API chaqirilmaydi.

**Backend'dan kerak:** `POST /bookings/{bookingId}/reminders/sms` (manzil taxminiy, kelishilmagan).

**Frontend'da o'zgaradi:** `.env` da `VITE_SMS_REMINDERS=true`; manzil boshqacha bo'lsa — `reminders.ts`.

## 4. Navbat holati o'tish qoidalari

**Hozir:** `src/utils/bookingStatus.ts` → `nextBookingActions` — backenddagi
`BookingService.ALLOWED_TRANSITIONS` ning **qo'lda ko'chirilgan nusxasi**. Select va tugmalarda
faqat ruxsat etilgan keyingi holatlar ko'rsatiladi (`BookingsView`, `ScheduleView`, xodim portali).
Backend qoidani o'zgartirsa, bu fayl ham qo'lda yangilanishi kerak — aks holda frontend noto'g'ri
holatni taklif qiladi va server xato qaytaradi.

**Backend'dan kerak:** navbat obyektida `allowedStatuses: BookingStatus[]` (yoki alohida endpoint).

**Frontend'da o'zgaradi:** `nextBookingActions[status]` o'rniga `booking.allowedStatuses` ishlatiladi
(`statusOptions`, `canChangeStatus` va portal sahifalari).

> `useBookingStatusConfirm.ts` dagi tasdiqlash oynasi (`CANCELLED_BY_BUSINESS`, `NO_SHOW`) — UI qarori,
> API bilan bog'liq emas, o'zgarmaydi.

## 5. Dashboard statistikasi

**Hozir:** `src/views/dashboard/DashboardView.vue` oxirgi **500 ta** navbatni yuklab, sonlarni
(kutilmoqda / tasdiqlangan / bajarilgan / bekor qilingan / bugungi) frontend'da `filter` bilan hisoblaydi.
500 dan ko'p navbat bo'lsa, raqamlar **noto'g'ri** (faqat shu 500 tasi bo'yicha) chiqadi.
`totalBookings` esa serverdan (`totalElements`) — u to'g'ri.

**Backend'dan kerak:** `GET /businesses/{id}/stats` (status bo'yicha sonlar, bugungi navbatlar, o'rtacha reyting).

**Frontend'da o'zgaradi:** `pendingBookings`, `confirmedBookings`, `completedBookings`,
`cancelledBookings`, `todayBookings`, `avgRating` computed'lari stats javobidan olinadi;
500 talik yuklash faqat "so'nggi navbatlar" uchun kichik `size` bilan qoladi.

## 6. Bo'sh vaqtlarni (slot) hisoblash

**Hozir:** `src/utils/scheduling.ts` (`generatePossibleStarts`, `isStaffBusy`).
Navbat yaratishda (`BookingsView`, `ScheduleView` tezkor yaratish, `staff-portal/NewBookingModal.vue`)
o'sha kunning navbatlari (`size: 200`) va ish soatlari yuklanib, bo'sh vaqtlar frontend'da hisoblanadi.
Kamchiligi: kunda 200 dan ko'p navbat bo'lsa yoki shu payt boshqa kimdir band qilsa — noto'g'ri bo'sh vaqt
ko'rinishi mumkin (yakuniy tekshiruvni server qiladi va xato qaytaradi).

**Backend'dan kerak:** `GET /bookings/available-slots?businessId=&staffId=&serviceId=&date=`.

**Frontend'da o'zgaradi:** slot ro'yxati shu endpoint'dan olinadi; `generatePossibleStarts`/`isStaffBusy`
faqat ko'rinish uchun (jadvaldagi band joylar) qoladi.

## 7. Admin global qidiruv

**Hozir:** `src/components/common/GlobalSearch.vue` barcha foydalanuvchilarni va **1000 ta** biznesni
yuklab, frontend'da `filter` qiladi. Ko'payganda sekinlashadi va 1000 dan keyingilar topilmaydi.

**Backend'dan kerak:** `GET /admin/search?q=` (yoki `usersApi`/`businessesApi` da `q` parametri).

**Frontend'da o'zgaradi:** `GlobalSearch.vue` dagi yuklash + `filter` o'rniga debounce bilan server qidiruvi.

## 8. Menejer roli (`ROLE_MANAGER`)

**Hozir:** `src/stores/auth.ts` — `isManager` va boshqaruv huquqi tekshiruvida `ROLE_MANAGER` bor,
lekin backend bu rolni **hech kimga bermaydi** (xodimlarda `ROLE_USER`, `ROLE_STAFF` keladi; biznes egasi —
`businessOwner` maydoni; platforma admini — `ROLE_ADMIN`). Ya'ni bu kod hozir ishlamaydi.
Ma'lum kamchilik: `src/views/admin/AdminUsersView.vue` dagi `primaryRole()` da menejer varianti yo'q
(menejer "staff" yoki "user" bo'lib ko'rinadi) — rol paydo bo'lganda tuzatiladi.

**Backend'dan kerak:** biznes ichidagi rol (masalan `STAFF` / `MANAGER`) — platforma rollaridan
(`ROLE_ADMIN`) alohida; kim kimga bera olishi backend'da tekshiriladi.

**Frontend'da o'zgaradi:** `auth.ts` dagi rol tekshiruvlari, `primaryRole`, menyu va route guard'lar,
xodimlar sahifasida rol tanlash.

---

# Mahsulot qarorlari (mantiq)

## Sharhlarni kim o'chiradi

| Kim | O'chira oladimi | Sabab |
|---|---|---|
| Mijoz (sharh muallifi) | ✅ faqat o'zinikini (tahrirlash ham) | Sharh uning fikri |
| Platforma admini (`ROLE_ADMIN`) | ✅ sabab bilan | Haqorat, spam, reklama, shaxsiy ma'lumot, soxta sharh |
| Biznes egasi | ❌ | Manfaatlar to'qnashuvi: salbiy sharhni o'chirib reytingni sun'iy ko'taradi |
| Xodim | ❌ | Manfaatdor tomon |

- **Biznes paneliga (shu repo) sharhni o'chirish tugmasi QO'SHILMAYDI.** `reviewsApi.delete` (`src/api/reviews.ts`)
  bor, lekin `ReviewsView.vue` da ishlatilmaydi — shunday qolsin.
- Biznes uchun o'rniga: **"Javob berish"** (ochiq javob) va **"Shikoyat qilish"** (sabab bilan adminga) —
  ikkalasi uchun backend API kerak, hozir yo'q.
- Admin o'chirishi — yaxshisi **yashirish (soft delete)**: sabab va kim o'chirgani saqlanadi; yashirilgan sharh
  o'rtacha reytingga kirmaydi.
- Sharhni faqat `COMPLETED` navbat egasi yozadi (`ReviewCreateRequest.bookingId`).
- **Backend'dan tekshirish kerak:** `DELETE /api/v1/reviews/{id}` va `PUT /api/v1/reviews/{id}` Swagger'da bor,
  lekin kimga ruxsatligi yozilmagan. Faqat muallif yoki `ROLE_ADMIN` ga ruxsat bo'lishi kerak, biznes egasiga — yo'q.

**Mijoz ilovasida** (alohida repo: `Salon-Queue`) hozir sharhni faqat yozish mumkin — tahrirlash/o'chirish yo'q
(`src/api/reviews.ts` da faqat `getAll` va `create`). Bitta navbatga bir nechta sharh yozilishini backend
to'xtatmaydi (mijoz ilovasi eng oxirgisini ko'rsatadi) — backend'da `bookingId` bo'yicha bitta sharh cheklovi kerak.

---

# Backend'da kutilayotgan, frontend'da hali hech narsa qilinmagan

- **Mijozni o'chirish:** navbati bor mijoz o'chirilganda backend "Ma'lumotlar bazasi cheklovi buzildi"
  (foreign key) qaytaradi. Tavsiya: soft delete (o'chirish o'rniga `active=false`) yoki aniq xato kodi
  (`CUSTOMER_HAS_BOOKINGS`) — shunda frontend tushunarli xabar chiqaradi.
- **O'zgarishlar tarixi (audit):** kim qachon nimani qo'shgan/o'zgartirgan/o'chirgan — faqat backend
  yozishi mumkin (har xodimning alohida logini bilan). Tayyor bo'lsa — biznes uchun "Tarix" sahifasi.
- **Faqat o'qish rejimi:** `businessStore.isReadOnly` (`accessAllowed=false`) frontend'da faqat ayrim
  sahifalarda tugmalarni yashiradi (xizmatlar, xodimlar, mijozlar va b.). Navbatlarda faqat "yangi navbat"
  tugmasi yashiriladi (holat select'i va tahrir ochiq); Jadval va Ish soatlarida hali yo'q.
  Asosiy cheklovni backend qo'yishi shart — frontend faqat UI.
- **Mavjud bo'lmagan manzillar:** backend noma'lum route uchun `500` qaytaradi, `404` bo'lishi kerak.
