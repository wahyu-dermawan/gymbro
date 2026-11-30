import { createApiApp, type ApiBindings } from './app.ts';

interface AssetsBinding {
  fetch(request: Request): Promise<Response>;
}

interface WorkerEnv extends ApiBindings {
  ASSETS?: AssetsBinding;
}

const app = createApiApp();

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: unknown): Promise<Response> {
    const url = new URL(request.url);
    const isWorkerRoute =
      url.pathname.startsWith('/api/') ||
      url.pathname === '/' ||
      url.pathname === '/calculator' ||
      url.pathname.startsWith('/calculator/');

    if (isWorkerRoute) {
      return app.fetch(request, env, ctx as never);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return app.fetch(request, env, ctx as never);
  },
};
