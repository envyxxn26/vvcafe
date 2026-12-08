/* Header sign in / sign up. Front-end only: accounts live in this browser's localStorage. */
(function () {
  const slot = document.getElementById('auth');
  if (!slot) return;

  // Fill these in with the credentials from each provider's developer console.
  // Social sign in only works from an https:// origin that is registered with the provider.
  const SOCIAL_CONFIG = {
    google: { clientId: '' },
    facebook: { appId: '' },
    apple: { clientId: '', redirectURI: '' }
  };

  const ICONS = {
    google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.8-4.7 4.55-4.7 1.31 0 2.69.24 2.69.24v2.97h-1.52c-1.5 0-1.97.93-1.97 1.89v2.26h3.35l-.54 3.49h-2.81V24C19.61 23.1 24 18.1 24 12.07z"/></svg>',
    apple: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#000" d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/></svg>'
  };

  const scripts = {};
  const loadScript = (src) => scripts[src] || (scripts[src] = new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.async = true;
    el.onload = resolve;
    el.onerror = () => { delete scripts[src]; reject(new Error('Could not reach the sign in service. Check your connection and try again.')); };
    document.head.appendChild(el);
  }));

  const notSetUp = (label) => new Error(`${label} sign in is not set up yet.`);
  const decodeJwt = (token) => {
    const body = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(body))));
  };

  // Each provider resolves to { id, name, photo } for the signed-in person.
  const providers = {
    google: {
      label: 'Google',
      preload: () => SOCIAL_CONFIG.google.clientId && loadScript('https://accounts.google.com/gsi/client'),
      async signIn() {
        const { clientId } = SOCIAL_CONFIG.google;
        if (!clientId) throw notSetUp('Google');
        await loadScript('https://accounts.google.com/gsi/client');
        const token = await new Promise((resolve, reject) => {
          google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: 'openid profile',
            callback: (r) => (r.access_token ? resolve(r.access_token) : reject(new Error('Google sign in was cancelled.'))),
            error_callback: () => reject(new Error('Google sign in was cancelled.'))
          }).requestAccessToken();
        });
        const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error('Google sign in failed. Please try again.');
        const p = await res.json();
        return { id: p.sub, name: p.name || p.given_name, photo: p.picture };
      }
    },
    facebook: {
      label: 'Facebook',
      preload: () => SOCIAL_CONFIG.facebook.appId && loadScript('https://connect.facebook.net/en_US/sdk.js'),
      async signIn() {
        const { appId } = SOCIAL_CONFIG.facebook;
        if (!appId) throw notSetUp('Facebook');
        await loadScript('https://connect.facebook.net/en_US/sdk.js');
        FB.init({ appId, version: 'v19.0', cookie: false, xfbml: false });
        const login = await new Promise((resolve) => FB.login(resolve, { scope: 'public_profile' }));
        if (!login.authResponse) throw new Error('Facebook sign in was cancelled.');
        const p = await new Promise((resolve) => FB.api('/me', { fields: 'id,name,picture.width(128).height(128)' }, resolve));
        if (!p || p.error) throw new Error('Facebook sign in failed. Please try again.');
        return { id: p.id, name: p.name, photo: p.picture && p.picture.data && p.picture.data.url };
      }
    },
    apple: {
      label: 'Apple',
      preload: () => SOCIAL_CONFIG.apple.clientId && loadScript('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js'),
      async signIn() {
        const { clientId, redirectURI } = SOCIAL_CONFIG.apple;
        if (!clientId || !redirectURI) throw notSetUp('Apple');
        await loadScript('https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js');
        AppleID.auth.init({ clientId, scope: 'name', redirectURI, usePopup: true });
        let res;
        try { res = await AppleID.auth.signIn(); } catch (e) { throw new Error('Apple sign in was cancelled.'); }
        const claims = decodeJwt(res.authorization.id_token);
        // Apple only sends the person's name the first time they authorize the app.
        const n = res.user && res.user.name;
        return { id: claims.sub, name: n ? `${n.firstName || ''} ${n.lastName || ''}`.trim() : '', photo: '' };
      }
    }
  };

  const USERS_KEY = 'vv-users';
  const SESSION_KEY = 'vv-session';
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; }
  };
  const users = () => read(USERS_KEY, {});
  const session = () => read(SESSION_KEY, null);

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  async function hash(password, salt) {
    if (!window.crypto || !crypto.subtle) throw new Error('Secure sign in is not available in this browser.');
    const data = new TextEncoder().encode(salt + ':' + password);
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Shrinks an uploaded picture to a small square so it fits in localStorage.
  function readPhoto(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const size = 128;
        const side = Math.min(img.width, img.height);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file is not a readable image.')); };
      img.src = url;
    });
  }

  const safePhoto = (src) => (/^(https:\/\/|data:image\/)/.test(src || '') ? esc(src) : '');
  const avatar = (user) => safePhoto(user.photo)
    ? `<img class="avatar" src="${safePhoto(user.photo)}" alt="" width="36" height="36" referrerpolicy="no-referrer">`
    : `<span class="avatar avatar-initial" aria-hidden="true">${esc(user.name.charAt(0).toUpperCase())}</span>`;

  const currentUser = () => {
    const name = session();
    return (name && users()[name.toLowerCase()]) || null;
  };

  function render() {
    draw();
    document.dispatchEvent(new CustomEvent('vv:auth', { detail: { user: currentUser() } }));
  }

  function draw() {
    const user = currentUser();
    if (!user) {
      slot.innerHTML = `
        <button type="button" class="auth-link" id="auth-open">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>
          <span>Sign in</span>
        </button>`;
      slot.querySelector('#auth-open').addEventListener('click', () => openDialog('signin'));
      return;
    }
    slot.innerHTML = `
      <button type="button" class="user-chip" id="user-btn" aria-expanded="false" aria-controls="user-menu">
        ${avatar(user)}
        <span class="user-name">${esc(user.name)}</span>
        <svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
      </button>
      <div class="user-menu" id="user-menu" hidden>
        <p class="user-menu-label">Signed in as <strong>${esc(user.name)}</strong></p>
        <button type="button" id="signout">Sign out</button>
      </div>`;
    const btn = slot.querySelector('#user-btn');
    const menu = slot.querySelector('#user-menu');
    const setOpen = (open) => { menu.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(menu.hidden); });
    menu.addEventListener('click', (e) => e.stopPropagation());
    document.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    slot.querySelector('#signout').addEventListener('click', () => {
      localStorage.removeItem(SESSION_KEY);
      render();
    });
  }

  let dialog;
  function buildDialog() {
    dialog = document.createElement('dialog');
    dialog.className = 'product-modal auth-modal';
    dialog.setAttribute('aria-labelledby', 'auth-title');
    dialog.innerHTML = `
      <button type="button" class="pm-close" aria-label="Close">&times;</button>
      <div class="pm-body">
        <h2 id="auth-title">Sign in</h2>
        <p class="auth-notice" id="auth-notice" role="status" hidden></p>
        <div class="auth-tabs" role="group" aria-label="Account">
          <button type="button" data-mode="signin" aria-pressed="true">Sign in</button>
          <button type="button" data-mode="signup" aria-pressed="false">Create account</button>
        </div>
        <div class="auth-social" role="group" aria-label="Continue with">
          ${Object.entries(providers).map(([key, p]) =>
            `<button type="button" class="auth-social-btn" data-provider="${key}">${ICONS[key]}<span>Continue with ${p.label}</span></button>`).join('')}
        </div>
        <p class="auth-divider"><span>or use a username</span></p>
        <form id="auth-form" novalidate>
          <label class="auth-field">Username
            <input type="text" name="username" autocomplete="username" required maxlength="24">
          </label>
          <label class="auth-field">Password
            <input type="password" name="password" autocomplete="current-password" required minlength="6">
          </label>
          <div class="auth-field auth-photo" data-signup hidden>
            <span class="auth-photo-label">Profile picture (optional)</span>
            <div class="auth-photo-row">
              <span class="avatar avatar-lg avatar-initial" id="photo-preview" aria-hidden="true">?</span>
              <input type="file" name="photo" accept="image/*" aria-label="Profile picture">
            </div>
          </div>
          <p class="auth-error" id="auth-error" role="alert"></p>
          <button class="btn" type="submit" id="auth-submit">Sign in</button>
        </form>
      </div>`;
    document.body.appendChild(dialog);

    const form = dialog.querySelector('#auth-form');
    const error = dialog.querySelector('#auth-error');
    const preview = dialog.querySelector('#photo-preview');
    let photo = '';

    dialog.querySelector('.pm-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
    dialog.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
    Object.values(providers).forEach((p) => { try { p.preload(); } catch (e) { /* retried on click */ } });

    dialog.querySelectorAll('[data-provider]').forEach((btn) => btn.addEventListener('click', async () => {
      error.textContent = '';
      btn.disabled = true;
      try {
        const profile = await providers[btn.dataset.provider].signIn();
        if (!profile.id) throw new Error('Sign in failed. Please try again.');
        // The colon keeps social accounts from colliding with usernames (which cannot contain one).
        const key = `${btn.dataset.provider}:${profile.id}`.toLowerCase();
        const all = users();
        const prev = all[key] || {};
        const label = providers[btn.dataset.provider].label;
        all[key] = {
          name: (profile.name || prev.name || `${label} user`).slice(0, 24),
          photo: profile.photo || prev.photo || '',
          provider: btn.dataset.provider
        };
        localStorage.setItem(USERS_KEY, JSON.stringify(all));
        localStorage.setItem(SESSION_KEY, JSON.stringify(key));
        dialog.close();
        render();
      } catch (err) {
        error.textContent = err.message || 'Sign in failed. Please try again.';
      } finally {
        btn.disabled = false;
      }
    }));

    form.elements.photo.addEventListener('change', async () => {
      const file = form.elements.photo.files[0];
      photo = '';
      preview.style.backgroundImage = '';
      preview.textContent = '?';
      if (!file) return;
      try {
        photo = await readPhoto(file);
        preview.style.backgroundImage = `url(${photo})`;
        preview.textContent = '';
      } catch (err) {
        error.textContent = err.message;
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      error.textContent = '';
      const mode = dialog.dataset.mode;
      const name = form.elements.username.value.trim();
      const password = form.elements.password.value;
      if (!name) { error.textContent = 'Please enter a username.'; return; }
      if (name.includes(':')) { error.textContent = 'Usernames cannot contain a colon.'; return; }
      if (password.length < 6) { error.textContent = 'Password must be at least 6 characters.'; return; }
      const key = name.toLowerCase();
      const all = users();
      try {
        if (mode === 'signup') {
          if (all[key]) { error.textContent = 'That username is already taken.'; return; }
          const salt = crypto.randomUUID ? crypto.randomUUID() : String(Math.random());
          all[key] = { name, salt, hash: await hash(password, salt), photo };
          localStorage.setItem(USERS_KEY, JSON.stringify(all));
        } else {
          const user = all[key];
          if (!user || user.hash !== await hash(password, user.salt)) {
            error.textContent = 'Incorrect username or password.';
            return;
          }
        }
      } catch (err) {
        error.textContent = err.message;
        return;
      }
      localStorage.setItem(SESSION_KEY, JSON.stringify(name));
      dialog.close();
      render();
    });

    dialog.addEventListener('close', () => {
      form.reset();
      error.textContent = '';
      dialog.querySelector('#auth-notice').hidden = true;
      photo = '';
      preview.style.backgroundImage = '';
      preview.textContent = '?';
    });
  }

  function setMode(mode) {
    const signup = mode === 'signup';
    dialog.dataset.mode = mode;
    dialog.querySelector('#auth-title').textContent = signup ? 'Create account' : 'Sign in';
    dialog.querySelector('#auth-submit').textContent = signup ? 'Create account' : 'Sign in';
    dialog.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    dialog.querySelector('[data-signup]').hidden = !signup;
    dialog.querySelector('[name="password"]').autocomplete = signup ? 'new-password' : 'current-password';
    dialog.querySelector('#auth-error').textContent = '';
  }

  function openDialog(mode, notice) {
    if (!dialog) buildDialog();
    setMode(mode);
    const note = dialog.querySelector('#auth-notice');
    note.textContent = notice || '';
    note.hidden = !notice;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('[name="username"]').focus();
  }

  // Lets other scripts (e.g. checkout) require an account.
  window.vvAuth = { currentUser, openSignIn: (notice) => openDialog('signin', notice) };

  render();
})();
