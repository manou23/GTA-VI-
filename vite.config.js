import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const page = (name) => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        home: page('./index.html'),
        guides: page('./guides.html'),
        discoveries: page('./discoveries.html'),
        forumTopic: page('./forum-topic.html'),
        forumCategory: page('./forum-category.html'),
        account: page('./account.html'),
        profile: page('./profile.html'),
        notifications: page('./notifications.html'),
        admin: page('./admin.html'),
        messages: page('./messages.html')
      }
    }
  },
  server: { host: '0.0.0.0' }
});
