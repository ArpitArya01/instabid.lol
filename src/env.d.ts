type Runtime = import("@astrojs/cloudflare").Runtime<Env>;

declare namespace App {
  interface Locals extends Runtime {
    // Access D1 via Astro.locals.runtime.env.DB
  }
}

interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
}
