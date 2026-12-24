import { ref } from 'vue'

// Fon (yorug'/tungi) — header va pastki menyu bitta holatni ishlatadi.
// Boshlang'ich qiymatni main.ts sahifa chizilishidan oldin <html class="dark"> orqali qo'yadi.
const STORAGE_KEY = 'ontime-theme'
const darkMode = ref(document.documentElement.classList.contains('dark'))

function setDarkMode(isDark: boolean) {
  darkMode.value = isDark
  document.documentElement.classList.toggle('dark', isDark)
  localStorage.setItem(STORAGE_KEY, isDark ? 'dark' : 'light')
}

export function useTheme() {
  return {
    darkMode,
    setDarkMode,
    toggleTheme: () => setDarkMode(!darkMode.value),
  }
}
