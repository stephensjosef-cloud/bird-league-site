// The birds in the daily puzzle at birdleague.app/daily (components/DailyBird.tsx).
//
// The drawings are Bird League's own, the same 12 as on the printed schoolyard
// sheet, so no photo licence is involved. Each is the inside of an SVG drawn on
// ART_BOX. Every field mark in `mark` was checked against that bird's page on All
// About Birds (allaboutbirds.org).

export type CloseUp = {
  /** The middle of the first close-up on the drawing, and how wide it is. */
  x: number;
  y: number;
  w: number;
  /** What the close-up was. Shown with the answer, after "The first look was". */
  mark: string;
  /** What the close-up looks like, for a screen reader. Never names the bird. */
  seen: string;
};

export type DailyBird = { id: string; name: string; closeUps: CloseUp[]; art: string };

export const ART_BOX = { x: -12, y: 4, w: 196, h: 142 };

// In the order the answer buttons show them.
export const BIRDS: DailyBird[] = [
  {
    id: 'woodpecker',
    name: 'Acorn Woodpecker',
    closeUps: [
      { x: 148, y: 70, w: 40, mark: 'the acorns it wedges into holes in a tree trunk or a telephone pole.', seen: 'nuts stuck in holes in tree bark' },
      { x: 82, y: 22, w: 34, mark: 'its red cap.', seen: 'a red cap on a black head' },
      { x: 104, y: 42, w: 34, mark: 'its creamy white face, with black around the bill.', seen: 'a cream face with black by the bill' },
    ],
    art: '<path d="M124 4 H164 V146 H120 C126 100 126 50 124 4Z" fill="#a98058" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M136 10 C140 50 132 90 136 140 M150 6 C146 60 154 100 150 144" stroke="#7d5a38" stroke-width="2" fill="none"/><ellipse cx="143" cy="24" rx="4" ry="5" fill="#5b3d22"/><ellipse cx="143" cy="25" rx="2.6" ry="3.4" fill="#c98f45"/><ellipse cx="156" cy="44" rx="4" ry="5" fill="#5b3d22"/><ellipse cx="156" cy="45" rx="2.6" ry="3.4" fill="#c98f45"/><ellipse cx="142" cy="60" rx="4" ry="5" fill="#5b3d22"/><ellipse cx="142" cy="61" rx="2.6" ry="3.4" fill="#c98f45"/><ellipse cx="155" cy="78" rx="4" ry="5" fill="#5b3d22"/><ellipse cx="155" cy="79" rx="2.6" ry="3.4" fill="#c98f45"/><ellipse cx="143" cy="98" rx="4" ry="5" fill="#5b3d22"/><ellipse cx="143" cy="99" rx="2.6" ry="3.4" fill="#c98f45"/><ellipse cx="156" cy="118" rx="4" ry="5" fill="#5b3d22"/><ellipse cx="156" cy="119" rx="2.6" ry="3.4" fill="#c98f45"/><defs><clipPath id="wp"><path d="M104 30 C98 12 72 12 66 32 C58 52 52 70 58 94 L66 118 L84 144 L92 142 L92 118 C108 104 112 78 104 58 C108 50 108 40 104 30Z"/></clipPath></defs><path d="M103 32 L126 38 L104 44Z" fill="#33363f" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#wp)"><rect width="200" height="150" fill="#1d1f27"/><path d="M92 60 C104 60 112 60 116 66 L112 104 C102 116 94 118 88 118 C98 98 98 78 92 60Z" fill="#fbfaf6"/><path d="M95 64 C101 72 104 74 110 74" stroke="#1d1f27" stroke-width="7" fill="none"/><path d="M96 82 l8 6 M96 92 l7 5" stroke="#1d1f27" stroke-width="2.4"/><path d="M78 32 C86 26 94 26 99 27 L101 36 C98 48 100 52 104 56 L92 58 C84 52 78 44 78 32Z" fill="#fdf6df"/><path d="M62 26 C68 6 96 8 102 25 L88 25 C80 27 76 32 74 38Z" fill="#d42a2a"/><path d="M97 27 C102 28 108 32 108 48 L100 50 C98 42 97 36 97 27Z" fill="#1d1f27"/></g><path d="M104 30 C98 12 72 12 66 32 C58 52 52 70 58 94 L66 118 L84 144 L92 142 L92 118 C108 104 112 78 104 58 C108 50 108 40 104 30Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M72 60 C62 76 62 98 74 122 C86 108 90 80 84 64Z" fill="#2a2d37" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M69 104 C75 107 81 105 84 100" stroke="#fff" stroke-width="5" fill="none"/><path d="M106 90 L124 86 M104 106 L125 106" stroke="#5b5f69" stroke-width="3.4" stroke-linecap="round"/><circle cx="90" cy="34" r="5" fill="#fff" stroke="#16181f" stroke-width="1.2"/><circle cx="90.5" cy="34" r="2.6" fill="#111"/>',
  },
  {
    id: 'crow',
    name: 'American Crow',
    closeUps: [
      { x: 159, y: 43, w: 38, mark: 'its heavy black bill. A crow is black all over, even the bill and legs.', seen: 'a thick black bill' },
      { x: 110, y: 125, w: 40, mark: 'black legs under a black belly. A crow is black all over, even the bill.', seen: 'two black legs on a branch' },
      { x: 88, y: 88, w: 40, mark: 'its glossy black wing.', seen: 'black wing feathers' },
    ],
    art: '<defs><clipPath id="c1"><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z"/></clipPath><clipPath id="w1"><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z"/></clipPath></defs><path d="M58 139 C90 135 130 142 176 137" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M104 118 L101 136 M119 117 L117 137" stroke="#22252e" stroke-width="3.4" stroke-linecap="round"/><path d="M147 34 C157 33 169 40 176 48 C167 51 157 51 149 51 Z" fill="#22252e" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#c1)"><rect x="-20" width="220" height="150" fill="#22252e"/><path d="M60 78 L14 116 L28 126 L76 112Z" fill="#191b22"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="#2c303b"/><g clip-path="url(#w1)"><path d="M50 107 L112 82 M62 110 L118 92 M58 98 L104 72" stroke="#4a5060" stroke-width="2" fill="none"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="134" cy="36" r="4.6" fill="#8b90a0"/><circle cx="134" cy="36" r="3.6" fill="#111"/><circle cx="135.2" cy="34.7" r="1.1" fill="#fff"/>',
  },
  {
    id: 'robin',
    name: 'American Robin',
    closeUps: [
      { x: 156, y: 43, w: 32, mark: 'its yellow bill on a dark head.', seen: 'a yellow bill on a dark head' },
      { x: 132, y: 88, w: 36, mark: 'the warm orange of its breast against a gray-brown wing.', seen: 'plain orange beside a gray-brown wing' },
      { x: 80, y: 113, w: 34, mark: 'the white patch on its lower belly, where the orange stops.', seen: 'a white patch beside orange' },
    ],
    art: '<defs><clipPath id="c3"><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z"/></clipPath><clipPath id="w3"><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z"/></clipPath></defs><path d="M58 139 C90 135 130 142 176 137" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M104 118 L101 136 M119 117 L117 137" stroke="#3a3a40" stroke-width="3.4" stroke-linecap="round"/><path d="M148 37 L170 45 L150 49 Z" fill="#e3b136" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#c3)"><rect x="-20" width="220" height="150" fill="#5a5450"/><path d="M128 54 C142 54 150 52 156 50 L170 90 C150 126 104 128 84 112 C108 108 124 92 126 76Z" fill="#ee7f34"/><path d="M60 118 L72 104 C82 106 90 112 96 122Z" fill="#f4f1ea"/><path d="M100 8 H160 V50 C144 56 124 56 108 42Z" fill="#33333a"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="#524c48"/><g clip-path="url(#w3)"><path d="M50 107 L112 82 M62 110 L118 92 M58 98 L104 72" stroke="#2f2b29" stroke-width="2" fill="none"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="134" cy="36" r="4.6" fill="#fff"/><circle cx="134" cy="36" r="3.6" fill="#111"/><circle cx="135.2" cy="34.7" r="1.1" fill="#fff"/>',
  },
  {
    id: 'hummingbird',
    name: 'Anna’s Hummingbird',
    closeUps: [
      { x: 130, y: 56, w: 32, mark: 'a male’s rose-pink throat.', seen: 'bright pink beside green and white' },
      { x: 152, y: 45, w: 38, mark: 'its straight, needle-thin bill.', seen: 'a thin straight bill' },
      { x: 52, y: 48, w: 46, mark: 'its wings, open in a hover.', seen: 'two pale gray wings' },
    ],
    art: '<path d="M140 45 L170 45" stroke="#16181f" stroke-width="3.4" stroke-linecap="round"/><path d="M92 66 C74 38 44 14 14 8 C18 34 42 66 80 82Z" fill="#c9ced1" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M22 16 C42 30 64 50 84 74 M20 28 C40 46 60 62 80 78" stroke="#868d92" stroke-width="1.8" fill="none"/><defs><clipPath id="hb"><path d="M138 42 C134 24 112 22 104 38 C96 54 84 68 74 88 L52 126 L64 128 L70 134 L80 124 L88 112 C112 104 126 86 128 68 C136 62 140 52 138 42Z"/></clipPath></defs><g clip-path="url(#hb)"><rect width="200" height="150" fill="#d6dbd6"/><path d="M92 10 H150 V42 C124 44 116 60 108 76 C98 92 88 102 82 112 L88 140 H30Z" fill="#2f8a57"/><path d="M118 48 C126 42 140 42 146 46 L140 66 C128 72 116 66 118 48Z" fill="#d6336c"/><path d="M112 24 C122 18 136 24 140 40 L122 36Z" fill="#d6336c"/><path d="M76 98 L48 130 L74 138 L90 112Z" fill="#4c5a55"/></g><path d="M138 42 C134 24 112 22 104 38 C96 54 84 68 74 88 L52 126 L64 128 L70 134 L80 124 L88 112 C112 104 126 86 128 68 C136 62 140 52 138 42Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M104 62 C88 48 62 40 40 44 C52 64 76 80 98 80Z" fill="#e3e6e8" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M50 50 C68 56 84 64 98 74" stroke="#868d92" stroke-width="1.8" fill="none"/><circle cx="124" cy="40" r="3.8" fill="#111"/><circle cx="125.2" cy="38.8" r="1.1" fill="#fff"/>',
  },
  {
    id: 'phoebe',
    name: 'Black Phoebe',
    closeUps: [
      { x: 138, y: 86, w: 36, mark: 'the spot where its dark chest meets its clean white belly.', seen: 'a dark chest ending at white' },
      { x: 158, y: 44, w: 34, mark: 'its thin, straight black bill.', seen: 'a thin black bill on a dark face' },
      { x: 84, y: 92, w: 38, mark: 'the pale gray edges on its wing feathers.', seen: 'gray lines on a dark wing' },
    ],
    art: '<defs><clipPath id="c6"><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z"/></clipPath><clipPath id="w6"><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z"/></clipPath></defs><path d="M58 139 C90 135 130 142 176 137" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M104 118 L101 136 M119 117 L117 137" stroke="#16181f" stroke-width="3.4" stroke-linecap="round"/><path d="M148 37 L170 45 L150 49 Z" fill="#16181f" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#c6)"><rect x="-20" width="220" height="150" fill="#26282f"/><path d="M150 74 C143 92 128 94 118 82 C122 100 100 108 66 114 L90 135 L150 130 L165 90Z" fill="#fff"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="#3a3d46"/><g clip-path="url(#w6)"><path d="M50 107 L112 82 M62 110 L118 92 M58 98 L104 72" stroke="#8b8f99" stroke-width="2" fill="none"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="134" cy="36" r="4.6" fill="#8b90a0"/><circle cx="134" cy="36" r="3.6" fill="#111"/><circle cx="135.2" cy="34.7" r="1.1" fill="#fff"/>',
  },
  {
    id: 'jay',
    name: 'California Scrub-Jay',
    closeUps: [
      { x: 144, y: 62, w: 34, mark: 'the blue necklace across its pale underside.', seen: 'a curved blue band on white' },
      { x: 132, y: 33, w: 32, mark: 'the thin white line above its eye.', seen: 'a thin white line over a dark eye' },
      { x: 100, y: 58, w: 38, mark: 'the patch of gray on its blue back.', seen: 'a gray patch between two blues' },
    ],
    art: '<defs><clipPath id="c2"><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L-6 124 L8 135 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z"/></clipPath><clipPath id="w2"><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z"/></clipPath></defs><path d="M58 139 C90 135 130 142 176 137" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M104 118 L101 136 M119 117 L117 137" stroke="#3a3a40" stroke-width="3.4" stroke-linecap="round"/><path d="M147 35 C157 35 164 41 167 46 C160 50 155 50 150 50 Z" fill="#23252d" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#c2)"><rect x="-20" width="220" height="150" fill="#ece9e4"/><path d="M-20 0 H200 V40 C150 34 128 50 116 58 C90 66 70 90 64 112 L-20 150Z" fill="#2f6fc4"/><path d="M104 40 C92 54 74 66 60 84 L86 84 C104 74 116 62 118 50Z" fill="#8d8f95"/><path d="M128 48 C136 52 146 52 152 50 L156 66 C146 68 134 62 128 48Z" fill="#fbfaf7"/><path d="M120 60 C132 72 146 74 158 70" stroke="#2f6fc4" stroke-width="5" fill="none"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="#2f6fc4"/><g clip-path="url(#w2)"><path d="M50 107 L112 82 M62 110 L118 92 M58 98 L104 72" stroke="#1c4c92" stroke-width="2" fill="none"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L-6 124 L8 135 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M126 38 C131 41 138 42 143 42" stroke="#1b2f55" stroke-width="7" stroke-linecap="round"/><path d="M122 29 C130 25 138 27 143 30" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="134" cy="37" r="4.6" fill="#fff"/><circle cx="134" cy="37" r="3.6" fill="#111"/><circle cx="135.2" cy="35.7" r="1.1" fill="#fff"/>',
  },
  {
    id: 'junco',
    name: 'Dark-eyed Junco',
    closeUps: [
      { x: 154, y: 44, w: 32, mark: 'its pink bill.', seen: 'a short pink bill on a dark face' },
      { x: 138, y: 78, w: 36, mark: 'the line where its dark hood meets its white belly.', seen: 'a dark hood ending at white' },
      { x: 32, y: 114, w: 42, mark: 'the white edge of its tail, which it flashes when it flies.', seen: 'a dark tail with a white edge' },
    ],
    art: '<defs><clipPath id="c4"><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z"/></clipPath><clipPath id="w4"><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z"/></clipPath></defs><path d="M58 139 C90 135 130 142 176 137" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M104 118 L101 136 M119 117 L117 137" stroke="#c98f86" stroke-width="3.4" stroke-linecap="round"/><path d="M148 38 C156 37 162 41 165 45 C160 49 155 49 150 49 Z" fill="#f0a7a0" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#c4)"><rect x="-20" width="220" height="150" fill="#f6f3ee"/><path d="M95 0 H175 V70 C160 84 128 80 112 62 C104 54 98 46 95 30Z" fill="#34353d"/><path d="M106 30 C98 44 78 54 58 78 L40 104 L90 100 L124 70 L112 56Z" fill="#8a5a3a"/><path d="M84 108 C108 112 126 100 132 84 C120 84 100 92 84 108Z" fill="#d9a27c"/><path d="M64 78 L10 118 L20 122 L72 100Z" fill="#4a4a52"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="#7d5236"/><g clip-path="url(#w4)"><path d="M50 107 L112 82 M62 110 L118 92 M58 98 L104 72" stroke="#55361f" stroke-width="2" fill="none"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="134" cy="36" r="4.6" fill="#fff"/><circle cx="134" cy="36" r="3.6" fill="#111"/><circle cx="135.2" cy="34.7" r="1.1" fill="#fff"/>',
  },
  {
    id: 'dove',
    name: 'Mourning Dove',
    closeUps: [
      { x: 90, y: 90, w: 38, mark: 'the black spots on its wing.', seen: 'black spots on tan' },
      { x: 10, y: 126, w: 42, mark: 'the white tip of its long, pointed tail.', seen: 'a pointed tan tail with a white tip' },
      { x: 110, y: 125, w: 40, mark: 'its pinkish legs.', seen: 'two pinkish-red legs on a branch' },
    ],
    art: '<defs><clipPath id="c7"><path d="M150 42 C147 26 127 24 119 36 C112 50 82 54 62 80 L-8 130 L2 134 L76 113 C104 128 142 116 153 88 C159 70 152 58 151 50 Z"/></clipPath><clipPath id="w7"><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z"/></clipPath></defs><path d="M58 139 C90 135 130 142 176 137" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M104 118 L101 136 M119 117 L117 137" stroke="#c8584f" stroke-width="3.4" stroke-linecap="round"/><path d="M150 43 L166 49 L151 51 Z" fill="#33302e" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#c7)"><rect x="-20" width="220" height="150" fill="#d3b596"/><path d="M120 52 C138 60 152 58 160 52 L166 92 C150 116 124 118 108 112 C130 104 134 78 120 52Z" fill="#e2bfa8"/><path d="M62 80 L-12 128 L4 138 L76 112Z" fill="#b2977c"/><path d="M-10 128 L20 118 L10 134Z" fill="#f3ece2"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="#b99b7d"/><g clip-path="url(#w7)"><path d="M50 107 L112 82 M62 110 L118 92 M58 98 L104 72" stroke="#957a5f" stroke-width="2" fill="none"/><ellipse cx="92" cy="78" rx="4.2" ry="3" fill="#1d1b1a"/><ellipse cx="104" cy="86" rx="4.2" ry="3" fill="#1d1b1a"/><ellipse cx="84" cy="92" rx="4.2" ry="3" fill="#1d1b1a"/><ellipse cx="100" cy="99" rx="4.2" ry="3" fill="#1d1b1a"/><ellipse cx="72" cy="98" rx="4.2" ry="3" fill="#1d1b1a"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M150 42 C147 26 127 24 119 36 C112 50 82 54 62 80 L-8 130 L2 134 L76 113 C104 128 142 116 153 88 C159 70 152 58 151 50 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M131 53 l5 2" stroke="#3a302a" stroke-width="3" stroke-linecap="round"/><circle cx="138" cy="42" r="4.6" fill="#bfe0e6"/><circle cx="138" cy="42" r="3.6" fill="#111"/><circle cx="139.2" cy="40.7" r="1.1" fill="#fff"/>',
  },
  {
    id: 'hawk',
    name: 'Red-shouldered Hawk',
    closeUps: [
      { x: 78, y: 90, w: 36, mark: 'its black and white checkered wing.', seen: 'black and white checks' },
      { x: 108, y: 86, w: 34, mark: 'the reddish and pale bars across its breast.', seen: 'wavy pale lines on rusty orange' },
      { x: 84, y: 132, w: 40, mark: 'the narrow white bands on its black tail.', seen: 'white bands on black' },
    ],
    art: '<defs><clipPath id="hk"><path d="M112 24 C106 8 80 8 74 28 C70 42 58 56 56 82 C54 100 62 112 70 118 L72 142 L94 142 L96 120 C116 110 124 84 118 60 C115 50 114 40 113 34Z"/></clipPath><clipPath id="hw"><path d="M80 50 C62 62 54 88 64 126 C80 120 94 96 94 70 C94 58 88 50 80 50Z"/></clipPath></defs><path d="M40 127 C80 121 120 129 172 123" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M111 24 C120 24 126 30 124 41 C119 38 116 38 112 38Z" fill="#3a3a42" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M110 25 C115 24 118 26 119 28 L112 33Z" fill="#f0c23b"/><g clip-path="url(#hk)"><rect width="200" height="150" fill="#c9622e"/><path d="M60 0 H90 L84 60 L50 130 V20Z" fill="#a34d25"/><path d="M88 64 q8 5 16 0 t18 0" stroke="#f7dcc0" stroke-width="3" fill="none"/><path d="M88 74 q8 5 16 0 t18 0" stroke="#f7dcc0" stroke-width="3" fill="none"/><path d="M88 84 q8 5 16 0 t18 0" stroke="#f7dcc0" stroke-width="3" fill="none"/><path d="M88 94 q8 5 16 0 t18 0" stroke="#f7dcc0" stroke-width="3" fill="none"/><path d="M88 104 q8 5 16 0 t18 0" stroke="#f7dcc0" stroke-width="3" fill="none"/><rect x="60" y="116" width="44" height="30" fill="#23252c"/><path d="M60 126 H104 M60 135 H104" stroke="#fff" stroke-width="3.4"/></g><path d="M112 24 C106 8 80 8 74 28 C70 42 58 56 56 82 C54 100 62 112 70 118 L72 142 L94 142 L96 120 C116 110 124 84 118 60 C115 50 114 40 113 34Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#hw)"><rect width="200" height="150" fill="#2a2b32"/><path d="M76 50 L62 72 L82 66 L92 58Z" fill="#a34d25"/><rect x="60" y="74" width="6" height="4.6" fill="#fff"/><rect x="72" y="74" width="6" height="4.6" fill="#fff"/><rect x="84" y="74" width="6" height="4.6" fill="#fff"/><rect x="96" y="74" width="6" height="4.6" fill="#fff"/><rect x="66" y="82" width="6" height="4.6" fill="#fff"/><rect x="78" y="82" width="6" height="4.6" fill="#fff"/><rect x="90" y="82" width="6" height="4.6" fill="#fff"/><rect x="102" y="82" width="6" height="4.6" fill="#fff"/><rect x="60" y="90" width="6" height="4.6" fill="#fff"/><rect x="72" y="90" width="6" height="4.6" fill="#fff"/><rect x="84" y="90" width="6" height="4.6" fill="#fff"/><rect x="96" y="90" width="6" height="4.6" fill="#fff"/><rect x="66" y="98" width="6" height="4.6" fill="#fff"/><rect x="78" y="98" width="6" height="4.6" fill="#fff"/><rect x="90" y="98" width="6" height="4.6" fill="#fff"/><rect x="102" y="98" width="6" height="4.6" fill="#fff"/><rect x="60" y="106" width="6" height="4.6" fill="#fff"/><rect x="72" y="106" width="6" height="4.6" fill="#fff"/><rect x="84" y="106" width="6" height="4.6" fill="#fff"/><rect x="96" y="106" width="6" height="4.6" fill="#fff"/><rect x="66" y="114" width="6" height="4.6" fill="#fff"/><rect x="78" y="114" width="6" height="4.6" fill="#fff"/><rect x="90" y="114" width="6" height="4.6" fill="#fff"/><rect x="102" y="114" width="6" height="4.6" fill="#fff"/><rect x="60" y="122" width="6" height="4.6" fill="#fff"/><rect x="72" y="122" width="6" height="4.6" fill="#fff"/><rect x="84" y="122" width="6" height="4.6" fill="#fff"/><rect x="96" y="122" width="6" height="4.6" fill="#fff"/></g><path d="M80 50 C62 62 54 88 64 126 C80 120 94 96 94 70 C94 58 88 50 80 50Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M98 116 L97 125 M108 111 L108 125" stroke="#f0c23b" stroke-width="5" stroke-linecap="round"/><circle cx="102" cy="25" r="4" fill="#111"/><circle cx="103.2" cy="23.8" r="1.2" fill="#fff"/><path d="M95 19 L107 21" stroke="#16181f" stroke-width="2.4" stroke-linecap="round"/>',
  },
  {
    id: 'vulture',
    name: 'Turkey Vulture',
    closeUps: [
      { x: 86, y: 60, w: 36, mark: 'its bare red head and pale bill.', seen: 'a red face with a pale bill' },
      { x: 10, y: 36, w: 42, mark: 'the long “fingers” at the tip of its wing.', seen: 'ragged dark wingtip feathers' },
      { x: 134, y: 62, w: 44, mark: 'the two tones under its wing, dark in front and pale behind.', seen: 'a dark band beside a pale gray band' },
    ],
    art: '<g><g transform=""><path d="M86 74 C70 66 48 40 26 28 C14 22 2 20 -6 22 L2 28 L-6 31 L5 36 L-2 41 L10 45 L6 51 L20 54 C36 72 58 92 80 92Z" fill="#3a2f2a" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M8 50 L20 54 C36 72 58 92 80 92 L80 84 C60 80 38 58 16 40Z" fill="#a69d95"/><path d="M86 74 C70 66 48 40 26 28 C14 22 2 20 -6 22 L2 28 L-6 31 L5 36 L-2 41 L10 45 L6 51 L20 54 C36 72 58 92 80 92Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></g><g transform="matrix(-1 0 0 1 172 0)"><path d="M86 74 C70 66 48 40 26 28 C14 22 2 20 -6 22 L2 28 L-6 31 L5 36 L-2 41 L10 45 L6 51 L20 54 C36 72 58 92 80 92Z" fill="#3a2f2a" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M8 50 L20 54 C36 72 58 92 80 92 L80 84 C60 80 38 58 16 40Z" fill="#a69d95"/><path d="M86 74 C70 66 48 40 26 28 C14 22 2 20 -6 22 L2 28 L-6 31 L5 36 L-2 41 L10 45 L6 51 L20 54 C36 72 58 92 80 92Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></g><path d="M76 92 L70 128 C80 134 92 134 102 128 L96 92Z" fill="#4a3d36" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M80 100 L78 128 M92 100 L94 128" stroke="#2a211d" stroke-width="1.6"/><path d="M86 58 C74 58 70 74 72 88 C74 102 80 108 86 108 C92 108 98 102 100 88 C102 74 98 58 86 58Z" fill="#33291f" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M86 48 C79 48 77 54 78 60 C79 67 83 70 86 70 C89 70 93 67 94 60 C95 54 93 48 86 48Z" fill="#cf3a34" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M83 60 C83 57 89 57 89 60 L87.5 69 C87 71 85 71 84.5 69Z" fill="#f5ead6" stroke="#16181f" stroke-width="1.2"/><circle cx="81.6" cy="56" r="1.5" fill="#111"/><circle cx="90.4" cy="56" r="1.5" fill="#111"/></g>',
  },
  {
    id: 'bluebird',
    name: 'Western Bluebird',
    closeUps: [
      { x: 140, y: 64, w: 34, mark: 'the line where a male’s blue throat meets his rusty orange breast.', seen: 'blue ending at rusty orange' },
      { x: 106, y: 54, w: 36, mark: 'the rusty orange that runs from a male’s breast up onto his back.', seen: 'a rusty patch between two blues' },
      { x: 76, y: 96, w: 38, mark: 'the shiny blue of a male’s wing.', seen: 'plain bright blue feathers' },
    ],
    art: '<defs><clipPath id="c8"><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z"/></clipPath><clipPath id="w8"><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z"/></clipPath></defs><path d="M58 139 C90 135 130 142 176 137" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M104 118 L101 136 M119 117 L117 137" stroke="#26262c" stroke-width="3.4" stroke-linecap="round"/><path d="M148 39 L164 45 L150 48 Z" fill="#16181f" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#c8)"><rect x="-20" width="220" height="150" fill="#d9d6d2"/><path d="M-20 0 H200 V54 C150 66 130 62 122 56 L62 112 L-20 150Z" fill="#2453b8"/><path d="M122 58 C136 66 150 64 160 56 L166 86 C152 112 124 116 104 108 C124 100 130 78 122 58Z" fill="#c8602c"/><path d="M112 46 C104 50 92 56 84 66 L112 66 L122 56Z" fill="#b5572c"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="#2f62cc"/><g clip-path="url(#w8)"><path d="M50 107 L112 82 M62 110 L118 92 M58 98 L104 72" stroke="#173a86" stroke-width="2" fill="none"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="134" cy="36" r="4.6" fill="#fff"/><circle cx="134" cy="36" r="3.6" fill="#111"/><circle cx="135.2" cy="34.7" r="1.1" fill="#fff"/>',
  },
  {
    id: 'sparrow',
    name: 'White-crowned Sparrow',
    closeUps: [
      { x: 116, y: 40, w: 34, mark: 'its black and white head stripes. On a young one they’re brown and gray.', seen: 'black and white stripes' },
      { x: 155, y: 45, w: 32, mark: 'its pale bill, which can be yellow, orange or pink.', seen: 'a short orange-yellow bill on a gray face' },
      { x: 97, y: 80, w: 36, mark: 'the two white bars on its brown wing.', seen: 'two white bars on brown' },
    ],
    art: '<defs><clipPath id="c5"><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z"/></clipPath><clipPath id="w5"><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z"/></clipPath></defs><path d="M58 139 C90 135 130 142 176 137" stroke="#8a6a4a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M104 118 L101 136 M119 117 L117 137" stroke="#c98f66" stroke-width="3.4" stroke-linecap="round"/><path d="M148 38 C156 37 162 41 165 45 C160 49 155 49 150 49 Z" fill="#eda04f" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><g clip-path="url(#c5)"><rect x="-20" width="220" height="150" fill="#b9b6b1"/><path d="M108 48 C96 54 76 62 60 82 L0 124 L30 130 L70 108 L118 66Z" fill="#8c6a4c"/><path d="M80 112 C110 116 136 108 150 88 L150 130 H80Z" fill="#dedad3"/><path d="M96 40 C104 8 146 6 152 34" stroke="#fff" stroke-width="16" fill="none"/><path d="M101 46 C106 17 138 13 150 31" stroke="#111" stroke-width="6.5" fill="none"/><path d="M106 50 C112 24 136 20 150 35" stroke="#fff" stroke-width="6" fill="none"/><path d="M107 52 C114 42 122 38 134 38" stroke="#111" stroke-width="5.5" fill="none"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="#8c6242"/><g clip-path="url(#w5)"><path d="M50 107 L112 82 M62 110 L118 92 M58 98 L104 72" stroke="#4f3421" stroke-width="2" fill="none"/><path d="M92 66 L112 92 M80 76 L98 98" stroke="#fff" stroke-width="3"/></g><path d="M112 60 C90 58 66 84 42 109 C76 112 108 104 123 86 C129 76 123 62 112 60 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"/><path d="M149 38 C145 19 118 14 106 30 C98 45 78 57 62 78 L14 116 L28 126 L74 112 C100 128 138 120 150 92 C158 72 152 56 150 48 Z" fill="none" stroke="#16181f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="135" cy="38" r="4.6" fill="#fff"/><circle cx="135" cy="38" r="3.6" fill="#111"/><circle cx="136.2" cy="36.7" r="1.1" fill="#fff"/>',
  },
];

