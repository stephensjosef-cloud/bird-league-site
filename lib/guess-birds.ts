// The birds in the guessing game, in the order everyone plays them.
//
// The paintings are John James Audubon's, from the small-size "The Birds of
// America", the edition printed and coloured by J. T. Bowen in Philadelphia.
// The scans are the Biodiversity Heritage Library's, from the Smithsonian
// Libraries' 1871 copy, marked "Not in copyright". The yellowed paper was
// lightened and the printed figure numbers taken out.
//
// Painting 1 is public/guess/01.webp, with its small copy 01-s.webp. Files are
// numbered so an address never gives the bird away.
//
// Add birds only at the END. A bird's place in this list is its file, and how a
// phone remembers which birds it has played.
// Facts come from allaboutbirds.org.

/** A square part of the painting. All three are fractions of its side; x and y are the top left. */
export type Box = { x: number; y: number; w: number };

export type Bird = {
  id: string;
  name: string;
  /** What it has in common with other birds. Picks the wrong names offered beside it. */
  like: string;
  /** What the close-up could be, in the words `like` uses. Never the face, or a color only this bird has. */
  shows: string;
  closeUp: Box;
  /** What the close-up was, read after the answer: "The first look was ..." */
  mark: string;
  /** The close-up in words for a screen reader, before the answer. */
  seen: string;
};

