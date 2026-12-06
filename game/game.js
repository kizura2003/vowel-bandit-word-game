// Vowel Bandit: the whole game in one module — state, scoring, screens and the
// screenshot staging behind ?shot=. The bandit steals vowels from a word; the
// player puts them back one blank at a time, in order, against a shrinking
// getaway timer. Ten words make a game.
import { VOWELS, createRandom, planGame, roundSeconds, stolenCount, vowelIndexes } from './words.js';

const WORDS_PER_GAME = 10;
const POINTS_PER_VOWEL = 10;
/** From this streak on, every correct vowel pays double: the poster promises it. */
const HOT_STREAK = 3;
const WRONG_TIME_PENALTY = 2;

const PRAISE = ['Got one back!', 'The sack is leaking vowels!', 'Nice grab, Sheriff!', 'He felt that one!'];

// ---------- state ----------

/** A fresh game: ten planned words, an empty score, the first round set up. */
function createGame(seed) {
  const random = createRandom(seed);
  const state = {
    random,
    words: planGame(random),
    round: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    results: [],
    word: '',
    stolen: [],
    filled: new Set(),
    timeLeft: 0,
    timeLimit: 0,
    feedback: { text: '', kind: '' },
    lastWrong: null,
    lastRight: null,
    over: false,
  };
  setupRound(state);
  return state;
}

/** Rob the current word: choose which vowels the bandit takes and reset the timer. */
function setupRound(state) {
  state.word = state.words[state.round];
  const indexes = vowelIndexes(state.word);
  const shuffled = [...indexes];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(state.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  state.stolen = shuffled.slice(0, stolenCount(state.word, state.round + 1)).sort((a, b) => a - b);
  state.filled = new Set();
  state.timeLimit = roundSeconds(state.round + 1);
  state.timeLeft = state.timeLimit;
  state.feedback = { text: '', kind: '' };
  state.lastWrong = null;
  state.lastRight = null;
}

/** The blank the player is aiming at: the first stolen vowel not yet restored. */
function nextBlank(state) {
  return state.stolen.find((index) => !state.filled.has(index));
}

/**
 * One pick, scored by the real rules. Returns 'correct', 'complete', 'wrong'
 * or 'escaped' (a wrong pick that burns the last of the timer).
 */
function pickVowel(state, vowel) {
  const blank = nextBlank(state);
  if (blank === undefined) return 'correct';
  if (state.word[blank] !== vowel) {
    state.streak = 0;
    state.lastWrong = vowel;
    state.lastRight = null;
    state.timeLeft = Math.max(0, state.timeLeft - WRONG_TIME_PENALTY);
    state.feedback = { text: `Nope — not ${vowel}! The timer burns ${WRONG_TIME_PENALTY} seconds.`, kind: 'bad' };
    return state.timeLeft <= 0 ? 'escaped' : 'wrong';
  }
  state.filled.add(blank);
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  state.lastRight = vowel;
  state.lastWrong = null;
  state.score += state.streak >= HOT_STREAK ? POINTS_PER_VOWEL * 2 : POINTS_PER_VOWEL;
  if (nextBlank(state) === undefined) {
    const bonus = state.word.length * 2 + Math.ceil(state.timeLeft);
    state.score += bonus;
    state.feedback = { text: `${state.word} rescued! Bonus +${bonus}.`, kind: 'good' };
    return 'complete';
  }
  state.feedback = { text: PRAISE[Math.floor(state.random() * PRAISE.length)], kind: 'good' };
  return 'correct';
}

/** Close the current round's book: rescued or got away, then on to the next word. */
function settleWord(state, rescued) {
  state.results.push({ word: state.word, rescued });
  if (!rescued) {
    state.streak = 0;
    state.feedback = { text: `Too late — the bandit got away with ${state.word}!`, kind: 'bad' };
  }
  state.round += 1;
  if (state.round >= WORDS_PER_GAME) state.over = true;
  else setupRound(state);
}

/** The rank a final score earns, from rookie to legend. */
function rankForScore(score) {
  if (score >= 500) return 'Sheriff of Spelling';
  if (score >= 320) return 'Vowel Ranger';
  if (score >= 160) return 'Vowel Deputy';
  return 'Vowel Rookie';
}

// ---------- rendering ----------

const el = (id) => document.getElementById(id);
const screens = { start: el('screen-start'), play: el('screen-play'), end: el('screen-end') };

function showScreen(name) {
  for (const [key, node] of Object.entries(screens)) node.classList.toggle('hidden', key !== name);
  el('status').textContent = name === 'play' ? 'The chase is on.' : name === 'end' ? 'The chase is over.' : 'Vowel Bandit. Press Start the Chase.';
}

function renderHud(state) {
  el('hud-score').textContent = String(state.score);
  el('hud-streak').textContent = `×${state.streak}`;
  el('hud-round').textContent = `${Math.min(state.round + 1, WORDS_PER_GAME)} / ${WORDS_PER_GAME}`;
  el('progress-line').textContent = `WORD ${Math.min(state.round + 1, WORDS_PER_GAME)} OF ${WORDS_PER_GAME}`;
}

function renderTimer(state) {
  const fill = el('timer-fill');
  const pct = Math.max(0, (state.timeLeft / state.timeLimit) * 100);
  fill.style.width = `${pct}%`;
  fill.classList.toggle('low', pct < 30);
}

function renderWord(state) {
  const row = el('word-row');
  row.textContent = '';
  const blank = nextBlank(state);
  [...state.word].forEach((letter, index) => {
    const tile = document.createElement('span');
    if (!state.stolen.includes(index)) {
      tile.className = 'letter';
      tile.textContent = letter;
    } else if (state.filled.has(index)) {
      tile.className = 'letter filled';
      tile.textContent = letter;
    } else {
      tile.className = 'letter blank' + (index === blank ? ' next' : '');
      tile.textContent = letter;
    }
    row.appendChild(tile);
  });
}

function renderFeedback(state) {
  const node = el('feedback');
  node.textContent = state.feedback.text;
  node.className = `feedback ${state.feedback.kind}`;
}

function renderTiles(state, onPick) {
  const row = el('tile-row');
  row.textContent = '';
  for (const vowel of VOWELS) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'vowel-tile';
    tile.textContent = vowel;
    tile.setAttribute('aria-label', `Pick the vowel ${vowel}`);
    if (state.lastWrong === vowel) tile.classList.add('wrong');
    if (state.lastRight === vowel) tile.classList.add('right');
    tile.addEventListener('click', () => onPick(vowel));
    row.appendChild(tile);
  }
}

