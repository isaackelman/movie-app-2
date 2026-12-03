import { photos } from './site.js';

// PLACEHOLDER CONTENT: inclusions, finishes and upgrades below are indicative
// and must be checked against the real specification. `price` is null until
// confirmed; set a number (AUD) and the page and configurator show it.

const exterior = {
  id: 'exterior',
  label: 'Exterior',
  type: 'swatch',
  choices: [
    { id: 'charcoal', name: 'Charcoal', swatch: '#2c3133', price: null },
    { id: 'timber', name: 'Natural timber', swatch: '#a67c52', price: null },
    { id: 'warm-white', name: 'Warm white', swatch: '#ebe8e1', price: null },
  ],
};

const lining = {
  id: 'lining',
  label: 'Interior lining',
  type: 'choice',
  choices: [
    { id: 'white', name: 'White lining', note: 'Standard', price: null },
    { id: 'timber', name: 'Light timber lining', note: 'Upgrade', price: null },
  ],
};

const flooring = {
  id: 'flooring',
  label: 'Flooring',
  type: 'choice',
  choices: [
    { id: 'standard', name: 'Standard flooring', note: 'Standard', price: null },
    { id: 'premium', name: 'Premium flooring', note: 'Upgrade', price: null },
  ],
};

const homeUpgrades = {
  id: 'upgrades',
  label: 'Add to it',
  type: 'multi',
  choices: [
    { id: 'kitchenette', name: 'Kitchenette', price: null },
    { id: 'bathroom', name: 'Bathroom with shower, toilet and vanity', price: null },
    { id: 'air-con', name: 'Split-system air conditioning', price: null },
    { id: 'glazing', name: 'Upgraded glazing', price: null },
    { id: 'deck', name: 'Deck and steps', price: null },
    { id: 'lighting', name: 'External lighting', price: null },
    { id: 'furniture', name: 'Furniture package', price: null },
  ],
};

export const products = [
  {
    id: 'tiny-home-3x5',
    name: 'Tiny Home 3 × 5',
    short: 'Tiny Home 3×5',
    footprint: '3 × 5 m',
    area: '15 m²',
    suited: 'Guest stays, a teenager’s retreat, a place for one',
    line: 'Fifteen square metres, with a door that closes behind you.',
    description: [
      'The smaller of our two tiny homes sits on a three-by-five metre footprint. That is enough for a bed, a place to sit and somewhere to put a bag down, and it is the easier of the two to place on a tight site.',
      'Start with the room as it comes, or add a kitchenette and bathroom to make it self-contained.',
    ],
    included: [
      'Structural frame and external cladding',
      'Insulated walls and roof',
      'Windows and external door',
      'Internal wall lining and flooring',
      'Electrical fit-out and lighting',
    ],
    price: null,
    image: photos.podTimber,
    detail: photos.windowSeat,
    alt: 'A timber-clad pod with glazed double doors',
    detailAlt: 'A window seat with cushions beside a timber wall',
    options: [exterior, lining, flooring, homeUpgrades],
  },
  {
    id: 'tiny-home-3x6',
    name: 'Tiny Home 3 × 6',
    short: 'Tiny Home 3×6',
    footprint: '3 × 6 m',
    area: '18 m²',
    suited: 'Longer stays, family visits, a self-contained guest house',
    line: 'One more metre, and a room becomes a small home.',
    description: [
      'Eighteen square metres on a three-by-six metre footprint. The extra metre is what lets you separate sleeping from sitting, or fit a kitchenette and bathroom without giving up the living space.',
      'It is the design we suggest when someone will stay for weeks, not weekends.',
    ],
    included: [
      'Structural frame and external cladding',
      'Insulated walls and roof',
      'Windows and external door',
      'Internal wall lining and flooring',
      'Electrical fit-out and lighting',
    ],
    price: null,
    image: '/photos/tiny-home-3x6.jpg',
    detail: photos.galley,
    alt: 'A black cabin with a full glass wall on a timber deck in a garden at dusk',
    detailAlt: 'A bright galley interior with timber benchtops',
    options: [exterior, lining, flooring, homeUpgrades],
  },
  {
    id: 'studio-office-3x2',
    name: 'Studio Office 3 × 2',
    short: 'Studio Office 3×2',
    footprint: '3 × 2 m',
    area: '6 m²',
    suited: 'Working from home, study, a quiet room for one',
    line: 'Six square metres, a desk and a door.',
    description: [
      'A room for one person and their work, on a three-by-two metre footprint. Far enough from the house to be at work, close enough to be home for lunch.',
      'Power and lighting are part of the build. Add a built-in desk, extra data points or air conditioning if the job calls for it.',
    ],
    included: [
      'Structural frame and external cladding',
      'Insulated walls and roof',
      'Window and glazed door',
      'Internal wall lining and flooring',
      'Power points and lighting',
    ],
    price: null,
    image: photos.deskView,
    detail: photos.deskPlant,
    alt: 'A desk facing a wide window with a garden view',
    detailAlt: 'A timber desk and chair surrounded by plants',
    options: [
      exterior,
      lining,
      flooring,
      {
        id: 'upgrades',
        label: 'Add to it',
        type: 'multi',
        choices: [
          { id: 'desk', name: 'Built-in desk', price: null },
          { id: 'data', name: 'Extra power and data points', price: null },
          { id: 'air-con', name: 'Split-system air conditioning', price: null },
          { id: 'glazing', name: 'Upgraded glazing', price: null },
          { id: 'deck', name: 'Deck and steps', price: null },
          { id: 'lighting', name: 'External lighting', price: null },
        ],
      },
    ],
  },
  {
    id: 'outdoor-shower-pod',
    name: 'Outdoor Shower Pod',
    short: 'Outdoor Shower Pod',
    footprint: null,
    area: null,
    suited: 'Pools, beach houses, the end of a muddy day',
    line: 'A private shower that lives outside.',
    description: [
      'A freestanding shower enclosure for beside the pool, behind the beach house or next to the back door. It keeps sand, chlorine and mud out of the house.',
      'Tell us where it is going and what water supply is nearby, and we will confirm the size and fittings that suit.',
    ],
    included: ['Enclosure and door', 'Shower fittings', 'Floor base'],
    price: null,
    image: photos.showerWall,
    detail: photos.showerHand,
    alt: 'An outdoor shower running against a white wall and dark foliage',
    detailAlt: 'A hand reaching into the spray of an outdoor shower',
    options: [
      exterior,
      {
        id: 'upgrades',
        label: 'Add to it',
        type: 'multi',
        choices: [
          { id: 'mixer', name: 'Hot and cold mixer', price: null },
          { id: 'deck', name: 'Timber deck base', price: null },
          { id: 'bench', name: 'Bench and hooks', price: null },
          { id: 'lighting', name: 'External lighting', price: null },
        ],
      },
    ],
  },
];

export const intendedUses = [
  'Guest accommodation',
  'Family member living on site',
  'Home office or studio',
  'Short-stay rental',
  'Holiday use',
  'Something else',
];

// The display face draws a faint multiplication sign, so set it in the text face.
export const x = (name) => name.replace(/×/g, '<span class="x">×</span>');
