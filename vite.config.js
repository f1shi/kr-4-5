import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const entry = name => fileURLToPath(new URL(name, import.meta.url));
export default defineConfig({
  base: './',
  server: { host: '127.0.0.1' },
  build: {
    rollupOptions: {
      input: {
        index: entry('index.html'),
        catalog: entry('catalog.html'),
        product: entry('product.html'),
        order: entry('order.html'),
        contacts: entry('contacts.html'),
        about: entry('about.html'),
      },
    },
  },
});
