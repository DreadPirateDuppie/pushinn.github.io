// Run: node tools/checks/share_links/check.js   (T-544 guard)
// Fails if a shared spot/clip link stops being routed to open.html, or if 404.html stops loading the router.
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..', '..', '..');
const { shareKind } = require(path.join(root, 'assets', 'share-link.js'));
assert.strictEqual(shareKind('/spot/3f2b8c1e-9d4a-4c7b-8e21-0a5d6f7b9c11'), 'spot');
assert.strictEqual(shareKind('/clip/3f2b8c1e-9d4a-4c7b-8e21-0a5d6f7b9c11/'), 'clip');
for (const bad of ['/spot/', '/spot', '/clip/x', '/other/3f2b8c1e', '/spot/abc/def', '/spot/<script>alert(1)</script>', '', null]) assert.strictEqual(shareKind(bad), null, String(bad));
const nf = fs.readFileSync(path.join(root, '404.html'), 'utf8');
assert(nf.includes('/assets/share-link.js'), '404.html must load share-link.js');
const open = fs.readFileSync(path.join(root, 'open.html'), 'utf8');
assert(open.includes('noindex') && open.includes('/assets/open-link.js') && !/<script>/.test(open), 'open.html: noindex, external script only (CSP)');
assert(!/<script>/.test(nf), '404.html: no inline script (the site CSP blocks it)');
const ol = fs.readFileSync(path.join(root, 'assets', 'open-link.js'), 'utf8');
assert(!/innerHTML|document\.write/.test(ol), 'open-link.js must set text only');
console.log('share link checks pass');
