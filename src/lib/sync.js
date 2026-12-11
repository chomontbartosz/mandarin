// Optional account + sync with api.php (koncepcja §14). Local-first: failures never block the app.
import { app, setAccount } from './app.svelte.js';
import { snapshot, mergeIn, onChange } from './store.svelte.js';

const API = import.meta.env.VITE_API ?? '/api/api.php';
const PUSH_DELAY = 5000;

export async function call(a, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (app.account?.token) headers.Authorization = 'Bearer ' + app.account.token;
  const offline = "Can't reach the server. Your progress is still saved on this device.";
  const res = await fetch(`${API}?a=${a}`, { method, headers, body: body ? JSON.stringify(body) : undefined }).catch(() => {
    throw new Error(offline);
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || (res.status >= 500 ? offline : `Server error (${res.status})`)), { status: res.status });
  return data;
}

let lastSent = '';
let timer;

async function push() {
  const json = JSON.stringify(snapshot());
  await call('state', { method: 'PUT', body: { data: json } });
  lastSent = json;
  setAccount({ ...app.account, last: Date.now() });
  app.sync = 'ok';
}

/** Pull → merge → save locally → push if anything differs. */
export async function syncNow() {
  if (!app.account) return void (app.sync = 'off');
  try {
    app.sync = 'wait';
    const r = await call('state');
    const remote = r.data ? JSON.parse(r.data) : null;
    if (remote) mergeIn(remote);
    const merged = JSON.stringify(snapshot());
    if (!remote || merged !== JSON.stringify(remote)) await push();
    else { lastSent = merged; app.sync = 'ok'; setAccount({ ...app.account, last: Date.now() }); }
  } catch (e) {
    if (e.status === 401) setAccount(null);
    app.sync = app.account && navigator.onLine ? 'wait' : 'off';
  }
}

const pushSoon = (delay = PUSH_DELAY) => {
  clearTimeout(timer);
  timer = setTimeout(() => push().catch(() => (app.sync = navigator.onLine ? 'wait' : 'off')), delay);
};

let started = false;
export function initSync() {
  if (started) return;
  started = true;
  onChange(() => {
    if (!app.account || JSON.stringify(snapshot()) === lastSent) return;
    app.sync = 'wait';
    pushSoon();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && app.account && app.sync === 'wait') pushSoon(0);
  });
  addEventListener('online', syncNow);
  syncNow();
}

export async function register(email, password) {
  const r = await call('register', { method: 'POST', body: { email, password } });
  setAccount({ email: r.email, token: r.token, last: 0 });
  await syncNow();
}

export async function login(email, password) {
  const r = await call('login', { method: 'POST', body: { email, password } });
  setAccount({ email: r.email, token: r.token, last: 0 });
  await syncNow();
}

export async function logout() {
  try { await call('logout', { method: 'POST' }); } catch {}
  setAccount(null);
  app.sync = 'off';
}
