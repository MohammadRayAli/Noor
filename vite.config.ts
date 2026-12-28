import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the built app load from file:// (Electron) and from Capacitor's WebView.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true, // allow the sandbox preview host
  },
  build: { outDir: 'dist' },
  test: { environment: 'node' },
});
