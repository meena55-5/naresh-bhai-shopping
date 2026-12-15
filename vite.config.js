import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages project-site path. Keep repository name as naresh-bhai-shopping.
export default defineConfig({
  plugins: [react()],
  base: '/naresh-bhai-shopping/'
});
