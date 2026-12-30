// Дві гри з чотирма плитками. Дитина чує букву й шукає:
// «letter» — саму букву, «picture» — картинку, слово якої починається з цієї букви.
const Game = (() => {
  const CONFETTI_COLORS = ['#ff5306', '#fde21f', '#008a43', '#0276c3'];
  const timers = new Set();
  let target = null;
  let options = [];
  let wrongIds = [];
  let solved = false;
  let hintOpen = false;
  let playing = null;
  let stars = null;

  function shuffle(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function schedule(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
  }

  function clearTimers() {
    timers.forEach(clearTimeout);
    timers.clear();
  }

  function speakPrompt() {
    Sound.play('prompt', target.promptAudio, COPY[state.lang].prompt(target), state.lang, state.muted);
  }

  function speakWord() {
    Sound.play('replay', target.audio, `${target.spokenName}. ${target.word}`, state.lang, state.muted);
  }

  const isPictureGame = () => state.game === 'picture';

  function renderStars() {
    const filled = solved && stars % 5 === 0 ? 5 : stars % 5;
    Array.from($('star-row').children).forEach((el, i) => el.classList.toggle('is-filled', i < filled));
    $('star-row').setAttribute('aria-label', `${COPY[state.lang].stars}: ${stars}`);
    $('star-count').textContent = stars;
  }

  function renderMascot() {
    const mood = solved ? 'happy' : playing === 'prompt' || playing === 'praise' ? 'listen' : 'idle';
    $('game-mascot').dataset.mood = mood;
  }

  function render() {
    const pictures = isPictureGame();
    const revealed = pictures || solved || hintOpen || wrongIds.length > 0;
    $('game-intro').hidden = revealed;
    $('game-reveal').hidden = !revealed;
    $('game-upper').textContent = target.upper;
    $('game-lower').textContent = target.lower;
    $('repeat-text').textContent = COPY[state.lang][!solved ? 'again' : pictures ? 'hearWord' : 'hearLetter'];
    $('game-question').hidden = !pictures || solved || hintOpen;
    $('game-word').hidden = !pictures || !(solved || hintOpen);
    $('hint').hidden = solved;
    $('hint').setAttribute('aria-pressed', String(hintOpen));

    Array.from($('tiles').children).forEach((tile, i) => {
      const item = options[i];
      const isTarget = item.id === target.id;
      const isWrong = wrongIds.includes(item.id);
      tile.classList.toggle('is-right', solved && isTarget);
      tile.classList.toggle('is-wrong', isWrong);
      tile.classList.toggle('is-faded', solved && !isTarget);
      tile.disabled = isWrong || (solved && !isTarget);
    });
    renderStars();
    renderMascot();
  }

  function setFeedback(kind, text) {
    const box = $('feedback');
    if (!kind) {
      box.replaceChildren();
      return;
    }
    const p = document.createElement('p');
    p.className = `feedback-${kind}`;
    if (kind === 'praise') p.append($('star-row').firstElementChild.cloneNode(true));
    p.append(text);
    box.replaceChildren(p);
  }

  function celebrate() {
    $('confetti').replaceChildren(...Array.from({ length: 20 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 20;
      const dist = 150 + (i % 3) * 55;
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      piece.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist) - 40}px`);
      piece.style.setProperty('--rot', `${(i % 2 === 0 ? 1 : -1) * (120 + i * 13)}deg`);
      piece.style.backgroundColor = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      piece.style.borderRadius = i % 2 === 0 ? '999px' : '3px';
      return piece;
    }));
    replay($('game-mascot'), 'mascot-hop');
  }

  function choose(item) {
    if (solved || wrongIds.includes(item.id)) return;
    clearTimers();

    if (item.id !== target.id) {
      wrongIds.push(item.id);
      setFeedback('try', COPY[state.lang].tryAgain);
      Sound.effect('try', state.muted);
      render();
      schedule(speakPrompt, 850);
      return;
    }

    stars += 1;
    store.set('abc-stars', stars);
    solved = true;
    wrongIds = [];
    const pool = PRAISES[state.lang];
    const praise = pool[(stars * 7) % pool.length];
    setFeedback('praise', praise.text);
    Sound.effect('success', state.muted);
    celebrate();
    render();
    schedule(() => Sound.play('praise', praise.audio, praise.text, state.lang, state.muted), 180);
    schedule(() => newRound(target.id), 3300);
  }

  function makeTile(item) {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = `toy-tile game-tile color-${item.color}`;
    tile.setAttribute('aria-label', `${item.upper} ${item.lower}`);
    if (isPictureGame()) {
      tile.classList.add('picture-tile');
      tile.setAttribute('aria-label', item.word);
      const img = document.createElement('img');
      img.src = item.picture;
      img.alt = '';
      img.draggable = false;
      tile.append(img);
      tile.addEventListener('click', () => choose(item));
      return tile;
    }
    const upper = document.createElement('span');
    upper.className = 'tile-upper';
    upper.textContent = item.upper;
    const lower = document.createElement('span');
    lower.className = 'tile-lower';
    lower.textContent = item.lower;
    const bar = document.createElement('span');
    bar.className = 'tile-bar';
    tile.append(upper, lower, bar);
    tile.addEventListener('click', () => choose(item));
    return tile;
  }

  function newRound(excludeId) {
    clearTimers();
    Sound.stop();
    const all = letters();
    const pictures = isPictureGame();
    // З «И» та «Ь» слова не починаються, тому в грі з картинками їх не питаємо.
    const pool = all.filter((l) => l.id !== excludeId && !(pictures && l.targetIndex !== 0));
    target = pool[Math.floor(Math.random() * pool.length)];
    const others = all.filter((l) => l.id !== target.id && !(pictures && l.otherNames.includes(target.upper)));
    options = shuffle([target, ...shuffle(others).slice(0, 3)]);
    fillWord($('game-word'), target);
    wrongIds = [];
    solved = false;
    hintOpen = false;
    setFeedback(null);
    $('tiles').replaceChildren(...options.map(makeTile));
    render();
    schedule(speakPrompt, 300);
  }

  $('repeat').addEventListener('click', () => {
    if (!solved) {
      speakPrompt();
      return;
    }
    speakWord();
  });
  $('hint').addEventListener('click', () => {
    hintOpen = !hintOpen;
    render();
    if (hintOpen && isPictureGame()) {
      clearTimers();
      speakWord();
    }
  });

  return {
    start() {
      if (stars === null) {
        const saved = Number(store.get('abc-stars') || '0');
        stars = Number.isInteger(saved) && saved >= 0 ? saved : 0;
      }
      $('confetti').replaceChildren();
      document.querySelectorAll('[data-game]').forEach((el) => {
        el.setAttribute('aria-pressed', String(el.dataset.game === state.game));
      });
      newRound();
    },
    stop: clearTimers,
    setPlaying(key) {
      playing = key;
      $('repeat').classList.toggle('is-playing', key === 'prompt' || key === 'praise' || key === 'replay');
      renderMascot();
    },
  };
})();
