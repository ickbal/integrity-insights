const receipt = document.querySelector('[data-receipt]');
const choices = document.querySelector('[data-ballot-choices]');
const buttons = [...choices.querySelectorAll('button[data-choice]')];
const outcomes = {
  accept: ['You take the candy.', 'The offer came with a condition: the supporter expects your vote in return. That exchange is what makes it a bribe.'],
  decline: ['You decline the candy.', 'Your vote stays yours. The offer was still an attempt to buy it, even though you turned it down.'],
};
choices.hidden = false;
for (const button of buttons) {
  button.addEventListener('click', () => {
    const [title, copy] = outcomes[button.dataset.choice];
    for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
    receipt.querySelector('[data-outcome-title]').textContent = title;
    receipt.querySelector('[data-outcome-copy]').textContent = copy;
    receipt.dataset.answered = '';
  });
}

const inspect = document.querySelector('[data-inspect]');
const view = inspect.querySelector('[data-offer-view]');
const caption = inspect.querySelector('[data-offer-caption]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let requested = false;
inspect.hidden = false;
inspect.addEventListener('toggle', async () => {
  if (!inspect.open || requested) return;
  requested = true;
  try {
    const { createEvidence } = await import('./evidence-scene.mjs');
    const turn = inspect.querySelector('[data-offer-turn]');
    const exhibit = createEvidence(view, reduce, () => {
      delete view.dataset.ready;
      turn.hidden = true;
    }, { centered: true, contextRestored: () => {
      view.dataset.ready = '';
      turn.hidden = false;
    } });
    turn.hidden = false;
    turn.addEventListener('click', () => exhibit.turn());
    exhibit.select(0, true);
    view.dataset.ready = '';
    if (matchMedia('(pointer: fine)').matches) caption.append(' Drag to turn it.');
  } catch {
    caption.append(' The interactive view is unavailable on this device.');
  }
});
