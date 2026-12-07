/* Header sign in / sign up. Front-end only: accounts live in this browser's localStorage. */
(function () {
  const slot = document.getElementById('auth');
  if (!slot) return;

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

  const avatar = (user) => user.photo
    ? `<img class="avatar" src="${user.photo}" alt="" width="36" height="36">`
    : `<span class="avatar avatar-initial" aria-hidden="true">${esc(user.name.charAt(0).toUpperCase())}</span>`;

  function render() {
    const name = session();
    const user = name && users()[name.toLowerCase()];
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
        <div class="auth-tabs" role="group" aria-label="Account">
          <button type="button" data-mode="signin" aria-pressed="true">Sign in</button>
          <button type="button" data-mode="signup" aria-pressed="false">Create account</button>
        </div>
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

  function openDialog(mode) {
    if (!dialog) buildDialog();
    setMode(mode);
    dialog.showModal();
    dialog.querySelector('[name="username"]').focus();
  }

  render();
})();
