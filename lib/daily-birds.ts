// The birds in the daily puzzle, one a day in this order, starting over after the last.
//
// The paintings are John James Audubon's, from the small-size "The Birds of
// America", the edition printed and coloured by J. T. Bowen in Philadelphia.
// The scans are the Biodiversity Heritage Library's, from the Smithsonian
// Libraries' 1871 copy, marked "Not in copyright". The yellowed paper was
// lightened and the printed figure numbers taken out.
//
// Painting 1 is public/daily/01.webp, with its small copy 01-s.webp. Files are
// numbered so an address never gives the bird away.
//
// Add birds only at the END. A bird's place in this list is its day and its file.
// Facts come from allaboutbirds.org.

/** A square part of the painting. All three are fractions of its side; x and y are the top left. */
export type Box = { x: number; y: number; w: number };

export type DailyBird = {
  id: string;
  name: string;
  /** What it has in common with other birds. Picks the wrong names offered beside it. */
  like: string;
  closeUp: Box;
  /** What the close-up was, read after the answer: "The first look was ..." */
  mark: string;
  /** The close-up in words for a screen reader, before the answer. */
  seen: string;
};

export const BIRDS: DailyBird[] = [
  {
    id: 'gray-owl', name: 'Great Gray Owl', like: 'owl raptor brown',
    closeUp: { x: 0.038, y: 0.145, w: 0.250 },
    mark: 'its big round face, with fine gray and brown rings around yellow eyes.',
    seen: 'dark rings around two yellow eyes',
  },
  {
    id: 'goldfinch', name: 'American Goldfinch', like: 'yellow black-white songbird',
    closeUp: { x: 0.394, y: 0.260, w: 0.242 },
    mark: 'the black and white wing against a male’s bright yellow back.',
    seen: 'bright yellow beside a black and white wing',
  },
  {
    id: 'loon', name: 'Common Loon', like: 'water black-white',
    closeUp: { x: 0.576, y: 0.447, w: 0.217 },
    mark: 'the black and white checkered back it wears in summer.',
    seen: 'rows of white checks on black',
  },
  {
    id: 'kestrel', name: 'American Kestrel', like: 'raptor brown orange',
    closeUp: { x: 0.405, y: 0.254, w: 0.293 },
    mark: 'its rusty red tail, with a black band near the tip.',
    seen: 'rusty feathers with black near the tips',
  },
  {
    id: 'painted-bunting', name: 'Painted Bunting', like: 'red blue green songbird',
    closeUp: { x: 0.469, y: 0.548, w: 0.212 },
    mark: 'a male’s blue head, yellow-green back and red belly, side by side.',
    seen: 'dark blue, yellow-green and pinkish red, side by side',
  },
  {
    id: 'mallard', name: 'Mallard', like: 'water duck green',
    closeUp: { x: 0.309, y: 0.330, w: 0.213 },
    mark: 'the white ring under a male’s green head.',
    seen: 'dark green, a white ring, then brown',
  },
  {
    id: 'waxwing', name: 'Cedar Waxwing', like: 'brown yellow crest songbird',
    closeUp: { x: 0.000, y: 0.742, w: 0.197 },
    mark: 'the yellow band at the tip of its tail.',
    seen: 'a yellow band on dark feathers',
  },
  {
    id: 'stilt', name: 'Black-necked Stilt', like: 'water black-white wader',
    closeUp: { x: 0.420, y: 0.283, w: 0.200 },
    mark: 'its long pink legs.',
    seen: 'long, thin pinkish-red legs',
  },
  {
    id: 'cardinal', name: 'Northern Cardinal', like: 'red crest songbird',
    closeUp: { x: 0.471, y: 0.316, w: 0.206 },
    mark: 'a male’s red wing.',
    seen: 'dark red feathers',
  },
  {
    id: 'snowy-owl', name: 'Snowy Owl', like: 'owl raptor white',
    closeUp: { x: 0.453, y: 0.436, w: 0.257 },
    mark: 'its white feathers with dark bars. Some old males are almost pure white.',
    seen: 'dark bars on white feathers',
  },
  {
    id: 'barn-swallow', name: 'Barn Swallow', like: 'blue orange songbird',
    closeUp: { x: 0.286, y: 0.169, w: 0.214 },
    mark: 'its orange underside and shiny blue-black head.',
    seen: 'an orange breast and a blue-black head',
  },
  {
    id: 'turkey', name: 'Wild Turkey', like: 'ground brown',
    closeUp: { x: 0.269, y: 0.639, w: 0.231 },
    mark: 'its dark wing feathers, barred with white.',
    seen: 'rows of black and white bars beside brown',
  },
  {
    id: 'rubythroat', name: 'Ruby-throated Hummingbird', like: 'green hummingbird',
    closeUp: { x: 0.713, y: 0.194, w: 0.200 },
    mark: 'its golden-green back.',
    seen: 'a green back beside dark feathers',
  },
  {
    id: 'blue-heron', name: 'Great Blue Heron', like: 'water wader blue',
    closeUp: { x: 0.661, y: 0.723, w: 0.178 },
    mark: 'the wide black stripe over its eye.',
    seen: 'a black plume over a yellow eye',
  },
  {
    id: 'redwing', name: 'Red-winged Blackbird', like: 'black red yellow songbird',
    closeUp: { x: 0.383, y: 0.513, w: 0.233 },
    mark: 'the red and yellow patch on a male’s shoulder.',
    seen: 'a red patch edged in yellow, on black',
  },
  {
    id: 'bw-warbler', name: 'Black-and-white Warbler', like: 'black-white songbird',
    closeUp: { x: 0.326, y: 0.347, w: 0.258 },
    mark: 'its bold black and white stripes.',
    seen: 'black and white stripes',
  },
  {
    id: 'pileated', name: 'Pileated Woodpecker', like: 'woodpecker red crest black-white',
    closeUp: { x: 0.330, y: 0.092, w: 0.232 },
    mark: 'its red crest.',
    seen: 'a pointed red crest over a yellow eye',
  },
  {
    id: 'spoonbill', name: 'Roseate Spoonbill', like: 'water wader pink',
    closeUp: { x: 0.491, y: 0.174, w: 0.226 },
    mark: 'its pink wing.',
    seen: 'pale pink feathers',
  },
  {
    id: 'bluebird', name: 'Eastern Bluebird', like: 'blue orange songbird',
    closeUp: { x: 0.607, y: 0.264, w: 0.190 },
    mark: 'a male’s deep blue wing.',
    seen: 'deep blue wing feathers',
  },
  {
    id: 'canada-goose', name: 'Canada Goose', like: 'water duck black-white brown',
    closeUp: { x: 0.463, y: 0.092, w: 0.171 },
    mark: 'its white chinstrap on a black head.',
    seen: 'a black head with a white cheek',
  },
  {
    id: 'magpie', name: 'Black-billed Magpie', like: 'black-white green corvid',
    closeUp: { x: 0.564, y: 0.170, w: 0.243 },
    mark: 'the green shine on its long tail.',
    seen: 'long green feathers with purple edges',
  },
  {
    id: 'flicker', name: 'Northern Flicker', like: 'woodpecker yellow brown',
    closeUp: { x: 0.483, y: 0.500, w: 0.233 },
    mark: 'the black spots on its belly.',
    seen: 'black spots on a pale belly',
  },
  {
    id: 'horned-owl', name: 'Great Horned Owl', like: 'owl raptor brown',
    closeUp: { x: 0.514, y: 0.105, w: 0.250 },
    mark: 'its yellow eyes and the feather tufts that look like ears.',
    seen: 'two yellow eyes under two feather tufts',
  },
  {
    id: 'oriole', name: 'Baltimore Oriole', like: 'orange yellow black songbird',
    closeUp: { x: 0.570, y: 0.396, w: 0.260 },
    mark: 'a male’s bright body beside his black and white wing. The real bird is more orange than this one.',
    seen: 'bright yellow beside black and white',
  },
  {
    id: 'kingfisher', name: 'Belted Kingfisher', like: 'water blue crest',
    closeUp: { x: 0.507, y: 0.598, w: 0.196 },
    mark: 'its shaggy blue crest and thick bill.',
    seen: 'a shaggy blue crest behind a dark bill',
  },
  {
    id: 'robin', name: 'American Robin', like: 'orange brown songbird',
    closeUp: { x: 0.523, y: 0.176, w: 0.186 },
    mark: 'its orange breast.',
    seen: 'an orange breast under a dark throat',
  },
  {
    id: 'flamingo', name: 'American Flamingo', like: 'water wader pink red',
    closeUp: { x: 0.304, y: 0.033, w: 0.203 },
    mark: 'its wing. Adults are bright pink.',
    seen: 'deep pink-red feathers',
  },
  {
    id: 'killdeer', name: 'Killdeer', like: 'water ground brown orange',
    closeUp: { x: 0.190, y: 0.311, w: 0.238 },
    mark: 'the orange patch above its tail, which it shows when it flies.',
    seen: 'an orange patch between brown wings',
  },
  {
    id: 'stellers-jay', name: 'Steller’s Jay', like: 'blue crest corvid',
    closeUp: { x: 0.708, y: 0.363, w: 0.215 },
    mark: 'its long, full blue tail.',
    seen: 'a long blue tail',
  },
  {
    id: 'wood-duck', name: 'Wood Duck', like: 'water duck brown green',
    closeUp: { x: 0.179, y: 0.364, w: 0.214 },
    mark: 'a male’s golden-tan side.',
    seen: 'golden feathers with fine dark lines',
  },
  {
    id: 'chickadee', name: 'Black-capped Chickadee', like: 'black-white songbird',
    closeUp: { x: 0.208, y: 0.238, w: 0.222 },
    mark: 'its black cap, black bib and white cheek.',
    seen: 'a black cap, a white cheek and a black throat',
  },
  {
    id: 'scarlet-tanager', name: 'Scarlet Tanager', like: 'red black songbird',
    closeUp: { x: 0.403, y: 0.298, w: 0.258 },
    mark: 'a male’s red body against his black wings.',
    seen: 'bright red between two black wings',
  },
  {
    id: 'atlantic-puffin', name: 'Atlantic Puffin', like: 'water puffin black-white',
    closeUp: { x: 0.216, y: 0.135, w: 0.182 },
    mark: 'its striped bill, which is brightest in the breeding season.',
    seen: 'a bill striped red, yellow and blue',
  },
  {
    id: 'crow', name: 'American Crow', like: 'black corvid',
    closeUp: { x: 0.722, y: 0.190, w: 0.222 },
    mark: 'its heavy black bill. It’s black all over, even the legs.',
    seen: 'a thick black bill on a black head',
  },
  {
    id: 'annas', name: 'Anna’s Hummingbird', like: 'green red hummingbird',
    closeUp: { x: 0.339, y: 0.221, w: 0.155 },
    mark: 'a male’s red-pink head and throat.',
    seen: 'a deep red head beside green',
  },
  {
    id: 'turkey-vulture', name: 'Turkey Vulture', like: 'raptor black brown',
    closeUp: { x: 0.020, y: 0.166, w: 0.250 },
    mark: 'its bare red head and pale bill.',
    seen: 'a bare red head with a hooked bill',
  },
  {
    id: 'rb-grosbeak', name: 'Rose-breasted Grosbeak', like: 'red black-white pink songbird',
    closeUp: { x: 0.550, y: 0.151, w: 0.233 },
    mark: 'the rose-red patch below a male’s black throat.',
    seen: 'a black head above pink and white',
  },
  {
    id: 'snowy-egret', name: 'Snowy Egret', like: 'water wader white',
    closeUp: { x: 0.647, y: 0.082, w: 0.192 },
    mark: 'the yellow skin between its eye and its black bill.',
    seen: 'a white head with yellow by a black bill',
  },
  {
    id: 'indigo-bunting', name: 'Indigo Bunting', like: 'blue songbird',
    closeUp: { x: 0.285, y: 0.327, w: 0.208 },
    mark: 'a male’s blue feathers. In summer he’s blue all over.',
    seen: 'plain deep blue feathers',
  },
  {
    id: 'ca-quail', name: 'California Quail', like: 'ground brown crest',
    closeUp: { x: 0.341, y: 0.340, w: 0.227 },
    mark: 'the scale pattern on its belly.',
    seen: 'a scale pattern in white and gold',
  },
  {
    id: 'blue-jay', name: 'Blue Jay', like: 'blue crest corvid',
    closeUp: { x: 0.293, y: 0.731, w: 0.195 },
    mark: 'its blue tail, barred with black.',
    seen: 'blue feathers with thin black bars',
  },
  {
    id: 'brown-pelican', name: 'Brown Pelican', like: 'water brown yellow',
    closeUp: { x: 0.534, y: 0.089, w: 0.203 },
    mark: 'an adult’s yellow head and the top of its huge bill.',
    seen: 'a pale eye on a yellow head',
  },
  {
    id: 'junco', name: 'Dark-eyed Junco', like: 'black-white songbird',
    closeUp: { x: 0.182, y: 0.413, w: 0.242 },
    mark: 'the line where its dark hood meets its white belly.',
    seen: 'a dark hood ending at white',
  },
  {
    id: 'redhead-wp', name: 'Red-headed Woodpecker', like: 'woodpecker red black-white',
    closeUp: { x: 0.266, y: 0.204, w: 0.242 },
    mark: 'the big white patch in its black wing.',
    seen: 'a white wing patch beside black',
  },
  {
    id: 'wc-sparrow', name: 'White-crowned Sparrow', like: 'brown black-white songbird',
    closeUp: { x: 0.117, y: 0.219, w: 0.233 },
    mark: 'its black and white head stripes. On a young one they’re brown and gray.',
    seen: 'black and white head stripes and an orange bill',
  },
  {
    id: 'tufted-puffin', name: 'Tufted Puffin', like: 'water puffin black',
    closeUp: { x: 0.337, y: 0.184, w: 0.196 },
    mark: 'its white face and the long yellow plumes behind its eye.',
    seen: 'a white face with a pale plume behind the eye',
  },
  {
    id: 'mourning-dove', name: 'Mourning Dove', like: 'brown ground',
    closeUp: { x: 0.159, y: 0.481, w: 0.227 },
    mark: 'its long tail, with white tips.',
    seen: 'long gray tail feathers with white tips',
  },
  {
    id: 'scissortail', name: 'Scissor-tailed Flycatcher', like: 'orange black-white songbird',
    closeUp: { x: 0.455, y: 0.680, w: 0.192 },
    mark: 'its very long, forked tail.',
    seen: 'a long, forked black tail',
  },
  {
    id: 'titmouse', name: 'Tufted Titmouse', like: 'crest blue songbird',
    closeUp: { x: 0.177, y: 0.334, w: 0.183 },
    mark: 'its big dark eye. It’s bending down, so its head is upside down.',
    seen: 'a dark eye on a pale face, upside down',
  },
  {
    id: 'bald-eagle', name: 'Bald Eagle', like: 'raptor brown white',
    closeUp: { x: 0.144, y: 0.163, w: 0.212 },
    mark: 'the place where its white head meets its dark body.',
    seen: 'white feathers meeting dark brown',
  },
];