export const BIRDS: Bird[] = [
  {
    id: 'gray-owl', name: 'Great Gray Owl', like: 'owl raptor brown', shows: 'brown black-white',
    closeUp: { x: 0.275, y: 0.585, w: 0.190 },
    mark: 'its brown wing over a pale, streaked belly.',
    seen: 'brown feathers over pale ones with dark streaks',
  },
  {
    id: 'goldfinch', name: 'American Goldfinch', like: 'yellow black-white songbird', shows: 'black-white',
    closeUp: { x: 0.195, y: 0.205, w: 0.170 },
    mark: 'its black and white tail, spread out.',
    seen: 'spiky black and white feathers',
  },
  {
    id: 'loon', name: 'Common Loon', like: 'water black-white', shows: 'black-white',
    closeUp: { x: 0.700, y: 0.600, w: 0.200 },
    mark: 'the checkered back it wears in summer.',
    seen: 'white checks and dots on black',
  },
  {
    id: 'kestrel', name: 'American Kestrel', like: 'raptor brown orange', shows: 'black-white brown',
    closeUp: { x: 0.175, y: 0.635, w: 0.170 },
    mark: 'its long, pointed wing, spread open.',
    seen: 'a dark feather edge with white spots',
  },
  {
    id: 'painted-bunting', name: 'Painted Bunting', like: 'red blue green songbird', shows: 'brown',
    closeUp: { x: 0.615, y: 0.435, w: 0.140 },
    mark: 'a male’s raised wing, his plainest part.',
    seen: 'brown wing feathers, fanned up',
  },
  {
    id: 'mallard', name: 'Mallard', like: 'water duck green', shows: 'brown',
    closeUp: { x: 0.355, y: 0.535, w: 0.190 },
    mark: 'the mottled brown female in front. Only the male has a green head.',
    seen: 'mottled brown feathers',
  },
  {
    id: 'waxwing', name: 'Cedar Waxwing', like: 'brown yellow crest songbird', shows: 'brown blue',
    closeUp: { x: 0.415, y: 0.335, w: 0.170 },
    mark: 'its smooth gray wing folded against a brown back.',
    seen: 'gray wing feathers under a brown back',
  },
  {
    id: 'stilt', name: 'Black-necked Stilt', like: 'water black-white wader', shows: 'black black-white',
    closeUp: { x: 0.630, y: 0.030, w: 0.220 },
    mark: 'its long black wings, folded past its tail.',
    seen: 'long black feathers, narrowing to a point',
  },
  {
    id: 'cardinal', name: 'Northern Cardinal', like: 'red crest songbird', shows: 'brown red',
    closeUp: { x: 0.720, y: 0.860, w: 0.140 },
    mark: 'the brown back of the female. The male is the red one.',
    seen: 'a plain brown back',
  },
  {
    id: 'snowy-owl', name: 'Snowy Owl', like: 'owl raptor white', shows: 'white black-white',
    closeUp: { x: 0.300, y: 0.680, w: 0.180 },
    mark: 'the fluffy white feathers around its foot.',
    seen: 'soft white feathers beside a branch',
  },
  {
    id: 'barn-swallow', name: 'Barn Swallow', like: 'blue orange songbird', shows: 'blue black',
    closeUp: { x: 0.010, y: 0.400, w: 0.180 },
    mark: 'the long outer feathers that give its tail a deep fork.',
    seen: 'two thin dark points',
  },
  {
    id: 'turkey', name: 'Wild Turkey', like: 'ground brown', shows: 'brown black',
    closeUp: { x: 0.710, y: 0.650, w: 0.180 },
    mark: 'the long tuft of bristles on its chest, called a beard.',
    seen: 'a hanging tuft of dark bristles',
  },
  {
    id: 'rubythroat', name: 'Ruby-throated Hummingbird', like: 'green hummingbird', shows: 'green brown',
    closeUp: { x: 0.590, y: 0.050, w: 0.160 },
    mark: 'its wing, raised in a hover.',
    seen: 'one dark wing, pointing up',
  },
  {
    id: 'blue-heron', name: 'Great Blue Heron', like: 'water wader blue', shows: 'orange brown',
    closeUp: { x: 0.380, y: 0.470, w: 0.180 },
    mark: 'the rusty feathers at the top of its leg.',
    seen: 'rusty orange and white feathers over black',
  },
  {
    id: 'redwing', name: 'Red-winged Blackbird', like: 'black red yellow songbird', shows: 'black black-white',
    closeUp: { x: 0.710, y: 0.140, w: 0.220 },
    mark: 'its black tail, spread out.',
    seen: 'a fan of black feathers',
  },
  {
    id: 'bw-warbler', name: 'Black-and-white Warbler', like: 'black-white songbird', shows: 'black-white',
    closeUp: { x: 0.750, y: 0.170, w: 0.180 },
    mark: 'its tail, spread out.',
    seen: 'dark gray feathers with white edges',
  },
  {
    id: 'pileated', name: 'Pileated Woodpecker', like: 'woodpecker red crest black-white', shows: 'black black-white',
    closeUp: { x: 0.490, y: 0.460, w: 0.180 },
    mark: 'its foot, gripping a tree trunk.',
    seen: 'a gray foot with curved claws on bark',
  },
  {
    id: 'spoonbill', name: 'Roseate Spoonbill', like: 'water wader pink', shows: 'pink red wader',
    closeUp: { x: 0.480, y: 0.710, w: 0.180 },
    mark: 'its foot on the mud.',
    seen: 'a pink foot with long toes on mud',
  },
  {
    id: 'bluebird', name: 'Eastern Bluebird', like: 'blue orange songbird', shows: 'songbird',
    closeUp: { x: 0.520, y: 0.450, w: 0.160 },
    mark: 'its small foot, hanging down in flight.',
    seen: 'a small foot with thin, curved claws',
  },
  {
    id: 'canada-goose', name: 'Canada Goose', like: 'water duck black-white brown', shows: 'brown',
    closeUp: { x: 0.520, y: 0.520, w: 0.200 },
    mark: 'the pale brown feathers of its breast and side.',
    seen: 'rows of pale brown feathers',
  },
  {
    id: 'magpie', name: 'Black-billed Magpie', like: 'black-white green corvid', shows: 'black-white',
    closeUp: { x: 0.045, y: 0.325, w: 0.190 },
    mark: 'the white in its open wing.',
    seen: 'white feathers with dark edges',
  },
  {
    id: 'flicker', name: 'Northern Flicker', like: 'woodpecker yellow brown', shows: 'brown black-white',
    closeUp: { x: 0.500, y: 0.560, w: 0.120 },
    mark: 'the black spots on its belly.',
    seen: 'black spots on a pale belly',
  },
  {
    id: 'horned-owl', name: 'Great Horned Owl', like: 'owl raptor brown', shows: 'brown',
    closeUp: { x: 0.585, y: 0.625, w: 0.190 },
    mark: 'the dark bars across its belly.',
    seen: 'thin dark bars on tan feathers',
  },
  {
    id: 'oriole', name: 'Baltimore Oriole', like: 'orange yellow black songbird', shows: 'black-white',
    closeUp: { x: 0.740, y: 0.540, w: 0.180 },
    mark: 'a male’s black wing feathers with white edges.',
    seen: 'black feathers with thin white edges',
  },
  {
    id: 'kingfisher', name: 'Belted Kingfisher', like: 'water blue crest', shows: 'black-white blue',
    closeUp: { x: 0.110, y: 0.320, w: 0.180 },
    mark: 'its open wing, dark with small white spots.',
    seen: 'dark feather tips with small white spots',
  },
  {
    id: 'robin', name: 'American Robin', like: 'orange brown songbird', shows: 'brown',
    closeUp: { x: 0.645, y: 0.505, w: 0.150 },
    mark: 'the spotted chest of a young one. Only the grown-ups have the plain orange breast.',
    seen: 'dark spots on a tan chest',
  },
  {
    id: 'flamingo', name: 'American Flamingo', like: 'water wader pink red', shows: 'red black',
    closeUp: { x: 0.730, y: 0.350, w: 0.160 },
    mark: 'the black feathers tucked under its wing.',
    seen: 'red feathers over black ones',
  },
  {
    id: 'killdeer', name: 'Killdeer', like: 'water ground brown orange', shows: 'black-white',
    closeUp: { x: 0.125, y: 0.595, w: 0.190 },
    mark: 'its long, slender wing.',
    seen: 'a dark, pointed wing with white marks',
  },
  {
    id: 'stellers-jay', name: 'Steller’s Jay', like: 'blue crest corvid', shows: 'black corvid',
    closeUp: { x: 0.395, y: 0.565, w: 0.170 },
    mark: 'its foot on a branch.',
    seen: 'a dark foot wrapped around a branch',
  },
  {
    id: 'wood-duck', name: 'Wood Duck', like: 'water duck brown green', shows: 'brown',
    closeUp: { x: 0.620, y: 0.410, w: 0.160 },
    mark: 'the speckled breast of the female. The male is the colorful one.',
    seen: 'brown speckles on a pale breast',
  },
  {
    id: 'chickadee', name: 'Black-capped Chickadee', like: 'black-white songbird', shows: 'black-white',
    closeUp: { x: 0.290, y: 0.540, w: 0.180 },
    mark: 'its gray wing feathers with pale edges.',
    seen: 'dark gray feathers with pale edges',
  },
  {
    id: 'scarlet-tanager', name: 'Scarlet Tanager', like: 'red black songbird', shows: 'black black-white',
    closeUp: { x: 0.070, y: 0.110, w: 0.200 },
    mark: 'a male’s black tail. His wings are black too, and his body is red.',
    seen: 'a fan of black feathers',
  },
  {
    id: 'atlantic-puffin', name: 'Atlantic Puffin', like: 'water puffin black-white', shows: 'black-white',
    closeUp: { x: 0.390, y: 0.410, w: 0.180 },
    mark: 'the line where its dark wing meets its white belly.',
    seen: 'a dark wing beside a white belly',
  },
  {
    id: 'crow', name: 'American Crow', like: 'black corvid', shows: 'black',
    closeUp: { x: 0.390, y: 0.740, w: 0.180 },
    mark: 'its foot on a branch. Even the legs are black.',
    seen: 'a dark foot with curved claws on a branch',
  },
  {
    id: 'annas', name: 'Anna’s Hummingbird', like: 'green red hummingbird', shows: 'green brown',
    closeUp: { x: 0.100, y: 0.340, w: 0.160 },
    mark: 'its wing, swept back in a hover.',
    seen: 'one gray-brown wing',
  },
  {
    id: 'turkey-vulture', name: 'Turkey Vulture', like: 'raptor black brown', shows: 'raptor corvid',
    closeUp: { x: 0.320, y: 0.500, w: 0.180 },
    mark: 'its pale legs and feet.',
    seen: 'a pale yellow foot on a branch',
  },
  {
    id: 'rb-grosbeak', name: 'Rose-breasted Grosbeak', like: 'red black-white pink songbird', shows: 'black-white',
    closeUp: { x: 0.745, y: 0.535, w: 0.190 },
    mark: 'the white patches in its black wing.',
    seen: 'a black wing with white patches',
  },
  {
    id: 'snowy-egret', name: 'Snowy Egret', like: 'water wader white', shows: 'white black-white',
    closeUp: { x: 0.020, y: 0.550, w: 0.180 },
    mark: 'the long, wispy feathers it grows on its back in the breeding season.',
    seen: 'long, wispy white feathers',
  },
  {
    id: 'indigo-bunting', name: 'Indigo Bunting', like: 'blue songbird', shows: 'brown blue',
    closeUp: { x: 0.575, y: 0.035, w: 0.170 },
    mark: 'the brown wing of a male still turning blue.',
    seen: 'brown and dark blue wing feathers',
  },
  {
    id: 'ca-quail', name: 'California Quail', like: 'ground brown crest', shows: 'brown',
    closeUp: { x: 0.070, y: 0.630, w: 0.180 },
    mark: 'the pale-edged feathers on its side.',
    seen: 'brown feathers with pale edges',
  },
  {
    id: 'blue-jay', name: 'Blue Jay', like: 'blue crest corvid', shows: 'black-white corvid',
    closeUp: { x: 0.510, y: 0.240, w: 0.160 },
    mark: 'its white belly and dark leg.',
    seen: 'a white belly and a thin dark leg under a barred wing',
  },
  {
    id: 'brown-pelican', name: 'Brown Pelican', like: 'water brown yellow', shows: 'brown white',
    closeUp: { x: 0.300, y: 0.580, w: 0.200 },
    mark: 'the silvery streaks on its wing and back.',
    seen: 'pale streaks on dark feathers',
  },
  {
    id: 'junco', name: 'Dark-eyed Junco', like: 'black-white songbird', shows: 'black-white',
    closeUp: { x: 0.455, y: 0.285, w: 0.170 },
    mark: 'the gray feathers of its open wing.',
    seen: 'two layers of gray wing feathers',
  },
  {
    id: 'redhead-wp', name: 'Red-headed Woodpecker', like: 'woodpecker red black-white', shows: 'black black-white',
    closeUp: { x: 0.070, y: 0.160, w: 0.180 },
    mark: 'its stiff black tail.',
    seen: 'spiky black feathers beside white',
  },
  {
    id: 'wc-sparrow', name: 'White-crowned Sparrow', like: 'brown black-white songbird', shows: 'brown',
    closeUp: { x: 0.340, y: 0.410, w: 0.180 },
    mark: 'its brown wing with white bars.',
    seen: 'brown feathers with white bars',
  },
  {
    id: 'tufted-puffin', name: 'Tufted Puffin', like: 'water puffin black', shows: 'orange water',
    closeUp: { x: 0.510, y: 0.790, w: 0.180 },
    mark: 'its orange webbed foot.',
    seen: 'an orange webbed foot',
  },
  {
    id: 'mourning-dove', name: 'Mourning Dove', like: 'brown ground', shows: 'brown black-white',
    closeUp: { x: 0.159, y: 0.481, w: 0.227 },
    mark: 'its long tail, with white tips.',
    seen: 'long gray tail feathers with white tips',
  },
  {
    id: 'scissortail', name: 'Scissor-tailed Flycatcher', like: 'orange black-white songbird', shows: 'brown black',
    closeUp: { x: 0.215, y: 0.405, w: 0.170 },
    mark: 'its dark wing.',
    seen: 'dark feathers with thin pale edges',
  },
  {
    id: 'titmouse', name: 'Tufted Titmouse', like: 'crest blue songbird', shows: 'songbird',
    closeUp: { x: 0.470, y: 0.360, w: 0.180 },
    mark: 'its small gray foot on a pine branch.',
    seen: 'a small gray foot on a branch',
  },
  {
    id: 'bald-eagle', name: 'Bald Eagle', like: 'raptor brown white', shows: 'brown raptor',
    closeUp: { x: 0.350, y: 0.330, w: 0.200 },
    mark: 'its dark brown wing.',
    seen: 'rows of dark brown feathers',
  },
];
