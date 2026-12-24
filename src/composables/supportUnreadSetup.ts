import { onBeforeUnmount, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { supportApi } from '@/api/support'
import { SUPPORT_UNREAD_API_ENABLED } from '@/config/features'
import { startSupportUnread, stopSupportUnread } from './useSupportUnread'

/**
 * Kirgan foydalanuvchi uchun Support/Yordam belgisini ishga tushiradi (AppLayout'da bir marta chaqiriladi).
 * Admin — foydalanuvchilardan kelgan xabarlarni, biznes egasi/xodim — operator javoblarini kuzatadi.
 */
export function useSupportUnreadForCurrentUser() {
  const authStore = useAuthStore()

  watch(
    () => [authStore.user?.userId, authStore.isAdmin] as const,
    ([userId, isAdmin]) => {
      if (!userId) return stopSupportUnread()
      const useApi = SUPPORT_UNREAD_API_ENABLED
      startSupportUnread(
        isAdmin
          ? {
              storageKey: `ontime-support-seen:admin:${userId}`,
              incoming: 'USER',
              fallbackStatus: 'NEW',
              fetchTickets: async () => (await supportApi.adminList({})).data.content,
              fetchUnreadCount: useApi ? async () => (await supportApi.adminUnreadCount()).data.count : undefined,
              markRead: useApi ? (id) => supportApi.adminMarkRead(id) : undefined,
            }
          : {
              storageKey: `ontime-support-seen:user:${userId}`,
              incoming: 'OPERATOR',
              fallbackStatus: 'WAITING_USER',
              fetchTickets: async () => (await supportApi.mine()).data.content,
              fetchUnreadCount: useApi ? async () => (await supportApi.unreadCount()).data.count : undefined,
              markRead: useApi ? (id) => supportApi.markRead(id) : undefined,
            },
      )
    },
    { immediate: true },
  )

  onBeforeUnmount(stopSupportUnread)
}
