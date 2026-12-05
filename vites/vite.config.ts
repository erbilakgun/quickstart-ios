import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build:local` → tüm uygulama tek bir HTML dosyasına gömülür;
// dosyaya çift tıklayarak (file://) sunucusuz açılabilir.
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'offline' ? [viteSingleFile()] : [])],
  base: './',
  build: mode === 'offline' ? { outDir: 'dist-local', emptyOutDir: true } : {},
}));
