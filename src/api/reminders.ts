import apiClient from './client'

// SMS eslatma API — backend tayyor bo'lgach shu yerda ulanadi.
// Diqqat: endpoint manzili hali backend bilan kelishilmagan (taxminiy).
// SMS_REMINDERS_ENABLED=false bo'lsa bu funksiya umuman chaqirilmaydi.
export const remindersApi = {
  sendSms: (bookingId: string) => apiClient.post(`/bookings/${bookingId}/reminders/sms`),
}