// One entry a day: the bird, and which of its close-ups opens the puzzle. The
// same bird never comes back within five days. After the last entry the list
// starts over, so add new birds at the end before then: an entry added
// later than that would change the days already counted.
export const SCHEDULE: [bird: string, closeUp: number][] = [
  ['woodpecker', 0],
  ['phoebe', 0],
  ['bluebird', 1],
  ['hawk', 0],
  ['hummingbird', 2],
  ['crow', 0],
  ['sparrow', 2],
  ['vulture', 2],
  ['robin', 2],
  ['junco', 0],
  ['bluebird', 2],
  ['crow', 2],
  ['sparrow', 1],
  ['hawk', 1],
  ['robin', 1],
  ['vulture', 0],
  ['junco', 2],
  ['woodpecker', 2],
  ['dove', 0],
  ['jay', 0],
  ['hummingbird', 0],
  ['bluebird', 0],
  ['phoebe', 1],
  ['sparrow', 0],
  ['woodpecker', 1],
  ['jay', 2],
  ['dove', 1],
  ['vulture', 1],
  ['hummingbird', 1],
  ['hawk', 2],
  ['junco', 1],
  ['phoebe', 2],
  ['jay', 1],
  ['crow', 1],
  ['robin', 0],
  ['dove', 2],
];
