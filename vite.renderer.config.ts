import path from 'path'
import { defineConfig } from 'vite'

// https://vitejs.dev/config
export default defineConfig(async () => {
  const react = await import('@vitejs/plugin-react')
  const isDev = process.env.MAIN_WINDOW_VITE_DEV_SERVER_URL || process.env.VITE_DEV_SERVER_URL

  return {
    // Use relative paths in production so assets resolve when loaded via file://
    base: isDev ? '/' : './',
    plugins: [react.default()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
