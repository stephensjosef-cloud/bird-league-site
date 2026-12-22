// Talks to the shirt shop from the visitor's browser: live prices and stock,
// then a cart that opens on Shopify's checkout (MERCH-2, Josef 2026-12-21).
//
// This is Shopify's public Storefront API, which needs no key for products and
// carts. The visitor goes straight to checkout and never through a store page;
// that is this site's one exception to "link only to /collections/bird-league".

const SHOP_HOST = 'chucklefits.com';
const API = `https://${SHOP_HOST}/api/2026-10/graphql.json`;

export type Variant = {
  id: string;
  available: boolean;
  price: number;
  image: string | null;
  size: string;
  color: string | null;
};

const SIZES = ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];
export const bySize = (a: string, b: string) => SIZES.indexOf(a) - SIZES.indexOf(b);

async function call<T>(query: string, variables: object): Promise<T> {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`shop answered ${res.status}`);
  const json = await res.json();
  if (json.errors || !json.data) throw new Error('shop refused the request');
  return json.data as T;
}

type VariantNode = {
  id: string;
  availableForSale: boolean;
  price: { amount: string };
  image: { url: string } | null;
  selectedOptions: { name: string; value: string }[];
};

/** Every variant of the given products, by handle. A product that is gone is left out. */
export async function loadShirts(handles: string[]): Promise<Record<string, Variant[]>> {
  const fields =
    '{ variants(first: 100) { nodes { id availableForSale price { amount } image { url(transform: { maxWidth: 900 }) } selectedOptions { name value } } } }';
  const params = handles.map((_, i) => `$h${i}: String!`).join(', ');
  const parts = handles.map((_, i) => `p${i}: product(handle: $h${i}) ${fields}`).join('\n');
  const data = await call<Record<string, { variants: { nodes: VariantNode[] } } | null>>(
    `query Shirts(${params}) { ${parts} }`,
    Object.fromEntries(handles.map((h, i) => [`h${i}`, h])),
  );
  const out: Record<string, Variant[]> = {};
  handles.forEach((handle, i) => {
    const product = data[`p${i}`];
    if (!product) return;
    const option = (v: VariantNode, name: string) => v.selectedOptions.find((o) => o.name === name)?.value;
    out[handle] = product.variants.nodes.flatMap((v) => {
      const size = option(v, 'Size');
      if (!size) return [];
      return [
        {
          id: v.id,
          available: v.availableForSale,
          price: Number(v.price.amount),
          image: v.image?.url ?? null,
          size,
          color: option(v, 'Color') ?? null,
        },
      ];
    });
  });
  return out;
}

/** Makes a cart and returns its checkout address, or null when the shop could not fill it exactly. */
export async function checkoutUrl(lines: { id: string; quantity: number }[]): Promise<string | null> {
  const data = await call<{
    cartCreate: {
      cart: { checkoutUrl: string; totalQuantity: number } | null;
      userErrors: unknown[];
      warnings: unknown[];
    };
  }>(
    'mutation Buy($input: CartInput!) { cartCreate(input: $input) { cart { checkoutUrl totalQuantity } userErrors { message } warnings { message } } }',
    {
      input: {
        lines: lines.map((l) => ({ merchandiseId: l.id, quantity: l.quantity })),
        // Shows on the order in Shopify, so orders from this page can be counted.
        attributes: [{ key: 'Came from', value: 'birdleague.app' }],
      },
    },
  );
  const { cart, userErrors, warnings } = data.cartCreate;
  const wanted = lines.reduce((n, l) => n + l.quantity, 0);
  if (!cart || userErrors.length || warnings.length || cart.totalQuantity !== wanted) return null;
  const url = new URL(cart.checkoutUrl);
  return url.protocol === 'https:' && url.hostname === SHOP_HOST ? url.href : null;
}
