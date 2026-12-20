import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // These win over server/.env, so tests never touch the development database.
    env: {
      NODE_ENV: 'test',
      MONGO_URI: process.env.TEST_MONGO_URI ?? 'mongodb://127.0.0.1:27017/incident-desk-test',
      JWT_SECRET: 'test-secret-that-is-at-least-32-characters',
      DEMO_MODE: 'false',
    },
    setupFiles: './tests/setup.js',
    // All files share one test database, so they run one after another.
    fileParallelism: false,
    hookTimeout: 20000,
  },
});
