// Makes lib/first-bird/map.json, places.json and birds.json for /firstbird
// (FIRST-BIRD-WEB-1). The three files are committed, so a build never runs this.
// Run it again only to change the map, the places or the bird list:
//
//   npm i --no-save us-atlas topojson-client d3-geo
//   node scripts/make-first-bird-data.mjs <ne_50m_admin_1_states_provinces.geojson> <bird_species.csv>
//
// Shapes: Natural Earth 1:50m (public domain). US counties: the Census Bureau's,
// through us-atlas. Canada has no unit most people can name between the province
// and the town, so it uses the nearest larger city from the list below.
// Birds: the app's own catalog (bird_species), names and points.

import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoCentroid, geoConicEqualArea, geoPath } from 'd3-geo';

const [, , shapesFile, birdsFile] = process.argv;
const atlas = createRequire(import.meta.url)('us-atlas/counties-10m.json');
const OUT = 'lib/first-bird';

// One frame, 1000 wide. Alaska and Hawaii sit at the bottom left, as on most US maps.
const WIDTH = 1000;
const HEIGHT = 960;
const main = geoConicEqualArea().parallels([29.5, 60]).rotate([97, 0]).center([0, 47]).scale(1115).translate([455, 490]);
const alaska = geoConicEqualArea().parallels([55, 65]).rotate([154, 0]).center([0, 62]).scale(430).translate([112, 800]);
const hawaii = geoConicEqualArea().parallels([19, 22]).rotate([157, 0]).center([0, 20.6]).scale(1100).translate([262, 905]);
const projectionFor = (code) => (code === 'AK' ? alaska : code === 'HI' ? hawaii : main);
const round = (n) => Math.round(n * 10) / 10;

const REGIONS = {
  AL: ['Alabama', '01'], AK: ['Alaska', '02'], AZ: ['Arizona', '04'], AR: ['Arkansas', '05'], CA: ['California', '06'],
  CO: ['Colorado', '08'], CT: ['Connecticut', '09'], DE: ['Delaware', '10'], DC: ['District of Columbia', '11'],
  FL: ['Florida', '12'], GA: ['Georgia', '13'], HI: ['Hawaii', '15'], ID: ['Idaho', '16'], IL: ['Illinois', '17'],
  IN: ['Indiana', '18'], IA: ['Iowa', '19'], KS: ['Kansas', '20'], KY: ['Kentucky', '21'], LA: ['Louisiana', '22'],
  ME: ['Maine', '23'], MD: ['Maryland', '24'], MA: ['Massachusetts', '25'], MI: ['Michigan', '26'],
  MN: ['Minnesota', '27'], MS: ['Mississippi', '28'], MO: ['Missouri', '29'], MT: ['Montana', '30'],
  NE: ['Nebraska', '31'], NV: ['Nevada', '32'], NH: ['New Hampshire', '33'], NJ: ['New Jersey', '34'],
  NM: ['New Mexico', '35'], NY: ['New York', '36'], NC: ['North Carolina', '37'], ND: ['North Dakota', '38'],
  OH: ['Ohio', '39'], OK: ['Oklahoma', '40'], OR: ['Oregon', '41'], PA: ['Pennsylvania', '42'],
  RI: ['Rhode Island', '44'], SC: ['South Carolina', '45'], SD: ['South Dakota', '46'], TN: ['Tennessee', '47'],
  TX: ['Texas', '48'], UT: ['Utah', '49'], VT: ['Vermont', '50'], VA: ['Virginia', '51'], WA: ['Washington', '53'],
  WV: ['West Virginia', '54'], WI: ['Wisconsin', '55'], WY: ['Wyoming', '56'],
  AB: ['Alberta'], BC: ['British Columbia'], MB: ['Manitoba'], NB: ['New Brunswick'],
  NL: ['Newfoundland and Labrador'], NS: ['Nova Scotia'], NT: ['Northwest Territories'], NU: ['Nunavut'],
  ON: ['Ontario'], PE: ['Prince Edward Island'], QC: ['Quebec'], SK: ['Saskatchewan'], YT: ['Yukon'],
};

// New York City's five counties go by the names people there use.
const BOROUGHS = { 36005: 'The Bronx', 36047: 'Brooklyn', 36061: 'Manhattan', 36081: 'Queens', 36085: 'Staten Island' };

