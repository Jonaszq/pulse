// auth.js — ekran startowy, przejścia i wysyłanie formularzy logowania/rejestracji.
// Stany ekranu: "welcome" (start), "login", "register". Stan jest też w adresie (#login, #register),
// więc działa przycisk „wstecz” w przeglądarce, a link login.html#register otwiera od razu rejestrację.

const $ = (sel) => document.querySelector(sel);
const screen = $('.screen');
const bean = $('#bean');
const pop = $('.pop');
const STATES = ['welcome', 'login', 'register'];

// ---------- 1. Intro: ziarno „wskakuje”, gdy model jest wczytany ----------
const reveal = () => requestAnimationFrame(() => screen.classList.add('loaded'));
bean.addEventListener('load', reveal, { once: true });
setTimeout(reveal, 2500); // awaryjnie, gdyby model ładował się długo albo w ogóle

// ---------- 1b. Ukryte „wymuś animacje”: potrójne kliknięcie w logo ----------
// (drugi sposób: ?animacje=1 albo ?animacje=0 w adresie — obsługa w <head> login.html)
$('.logo').addEventListener('click', (e) => {
  if (e.detail !== 3) return;
  const on = document.documentElement.classList.toggle('force-motion');
  localStorage.setItem('pulse-force-motion', on ? '1' : '0');
  replayAnim(pop, 'kick'); // ziarno „podskakuje” na znak, że zadziałało
});

// ---------- 1c. Ziarno kołysze się bruzdą do nas ----------
// Zamiast kręcić się w kółko (wtedy połowę czasu widać gładki tył i ziarno wygląda jak jajko),
// ziarno buja się na boki, cały czas pokazując bruzdę. Przy przejściach robi pełny obrót (spin).
let spin = 0;            // pełne obroty dodane przy przejściach (w radianach)
let userUntil = 0;       // do kiedy nie ruszamy ziarna, bo kręci nim użytkownik
const BASE = 20 * Math.PI / 180, SWAY = 0.6, SPEED = 0.6;   // środek, wychylenie (rad), tempo
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  && !document.documentElement.classList.contains('force-motion');
bean.addEventListener('pointerdown', () => { userUntil = Infinity; });
window.addEventListener('pointerup', () => { if (userUntil === Infinity) userUntil = performance.now() + 2500; });
function sway(t) {
  if (t > userUntil) {
    const s = calm() ? 0 : Math.sin(t / 1000 * SPEED) * SWAY;
    bean.cameraOrbit = `${BASE + spin + s}rad 78deg auto`;
  }
  requestAnimationFrame(sway);
}
requestAnimationFrame(sway);

// ---------- 2. Wysokość sceny z ziarnem ----------
// Ziarno dostaje tyle miejsca, ile zostaje nad dolną częścią (przyciski albo formularz).
const MAX_STAGE = { welcome: 520, login: 290, register: 200 };
const MIN_STAGE = 90;

function fitStage() {
  const state = screen.dataset.state;
  const bottomPart = state === 'welcome' ? $('.welcome') : $(`.panel.${state}`);
  const stageTop = $('.stage').offsetTop;
  const free = screen.clientHeight - stageTop - bottomPart.offsetHeight - 16;
  const h = Math.max(MIN_STAGE, Math.min(MAX_STAGE[state], free));
  screen.style.setProperty('--stage-h', h + 'px');
}
new ResizeObserver(fitStage).observe(screen);

// ---------- 3. Przejścia między stanami ----------
const replayAnim = (el, cls = 'go') => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

function setState(to, { animate = true } = {}) {
  if (!STATES.includes(to)) to = 'welcome';
  const from = screen.dataset.state;
  if (from === to) return;

  if (animate) {
    // fala uderzeniowa + błysk + „kopnięcie” ziarna
    document.querySelectorAll('.shock, .flash').forEach((el) => replayAnim(el));
    replayAnim(pop, 'kick');
    // pełny obrót: w przód przy wejściu w formularz, w tył przy powrocie
    spin += Math.PI * 2 * (to === 'welcome' ? -1 : 1);
  }

  screen.dataset.state = to;
  document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.classList.contains(to)));
  document.activeElement?.blur();
  fitStage();
}

function stateFromHash() {
  const s = location.hash.slice(1);
  return STATES.includes(s) ? s : 'welcome';
}

