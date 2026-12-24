// The shirts on birdleague.app/merch (MERCH-1, MERCH-2, MERCH-3).
//
// This list is chosen by hand and is the page's G-rated promise: a shirt joins
// only after someone has looked at its art, its name and its product page.
// Never fill it from the store automatically. Prices, sizes, colours and stock
// are read live from the shop (lib/merch-shop.ts), so none are typed here.

export type SizeRow = { size: string; chest: string; width: string; length: string };

export type MerchItem = {
  /** The product's handle at chucklefits.com. */
  handle: string;
  name: string;
  garment: string;
  /** What the art shows. Read aloud after the shirt's name. */
  art: string;
  /**
   * The shop's name for each colour, and its two pictures in public/merch:
   * <photo>-close.jpg and <photo>-whole.jpg. The first colour is the one shown
   * when the page opens. Keep it the same as in app/merch/opengraph-image.jpg,
   * so the page opens on the shirts people saw in the link.
   */
  photos: Record<string, string>;
};

/** All three shirts are this tee: District DT6065. A shirt on another blank needs a chart of its own. */
const HEAVY_TEE = 'Heavyweight tee, oversized fit';

/**
 * District's own numbers for the DT6065, in inches. Chest is the wearer's.
 * Width is the shirt laid flat, an inch below the armhole. Length is down the back.
 * https://www.sanmar.com/p/60673/specSheetMeasurements (read 2026-12-23)
 */
export const SIZE_CHART: SizeRow[] = [
  { size: 'XS', chest: '32 to 34', width: '19¼', length: '27' },
  { size: 'S', chest: '35 to 37', width: '20¾', length: '28' },
  { size: 'M', chest: '38 to 40', width: '22¼', length: '29' },
  { size: 'L', chest: '41 to 43', width: '23¾', length: '30' },
  { size: 'XL', chest: '44 to 46', width: '25¼', length: '31' },
  { size: '2XL', chest: '47 to 49', width: '26¾', length: '32' },
  { size: '3XL', chest: '50 to 53', width: '28¾', length: '32½' },
  { size: '4XL', chest: '54 to 57', width: '30¾', length: '33' },
];

export const MERCH: MerchItem[] = [
  {
    handle: 'owl-obsessed-heavyweight-tee',
    name: 'Owl Obsessed',
    garment: HEAVY_TEE,
    art: 'five owls between the words Owl Obsessed',
    photos: { Bordeaux: 'owl-obsessed-bordeaux', Black: 'owl-obsessed-black' },
  },
  {
    handle: 'northern-shovelers-heavyweight-tee',
    name: 'Northern Shovelers',
    garment: HEAVY_TEE,
    art: 'a ring of ducks under Northern Shovelers in heavy metal lettering',
    photos: { Black: 'northern-shovelers-black', 'Navy Blue': 'northern-shovelers-navy' },
  },
  {
    handle: 'ornithology-heavyweight-tee',
    name: 'Ornithology',
    garment: HEAVY_TEE,
    art: 'three robed figures with bird heads under the word Ornithology',
    photos: { Black: 'ornithology-black' },
  },
];
