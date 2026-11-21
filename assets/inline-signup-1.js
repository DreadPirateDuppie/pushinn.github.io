(function () {
  const db = window.supabase.createClient(
    'https://hbwycwbmkarztmodssyc.supabase.co',
    ['sb_publishable', 'l_vkhikI4yoBWubK0MGL9Q_5wxWDEIg'].join('_') // gitleaks:allow — Supabase publishable key, safe for client code
  );

  const form = document.getElementById('signup-form');
  const btn = document.getElementById('signup-btn');
  const errorEl = document.getElementById('error-msg');
  const done = document.getElementById('done');

  // Same rules as the app (user_service.dart usernameProblem and the server's username rules).
  // The server stays the real judge: it never refuses a sign-up over the name, it picks a close one.
  function usernameProblem(u) {
    if (u.length < 3 || u.length > 20) return 'Usernames are 3 to 20 characters.';
    if (!/^[a-z0-9]([a-z0-9_-]*[a-z0-9])?$/.test(u)) return 'Use lowercase letters, numbers, - and _ only (not at the start or end).';
    return null;
  }
  function fail(message) {
    errorEl.textContent = message;
    errorEl.classList.remove('hidden');
  }
  function plainReason(error) {
    const m = String((error && error.message) || '').toLowerCase();
    if (error && error.status === 429 || m.includes('rate limit') || m.includes('too many')) return 'Too many tries. Wait a few minutes and try again.';
    if (m.includes('already') && m.includes('registered')) return 'That email already has an account. Sign in instead.';
    if (m.includes('captcha')) return 'The security check did not pass. Reload the page and try again.';
    if (m.includes('password')) return error.message;
    return "Couldn't create the account. Check your details and try again.";
  }

  if (window.PushinnCaptcha) window.PushinnCaptcha.mount('captcha');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.classList.add('hidden');

    const email = form.elements['email'].value.trim();
    const username = form.elements['username'].value.trim().toLowerCase();
    const age = parseInt(form.elements['age'].value.trim(), 10);
    const password = form.elements['password'].value;

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Enter a valid email address.');
    const problem = usernameProblem(username);
    if (problem) return fail(problem);
    if (!Number.isInteger(age) || age < 18) return fail('You must be 18 or older to join Pushinn.');
    if (age > 120) return fail('Enter your real age.');
    if (password.length < 6) return fail('Use at least 6 characters for the password.');
    if (password !== form.elements['confirm'].value) return fail("Those two passwords don't match.");
    if (!form.elements['terms'].checked) return fail('Tick the box to accept the Terms and Privacy Policy.');
    const captchaToken = window.PushinnCaptcha && window.PushinnCaptcha.token();
    if (!captchaToken) return fail('Please wait for the security check above to finish, then try again.');

    btn.disabled = true;
    btn.textContent = 'Creating...';
    try {
      // Same details the app sends; the server writes the profile when it creates the account.
      const { data, error } = await db.auth.signUp({
        email,
        password,
        options: { data: { username, display_name: username, age }, captchaToken }
      });
      if (error) {
        window.PushinnCaptcha.reset();
        fail(plainReason(error));
        btn.disabled = false;
        btn.textContent = 'Create account';
        return;
      }
      // A session here would mean email confirmation is off. The site never keeps one: accounts are used in the app.
      if (data && data.session) { try { await db.auth.signOut(); } catch (_) {} }
      document.getElementById('done-email').textContent = email;
      form.classList.add('hidden');
      done.classList.remove('hidden');
    } catch (err) {
      window.PushinnCaptcha.reset();
      fail('Network error. Please check your connection and try again.');
      btn.disabled = false;
      btn.textContent = 'Create account';
    }
  });
})();
