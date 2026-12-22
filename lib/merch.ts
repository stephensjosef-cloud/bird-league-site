// The shirts on birdleague.app/merch (MERCH-1).
//
// This list is chosen by hand and is the page's G-rated promise: a shirt joins only after someone has looked at
// its art, its name and its ChuckleFits product page. Never fill it from the
// store automatically.
//
// Prices are the smallest size's, copied from the store on 2026-12-22. When a
// price, colour or size changes at chucklefits.com, change it here too.

/**
 * The one store address this site links to. Never the ChuckleFits homepage or
 * any other collection (08-decisions.md, 2026-08-27: two web properties). The
 * utm tags let Shopify count visits and orders that came from here.
 */
const COLLECTION_URL = 'https://chucklefits.com/collections/bird-league';

export function merchStoreUrl(content: string): string {
  return `${COLLECTION_URL}?utm_source=birdleague&utm_medium=merch&utm_content=${encodeURIComponent(content)}`;
}

export type MerchItem = {
  id: string;
  name: string;
  garment: string;
  detail: string;
  /** Whole dollars. */
  price: number;
  /** True when larger sizes cost more. */
  from: boolean;
  alt: string;
};

export const MERCH: MerchItem[] = [
  {
    id: 'owl-obsessed',
    name: 'Owl Obsessed',
    garment: 'Heavyweight tee',
    detail: 'Bordeaux or black, XS to 4XL',
    price: 34,
    from: true,
    alt: 'Black tee with a group of owls between the words Owl Obsessed',
  },
  {
    id: 'northern-shovelers',
    name: 'Northern Shovelers',
    garment: 'Heavyweight tee',
    detail: 'Navy or black, XS to 4XL',
    price: 34,
    from: true,
    alt: 'Black tee with a ring of ducks under Northern Shovelers in heavy metal lettering',
  },
  {
    id: 'ornithology',
    name: 'Ornithology',
    garment: 'Heavyweight tee',
    detail: 'Black, XS to 4XL',
    price: 34,
    from: true,
    alt: 'Black tee with three robed figures with bird heads under the word Ornithology',
  },
  {
    id: 'i-hold-a-grudge',
    name: 'I Hold a Grudge',
    garment: "Women's tee",
    detail: 'Four colors, S to XL',
    price: 30,
    from: false,
    alt: "White women's tee with a crow on a branch and the words I hold a grudge",
  },
  {
    id: 'bird-watchin-buddies',
    name: 'Bird Watchin Buddies',
    garment: 'Unisex tee',
    detail: 'White, S to 5XL',
    price: 28,
    from: true,
    alt: 'White tee with two small birds in a red circle and the words Bird Watchin Buddies',
  },
  {
    id: 'thats-coo-sweatshirt',
    name: "That's Coo",
    garment: 'Heavyweight sweatshirt',
    detail: 'White',
    price: 42,
    from: false,
    alt: "White sweatshirt with a pigeon on a city street and the words that's coo",
  },
  {
    id: 'thats-coo-baby-tee',
    name: "That's Coo",
    garment: "Women's baby tee",
    detail: 'Six sleeve colors, S to 2XL',
    price: 32,
    from: true,
    alt: "White baby tee with black sleeves, a pigeon and the words that's coo",
  },
];
