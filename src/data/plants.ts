/** Mock garden data. There is no backend: everything lives in memory. */

export type PlantKind =
  | 'monstera'
  | 'snake'
  | 'fern'
  | 'pothos'
  | 'fiddle'
  | 'lily'
  | 'zz'
  | 'calathea';

export type PlantStatus = 'thirsty' | 'happy' | 'needs-light';
export type Room = 'Living room' | 'Bedroom' | 'Kitchen' | 'Office';
export type Light = 'Bright, indirect' | 'Medium' | 'Low to bright' | 'Bright, direct';
export type Humidity = 'Low' | 'Medium' | 'High';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type CareTip = {
  title: string;
  body: string;
};

export type Plant = {
  id: string;
  name: string;
  species: string;
  kind: PlantKind;
  room: Room;
  status: PlantStatus;
  wateringEveryDays: number;
  light: Light;
  humidity: Humidity;
  tips: CareTip[];
  /** Days since the last watering; 0 means watered today. */
  lastWateredDaysAgo: number;
  /** Planned watering days in the 7-day strip, as offsets from today (0–6). */
  waterDays: number[];
};

export type Species = {
  id: string;
  name: string;
  latin: string;
  kind: PlantKind;
  difficulty: Difficulty;
  wateringEveryDays: number;
  light: Light;
  humidity: Humidity;
  tips: CareTip[];
};

export const ROOMS: readonly Room[] = ['Living room', 'Bedroom', 'Kitchen', 'Office'];

/** Watering days in the next week, starting with the first day the plant is due. */
export function planWaterDays(wateringEveryDays: number, lastWateredDaysAgo: number): number[] {
  const days: number[] = [];
  const firstDue = Math.max(0, wateringEveryDays - lastWateredDaysAgo);
  for (let day = firstDue; day < 7; day += Math.max(1, wateringEveryDays)) days.push(day);
  return days;
}

