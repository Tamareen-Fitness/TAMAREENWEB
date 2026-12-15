import { fileURLToPath } from 'node:url';

export default {
  plugins: {
    // Explicit path so the right config is used whatever folder Vite is started from.
    tailwindcss: { config: fileURLToPath(new URL('./tailwind.config.js', import.meta.url)) },
    autoprefixer: {},
  },
};
