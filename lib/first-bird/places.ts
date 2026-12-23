import places from './places.json';
import { ELSEWHERE } from './rules';

type Region = { name: string; us: boolean; mid: number[]; list: [string, string, number, number][] };
const REGIONS = places as unknown as Record<string, Region>;

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);
const options = (us: boolean) =>
  Object.entries(REGIONS)
    .filter(([, r]) => r.us === us)
    .map(([code, r]) => ({ code, name: r.name }))
    .sort(byName);

export const STATES = options(true);
export const PROVINCES = options(false);

export const regionOf = (place: string): string => place.split('-')[0];
export const regionName = (code: string): string => REGIONS[code]?.name ?? '';
export const isCanadian = (code: string): boolean => REGIONS[code]?.us === false;

const BOROUGHS = new Set(['Brooklyn', 'Manhattan', 'Queens', 'Staten Island', 'The Bronx']);

/** "Sonoma" to "Sonoma County". Not for cities that are their own county (ids 510 and up), Alaska, DC or New York City. */
function countyName(region: string, id: string, name: string): string {
  const bare = !REGIONS[region].us || region === 'AK' || region === 'DC' || Number(id) >= 510;
  if (bare || (region === 'NY' && BOROUGHS.has(name))) return name;
  return `${name} ${region === 'LA' ? 'Parish' : 'County'}`;
}

/** The second menu: counties in a state, larger cities in a province. */
export const localPlaces = (region: string): { id: string; name: string }[] =>
  (REGIONS[region]?.list ?? []).map(([id, name]) => ({ id: `${region}-${id}`, name }));

/** 'CA-097' is "Sonoma County", 'CA' is "California". */
export function shortName(place: string): string {
  if (place === ELSEWHERE) return 'Somewhere else';
  const region = regionOf(place);
  const local = REGIONS[region]?.list.find(([id]) => `${region}-${id}` === place);
  return local ? countyName(region, local[0], local[1]) : regionName(region);
}

/** "Sonoma County, California". */
export function fullName(place: string): string {
  const short = shortName(place);
  const region = regionName(regionOf(place));
  return place === ELSEWHERE || short === region ? short : `${short}, ${region}`;
}

export const isKnownPlace = (place: string): boolean => spotOf(place) !== null;

/** Where a place's light goes on the map (lib/first-bird/map.json's frame). */
export function spotOf(place: string): [number, number] | null {
  const region = regionOf(place);
  if (!Object.hasOwn(REGIONS, region)) return null;
  const r = REGIONS[region];
  if (place === region) return [r.mid[0], r.mid[1]];
  const local = r.list.find(([id]) => `${region}-${id}` === place);
  return local ? [local[2], local[3]] : null;
}
