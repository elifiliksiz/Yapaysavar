
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/api/n8n': {
                target: 'https://n8n.ifelif.org',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api\/n8n/, ''),
                secure: true,
                timeout: 120000, // 2 dakika timeout (AI işlemleri uzun sürebilir)
                proxyTimeout: 120000,
                headers: {
                    'Connection': 'keep-alive'
                }
            }
        }
    }
})
