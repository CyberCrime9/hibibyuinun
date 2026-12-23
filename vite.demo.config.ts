import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    svgr({
      svgrOptions: {
        icon: true,
        exportType: 'named',
        namedExport: 'ReactComponent',
      },
    }),
  ],
  resolve: {
    alias: {
      // Redirect all imports of real auth + api to demo versions
      '@/contexts/AuthContext': path.resolve(__dirname, './src/demo/DemoAuthContext'),
      '@/services/api':         path.resolve(__dirname, './src/demo/demoApi'),
      '@':                      path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist-demo',
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(__dirname, 'index.demo.html'),
    },
  },
});
