const prologue = document.getElementById('prologue');
const title = document.getElementById('journey-title');
const story = document.getElementById('journey-story');
const land = document.getElementById('land-on-planet');
const launch = document.getElementById('primary-action');
const game = document.getElementById('game');
const status = document.getElementById('landing-status');

function showStory(visible) {
  title.hidden = visible;
  story.hidden = !visible;
  document.getElementById(visible ? 'story-heading' : 'journey-heading').focus({ preventScroll: true });
  (visible ? story : title).scrollIntoView({ block: 'start' });
}

function updateLanding() {
  const ready = !launch.disabled || launch.hidden;
  land.disabled = !ready;
  status.hidden = ready;
}

const loading = new MutationObserver(updateLanding);
loading.observe(launch, { attributeFilter: ['disabled', 'hidden'] });
updateLanding();

document.getElementById('start-journey').addEventListener('click', () => showStory(true));
document.getElementById('back-to-title').addEventListener('click', () => showStory(false));
land.addEventListener('click', () => {
  loading.disconnect();
  prologue.hidden = true;
  delete document.body.dataset.prologue;
  game.inert = false;
  const skip = document.querySelector('.skip');
  skip.href = '#game';
  skip.textContent = 'Skip to game';
  game.focus();
  if (!launch.hidden) launch.click();
});
