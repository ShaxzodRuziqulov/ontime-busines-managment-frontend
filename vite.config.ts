import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({mode}) => {
    const env = loadEnv(mode, process.cwd(), '')
    return {
        plugins: [vue(),
            VitePWA({
                registerType: 'autoUpdate',

                includeAssets: ['apple-touch-icon-180.png'],
                manifest: {
                    id: '/',
                    name: 'OnTime Biznes',
                    short_name: 'Biznes',
                    description: 'Biznes uchun ilova',

                    theme_color: '#2563eb',
                    background_color: '#f8fafc',

                    display: 'standalone',

                    start_url: '/',
                    scope: '/',

                    icons: [
                        {
                            src: '/ontime-app-192.png',
                            sizes: '192x192',
                            type: 'image/png',
                            purpose: 'any'
                        },
                        {
                            src: '/ontime-app-512.png',
                            sizes: '512x512',
                            type: 'image/png',
                            purpose: 'any'
                        },
                        {
                            src: '/ontime-maskable-192.png',
                            sizes: '192x192',
                            type: 'image/png',
                            purpose: 'maskable'
                        },
                        {
                            src: '/ontime-maskable-512.png',
                            sizes: '512x512',
                            type: 'image/png',
                            purpose: 'maskable'
                        }
                    ]
                },
                devOptions: {
                    enabled: false
                }
            })
        ],
        resolve: {
            alias: {
                '@': resolve(__dirname, 'src'),
            },
        },
        server: {
            port: 5174,
            proxy: {
                '/api': {
                    target: env.VITE_API_BASE_URL,
                    changeOrigin: true,
                },
                '/media': {
                    target: env.VITE_API_BASE_URL,
                    changeOrigin: true,
                },
                '/uploads': {
                    target: env.VITE_API_BASE_URL,
                    changeOrigin: true,
                },
            },
        },
        preview: {
            port: 5174,
        },
        build: {
            rollupOptions: {
                output: {
                    manualChunks(id) {
                        if (id.includes('node_modules')) {
                            if (id.includes('vue') || id.includes('pinia') || id.includes('vue-router')) {
                                return 'vendor-vue'
                            }
                            if (id.includes('axios')) {
                                return 'vendor-http'
                            }
                        }
                    },
                },
            },
        },
    }
})
