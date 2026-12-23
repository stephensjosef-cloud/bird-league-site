// The front door of birdleague.app on Cloudflare.
//
// Cloudflare looks for a ready-made file first (.open-next/assets), and this
// Worker only runs when there is none. The home page, /daily, /merch, /privacy,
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

// How many servers share the preview pictures.
const PICTURE_SERVERS = 4;

/**
 * Which server answers a path. An object does one thing at a time and a picture
 * takes about a second, so pictures have servers of their own: a rush of shared
 * links never holds up the invite pages. The same picture always goes to the
 * same server.
 */
function serverFor(pathname: string): string {
  if (!pathname.endsWith('/opengraph-image')) return 'site';
  let sum = 0;
  for (const char of pathname) sum = (sum * 31 + char.charCodeAt(0)) % 9973;
  return `picture-${sum % PICTURE_SERVERS}`;
}

async function answerFor(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const { pathname } = url;

  if (pathname === '/.well-known/apple-app-site-association') {
    return appleAppSiteAssociation();
  }

  // Phones like to capitalise a typed address: /Join/CODE goes to /join/CODE.
  const page = pathname.split('/')[1];
  if (page !== page.toLowerCase()) {
    url.pathname = `/${page.toLowerCase()}${pathname.slice(page.length + 1)}`;
    return Response.redirect(url.href, 308);
  }

  return env.SITE.get(env.SITE.idFromName(serverFor(pathname))).fetch(request);
}

const worker: ExportedHandler<Env> = {
  async fetch(request, env) {
    const { hostname } = new URL(request.url);
    const response = await answerFor(request, env);
    const answer = new Response(response.body, response);
    answer.headers.set('Strict-Transport-Security', 'max-age=63072000');
    // The test address stays out of search results.
    if (hostname.endsWith('.workers.dev')) answer.headers.set('X-Robots-Tag', 'noindex');
    return answer;
  },
};

export default worker;
