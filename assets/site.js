// Enlarge screenshots
const zoom = document.getElementById('zoom');
const box = document.getElementById('zoom-box');
const zoomImg = document.getElementById('zoom-img');
const zoomTitle = document.getElementById('zoom-title');
const closeButton = document.getElementById('zoom-close');
let opener = null;

function openZoom(button) {
  opener = button;
  const img = button.querySelector('img');
  zoomTitle.textContent = button.dataset.zoom;
  zoomImg.src = img.src;
  zoomImg.alt = img.alt;
  zoom.classList.toggle('tall', 'tall' in button.dataset);
  zoom.hidden = false;
  box.scrollTop = 0;
  closeButton.focus({ preventScroll: true });
}

function closeZoom() {
  zoom.hidden = true;
  if (opener) opener.focus({ preventScroll: true });
}

document.querySelectorAll('[data-zoom]').forEach((button) => {
  button.addEventListener('click', () => openZoom(button));
});
closeButton.addEventListener('click', closeZoom);
zoom.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeZoom();
  if (e.key === 'Tab') e.preventDefault();
  const step = { ArrowDown: 80, ArrowUp: -80, PageDown: 500, PageUp: -500 }[e.key];
  if (step) {
    e.preventDefault();
    box.scrollTop += step;
  }
});

// Fill the request email from the form
const EMAIL = 'info@pulseorm.com';
const request = document.getElementById('email-request');
const fields = [...document.querySelectorAll('[data-field]')];

function updateRequest() {
  const v = Object.fromEntries(fields.map((f) => [f.name, f.value.trim()]));
  const subject = 'Pulse ORM request: ' + v.want + (v.business ? ', ' + v.business : '');
  const body = [
    'Hello Pulse ORM team,', '', 'I would like: ' + v.want, '',
    'Name: ' + v.name,
    'Business name: ' + v.business,
    'Email: ' + v.email,
    'Phone: ' + v.phone,
    'Type of business: ' + v.kind,
    'Number of locations: ' + v.locations, '',
    'What we need help with: ' + v.help,
  ].join('\r\n');
  request.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

fields.forEach((f) => f.addEventListener('input', updateRequest));
updateRequest();