function renderPlay(state, onPick) {
  renderHud(state);
  renderTimer(state);
  renderWord(state);
  renderFeedback(state);
  renderTiles(state, onPick);
}

function renderEnd(state) {
  el('rank-badge').textContent = rankForScore(state.score);
  el('final-score').textContent = String(state.score);
  const rescued = state.results.filter((r) => r.rescued).length;
  el('tally-line').textContent = `Best streak ×${state.bestStreak} · ${rescued} of ${WORDS_PER_GAME} words rescued`;
  const list = el('rescued-list');
  list.textContent = '';
  for (const result of state.results) {
    const item = document.createElement('li');
    item.textContent = result.word;
    if (!result.rescued) item.className = 'got-away';
    list.appendChild(item);
  }
}

// ---------- live play ----------

let live = null; // { state, timerId, busy }

function stopTimer() {
  if (live && live.timerId !== null) window.clearInterval(live.timerId);
  if (live) live.timerId = null;
}

function startChase(seed) {
  stopTimer();
  const state = createGame(seed);
  live = { state, timerId: null, busy: false };
  showScreen('play');
  renderPlay(state, handlePick);
  live.timerId = window.setInterval(tickTimer, 100);
}

function tickTimer() {
  if (!live || live.busy) return;
  const state = live.state;
  state.timeLeft = Math.max(0, state.timeLeft - 0.1);
  renderTimer(state);
  if (state.timeLeft <= 0) wordEscaped();
}

