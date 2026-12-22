// The shirts on birdleague.app/merch (MERCH-1, MERCH-2).
//
// This list is chosen by hand and is the page's G-rated promise: a shirt joins
// only after someone has looked at its art, its name and its product page.
// Never fill it from the store automatically. Prices, sizes, colours and stock
// are read live from the shop (lib/merch-shop.ts), so none are typed here.

export type MerchItem = {
  /** The product's handle at chucklefits.com. */
  handle: string;
  /** public/merch/<photo>.jpg, the photo shown first. */
  photo: string;
  /** The colour in that photo, chosen when the page opens. */
  color: string;
  name: string;
  garment: string;
  /** What the art shows. Read aloud after the shirt's name. */
  art: string;
  colorLabel?: string;
};

export const MERCH: MerchItem[] = [
  {
    handle: 'owl-obsessed-heavyweight-tee',
    photo: 'owl-obsessed',
    color: 'Black',
    name: 'Owl Obsessed',
    garment: 'Heavyweight tee, oversized fit',
    art: 'five owls between the words Owl Obsessed',
  },
  {
    handle: 'northern-shovelers-heavyweight-tee',
    photo: 'northern-shovelers',
    color: 'Black',
    name: 'Northern Shovelers',
    garment: 'Heavyweight tee, oversized fit',
    art: 'a ring of ducks under Northern Shovelers in heavy metal lettering',
  },
  {
    handle: 'ornithology-heavyweight-tee',
    photo: 'ornithology',
    color: 'Black',
    name: 'Ornithology',
    garment: 'Heavyweight tee, oversized fit',
    art: 'three robed figures with bird heads under the word Ornithology',
  },
  {
    handle: 'i-hold-a-grudge-womens-t-shirt',
    photo: 'i-hold-a-grudge',
    color: 'White',
    name: 'I Hold a Grudge',
    garment: "Women's tee",
    art: 'a crow on a branch and the words I hold a grudge',
  },
  {
    handle: 'bird-watchin-buddies-unisex-classic-tee',
    photo: 'bird-watchin-buddies',
    color: 'White',
    name: 'Bird Watchin Buddies',
    garment: 'Unisex tee',
    art: 'two small birds in a red circle and the words Bird Watchin Buddies',
  },
  {
    handle: 'thats-coo-womens-baby-tee',
    photo: 'thats-coo-baby-tee',
    color: 'White/Black',
    name: "That's Coo",
    garment: "Women's baby tee, fitted",
    art: "a pigeon on a city street and the words that's coo",
    colorLabel: 'Sleeves',
  },
];