export const SPECIES: readonly Species[] = [
  {
    id: 'monstera',
    name: 'Monstera',
    latin: 'Monstera deliciosa',
    kind: 'monstera',
    difficulty: 'Easy',
    wateringEveryDays: 7,
    light: 'Bright, indirect',
    humidity: 'Medium',
    tips: [
      { title: 'Let the top dry out', body: 'Water when the top 5 cm of soil is dry. Soggy roots are the main thing that harms a monstera.' },
      { title: 'Wipe the big leaves', body: 'Dust blocks light. Wipe each leaf with a damp cloth about once a month.' },
      { title: 'Give it something to climb', body: 'A moss pole helps it grow bigger leaves with more of the classic splits.' },
    ],
  },
  {
    id: 'snake',
    name: 'Snake plant',
    latin: 'Dracaena trifasciata',
    kind: 'snake',
    difficulty: 'Easy',
    wateringEveryDays: 14,
    light: 'Low to bright',
    humidity: 'Low',
    tips: [
      { title: 'Less is more', body: 'Water only when the soil is completely dry. In winter that can mean once a month.' },
      { title: 'Happy almost anywhere', body: 'It copes with dim corners, but grows faster near a bright window.' },
      { title: 'Use a gritty mix', body: 'Cactus soil drains quickly and keeps the roots from rotting.' },
    ],
  },
  {
    id: 'fern',
    name: 'Boston fern',
    latin: 'Nephrolepis exaltata',
    kind: 'fern',
    difficulty: 'Medium',
    wateringEveryDays: 3,
    light: 'Medium',
    humidity: 'High',
    tips: [
      { title: 'Keep it evenly moist', body: 'The soil should feel like a wrung-out sponge, never bone dry.' },
      { title: 'Raise the humidity', body: 'A bathroom or a tray of wet pebbles keeps the fronds from browning.' },
      { title: 'Trim brown fronds', body: 'Cut them at the base to make room for fresh growth.' },
    ],
  },
  {
    id: 'pothos',
    name: 'Golden pothos',
    latin: 'Epipremnum aureum',
    kind: 'pothos',
    difficulty: 'Easy',
    wateringEveryDays: 7,
    light: 'Low to bright',
    humidity: 'Medium',
    tips: [
      { title: 'Watch the leaves', body: 'Slightly droopy leaves mean it is thirsty. It perks up within hours of a drink.' },
      { title: 'Pinch for fullness', body: 'Snip long vines just above a leaf to make the plant bushier.' },
      { title: 'Easy to share', body: 'Cuttings root in a glass of water in two to three weeks.' },
    ],
  },
  {
    id: 'fiddle',
    name: 'Fiddle leaf fig',
    latin: 'Ficus lyrata',
    kind: 'fiddle',
    difficulty: 'Hard',
    wateringEveryDays: 9,
    light: 'Bright, direct',
    humidity: 'Medium',
    tips: [
      { title: 'Find a spot and stay', body: 'Figs dislike being moved. Pick a bright window and leave it there.' },
      { title: 'Rotate monthly', body: 'A quarter turn each month keeps the trunk growing straight.' },
      { title: 'Brown spots?', body: 'Spots in the middle of a leaf usually mean overwatering. Let it dry out more.' },
    ],
  },
  {
    id: 'lily',
    name: 'Peace lily',
    latin: 'Spathiphyllum wallisii',
    kind: 'lily',
    difficulty: 'Easy',
    wateringEveryDays: 5,
    light: 'Medium',
    humidity: 'High',
    tips: [
      { title: 'It will tell you', body: 'A peace lily droops dramatically when thirsty and recovers soon after watering.' },
      { title: 'Filtered water helps', body: 'Brown leaf tips often come from chlorine. Let tap water stand overnight.' },
      { title: 'More flowers', body: 'Brighter, indirect light encourages the white blooms.' },
    ],
  },
  {
    id: 'zz',
    name: 'ZZ plant',
    latin: 'Zamioculcas zamiifolia',
    kind: 'zz',
    difficulty: 'Easy',
    wateringEveryDays: 14,
    light: 'Low to bright',
    humidity: 'Low',
    tips: [
      { title: 'Built for neglect', body: 'Its roots store water, so it is fine if you forget it for a few weeks.' },
      { title: 'Yellow leaves', body: 'Yellowing usually means too much water, not too little.' },
      { title: 'Glossy by nature', body: 'Skip leaf shine products. A damp cloth is all it needs.' },
    ],
  },
  {
    id: 'calathea',
    name: 'Calathea',
    latin: 'Goeppertia orbifolia',
    kind: 'calathea',
    difficulty: 'Hard',
    wateringEveryDays: 4,
    light: 'Medium',
    humidity: 'High',
    tips: [
      { title: 'Soft water only', body: 'Rain or filtered water prevents crispy brown edges.' },
      { title: 'Never let it dry out', body: 'Keep the soil lightly moist, but not soggy.' },
      { title: 'Watch it move', body: 'The leaves fold up at night and open in the morning. That is normal.' },
    ],
  },
];

export function speciesById(id: string): Species {
  const species = SPECIES.find((item) => item.id === id);
  if (!species) throw new Error(`Unknown species: ${id}`);
  return species;
}

function seedPlant(
  id: string,
  name: string,
  speciesId: string,
  room: Room,
  status: PlantStatus,
  lastWateredDaysAgo: number,
): Plant {
  const species = speciesById(speciesId);
  return {
    id,
    name,
    species: species.name,
    kind: species.kind,
    room,
    status,
    wateringEveryDays: species.wateringEveryDays,
    light: species.light,
    humidity: species.humidity,
    tips: species.tips,
    lastWateredDaysAgo,
    waterDays: planWaterDays(species.wateringEveryDays, lastWateredDaysAgo),
  };
}

export const INITIAL_PLANTS: readonly Plant[] = [
  seedPlant('monty', 'Monty', 'monstera', 'Living room', 'thirsty', 7),
  seedPlant('fern', 'Fern', 'fern', 'Bedroom', 'happy', 1),
  seedPlant('penny', 'Penny', 'pothos', 'Kitchen', 'thirsty', 8),
  seedPlant('figgy', 'Figgy', 'fiddle', 'Office', 'needs-light', 3),
  seedPlant('lily', 'Lily', 'lily', 'Bedroom', 'thirsty', 5),
  seedPlant('zed', 'Zed', 'zz', 'Office', 'happy', 6),
];
