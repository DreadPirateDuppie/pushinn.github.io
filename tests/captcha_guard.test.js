// Guard (21-11-26): Supabase's captcha is ON, so every website file that sends an email sign-in, sign-up,
// reset or resend must pass the Turnstile token, and its page must load assets/turnstile.js.
// Run: node --test tests/captcha_guard.test.js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const CALL = /signInWithPassword\(|\.signUp\(|auth\/v1'?\s*\+?\s*'?\/?recover|\/recover'|\.resend\(|resetPasswordForEmail\(|signInWithOtp\(/;
const TOKEN = /captchaToken|captcha_token/;

test('every file that sends email auth to Supabase carries the captcha token', () => {
  const files = fs.readdirSync(path.join(root, 'assets')).filter(f => f.endsWith('.js')).map(f => path.join('assets', f));
  const hits = files.filter(f => CALL.test(fs.readFileSync(path.join(root, f), 'utf8')));
  assert(hits.length >= 4, 'expected login, signup, reset and admin to be found, got: ' + hits.join(', '));
  for (const f of hits) assert(TOKEN.test(fs.readFileSync(path.join(root, f), 'utf8')), f + ' sends email auth without a captcha token');
});

test('every page that uses one of those scripts loads turnstile.js and has a captcha container', () => {
  const pages = fs.readdirSync(root).filter(f => f.endsWith('.html'));
  let checked = 0;
  for (const p of pages) {
    const html = fs.readFileSync(path.join(root, p), 'utf8');
    for (const m of html.matchAll(/src="\/assets\/(inline-[a-z-]+-1\.js)"/g)) {
      const js = fs.readFileSync(path.join(root, 'assets', m[1]), 'utf8');
      if (!CALL.test(js)) continue;
      checked++;
      assert(/src="\/assets\/turnstile\.js"/.test(html), p + ' must load /assets/turnstile.js');
      // admin builds its container in script; the others have it in the page
      assert(/id="captcha"/.test(html) || /-captcha'/.test(js), p + ' has no captcha container');
    }
  }
  assert(checked >= 4, 'expected 4 pages, checked ' + checked);
});

test('signup page refuses under-18s and never keeps a session', () => {
  const js = fs.readFileSync(path.join(root, 'assets/inline-signup-1.js'), 'utf8');
  assert(/age < 18/.test(js));
  assert(/signOut\(/.test(js));
  assert(!/beta/i.test(fs.readFileSync(path.join(root, 'signup.html'), 'utf8')), 'no wording that implies a beta can be joined (03-11-26 rule)');
});
