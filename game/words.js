// The Vowel Bandit's loot: a bank of everyday English words, grouped in three
// tiers of growing length, plus the plan that turns a seed into one game of
// ten rounds. The bandit always steals vowels, and the later the round, the
// greedier he gets: early rounds leave one vowel behind as a clue, the middle
// rounds leave a vowel only in short words, and the last rounds take them all.

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** Words of 4-5 letters for the opening rounds: short, friendly, picture-book words. */
export const TIER_ONE = [
  'BOAT', 'RAIN', 'MOON', 'TREE', 'FIRE',
  'WAVE', 'CAKE', 'LION', 'IDEA', 'BEACH',
  'PEACH', 'TRAIN', 'CLOUD', 'JUICE', 'EAGLE',
  'APPLE', 'HOUSE', 'MOUSE', 'OCEAN', 'PIANO',
  'RADIO', 'QUEEN', 'SNAKE', 'WATER', 'HONEY',
  'MONEY', 'ROBOT', 'LEMON', 'MELON', 'TIGER',
];

/** Words of 6-7 letters for the middle rounds: schoolyard and kitchen-table words. */
export const TIER_TWO = [
  'BANANA', 'ORANGE', 'PURPLE', 'SILVER', 'DOCTOR',
  'GUITAR', 'PENCIL', 'WINDOW', 'GARDEN', 'RABBIT',
  'TURTLE', 'COFFEE', 'BALLOON', 'RAINBOW', 'TEACHER',
  'POPCORN', 'DOLPHIN', 'PENGUIN', 'MORNING', 'EVENING',
  'CAPTAIN', 'MUSTARD', 'PICNIC', 'ROCKET', 'CASTLE',
];

/** Words of 8-10 letters for the getaway rounds: the heavy sacks. */
export const TIER_THREE = [
  'ELEPHANT', 'POLICEMAN', 'COMPUTER', 'SANDWICH', 'KANGAROO',
  'ALLIGATOR', 'PINEAPPLE', 'CHOCOLATE', 'ADVENTURE', 'TELESCOPE',
  'CROCODILE', 'HELICOPTER', 'STRAWBERRY', 'WATERMELON', 'SKATEBOARD',
  'TOOTHBRUSH', 'BREAKFAST', 'DINOSAUR', 'OCTOPUS', 'BUTTERFLY',
];

/** How many words each tier contributes to one game, in play order. */
const TIER_PICKS = [
  { bank: TIER_ONE, count: 3 },
  { bank: TIER_TWO, count: 4 },
  { bank: TIER_THREE, count: 3 },
];

/** A tiny seeded random generator (xorshift32): one seed, one repeatable game. */
export function createRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

/** The indexes of a word's vowels, left to right: the blanks the bandit leaves behind. */
export function vowelIndexes(word) {
  const found = [];
  for (let i = 0; i < word.length; i += 1) {
    if (VOWELS.includes(word[i])) found.push(i);
  }
  return found;
}

/**
 * How many of a word's vowels the bandit steals in a round (rounds count from 1).
 * Round 1-3: all but one. Round 4-7: all but one in words under 7 letters, else all.
 * Round 8-10: every last one.
 */
export function stolenCount(word, round) {
  const total = vowelIndexes(word).length;
  if (round <= 3) return Math.max(1, total - 1);
  if (round <= 7) return word.length < 7 ? Math.max(1, total - 1) : total;
  return total;
}

/** Seconds on the getaway timer for a round: it shrinks as the rounds go on. */
export function roundSeconds(round) {
  return Math.max(9, 21 - round);
}

/**
 * Pick the ten words of one game from the tiers, shuffled within each tier by
 * the seeded random, so a seed always deals the same game.
 */
export function planGame(random) {
  const words = [];
  for (const { bank, count } of TIER_PICKS) {
    const deck = [...bank];
    for (let i = deck.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    words.push(...deck.slice(0, count));
  }
  return words;
}
