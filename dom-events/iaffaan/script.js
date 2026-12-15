const cap = document.querySelector('#cap');
const key = document.querySelector('#key');
const code = document.querySelector('#code');
const statusLight = document.querySelector('#status');
const modifiers = document.querySelectorAll('[data-mod]');
const historySlots = document.querySelectorAll('ol li');
const recent = [];
let current;

function updateModifiers(event) {
  for (const button of modifiers) {
    const active = event?.getModifierState(button.dataset.mod) ?? false;
    button.classList.toggle('held', active);
    button.setAttribute('aria-label', button.textContent + (active ? ' held' : ' released'));
  }
}

function release() {
  current = null;
  cap.classList.remove('held');
  statusLight.textContent = 'Listening';
}

window.addEventListener('keydown', event => {
  updateModifiers(event);
  if (event.repeat) return;

  current = event.code || event.key;
  const label = event.key === ' ' ? 'Space' : event.key;
  key.textContent = label;
  code.textContent = event.code || 'Unknown';
  cap.textContent = label;
  cap.classList.toggle('wide', label.length > 1);
  cap.classList.add('held');
  statusLight.textContent = 'Pressed';

  recent.unshift(label);
  if (recent.length > historySlots.length) recent.pop();
  historySlots.forEach((slot, index) => {
    slot.textContent = recent[index] ?? '—';
  });
});

window.addEventListener('keyup', event => {
  updateModifiers(event);
  if ((event.code || event.key) === current) release();
});

// Switching windows can swallow keyup.
window.addEventListener('blur', () => {
  release();
  updateModifiers();
});
