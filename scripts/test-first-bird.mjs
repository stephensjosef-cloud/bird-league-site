// Checks the count behind /firstbird on a running copy of the site.
//
//   npm run cf:build && npx wrangler dev --host localhost    (then, in another terminal)
//   npm run test:firstbird
//   npm run test:firstbird -- https://bird-league-site.stephens-josef.workers.dev
//
// It adds birds, so it only runs against the practice count (localhost or the
// workers.dev address) and refuses the real one. It uses up this connection's
// 40 birds, so a second run within the hour can fail on a busy copy.

const site = process.argv[2] ?? 'http://localhost:8787';
const { hostname, origin } = new URL(site);
if (hostname !== 'localhost' && !hostname.endsWith('.workers.dev')) {
  console.error(`${hostname} is not a practice address. Nothing was sent.`);
  process.exit(1);
}

const API = `${origin}/api/first-bird`;
let failed = 0;
const check = (name, ok, detail = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` ${JSON.stringify(detail)}`}`);
};
const add = async (body, headers = {}) => {
  const answer = await fetch(API, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: answer.status, ...(await answer.json()) };
};

const page = await fetch(`${origin}/firstbird`);
check('the page loads', page.status === 200 && (await page.text()).includes('First Bird of'));
const typed = await fetch(`${origin}/FirstBird`, { redirect: 'manual' });
check('a capitalised address finds the page', typed.status === 308);
const calendar = await fetch(`${origin}/first-bird-2027.ics`);
check('the calendar file is a calendar file', (calendar.headers.get('content-type') ?? '').startsWith('text/calendar'));

const first = await add({ bird: 'House Finch', place: 'CA-097' });
check('a bird is added', first.ok === true, first);
const total = first.board?.total ?? 0;
const sonoma = first.here?.total ?? 0;
const second = await add({ bird: 'House Finch', place: 'CA-097' });
check('the total goes up by one', second.board?.total === total + 1, second);
check('its county goes up by one', second.here?.total === sonoma + 1 && second.here?.place === 'CA-097', second.here);
const unnamed = await add({ bird: 'Not named', place: 'ON-Toronto' });
check('an unnamed bird counts', unnamed.board?.total === total + 2, unnamed);
check('and stays out of the bird list', unnamed.ok && !unnamed.board.birds.some(([b]) => b === 'Not named'), unnamed);
check('a bird from elsewhere counts', (await add({ bird: 'Mallard', place: 'elsewhere' })).ok === true);

// Taking one back.
const wrong = await add({ bird: 'Snowy Owl', place: 'CA-097' });
const back = await add({ undo: wrong.undo });
check('a wrong bird is taken back', back.ok === true && back.board.total === wrong.board.total - 1, back);
check('only once, however often it is asked', (await add({ undo: wrong.undo })).board?.total === back.board.total);
const tap = `test-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const once = await add({ bird: 'Snowy Owl', place: 'CA-097', tap });
check('a tap sent twice is one bird', (await add({ bird: 'Snowy Owl', place: 'CA-097', tap })).board?.total === once.board?.total, once);
check('and not with a made-up pass', (await add({ undo: `${wrong.undo.split('.')[0]}.AAAA` })).error === 'bad');

for (const [name, body, headers, status] of [
  ['typed words are refused', { bird: 'something rude', place: 'CA-097' }, {}, 400],
  ['a made-up place is refused', { bird: 'House Finch', place: 'CA-999' }, {}, 400],
  ['a list instead of a bird is refused', { bird: ['House Finch'], place: 'CA' }, {}, 400],
  ['not JSON is refused', 'bird=House+Finch', {}, 400],
  ['a long message is refused', { bird: 'House Finch', place: 'CA', note: 'x'.repeat(5000) }, {}, 413],
  ['another site cannot add', { bird: 'House Finch', place: 'CA' }, { Origin: 'https://example.com' }, 403],
  ['a plain form post cannot add', { bird: 'House Finch', place: 'CA' }, { 'Content-Type': 'text/plain' }, 415],
]) {
  const answer = await add(body, headers);
  check(name, answer.status === status && answer.ok === false, answer);
}

const state = await (await fetch(`${API}?place=CA`)).json();
check('a state adds up its counties', state.total >= sonoma + 1, state);
check('an unknown place has no board', (await fetch(`${API}?place=nowhere`)).status === 400);

let stopped = 0;
for (let i = 0; i < 45 && !stopped; i++) {
  const answer = await add({ bird: 'House Sparrow', place: 'NY-061' });
  if (answer.error === 'too_many') stopped = i + 1;
}
check('one connection is stopped after 40 birds in an hour', stopped > 0, stopped);

console.log(failed ? `${failed} failed` : 'All passed');
process.exit(failed ? 1 : 0);
