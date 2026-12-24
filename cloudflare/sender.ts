/**
 * One home or phone. A phone's IPv6 address changes within the first four groups' network.
 * One customer can hold every network under the first three, so a stricter count uses those.
 */
export function senderOf(request: Request, groups = 4): string {
  const ip = request.headers.get('cf-connecting-ip') ?? '';
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.split('::');
  const left = head.split(':').filter(Boolean);
  const right = tail.split(':').filter(Boolean);
  const gap = ip.includes('::') ? Array(Math.max(0, 8 - left.length - right.length)).fill('0') : [];
  return [...left, ...gap, ...right].slice(0, groups).join(':');
}
