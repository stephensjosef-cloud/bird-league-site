// The birds in the guessing game, in the order everyone plays them.
//
// The paintings are John James Audubon's, from the small-size "The Birds of
// America", the edition printed and coloured by J. T. Bowen in Philadelphia.
// The scans are the Biodiversity Heritage Library's, from the Smithsonian
// Libraries' 1871 copy, marked "Not in copyright". The yellowed paper was
// lightened, and the printed figure numbers, the edges of the page and specks
// left by the scan's sharpening were taken out.
//
// Painting 1 is public/guess/01.webp, with its small copy 01-s.webp. Files are
// numbered so an address never gives the bird away.
//
// Add birds only at the END. A bird's place in this list is its file, and how a
// phone remembers which birds it has played.
// Facts come from allaboutbirds.org.

/** A square part of the painting. All three are fractions of its side; x and y are the top left. */
export type Box = { x: number; y: number; w: number };

/** A bird that can be offered as a name. */
export type Name = {
  id: string;
  name: string;
  /** What it has in common with other birds. Picks the wrong names offered beside an answer. */
  like: string;
};

/** A bird with a painting, so it can also be the answer. */
export type Bird = Name & {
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
    closeUp: { x: 0.179, y: 0.209, w: 0.173 },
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
    closeUp: { x: 0.366, y: 0.493, w: 0.190 },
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
    closeUp: { x: 0.603, y: 0.644, w: 0.196 },
    mark: 'the dark bars across its belly.',
    seen: 'thin dark bars on tan feathers',
  },
  {
    id: 'oriole', name: 'Baltimore Oriole', like: 'orange yellow black songbird', shows: 'black-white',
    closeUp: { x: 0.771, y: 0.521, w: 0.188 },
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
    closeUp: { x: 0.648, y: 0.521, w: 0.155 },
    mark: 'a young one’s spotted chest. Grown-ups have a plain orange breast.',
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
    closeUp: { x: 0.071, y: 0.094, w: 0.204 },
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
    closeUp: { x: 0.737, y: 0.552, w: 0.196 },
    mark: 'the white patches in its black wing.',
    seen: 'a black wing with white patches',
  },
  {
    id: 'snowy-egret', name: 'Snowy Egret', like: 'water wader white', shows: 'white black-white',
    closeUp: { x: 0.000, y: 0.540, w: 0.184 },
    mark: 'the long, wispy back feathers it grows in breeding season.',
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
    closeUp: { x: 0.219, y: 0.394, w: 0.173 },
    mark: 'its dark wing.',
    seen: 'dark feathers with thin pale edges',
  },
  {
    id: 'titmouse', name: 'Tufted Titmouse', like: 'crest blue songbird', shows: 'songbird',
    closeUp: { x: 0.474, y: 0.363, w: 0.181 },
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

// Birds that are only ever a wrong name. Without them, someone far into the list
// could name a bird by crossing off the ones already played. None of them looks
// so close to a painted bird that the whole painting couldn't tell them apart,
// which is why there is no raven, long-eared owl or second hummingbird here.
export const OTHERS: Name[] = [
  { id: 'barred-owl', name: 'Barred Owl', like: 'owl raptor brown black-white' },
  { id: 'short-eared-owl', name: 'Short-eared Owl', like: 'owl raptor brown' },
  { id: 'burrowing-owl', name: 'Burrowing Owl', like: 'owl raptor ground brown' },
  { id: 'northern-saw-whet-owl', name: 'Northern Saw-whet Owl', like: 'owl raptor brown white' },
  { id: 'red-tailed-hawk', name: 'Red-tailed Hawk', like: 'raptor brown orange' },
  { id: 'osprey', name: 'Osprey', like: 'raptor water brown black-white' },
  { id: 'peregrine-falcon', name: 'Peregrine Falcon', like: 'raptor blue black-white' },
  { id: 'merlin', name: 'Merlin', like: 'raptor brown blue' },
  { id: 'golden-eagle', name: 'Golden Eagle', like: 'raptor brown' },
  { id: 'black-vulture', name: 'Black Vulture', like: 'raptor black' },
  { id: 'swallow-tailed-kite', name: 'Swallow-tailed Kite', like: 'raptor black-white' },
  { id: 'downy-woodpecker', name: 'Downy Woodpecker', like: 'woodpecker red black-white' },
  { id: 'red-bellied-woodpecker', name: 'Red-bellied Woodpecker', like: 'woodpecker red black-white' },
  { id: 'acorn-woodpecker', name: 'Acorn Woodpecker', like: 'woodpecker red black black-white' },
  { id: 'yellow-bellied-sapsucker', name: 'Yellow-bellied Sapsucker', like: 'woodpecker red yellow black-white' },
  { id: 'clarks-nutcracker', name: 'Clark’s Nutcracker', like: 'corvid black-white' },
  { id: 'canada-jay', name: 'Canada Jay', like: 'corvid black-white' },
  { id: 'green-jay', name: 'Green Jay', like: 'corvid green blue yellow' },
  { id: 'california-scrub-jay', name: 'California Scrub-Jay', like: 'corvid blue' },
  { id: 'northern-pintail', name: 'Northern Pintail', like: 'water duck brown black-white' },
  { id: 'canvasback', name: 'Canvasback', like: 'water duck red black-white' },
  { id: 'hooded-merganser', name: 'Hooded Merganser', like: 'water duck crest brown black-white' },
  { id: 'green-winged-teal', name: 'Green-winged Teal', like: 'water duck green brown' },
  { id: 'bufflehead', name: 'Bufflehead', like: 'water duck black-white' },
  { id: 'harlequin-duck', name: 'Harlequin Duck', like: 'water duck blue black-white' },
  { id: 'ruddy-duck', name: 'Ruddy Duck', like: 'water duck blue brown' },
  { id: 'snow-goose', name: 'Snow Goose', like: 'water duck white black-white' },
  { id: 'common-murre', name: 'Common Murre', like: 'water black-white' },
  { id: 'razorbill', name: 'Razorbill', like: 'water black-white' },
  { id: 'double-crested-cormorant', name: 'Double-crested Cormorant', like: 'water black' },
  { id: 'american-white-pelican', name: 'American White Pelican', like: 'water white yellow' },
  { id: 'northern-gannet', name: 'Northern Gannet', like: 'water white black-white yellow' },
  { id: 'laughing-gull', name: 'Laughing Gull', like: 'water black-white' },
  { id: 'green-heron', name: 'Green Heron', like: 'water wader green brown' },
  { id: 'reddish-egret', name: 'Reddish Egret', like: 'water wader blue orange' },
  { id: 'american-bittern', name: 'American Bittern', like: 'water wader brown' },
  { id: 'sandhill-crane', name: 'Sandhill Crane', like: 'water wader red brown' },
  { id: 'white-ibis', name: 'White Ibis', like: 'water wader white black-white' },
  { id: 'wood-stork', name: 'Wood Stork', like: 'water wader white black-white' },
  { id: 'scarlet-ibis', name: 'Scarlet Ibis', like: 'water wader red pink' },
  { id: 'american-avocet', name: 'American Avocet', like: 'water wader orange black-white' },
  { id: 'american-oystercatcher', name: 'American Oystercatcher', like: 'water wader orange brown black-white' },
  { id: 'ruddy-turnstone', name: 'Ruddy Turnstone', like: 'water ground orange black-white' },
  { id: 'ruffed-grouse', name: 'Ruffed Grouse', like: 'ground brown crest' },
  { id: 'ring-necked-pheasant', name: 'Ring-necked Pheasant', like: 'ground brown green red' },
  { id: 'northern-bobwhite', name: 'Northern Bobwhite', like: 'ground brown' },
  { id: 'greater-roadrunner', name: 'Greater Roadrunner', like: 'ground brown crest' },
  { id: 'rock-pigeon', name: 'Rock Pigeon', like: 'ground blue black-white' },
  { id: 'american-redstart', name: 'American Redstart', like: 'black orange songbird' },
  { id: 'yellow-warbler', name: 'Yellow Warbler', like: 'yellow songbird' },
  { id: 'yellow-rumped-warbler', name: 'Yellow-rumped Warbler', like: 'yellow black-white songbird' },
  { id: 'blackburnian-warbler', name: 'Blackburnian Warbler', like: 'orange black-white songbird' },
  { id: 'common-yellowthroat', name: 'Common Yellowthroat', like: 'yellow brown songbird' },
  { id: 'house-finch', name: 'House Finch', like: 'red brown songbird' },
  { id: 'evening-grosbeak', name: 'Evening Grosbeak', like: 'yellow black-white songbird' },
  { id: 'western-tanager', name: 'Western Tanager', like: 'red yellow black songbird' },
  { id: 'black-headed-grosbeak', name: 'Black-headed Grosbeak', like: 'orange black-white songbird' },
  { id: 'eastern-towhee', name: 'Eastern Towhee', like: 'orange brown black-white songbird' },
  { id: 'eastern-kingbird', name: 'Eastern Kingbird', like: 'black-white songbird' },
  { id: 'great-crested-flycatcher', name: 'Great Crested Flycatcher', like: 'crest yellow brown songbird' },
  { id: 'tree-swallow', name: 'Tree Swallow', like: 'blue black-white songbird' },
  { id: 'purple-martin', name: 'Purple Martin', like: 'blue black songbird' },
  { id: 'white-breasted-nuthatch', name: 'White-breasted Nuthatch', like: 'blue black-white songbird' },
  { id: 'carolina-wren', name: 'Carolina Wren', like: 'brown songbird' },
  { id: 'northern-mockingbird', name: 'Northern Mockingbird', like: 'black-white songbird' },
  { id: 'brown-thrasher', name: 'Brown Thrasher', like: 'brown songbird' },
  { id: 'gray-catbird', name: 'Gray Catbird', like: 'black songbird' },
  { id: 'wood-thrush', name: 'Wood Thrush', like: 'brown songbird' },
  { id: 'varied-thrush', name: 'Varied Thrush', like: 'orange blue songbird' },
  { id: 'song-sparrow', name: 'Song Sparrow', like: 'brown songbird' },
  { id: 'snow-bunting', name: 'Snow Bunting', like: 'white black-white songbird' },
  { id: 'eastern-meadowlark', name: 'Eastern Meadowlark', like: 'yellow brown songbird' },
  { id: 'bobolink', name: 'Bobolink', like: 'yellow black-white songbird' },
  { id: 'yellow-headed-blackbird', name: 'Yellow-headed Blackbird', like: 'yellow black songbird' },
  { id: 'common-grackle', name: 'Common Grackle', like: 'black blue green songbird' },
  { id: 'european-starling', name: 'European Starling', like: 'black green songbird' },
  { id: 'phainopepla', name: 'Phainopepla', like: 'black crest songbird' },
  { id: 'blue-gray-gnatcatcher', name: 'Blue-gray Gnatcatcher', like: 'blue black-white songbird' },
];
