// Scene registry: metadata, difficulty, and the difference catalogue.
// Differences are listed roughly easy-to-subtle; a level uses the first
// `count` of them, and remix rounds reach deeper into the list.
import { paintHarbor } from './paint-harbor.js';
import { paintGreenhouse } from './paint-greenhouse.js';
import { paintMarket } from './paint-market.js';
import { paintObservatory } from './paint-observatory.js';

function diff(id, x, y, r, label) {
  return { id, x, y, r, label };
}

export const SCENES = [
  {
    id: 'harbor',
    name: 'Lantern Harbor',
    emoji: '🏮',
    blurb: 'Dusk over the waterfront — lanterns, sailboats and one very smug cat.',
    count: 7,
    seconds: 180,
    paint: paintHarbor,
    differences: [
      diff('h-lighthouse', 79, 336, 34, 'The lighthouse stripe changed colour'),
      diff('h-sign', 461, 362, 34, 'The tea-shop sign now says SEA'),
      diff('h-cat', 100, 495, 32, 'The dock cat has vanished'),
      diff('h-sail-star', 225, 438, 32, 'The star is missing from the sail'),
      diff('h-moon', 505, 72, 38, 'The moon became a crescent'),
      diff('h-lantern', 175, 243, 32, 'A lantern is missing from the string'),
      diff('h-window', 271, 326, 28, 'The round attic window went dark'),
      diff('h-clock', 364, 292, 28, 'The tower clock tells a different time'),
      diff('h-birds', 262, 80, 30, 'An extra bird joined the flock'),
      diff('h-smoke', 474, 222, 34, 'The chimney smoke is gone'),
      diff('h-flag', 518, 430, 30, 'The little boat flies a teal flag now'),
      diff('h-reflection', 332, 508, 32, 'A lantern reflection is missing'),
    ],
  },
  {
    id: 'greenhouse',
    name: 'The Glasshouse',
    emoji: '🌿',
    blurb: 'Morning in the greenhouse — butterflies, seed jars and a wandering snail.',
    count: 8,
    seconds: 170,
    paint: paintGreenhouse,
    differences: [
      diff('g-flower', 96, 474, 36, 'The big flower turned blue'),
      diff('g-sign', 300, 94, 38, 'The hanging sign now says HERBS'),
      diff('g-sun', 522, 72, 44, 'The sun lost some rays'),
      diff('g-pot', 492, 285, 34, 'A red pot is missing from the shelf'),
      diff('g-hanging', 128, 132, 38, 'A hanging plant has vanished'),
      diff('g-butterfly', 318, 196, 32, 'An extra butterfly appeared'),
      diff('g-can', 498, 488, 40, 'The watering can turned purple'),
      diff('g-leaf', 204, 396, 36, 'The monstera lost a leaf'),
      diff('g-jar', 222, 300, 28, 'A seed jar is missing'),
      diff('g-mushroom', 58, 522, 28, 'One mushroom cap is gone'),
      diff('g-snail', 356, 500, 36, 'A snail moved onto the path'),
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    emoji: '🍜',
    blurb: 'Spice sacks, noodle steam and lantern light — mind the price tags.',
    count: 9,
    seconds: 160,
    paint: paintMarket,
    differences: [
      diff('m-awning', 110, 272, 44, 'The fruit stall awning turned teal'),
      diff('m-sign', 490, 345, 40, 'The noodle sign lost its last letter'),
      diff('m-cat', 306, 512, 34, 'The market cat has wandered off'),
      diff('m-umbrella', 492, 262, 44, 'The parasol changed colour'),
      diff('m-lantern', 446, 202, 32, 'A lantern is missing overhead'),
      diff('m-price', 112, 404, 28, 'The price tag went up'),
      diff('m-fruit', 74, 420, 34, 'Half the oranges are gone'),
      diff('m-barrel', 548, 500, 36, 'An extra barrel appeared'),
      diff('m-jars', 300, 392, 30, 'A spice jar is missing'),
      diff('m-banner', 79, 148, 30, 'A star fell off the bunting'),
      diff('m-moon', 66, 64, 34, 'The moon became a crescent'),
    ],
  },
  {
    id: 'observatory',
    name: 'Starpeak Observatory',
    emoji: '🔭',
    blurb: 'Snow, starlight and a telescope aimed at the ladle constellation.',
    count: 10,
    seconds: 150,
    paint: paintObservatory,
    differences: [
      diff('o-telescope', 242, 291, 40, 'The telescope turned red'),
      diff('o-flag', 279, 255, 30, 'The dome flag changed colour'),
      diff('o-comet', 392, 78, 40, 'The comet has vanished'),
      diff('o-scarf', 196, 470, 32, 'The snowman swapped scarves'),
      diff('o-window', 517, 429, 28, 'A cabin window went dark'),
      diff('o-pine', 92, 480, 40, 'A pine tree is missing'),
      diff('o-owl', 556, 428, 32, 'The owl flew away'),
      diff('o-lantern', 372, 500, 30, 'A path lantern is missing'),
      diff('o-star', 186, 96, 30, 'A constellation star is missing'),
      diff('o-moon', 532, 70, 36, 'The moon became a crescent'),
      diff('o-snowcap', 120, 272, 40, 'The snow cap shrank'),
      diff('o-wreath', 483, 440, 28, 'The door wreath is gone'),
    ],
  },
];

/**
 * Build the level plan for a round. Rounds past the fourth scene remix the
 * scenes with more differences and less time.
 */
export function levelPlan(round) {
  const scene = SCENES[round % SCENES.length];
  const lap = Math.floor(round / SCENES.length);
  const count = Math.min(scene.differences.length, scene.count + lap * 2);
  const seconds = Math.max(75, scene.seconds - lap * 25);
  return {
    round,
    scene,
    lap,
    seconds,
    differences: scene.differences.slice(0, count),
    title: lap === 0
      ? `Level ${round + 1} · ${scene.name}`
      : `Remix ${lap + 1} · ${scene.name}`,
  };
}
