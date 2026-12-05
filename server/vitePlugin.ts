import type { Plugin } from 'vite';
import { createApiHandler, type ApiConfig } from './chatHandler.ts';

/** Mounts the /api routes on the Vite dev and preview servers so `npm run dev` is a single process. */
export function apiPlugin(config: ApiConfig): Plugin {
  const handler = createApiHandler(config);
  return {
    name: 'cv-studio-api',
    configureServer(server) {
      server.middlewares.use((req, res, next) => void handler(req, res, next));
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => void handler(req, res, next));
    },
  };
}
