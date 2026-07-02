// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build
export default defineConfig({
  site: 'https://friseursalon-image-pforzheim.netlify.app',
  vite: {
    plugins: [tailwindcss()],
  },
});
