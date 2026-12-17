import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages sirve el sitio en https://<usuario>.github.io/AppPelis/
  base: '/AppPelis/',
  plugins: [react()],
})
