// The Next.js server that `opennextjs-cloudflare build` writes. It has no types
// of its own and does not exist before a build.
declare module '*/.open-next/worker.js' {
  const site: { fetch(request: Request, env: unknown, ctx: unknown): Promise<Response> };
  export default site;
}
