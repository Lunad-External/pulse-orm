const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Banner screenshots
const slides = $$('[data-slide]');
let slide = 0;
function showSlide(next) {
  slide = (next + slides.length) % slides.length;
  slides.forEach((el, i) => { el.style.display = i === slide ? 'block' : 'none'; });
  $('[data-slide-title]').textContent = slides[slide].dataset.title;
  $('[data-slide-no]').textContent = slide + 1;
}
$('[data-prev]').addEventListener('click', () => showSlide(slide - 1));
$('[data-next]').addEventListener('click', () => showSlide(slide + 1));

// Dashboard tabs and features
$$('[data-tab]').forEach((tab) => tab.addEventListener('click', () => {
  $$('[data-tab]').forEach((el) => {
    const on = el === tab;
    el.setAttribute('aria-pressed', on);
    el.style.background = on ? '#2358a5' : 'transparent';
    el.style.color = on ? '#ffffff' : '#33425f';
  });
  $$('[data-panel]').forEach((el) => { el.style.display = el.dataset.panel === tab.dataset.tab ? 'flex' : 'none'; });
}));

function showFeature(panel, next) {
  const features = $$('[data-feature]', panel);
  const index = (next + features.length) % features.length;
  panel.dataset.index = index;
  features.forEach((el, i) => {
    const on = i === index;
    el.setAttribute('aria-pressed', on);
    el.style.background = on ? '#ffffff' : 'transparent';
    el.style.borderColor = on ? '#9dbbdf' : 'transparent';
  });
  $$('[data-shot]', panel).forEach((el, i) => {
    el.setAttribute('aria-hidden', i !== index);
    el.tabIndex = i === index ? 0 : -1;
  });
  $('[data-track]', panel).style.transform = `translateX(${-100 * index}%)`;
}

// Move to the next feature every 4 seconds. Pauses while the pointer or keyboard focus is
// on a feature or its screenshot, while a pop-up is open, and for visitors who reduce motion.
const FEATURE_TIME = 4000;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let featureTimer;
let held = false;
function scheduleFeature() {
  clearTimeout(featureTimer);
  if (held || reducedMotion.matches || !$('#zoom').hidden || !$('#signup').hidden) return;
  featureTimer = setTimeout(() => {
    const panel = $$('[data-panel]').find((el) => el.style.display !== 'none');
    showFeature(panel, Number(panel.dataset.index || 0) + 1);
    scheduleFeature();
  }, FEATURE_TIME);
}
function hold(on) {
  held = on;
  scheduleFeature();
}
$$('[data-feature]').forEach((feature) => feature.addEventListener('click', () => {
  const panel = feature.closest('[data-panel]');
  showFeature(panel, $$('[data-feature]', panel).indexOf(feature));
  scheduleFeature();
}));
$$('[data-hold]').forEach((area) => {
  area.addEventListener('mouseenter', () => hold(true));
  area.addEventListener('mouseleave', () => hold(false));
  area.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) hold(true); });
  area.addEventListener('focusout', () => hold(false));
});
$$('[data-tab]').forEach((tab) => tab.addEventListener('click', scheduleFeature));
new MutationObserver(scheduleFeature).observe($('#zoom'), { attributeFilter: ['hidden'] });
new MutationObserver(scheduleFeature).observe($('#signup'), { attributeFilter: ['hidden'] });
reducedMotion.addEventListener('change', scheduleFeature);
scheduleFeature();

// Enlarge screenshots
const zoom = $('#zoom');
const zoomBox = $('#zoom-box');
let zoomOpener = null;
function closeZoom() {
  zoom.hidden = true;
  if (zoomOpener) zoomOpener.focus({ preventScroll: true });
}
$$('[data-zoom]').forEach((button) => button.addEventListener('click', () => {
  zoomOpener = button;
  const img = $('img', button);
  $('#zoom-title').textContent = button.dataset.zoom;
  $('#zoom-img').src = img.src;
  $('#zoom-img').alt = img.alt;
  zoom.classList.toggle('tall', 'tall' in button.dataset);
  zoom.hidden = false;
  zoomBox.scrollTop = 0;
  $('#zoom-close').focus({ preventScroll: true });
}));
$('#zoom-close').addEventListener('click', closeZoom);
zoom.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeZoom();
  if (e.key === 'Tab') e.preventDefault();
  const step = { ArrowDown: 80, ArrowUp: -80, PageDown: 500, PageUp: -500 }[e.key];
  if (step) {
    e.preventDefault();
    zoomBox.scrollTop += step;
  }
});

// Sign-up pop-up.
// There is no server yet: Submit opens an email to the team with the details filled in.
// To deliver sign-ups directly, replace the marked lines in submitSignup with a request
// to a form service or the Pulse ORM API, and show the message only when it succeeds.
const EMAIL = 'info@pulseorm.com';
const signup = $('#signup');
const inputs = $$('input', signup);
let signupOpener = null;

const checks = {
  company: (v) => (v ? '' : 'Enter your company name.'),
  person: (v) => (v ? '' : 'Enter your name.'),
  phone: (v) => (/^[+0-9() .-]+$/.test(v) && v.replace(/[^0-9]/g, '').length >= 7 ? '' : 'Enter a phone number, such as +971 50 123 4567.'),
  email: (v) => (/^[^ @]+@[^ @]+[.][^ @]+$/.test(v) ? '' : 'Enter an email address, such as name@company.com.'),
};

function setError(input, message) {
  $('#er-' + input.name).textContent = message;
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
  input.style.borderColor = message ? '#b3261e' : '#8495ab';
}

function openSignup(e) {
  signupOpener = e.currentTarget;
  inputs.forEach((input) => setError(input, ''));
  $('#signup-form').hidden = false;
  $('#signup-done').hidden = true;
  signup.hidden = false;
  inputs[0].focus({ preventScroll: true });
}

function closeSignup() {
  signup.hidden = true;
  if (signupOpener) signupOpener.focus({ preventScroll: true });
}

function submitSignup() {
  const data = Object.fromEntries(inputs.map((input) => [input.name, input.value.trim()]));
  inputs.forEach((input) => setError(input, checks[input.name](data[input.name])));
  const invalid = inputs.find((input) => input.getAttribute('aria-invalid') === 'true');
  if (invalid) {
    invalid.focus();
    return;
  }
  // Delivery: replace from here ...
  const subject = 'Pulse ORM sign-up: ' + data.company;
  const body = ['New sign-up request', '', 'Company name: ' + data.company, 'Name: ' + data.person, 'Phone number: ' + data.phone, 'Email address: ' + data.email].join('\r\n');
  const link = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $('#signup-mail').href = link;
  window.location.href = link;
  // ... to here.
  $('#signup-form').hidden = true;
  $('#signup-done').hidden = false;
  $('[data-done]', signup).focus();
}

$$('[data-signup]').forEach((button) => button.addEventListener('click', openSignup));
$$('[data-close]', signup).forEach((button) => button.addEventListener('click', closeSignup));
$('[data-submit]', signup).addEventListener('click', submitSignup);
inputs.forEach((input) => {
  input.addEventListener('input', () => setError(input, ''));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      submitSignup();
    }
  });
});
signup.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSignup();
  if (e.key !== 'Tab') return;
  const items = $$('button, input, a[href]', signup).filter((el) => el.offsetParent !== null);
  const first = items[0];
  const last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});
