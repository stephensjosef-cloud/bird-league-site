import birds from './birds.json';

// The bird box on /firstbird: type a few letters, pick a bird.

export type Bird = { name: string; points: number };

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’ʻ.]/g, '')
    .replace(/[^a-z]+/g, ' ')
    .replace(/grey/g, 'gray')
    .trim();

// What people call a bird when the list calls it something else.
const ALSO: Record<string, string> = {
  'Canada Goose': 'canadian goose',
  'Red Junglefowl': 'chicken rooster hen',
  'Indian Peafowl': 'peacock',
  'Rock Pigeon': 'city rock dove',
  'Mourning Dove': 'morning',
  Mallard: 'duck',
  'American Herring Gull': 'seagull',
  'Ring-billed Gull': 'seagull',
  'Western Gull': 'seagull',
  'Laughing Gull': 'seagull',
  'Canada Jay': 'gray jay whiskey jack',
  'Dark-eyed Junco': 'snowbird',
  'Turkey Vulture': 'buzzard',
  'Northern Cardinal': 'redbird',
  'Great Horned Owl': 'hoot',
  'Barred Owl': 'hoot',
  'House Sparrow': 'english',
  'American Crow': 'common',
  'Eurasian Collared-Dove': 'ringneck',
};

// The birds most people wake up to in January. They come first, in this order, or
// "sparrow" would offer eight sparrows nobody has at the feeder.
const EVERYDAY = [
  'American Crow', 'American Robin', 'House Sparrow', 'Song Sparrow', 'House Finch', 'Northern Cardinal', 'Blue Jay',
  'Black-capped Chickadee', 'Carolina Chickadee', 'Mountain Chickadee', 'Chestnut-backed Chickadee', 'Mourning Dove',
  'Rock Pigeon', 'European Starling', 'Canada Goose', 'Mallard', 'Dark-eyed Junco', 'Tufted Titmouse',
  'Oak Titmouse', 'Carolina Wren', "Bewick's Wren", 'Northern Mockingbird', 'White-throated Sparrow',
  'White-crowned Sparrow', 'Golden-crowned Sparrow', 'Common Raven', 'Fish Crow', "Steller's Jay",
  'California Scrub-Jay', "Woodhouse's Scrub-Jay", 'Canada Jay', 'Black-billed Magpie', 'Downy Woodpecker',
  'Hairy Woodpecker', 'Red-bellied Woodpecker', 'Pileated Woodpecker', 'Northern Flicker', 'Acorn Woodpecker',
  'White-breasted Nuthatch', 'Red-breasted Nuthatch', 'American Goldfinch', 'Lesser Goldfinch', 'Pine Siskin',
  'Great Horned Owl', 'Barred Owl', 'Eastern Screech-Owl', 'Western Screech-Owl', 'American Barn Owl', 'Snowy Owl', 'Red-tailed Hawk',
  'Red-shouldered Hawk', "Cooper's Hawk", 'Sharp-shinned Hawk', 'Bald Eagle', 'American Kestrel', 'Turkey Vulture',
  'Black Vulture', 'Wild Turkey', 'Ring-billed Gull', 'American Herring Gull', 'Western Gull', 'Laughing Gull',
  'Glaucous-winged Gull', 'California Gull', 'Red-winged Blackbird', "Brewer's Blackbird", 'Common Grackle',
  'Great-tailed Grackle', 'Boat-tailed Grackle', 'Brown-headed Cowbird', 'Eastern Bluebird', 'Western Bluebird',
  'Mountain Bluebird', 'Cedar Waxwing', 'Yellow-rumped Warbler', 'Pine Warbler', 'Ruby-crowned Kinglet',
  'Golden-crowned Kinglet', 'Spotted Towhee', 'Eastern Towhee', 'California Towhee', 'Hermit Thrush',
  'Varied Thrush', "Anna's Hummingbird", 'Ruby-throated Hummingbird', "Allen's Hummingbird", 'Wood Duck', 'American Black Duck', 'Eastern Phoebe', 'Black Phoebe', 'Killdeer', 'Great Blue Heron',
  'Great Egret', 'Snowy Egret', 'White Ibis', 'Brown Pelican', 'American Coot', 'Double-crested Cormorant',
  'Eurasian Collared-Dove', 'Belted Kingfisher', 'California Quail', "Gambel's Quail", 'Cactus Wren', 'Verdin',
  'Northern House Wren', 'Snow Goose', 'Cackling Goose', 'Trumpeter Swan', 'Mute Swan', 'Tundra Swan', 'Common Loon',
  'Bufflehead', 'Common Goldeneye', 'Hooded Merganser', 'Red Junglefowl', 'Common Myna', 'Zebra Dove',
  'Loggerhead Shrike', 'Savannah Sparrow', 'Chipping Sparrow', 'Fox Sparrow', 'American Tree Sparrow', 'Bushtit',
  'Brown Creeper', 'Common Redpoll', 'Evening Grosbeak', 'Pine Grosbeak', 'Brown Thrasher', 'California Thrasher',
  'Gray Catbird', 'Sandhill Crane', 'Osprey', 'Peregrine Falcon', 'Northern Harrier', 'Horned Lark',
  'Western Meadowlark', 'Eastern Meadowlark', 'Monk Parakeet',
];
const everyday = new Map(EVERYDAY.map((name, i) => [name, i - EVERYDAY.length]));

const LIST = (birds as [string, number, number][]).map(([name, points, code]) => ({
  name,
  points,
  // Then the ones seen here every year (code 1 and 2), then the rest.
  rank: everyday.get(name) ?? code * 10 + points,
  words: `${plain(name)} ${ALSO[name] ?? ''}`.trim().split(' '),
  // "bluejay" and "black bird" find Blue Jay and the blackbirds.
  run: plain(name).replace(/ /g, ''),
}));

const BY_NAME = new Map(LIST.map((b) => [b.name, b]));

export const pointsFor = (name: string): number | null => BY_NAME.get(name)?.points ?? null;

// Words that come before the bird in "some kind of owl".
const FILLER = new Set('a an the my our some kind of type sort maybe probably bird birds big little small i think it was saw heard'.split(' '));

const singular = (word: string): string => {
  if (word === 'geese') return 'goose';
  if (word.endsWith('ies')) return `${word.slice(0, -3)}y`;
  return word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;
};

/** Whether two words are one slip apart: a letter wrong, missing, extra or swapped. */
function oneSlip(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

type Listed = (typeof LIST)[number];
const starts = (b: Listed, word: string) => b.words.some((w) => w.startsWith(word) || w.startsWith(singular(word)));
const nearly = (b: Listed, word: string) =>
  starts(b, word) ||
  (word.length >= 4 &&
    b.words.some((w) => [word, singular(word)].some((t) => [-1, 0, 1].some((d) => oneSlip(t, w.slice(0, t.length + d))))));

/** Birds that fit what was typed, everyday birds first. A misspelling is tried only when nothing fits as it is. */
export function searchBirds(typed: string, max = 10): Bird[] {
  const said = plain(typed).split(' ').filter(Boolean);
  if (said.length === 0) return [];
  const run = singular(said.join(''));
  const named = said.filter((w) => !FILLER.has(w));
  const asked = named.length ? named : said;

  let found = LIST.filter((b) => asked.every((w) => starts(b, w)) || (run.length > 4 && b.run.includes(run)));
  if (found.length === 0 && named.length) found = LIST.filter((b) => asked.every((w) => nearly(b, w)));
  return found
    .sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name))
    .slice(0, max)
    .map(({ name, points }) => ({ name, points }));
}
