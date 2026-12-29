import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
    const env = loadEnv(mode, '.', '');
    // Without the server's address every class page says "Couldn't load this class"
    // (released by mistake on 2026-12-28), so such a build must not finish.
    if (command === 'build' && !/^https?:\/\//.test(env.VITE_API_BASE_URL || '')) {
      throw new Error('VITE_API_BASE_URL is missing. Build with VITE_API_BASE_URL=https://<server> npm run build');
    }
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
