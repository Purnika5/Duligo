/**
 * DULIGO - Auth Service
 * Client-side credential check (localStorage) + per-browser-session login state.
 * NOTE: demo-grade only (no server). Passwords are stored hashed, not encrypted.
 */
class AuthService {
  constructor() {
    this.CRED_KEY = 'duligo_credentials_v1';
    this.SESSION_KEY = 'duligo_session_v1';
    this.seed();
  }

  hash(str) {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
  }

  load() {
    try { return JSON.parse(localStorage.getItem(this.CRED_KEY) || '{}'); } catch (e) { return {}; }
  }
  saveAll(db) {
    try { localStorage.setItem(this.CRED_KEY, JSON.stringify(db)); } catch (e) {}
  }

  seed() {
    const db = this.load();
    let changed = false;
    [['purnika', 'Purnika'], ['alex', 'Alex']].forEach(([u, n]) => {
      if (!db[u]) { db[u] = { name: n, pass: this.hash('duligo123') }; changed = true; }
    });
    if (changed) this.saveAll(db);
  }

  normalize(u) { return (u || '').trim().toLowerCase(); }

  signUp(name, username, password) {
    const u = this.normalize(username);
    if (!name.trim()) return { ok: false, error: 'Please enter your full name.' };
    if (u.length < 3) return { ok: false, error: 'Username must be at least 3 characters.' };
    if (password.length < 4) return { ok: false, error: 'Password must be at least 4 characters.' };
    const db = this.load();
    if (db[u]) return { ok: false, error: 'That username is already taken. Try logging in.' };
    db[u] = { name: name.trim(), pass: this.hash(password) };
    this.saveAll(db);
    this.setSession(u);
    return { ok: true, username: u, name: name.trim(), isNew: true };
  }

  logIn(username, password) {
    const u = this.normalize(username);
    const db = this.load();
    if (!db[u]) return { ok: false, error: 'No account found with that username. Create an account first.' };
    if (db[u].pass !== this.hash(password)) return { ok: false, error: 'Incorrect password. Please try again.' };
    this.setSession(u);
    return { ok: true, username: u, name: db[u].name };
  }

  setSession(u) { try { sessionStorage.setItem(this.SESSION_KEY, u); } catch (e) {} }
  getSession() {
    try {
      const u = sessionStorage.getItem(this.SESSION_KEY);
      return u && this.load()[u] ? u : null;
    } catch (e) { return null; }
  }
  logOut() { try { sessionStorage.removeItem(this.SESSION_KEY); } catch (e) {} }
}
window.authService = new AuthService();
