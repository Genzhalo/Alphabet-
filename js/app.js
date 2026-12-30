// Головна логіка: мова, вкладки, картка букви та сітка всіх букв.
const $ = (id) => document.getElementById(id);

// localStorage може бути недоступним (наприклад, у приватному режимі).
const store = {
  get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, String(value)); } catch { /* не зберігаємо */ }
  },
};

const COPY = {
  uk: {
    title: 'Весела абетка', subtitle: 'Учимо букви разом', lettersTab: 'Букви', gameTab: 'Гра',
    allLetters: 'Усі букви', pickHint: 'Натисни на букву', mute: 'Вимкнути звук', unmute: 'Увімкнути звук',
    langLabel: 'Мова навчання', letterWord: 'Буква', listen: 'Слухати', tapHint: 'Натисни на картку і послухай',
    prev: 'Попередня буква', next: 'Наступна буква',
    gameTitle: 'Знайди букву!', gameHint: 'Натисни на динамік і послухай', again: 'Ще раз', hint: 'Підказка',
    hearLetter: 'Послухати букву', tryAgain: 'Нічого, спробуй ще раз!', stars: 'Зірки',
    gamesLabel: 'Вибір гри', letterGame: 'Знайди букву', pictureGame: 'Знайди картинку',
    pictureQuestion: 'Яка картинка на цю букву?', hearWord: 'Послухати слово',
    prompt: (item) => `Знайди букву ${item.spokenName}`,
  },
  en: {
    title: 'Happy ABC', subtitle: 'Learn letters together', lettersTab: 'Letters', gameTab: 'Play',
    allLetters: 'All letters', pickHint: 'Tap any letter', mute: 'Mute sound', unmute: 'Turn sound on',
    langLabel: 'Learning language', letterWord: 'Letter', listen: 'Listen', tapHint: 'Tap the card to hear it',
    prev: 'Previous letter', next: 'Next letter',
    gameTitle: 'Find the letter!', gameHint: 'Tap the speaker and listen', again: 'Again', hint: 'Hint',
    hearLetter: 'Hear the letter', tryAgain: 'Good try! Listen again!', stars: 'Stars',
    gamesLabel: 'Choose a game', letterGame: 'Find the letter', pictureGame: 'Find the picture',
    pictureQuestion: 'Which picture starts with it?', hearWord: 'Hear the word',
    prompt: (item) => `Find letter ${item.upper}`,
  },
};

function savedIndex(lang) {
  const n = Number(store.get(`abc-index-${lang}`) || '0');
  return Number.isInteger(n) && n >= 0 && n < ALPHABETS[lang].length ? n : 0;
}

const state = {
  lang: store.get('abc-lang') === 'en' ? 'en' : 'uk',
  mode: 'letters',
  game: store.get('abc-game') === 'picture' ? 'picture' : 'letter',
  muted: store.get('abc-muted') === '1',
  index: { uk: savedIndex('uk'), en: savedIndex('en') },
};

const letters = () => ALPHABETS[state.lang];
const currentLetter = () => letters()[state.index[state.lang]];

// Перезапускає CSS-анімацію елемента.
function replay(el, className) {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function setColor(el, color) {
  el.classList.remove('color-0', 'color-1', 'color-2', 'color-3');
  el.classList.add(`color-${color}`);
}

function renderTexts() {
  const t = COPY[state.lang];
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-text]').forEach((el) => { el.textContent = t[el.dataset.text]; });
  document.querySelectorAll('[data-label]').forEach((el) => { el.setAttribute('aria-label', t[el.dataset.label]); });
  document.querySelectorAll('[data-lang]').forEach((el) => {
    el.setAttribute('aria-pressed', String(el.dataset.lang === state.lang));
  });
}

function renderMute() {
  const label = COPY[state.lang][state.muted ? 'unmute' : 'mute'];
  const button = $('mute');
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-pressed', String(state.muted));
  button.title = label;
  $('mute-icon').setAttribute('href', state.muted ? '#i-volume-x' : '#i-volume');
}

