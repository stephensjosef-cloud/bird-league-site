// The front door of birdleague.app on Cloudflare.
//
// Cloudflare looks for a ready-made file first (.open-next/assets), and this
// Worker only runs when there is none. The home page, /merch, /privacy,
// /support, /terms and /pecking-order are ready-made (scripts/cloudflare-assets.mjs),
// so they never reach this code and cannot be slowed or stopped by it.
//
// What does reach it: duel, league and clan links, their preview pictures,
// /export, /league and unknown addresses. Those run the same Next.js server as
// always, inside a Durable Object. The reason is the free plan's limits: a plain
// Worker request gets 10 ms of processor time and drawing one preview picture
// takes far more, while a Durable Object request gets 30 seconds.
// https://developers.cloudflare.com/durable-objects/platform/limits/

import { DurableObject } from 'cloudflare:workers';
// The app association file is answered here, not in the Durable Object. Apple
// has to be able to read it for invite links to open the app, so it gets the
// shortest path there is. Same code as the Next.js route.
import { GET as appleAppSiteAssociation } from '../app/.well-known/apple-app-site-association/route';

interface Env {
  SITE: DurableObjectNamespace<SiteServer>;
}

export class SiteServer extends DurableObject<Env> {
  async fetch(request: Request): Promise<Response> {
    // Loaded on the first request, so the front door itself starts fast.
    const { default: site } = await import('../.open-next/worker.js');
    return site.fetch(request, this.env, this.ctx);
  }
}

const worker: ExportedHandler<Env> = {
  async fetch(request, env) {
    const { hostname, pathname } = new URL(request.url);

    if (pathname === '/.well-known/apple-app-site-association') {
      return appleAppSiteAssociation();
    }

    // One object for the whole site: even awake all day it stays inside the
    // free plan's daily allowance, which two or more might not.
    const response = await env.SITE.get(env.SITE.idFromName('site')).fetch(request);
    if (!hostname.endsWith('.workers.dev')) return response;

    // The test address stays out of search results.
    const unlisted = new Response(response.body, response);
    unlisted.headers.set('X-Robots-Tag', 'noindex');
    return unlisted;
  },
};

export default worker;
