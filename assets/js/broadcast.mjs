const transmission = document.querySelector('[data-transmission]');
const shots = [...transmission.querySelectorAll('[data-shot]')];
const links = [...document.querySelectorAll('[data-chapter]')];
const caption = transmission.querySelector('[data-caption]');
const shotLabel = transmission.querySelector('[data-shot-label]');
const playback = transmission.querySelector('[data-playback]');
const cut = transmission.querySelector('[data-cut]');
const preference = matchMedia('(prefers-reduced-motion: reduce)');
const captions = [
  'A quiet deal: "If you win, I win."',
  'Free candies, then a 67% lead against Candidate B\'s 33%.',
  'The university finds evidence of gratification and misuse of power.',
];
const labels = ['Illustrated opening', 'Classroom still', 'Campus Election 2026'];
const firstCut = 2080;
const secondCut = 3560;
const end = 4800;
let current = 0;
let playhead = 0;
let frame = 0;
let epoch;
let playing = false;
let model;
let firstVisit = true;
let modelRequested = false;

function loadModel() {
  if (modelRequested || preference.matches || navigator.connection?.saveData) return;
  modelRequested = true;
  import('./broadcast-scene.mjs').then(({mountSignalShot}) => {
    model = mountSignalShot(transmission.querySelector('[data-signal-model]'), (ready) => shots[0].toggleAttribute('data-ready', ready));
    if (current === 0) model.draw(playhead);
  }).catch(() => { /* The illustrated shot remains available. */ });
}

function showChapter(index) {
  current = index;
  for (const [i, shot] of shots.entries()) shot.hidden = i !== index;
  for (const [i, link] of links.entries()) {
    if (i === index) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }
  caption.textContent = captions[index];
  shotLabel.textContent = labels[index];
}

function draw(time) {
  const index = time >= secondCut ? 2 : time >= firstCut ? 1 : 0;
  if (index !== current) showChapter(index);
  if (preference.matches) return;
  if (index === 0) {
    const settle = 1 - (1 - Math.min(1, time / firstCut)) ** 2.2;
    shots[0].style.setProperty('--roll-x', `${58 * (1 - settle)}%`);
    shots[0].style.setProperty('--roll-y', `${-35 * (1 - settle)}%`);
    shots[0].style.setProperty('--roll-turn', `${45 - 53 * settle}deg`);
    model?.draw(time);
  }
  if (playing) {
    const distance = Math.min(Math.abs(time - firstCut), Math.abs(time - secondCut));
    cut.style.setProperty('--cut-opacity', `${Math.max(0, .64 * (1 - distance / 110))}`);
    cut.style.transform = `translateY(${(time % 180) / 1.8 - 50}%)`;
  }
}

function stop(label = 'Play opening') {
  cancelAnimationFrame(frame);
  playing = false;
  epoch = undefined;
  playback.textContent = label;
  cut.style.removeProperty('--cut-opacity');
}
function tick(now) {
  epoch ??= now - playhead;
  playhead = Math.min(end, now - epoch);
  draw(playhead);
  if (playhead < end) frame = requestAnimationFrame(tick);
  else stop('Replay opening');
}
function play(reset) {
  loadModel();
  if (reset) playhead = 0;
  playing = true;
  epoch = undefined;
  playback.textContent = 'Pause opening';
  frame = requestAnimationFrame(tick);
}

playback.hidden = false;
playback.textContent = 'Play opening';
playback.addEventListener('click', () => {
  firstVisit = false;
  if (playing) return stop('Resume opening');
  play(playhead >= end);
});
for (const link of links) link.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  firstVisit = false;
  stop('Replay opening');
  playhead = end;
  showChapter(Number(link.dataset.chapter));
  if (current === 0) { loadModel(); draw(2000); }
});
preference.addEventListener('change', () => {
  if (!preference.matches) return;
  if (playing) stop('Resume opening');
  shots[0].removeAttribute('style');
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && playing) stop('Resume opening');
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      if (playing) stop('Resume opening');
    } else if (firstVisit && !document.hidden) {
      firstVisit = false;
      if (!preference.matches) play(true);
    }
  }, {threshold: .35}).observe(transmission);
} else if (!preference.matches && !document.hidden) {
  firstVisit = false;
  play(true);
}