function renderMode() {
  document.querySelectorAll('[data-mode]').forEach((el) => {
    if (el.dataset.mode === state.mode) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  $('letters-view').hidden = state.mode !== 'letters';
  $('game-view').hidden = state.mode !== 'game';
}

function renderGrid() {
  $('grid').replaceChildren(...letters().map((item, i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `toy-tile grid-tile color-${item.color}`;
    tile.setAttribute('aria-label', `${item.upper} ${item.lower} — ${item.word}`);
    const upper = document.createElement('span');
    upper.className = 'grid-upper';
    upper.textContent = item.upper;
    const lower = document.createElement('span');
    lower.className = 'grid-lower';
    lower.textContent = item.lower;
    tile.append(upper, lower);
    tile.addEventListener('click', () => {
      showLetter(i);
      $('letter-card').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    return tile;
  }));
}

// Пише слово й виділяє в ньому потрібну букву.
function fillWord(el, item) {
  const chars = Array.from(item.word);
  const mark = document.createElement('span');
  mark.className = 'word-target';
  mark.textContent = chars[item.targetIndex];
  el.lang = state.lang;
  el.replaceChildren(
    chars.slice(0, item.targetIndex).join(''), mark, chars.slice(item.targetIndex + 1).join(''),
  );
}

function renderCard() {
  const item = currentLetter();
  const index = state.index[state.lang];
  setColor($('letter-card'), item.color);
  $('letter-name').textContent = `${COPY[state.lang].letterWord} ${item.spokenName}`;
  $('letter-count').textContent = `${index + 1} / ${letters().length}`;
  $('card-upper').textContent = item.upper;
  $('card-lower').textContent = item.lower;
  $('card-button').setAttribute('aria-label', `${item.upper} ${item.lower}. ${item.word}`);

  const picture = $('card-picture');
  picture.src = item.picture;
  picture.alt = item.word;

  fillWord($('card-word'), item);

  Array.from($('grid').children).forEach((tile, i) => {
    tile.setAttribute('aria-pressed', String(i === index));
  });
}

function speakLetter() {
  const item = currentLetter();
  Sound.play('letter', item.audio, `${item.spokenName}. ${item.word}`, state.lang, state.muted);
}

function showLetter(rawIndex) {
  const total = letters().length;
  const next = (rawIndex + total) % total;
  if (next !== state.index[state.lang]) {
    state.index[state.lang] = next;
    store.set(`abc-index-${state.lang}`, next);
    renderCard();
    replay($('card-letters'), 'letter-bounce');
  }
  speakLetter();
}

function step(delta) {
  showLetter(state.index[state.lang] + delta);
}

function setLang(lang) {
  if (lang === state.lang) return;
  Game.stop();
  Sound.stop();
  Sound.effect('tap', state.muted);
  state.lang = lang;
  store.set('abc-lang', lang);
  renderTexts();
  renderMute();
  renderGrid();
  renderCard();
  if (state.mode === 'game') Game.start();
}

function setMode(mode) {
  if (mode === state.mode) return;
  Game.stop();
  Sound.stop();
  Sound.effect('tap', state.muted);
  state.mode = mode;
  renderMode();
  if (mode === 'game') Game.start();
}

function setGame(game) {
  if (game === state.game) return;
  Game.stop();
  Sound.stop();
  Sound.effect('tap', state.muted);
  state.game = game;
  store.set('abc-game', game);
  Game.start();
}

function toggleMute() {
  state.muted = !state.muted;
  store.set('abc-muted', state.muted ? '1' : '0');
  if (state.muted) Sound.stop();
  else Sound.effect('tap', false);
  renderMute();
}

Sound.onPlayingChange((key) => {
  $('letter-card').classList.toggle('is-playing', key === 'letter');
  $('listen').classList.toggle('is-playing', key === 'letter');
  Game.setPlaying(key);
});

document.querySelectorAll('[data-lang]').forEach((el) => {
  el.addEventListener('click', () => setLang(el.dataset.lang));
});
document.querySelectorAll('[data-mode]').forEach((el) => {
  el.addEventListener('click', () => setMode(el.dataset.mode));
});
document.querySelectorAll('[data-game]').forEach((el) => {
  el.addEventListener('click', () => setGame(el.dataset.game));
});
$('mute').addEventListener('click', toggleMute);
$('card-button').addEventListener('click', speakLetter);
$('listen').addEventListener('click', speakLetter);
$('prev').addEventListener('click', () => step(-1));
$('next').addEventListener('click', () => step(1));

window.addEventListener('keydown', (e) => {
  if (state.mode !== 'letters' || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  e.preventDefault();
  step(e.key === 'ArrowRight' ? 1 : -1);
});

renderTexts();
renderMute();
renderMode();
renderGrid();
renderCard();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => { /* офлайн-режим необов'язковий */ });
  });
}
