import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { createOtpMiddleware } from './server/otpMiddleware';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'lumiflix-otp-api',
        configureServer(server) {
          server.middlewares.use(createOtpMiddleware(env));
        },
        configurePreviewServer(server) {
          server.middlewares.use(createOtpMiddleware(env));
        },
      },
    ],
  };
});
