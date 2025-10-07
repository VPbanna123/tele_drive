import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '127.0.0.1',  // or '0.0.0.0' to expose to network
    port: 5173,
    open: true  // This will automatically open browser
  }
})