const CITIES = {
  AB: { Calgary: [-114.07, 51.05], Edmonton: [-113.49, 53.54], 'Fort McMurray': [-111.38, 56.73], 'Grande Prairie': [-118.8, 55.17], Lethbridge: [-112.84, 49.69], 'Medicine Hat': [-110.68, 50.04], 'Red Deer': [-113.81, 52.27], Banff: [-115.57, 51.18] },
  BC: { Abbotsford: [-122.33, 49.05], Kamloops: [-120.33, 50.67], Kelowna: [-119.5, 49.89], Nanaimo: [-123.94, 49.17], Nelson: [-117.29, 49.49], 'Prince George': [-122.75, 53.92], 'Prince Rupert': [-130.32, 54.31], Vancouver: [-123.12, 49.28], Victoria: [-123.37, 48.43], Whistler: [-122.96, 50.12] },
  MB: { Brandon: [-99.95, 49.85], Churchill: [-94.17, 58.77], Dauphin: [-100.05, 51.15], Thompson: [-97.86, 55.74], Winnipeg: [-97.14, 49.9] },
  NB: { Bathurst: [-65.65, 47.62], Edmundston: [-68.33, 47.37], Fredericton: [-66.64, 45.96], Moncton: [-64.78, 46.09], 'Saint John': [-66.06, 45.27] },
  NL: { 'Corner Brook': [-57.95, 48.95], Gander: [-54.61, 48.96], 'Happy Valley-Goose Bay': [-60.33, 53.3], 'Labrador City': [-66.91, 52.94], "St. John's": [-52.71, 47.56] },
  NS: { Halifax: [-63.58, 44.65], Kentville: [-64.5, 45.08], Sydney: [-60.19, 46.14], Truro: [-63.28, 45.36], Yarmouth: [-66.12, 43.84] },
  NT: { 'Fort Smith': [-111.88, 60.0], 'Hay River': [-115.79, 60.82], Inuvik: [-133.72, 68.36], Yellowknife: [-114.37, 62.45] },
  NU: { 'Cambridge Bay': [-105.06, 69.12], Iqaluit: [-68.52, 63.75], 'Rankin Inlet': [-92.09, 62.81] },
  ON: { Barrie: [-79.69, 44.39], Guelph: [-80.25, 43.54], Hamilton: [-79.87, 43.26], Kingston: [-76.49, 44.23], Kitchener: [-80.49, 43.45], London: [-81.25, 42.98], 'North Bay': [-79.46, 46.31], Ottawa: [-75.7, 45.42], 'Owen Sound': [-80.94, 44.57], Peterborough: [-78.32, 44.31], Sarnia: [-82.41, 42.97], 'Sault Ste. Marie': [-84.33, 46.52], 'St. Catharines': [-79.24, 43.16], Sudbury: [-80.99, 46.49], 'Thunder Bay': [-89.25, 48.38], Timmins: [-81.33, 48.48], Toronto: [-79.38, 43.65], Windsor: [-83.04, 42.31] },
  PE: { Charlottetown: [-63.13, 46.24], Summerside: [-63.79, 46.39] },
  QC: { Gaspé: [-64.48, 48.83], Gatineau: [-75.7, 45.48], Montreal: [-73.57, 45.5], 'Quebec City': [-71.21, 46.81], Rimouski: [-68.52, 48.45], 'Rouyn-Noranda': [-79.02, 48.24], Saguenay: [-71.07, 48.43], 'Sept-Îles': [-66.38, 50.22], Sherbrooke: [-71.89, 45.4], 'Trois-Rivières': [-72.55, 46.35] },
  SK: { 'La Ronge': [-105.28, 55.1], 'Moose Jaw': [-105.53, 50.39], 'North Battleford': [-108.29, 52.78], 'Prince Albert': [-105.75, 53.2], Regina: [-104.62, 50.45], Saskatoon: [-106.67, 52.13], 'Swift Current': [-107.79, 50.29], Yorkton: [-102.46, 51.21] },
  YT: { 'Dawson City': [-139.43, 64.06], 'Watson Lake': [-128.71, 60.06], Whitehorse: [-135.05, 60.72] },
};

// ── Shapes ──────────────────────────────────────────────────────────────────
const byPostal = {};
for (const f of JSON.parse(readFileSync(shapesFile, 'utf8')).features) {
  if (f.properties.adm0_a3 === 'USA' || f.properties.adm0_a3 === 'CAN') byPostal[f.properties.postal] = f;
}

