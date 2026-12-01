const receipt = document.querySelector('[data-receipt]');
const choices = document.querySelector('[data-ballot-choices]');
const buttons = [...choices.querySelectorAll('button[data-choice]')];
const ticket = document.querySelector('[data-ticket]');
const art = ticket.querySelector('[data-offer-art]');
const surface = art.querySelector('[data-offer-model]');
const replay = document.querySelector('[data-offer-replay]');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const outcomes = {
  accept: ['You take the candy.', 'The offer came with a condition: the supporter expects your vote in return. That exchange is what makes it a bribe.'],
  decline: ['You decline the candy.', 'Your vote stays yours. The offer was still an attempt to buy it, even though you turned it down.'],
};
const moves = {
  offer: [
    { transform: 'translate(57%, -22%) rotate(26deg) scale(.85)', opacity: 0 },
    { transform: 'translate(-10%, 1%) rotate(-14deg) scale(1.05)', opacity: 1, offset: .61 },
    { transform: 'none', opacity: 1 },
  ],
  accept: [
    { transform: 'none' },
    { transform: 'translate(-27%, 23%) rotate(-19deg) scale(1.14)', offset: .48 },
    { transform: 'none' },
  ],
  decline: [
    { transform: 'none' },
    { transform: 'translate(28%, -8%) rotate(18deg) scale(.91)', offset: .48 },
    { transform: 'none' },
  ],
};
let animation;
let model;
let lastBeat;
let initialized = false;

function play(beat) {
  lastBeat = { beat, origin: performance.now() };
  animation?.cancel();
  if (!reducedMotion.matches) {
    animation = art.animate(moves[beat], {
      duration: beat === 'offer' ? 1350 : 790,
      easing: 'cubic-bezier(.26,.76,.33,1)',
    });
  }
  model?.play(beat, lastBeat.origin);
}

async function initOffer(animate) {
  if (initialized) return;
  initialized = true;
  if (animate && !lastBeat) play('offer');
  if (navigator.connection?.saveData) return;
  try {
    const { mountOffer } = await import('./offer-model.mjs');
    model = mountOffer(surface, reducedMotion, (ready) => art.toggleAttribute('data-model-ready', ready));
    if (lastBeat) model.play(lastBeat.beat, lastBeat.origin);
  } catch {
    // The illustrated candy still animates when WebGL cannot start.
  }
}

choices.hidden = false;
replay.hidden = reducedMotion.matches;
replay.addEventListener('click', () => { play('offer'); initOffer(false); });
reducedMotion.addEventListener('change', () => {
  replay.hidden = reducedMotion.matches;
  if (reducedMotion.matches) animation?.cancel();
});

for (const button of buttons) {
  button.addEventListener('click', () => {
    const response = button.dataset.choice;
    const [title, copy] = outcomes[response];
    for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
    receipt.querySelector('[data-outcome-title]').textContent = title;
    receipt.querySelector('[data-outcome-copy]').textContent = copy;
    receipt.dataset.answered = '';
    play(response);
    initOffer(false);
  });
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    initOffer(true);
  }, { threshold: .18 });
  observer.observe(ticket);
} else {
  initOffer(true);
}
