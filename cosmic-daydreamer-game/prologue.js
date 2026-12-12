const prologue = document.getElementById('prologue');
const land = document.getElementById('land-on-planet');
const launch = document.getElementById('primary-action');
const game = document.getElementById('game');
const status = document.getElementById('landing-status');

function updateLanding() {
  const ready = !launch.disabled || launch.hidden;
  land.disabled = !ready;
  status.hidden = ready;
}

const loading = new MutationObserver(updateLanding);
loading.observe(launch, { attributeFilter: ['disabled', 'hidden'] });
updateLanding();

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