/** Drops specks and points closer together than a phone can show. The largest ring always stays, so DC does not vanish. */
function outline(shape, projection) {
  const d = geoPath(projection)(shape) ?? '';
  const rings = d
    .split('M')
    .slice(1)
    .map((part) => part.replace(/Z$/, '').split('L').map((p) => p.split(',').map(Number)))
    .map((points) => {
      const xs = points.map((p) => p[0]);
      const ys = points.map((p) => p[1]);
      return { points, size: Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)), bottom: Math.max(...ys) };
    })
    .sort((a, b) => b.size - a.size);
  return rings
    .filter((ring, i) => i === 0 || (ring.size >= 3.5 && ring.bottom > 0))
    .map(({ points, size }) => {
      const gap = Math.min(2.2, size / 12);
      const kept = [];
      for (const p of points) {
        const last = kept[kept.length - 1];
        if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) >= gap) kept.push(p);
      }
      return kept.map((p) => p.map(round));
    });
}

/** The rings as one SVG path, each point written as the step from the one before (a third smaller). */
function pathOf(rings) {
  return rings
    .map(([start, ...rest]) => {
      let [x, y] = start;
      const steps = rest.map((p) => {
        const step = `${round(p[0] - x)},${round(p[1] - y)}`;
        [x, y] = p;
        return step;
      });
      return `M${start}l${steps.join(' ')}z`;
    })
    .join('');
}

const map = { width: WIDTH, height: HEIGHT, regions: {} };
const places = {};
const counties = feature(atlas, atlas.objects.counties).features;

for (const [code, [name, fips]] of Object.entries(REGIONS)) {
  const projection = projectionFor(code);
  const shape = byPostal[code];
  if (!shape) throw new Error(`no shape for ${code}`);
  const rings = outline(shape, projection);
  const xy = (ll) => projection(ll).map(round);
  let list;
  if (fips) {
    const inState = counties.filter((c) => c.id.slice(0, 2) === fips);
    const names = inState.map((c) => c.properties.name);
    list = inState.map((c) => {
      let n = BOROUGHS[c.id] ?? c.properties.name;
      const twice = names.filter((x) => x === n).length > 1;
      if (twice && Number(c.id.slice(2)) >= 510) n = `${n} City`;
      return [c.id.slice(2), n, ...xy(geoCentroid(c))];
    });
  } else {
    list = Object.entries(CITIES[code]).map(([n, ll]) => [n, n, ...xy(ll)]);
  }
  list.sort((a, b) => a[1].localeCompare(b[1], 'en'));
  const nums = rings.flat();
  const xs = nums.map((p) => p[0]).concat(list.map((p) => p[2]));
  const ys = nums.map((p) => p[1]).concat(list.map((p) => p[3]));
  map.regions[code] = { d: pathOf(rings), box: [Math.min(...xs), Math.max(0, Math.min(...ys)), Math.max(...xs), Math.max(...ys)].map(round) };
  const mid = [list.reduce((s, p) => s + p[2], 0) / list.length, list.reduce((s, p) => s + p[3], 0) / list.length].map(round);
  places[code] = { name, us: Boolean(fips), mid, list };
}

// ── Birds ───────────────────────────────────────────────────────────────────
function csvRows(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const [head, ...rows] = csvRows(readFileSync(birdsFile, 'utf8'));
const col = (n) => head.indexOf(n);
const birds = rows
  .filter((r) => r.length === head.length && r[col('name')])
  .map((r) => [r[col('name')], Number(r[col('points')]), Number(r[col('aba_code')]) || 9])
  // Code 6 cannot be found in the wild any more: Ivory-billed Woodpecker, Eskimo Curlew, 'Alala.
  .filter(([, , code]) => code !== 6)
  .sort((a, b) => a[0].localeCompare(b[0], 'en'));

writeFileSync(`${OUT}/map.json`, JSON.stringify(map));
writeFileSync(`${OUT}/places.json`, JSON.stringify(places));
writeFileSync(`${OUT}/birds.json`, JSON.stringify(birds));
console.log(`${Object.keys(places).length} regions, ${Object.values(places).reduce((s, p) => s + p.list.length, 0)} places, ${birds.length} birds`);
