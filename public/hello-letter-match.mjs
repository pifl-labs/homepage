const messages = {
  en: {
    letters: ['あ', 'い'],
    step: index => `Letter ${index + 1} of 2`,
    start: 'Choose the same shape.',
    hint: (chosen, target) => `That is ${chosen}. Look for ${target}.`,
    first: "That's あ. Ready to try い?",
    done: 'You matched both あ and い!',
  },
  ko: {
    letters: ['あ', 'い'],
    step: index => index === 0 ? '첫 번째 글자' : '두 번째 글자',
    start: '같은 모양을 골라 보세요.',
    hint: (chosen, target) => `고른 글자는 ${chosen}예요. ${target}를 찾아보세요.`,
    first: '맞아요! 이번에는 い를 찾아볼까요?',
    done: 'あ와 い를 모두 찾았어요!',
  },
  ja: {
    letters: ['가', '나'],
    step: index => `もんだい ${index + 1} / 2`,
    start: 'おなじ形をえらんでね。',
    hint: (chosen, target) => `それは「${chosen}」。もう一度「${target}」をさがそう。`,
    first: 'せいかい！つぎは「나」だよ。',
    done: '「가」と「나」、両方みつけたね！',
  },
};

export function lessonFor(lang) {
  const text = messages[lang];
  const { letters, step } = text;
  function initialMatch() {
    return { index: 0, matched: false, feedback: text.start };
  }
  function chooseMatch(state, letter) {
    if (state.matched || !letters.includes(letter)) return state;
    const target = letters[state.index];
    return letter === target
      ? { ...state, matched: true, feedback: state.index === 0 ? text.first : text.done }
      : { ...state, feedback: text.hint(letter, target) };
  }
  function nextMatch(state) {
    return state.matched && state.index === 0 ? { ...initialMatch(), index: 1 } : state;
  }
  return { letters, step, initialMatch, chooseMatch, nextMatch };
}

// Keep the original English interface for existing consumers and cached markup.
export const { initialMatch, chooseMatch, nextMatch } = lessonFor('en');

// No requests, tracking, storage, audio, or navigation on an answer.
if (typeof document !== 'undefined') {
  for (const root of document.querySelectorAll('[data-hello-match]')) {
    const lang = root.dataset.matchLang || 'en';
    if (!Object.hasOwn(messages, lang)) continue;
    const lesson = lessonFor(lang);
    const choices = [...root.querySelectorAll('[data-match-choice]')];
    const next = root.querySelector('[data-match-next]');
    const reset = root.querySelector('[data-match-reset]');
    const feedback = root.querySelector('[data-match-feedback]');
    const step = root.querySelector('[data-match-step]');
    const target = root.querySelector('[data-match-target]');
    // The KO/JA template exposes #main without JS. Enhance only this
    // optional parent link, never an answer or a store destination.
    const back = root.querySelector('[data-parent-choice] a[href^="#"]');
    const stores = document.querySelector('main .app-hero .app-stores');
    if (back && stores && (stores.id === 'hello-download' ||
      (!stores.id && !document.getElementById('hello-download')))) {
      stores.id = 'hello-download';
      back.setAttribute('href', '#hello-download');
      // The site scroll handler moves the viewport but leaves focus on
      // the return link. Tab should visit each store, not the screenshots.
      stores.setAttribute('role', 'group');
      stores.setAttribute('aria-label', back.dataset.matchReturn);
      stores.tabIndex = -1;
      back.addEventListener('click', () => stores.focus({ preventScroll: true }));
    }
    let state = lesson.initialMatch();

    function render() {
      step.textContent = lesson.step(state.index);
      target.textContent = lesson.letters[state.index];
      feedback.textContent = state.feedback;
      next.disabled = !state.matched || state.index !== 0;
      next.hidden = state.index !== 0;
      for (const button of choices) {
        button.disabled = false;
        button.setAttribute('aria-disabled', String(state.matched));
        button.dataset.result = state.matched && button.dataset.matchChoice === target.textContent ? 'correct' : '';
      }
    }
    for (const button of choices) {
      button.addEventListener('click', () => {
        if (state.matched) return;
        state = lesson.chooseMatch(state, button.dataset.matchChoice);
        render();
      });
    }
    next.addEventListener('click', () => {
      state = lesson.nextMatch(state);
      render();
      choices[0].focus();
    });
    reset.addEventListener('click', () => {
      state = lesson.initialMatch();
      render();
      choices[0].focus();
    });
    reset.disabled = false;
    root.querySelector('[data-match-loading]').hidden = true;
    render();
  }
}