// start: stan z adresu (bez animacji)
setState(stateFromHash(), { animate: false });
window.addEventListener('hashchange', () => setState(stateFromHash()));

// kliknięcia w [data-go] zmieniają adres → hashchange → przejście
document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-go]');
  if (!t) return;
  e.preventDefault();
  const to = t.dataset.go;
  if (to === 'welcome') {
    // „Wróć” = cofnij w historii, jeśli przyszliśmy ze startu; inaczej czysty adres
    if (history.state?.fromWelcome) history.back();
    else history.pushState(null, '', location.pathname), setState('welcome');
  } else {
    history.pushState({ fromWelcome: screen.dataset.state === 'welcome' }, '', '#' + to);
    setState(to);
  }
});

// fala po kliknięciu przycisku
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.btn');
  if (!b || b.disabled) return;
  const r = b.getBoundingClientRect();
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.left = (e.clientX - r.left) + 'px';
  s.style.top = (e.clientY - r.top) + 'px';
  b.appendChild(s);
  s.addEventListener('animationend', () => s.remove());
  setTimeout(() => s.remove(), 800);
});

// ---------- 4. Formularze ----------
function show(form, type, text) {
  const msg = form.querySelector('.msg');
  msg.className = 'msg ' + type;
  msg.textContent = text;
  fitStage();
}
function debug(form, status, data) {
  const d = form.querySelector('details');
  d.hidden = false;
  d.querySelector('pre').textContent = 'Status: ' + status + '\n' + JSON.stringify(data, null, 2);
  fitStage();
}
async function send(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  let data = null;
  try { data = await res.json(); } catch {}
  return { res, data };
}

document.querySelectorAll('form').forEach((f) => f.addEventListener('input', (e) => e.target.classList.remove('bad')));

// --- logowanie ---
const loginForm = $('#loginForm');
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#loginEmail').value.trim();
  const password = $('#loginPassword').value;
  const btn = loginForm.querySelector('button[type=submit]');

  btn.disabled = true;
  try {
    const { res, data } = await send('/login', { email, password });
    debug(loginForm, res.status, data);

    if (res.ok) {
      // Tu później: zapisanie tokena z odpowiedzi serwera
      show(loginForm, 'ok', 'Zalogowano! Witaj z powrotem 👋');
    } else if (res.status === 401) {
      $('#loginEmail').classList.add('bad');
      $('#loginPassword').classList.add('bad');
      show(loginForm, 'err', 'Zły e-mail lub hasło.');
    } else {
      show(loginForm, 'err', (data && data.error) || 'Coś poszło nie tak');
    }
  } catch {
    show(loginForm, 'err', 'Nie mogę połączyć się z serwerem. Czy działa node server.js?');
  } finally {
    btn.disabled = false;
  }
});

// --- rejestracja ---
const regForm = $('#registerForm');
regForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('#regName').value.trim();
  const email = $('#regEmail').value.trim();
  const password = $('#regPassword').value;
  const password2 = $('#regPassword2').value;
  const btn = regForm.querySelector('button[type=submit]');

  // Sprawdzenie w przeglądarce = wygoda użytkownika. Serwer i tak sprawdza po swojemu!
  if (password !== password2) {
    $('#regPassword2').classList.add('bad');
    return show(regForm, 'err', 'Hasła nie są takie same');
  }

  btn.disabled = true;
  try {
    const { res, data } = await send('/register', { name, email, password });
    debug(regForm, res.status, data);

    if (res.ok) {
      regForm.reset();
      // od razu przenosimy do logowania z wpisanym e-mailem
      $('#loginEmail').value = email;
      show(loginForm, 'ok', 'Konto założone! Witaj w Pulse, ' + name + ' 👋 Zaloguj się.');
      history.replaceState({ fromWelcome: true }, '', '#login');
      setState('login');
      setTimeout(() => $('#loginPassword').focus(), 900);
    } else if (res.status === 409) {
      $('#regEmail').classList.add('bad');
      show(regForm, 'err', 'Ten e-mail ma już konto.');
    } else {
      show(regForm, 'err', (data && data.error) || 'Coś poszło nie tak');
    }
  } catch {
    show(regForm, 'err', 'Nie mogę połączyć się z serwerem. Czy działa node server.js?');
  } finally {
    btn.disabled = false;
  }
});
