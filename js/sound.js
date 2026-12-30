// Озвучка букв і короткі звукові ефекти.
const Sound = (() => {
  // Швидкість голосу: 1 — як у записі, менше — повільніше. Висота голосу не змінюється.
  const VOICE_SPEED = 0.75;
  const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  // Один елемент на всі звуки: Safari на iPhone дозволяє відтворення з таймера
  // лише тому елементу, який уже запускався від дотику.
  const player = new Audio();
  player.preservesPitch = true;
  player.webkitPreservesPitch = true;
  player.defaultPlaybackRate = VOICE_SPEED;
  let token = 0;
  let onChange = () => {};
  let audioCtx = null;

  document.addEventListener('click', () => {
    player.src = SILENCE;
    player.play().catch(() => {});
  }, { capture: true, once: true });

  function setPlaying(key) {
    onChange(key);
  }

  function stop() {
    token += 1;
    player.onended = null;
    player.onerror = null;
    player.pause();
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setPlaying(null);
  }

  // Запасний варіант, якщо mp3 не відтворився: голос самого пристрою.
  function speak(text, lang, done) {
    if (!('speechSynthesis' in window)) {
      done();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'uk' ? 'uk-UA' : 'en-US';
    utterance.rate = 0.86 * VOICE_SPEED;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
    if (voice) utterance.voice = voice;
    utterance.onend = done;
    utterance.onerror = done;
    window.speechSynthesis.speak(utterance);
  }

  function play(key, src, fallbackText, lang, muted) {
    stop();
    if (muted) return;
    const current = token;
    let fallbackStarted = false;

    const done = () => {
      if (current === token) setPlaying(null);
    };
    const fallback = () => {
      if (fallbackStarted || current !== token) return;
      fallbackStarted = true;
      speak(fallbackText, lang, done);
    };

    setPlaying(key);
    player.src = src;
    player.playbackRate = VOICE_SPEED;
    player.onended = done;
    player.onerror = fallback;
    player.play().catch(fallback);
  }

  const EFFECTS = {
    tap: [{ freq: 580, start: 0, dur: 0.07, gain: 0.05, type: 'sine' }],
    try: [{ freq: 300, start: 0, dur: 0.2, gain: 0.06, type: 'sine' }],
    success: [
      { freq: 523.25, start: 0, dur: 0.16, gain: 0.09, type: 'triangle' },
      { freq: 659.25, start: 0.09, dur: 0.16, gain: 0.09, type: 'triangle' },
      { freq: 783.99, start: 0.18, dur: 0.28, gain: 0.1, type: 'triangle' },
    ],
  };

  function effect(kind, muted) {
    if (muted) return;
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      audioCtx = audioCtx || new Ctor();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const now = audioCtx.currentTime;
      for (const n of EFFECTS[kind]) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const start = now + n.start;
        osc.type = n.type;
        osc.frequency.setValueAtTime(n.freq, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(n.gain, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + n.dur + 0.02);
      }
    } catch {
      // Ефекти необов'язкові: без них застосунок працює так само.
    }
  }

  return {
    play,
    stop,
    effect,
    onPlayingChange(callback) { onChange = callback; },
  };
})();