function pauseThen(next) {
  live.busy = true;
  window.setTimeout(() => {
    if (!live) return;
    live.busy = false;
    next();
  }, 850);
}

function wordComplete() {
  renderPlay(live.state, handlePick);
  pauseThen(() => {
    settleWord(live.state, true);
    if (live.state.over) finishChase();
    else renderPlay(live.state, handlePick);
  });
}

function wordEscaped() {
  const state = live.state;
  if (nextBlank(state) !== undefined && state.feedback.kind !== 'bad') {
    state.feedback = { text: `Too late — the bandit got away with ${state.word}!`, kind: 'bad' };
  }
  renderPlay(state, handlePick);
  pauseThen(() => {
    settleWord(state, false);
    if (state.over) finishChase();
    else renderPlay(state, handlePick);
  });
}

function finishChase() {
  stopTimer();
  showScreen('end');
  renderEnd(live.state);
}

function handlePick(vowel) {
  if (!live || live.busy) return;
  const state = live.state;
  const outcome = pickVowel(state, vowel);
  if (outcome === 'complete') {
    wordComplete();
    return;
  }
  if (outcome === 'escaped') {
    wordEscaped();
    return;
  }
  renderPlay(state, handlePick);
  if (outcome === 'wrong') {
    window.setTimeout(() => {
      if (live && live.state === state && state.lastWrong === vowel) {
        state.lastWrong = null;
        renderTiles(state, handlePick);
      }
    }, 450);
  }
}

el('btn-start').addEventListener('click', () => startChase(freshSeed()));
el('btn-again').addEventListener('click', () => startChase(freshSeed()));
document.addEventListener('keydown', (event) => {
  if (!live || screens.play.classList.contains('hidden')) return;
  const vowel = event.key.toUpperCase();
  if (VOWELS.includes(vowel)) handlePick(vowel);
});

function freshSeed() {
  const fromUrl = Number.parseInt(new URLSearchParams(window.location.search).get('seed') ?? '', 10);
  return Number.isInteger(fromUrl) ? fromUrl : Math.floor(Math.random() * 4294967296);
}

// ---------- screenshot staging ----------
// ?shot=start|play|end&seed=N freezes the game on one honest frame, played
// forward by the real rules, so the maker's screenshots never lie.

function fillBlankCorrectly(state) {
  const blank = nextBlank(state);
  if (blank !== undefined) pickVowel(state, state.word[blank]);
}

function stagePlay(seed) {
  const state = createGame(seed);
  // Two clean rescues to build a score and a streak...
  for (let w = 0; w < 2; w += 1) {
    while (nextBlank(state) !== undefined) fillBlankCorrectly(state);
    settleWord(state, true);
  }
  // ...then the third word, caught mid-round: one vowel already back, and the
  // latest guess a wrong one — its tile still shaking, the scolding still on
  // screen, a little over half the getaway timer left.
  fillBlankCorrectly(state);
  const blank = nextBlank(state);
  const wrongVowel = VOWELS.find((v) => v !== state.word[blank]);
  pickVowel(state, wrongVowel);
  state.timeLeft = state.timeLimit * 0.58;
  showScreen('play');
  renderPlay(state, () => {});
  return state;
}

function stageEnd(seed) {
  const state = createGame(seed);
  for (let w = 0; w < WORDS_PER_GAME; w += 1) {
    if (w === 3 || w === 7) {
      settleWord(state, false); // two words slip away, as honest chases go
      continue;
    }
    state.timeLeft = state.timeLimit * 0.45; // rescued with time to spare
    while (nextBlank(state) !== undefined) fillBlankCorrectly(state);
    settleWord(state, true);
  }
  showScreen('end');
  renderEnd(state);
  return state;
}

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) {
  const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
  const seed = Number.isInteger(seedParam) ? seedParam : 1;
  if (shotName === 'play') stagePlay(seed);
  else if (shotName === 'end') stageEnd(seed);
  else showScreen('start');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    window.__shotReady = true;
  }));
}
