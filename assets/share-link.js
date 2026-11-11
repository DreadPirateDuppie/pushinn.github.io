// T-544: a shared Pushinn link (https://pushinn.app/spot/<id> or /clip/<id>) has no page of its own on
// this static site, so GitHub Pages serves 404.html. This sends such a link to open.html, which says
// what the link is. The id is dropped on purpose: the page never looks anything up, so it can
// reveal nothing about a hidden, deleted or fogged spot or clip.
(function (root) {
  function shareKind(pathname) {
    var m = /^\/(spot|clip)\/[0-9A-Za-z-]{6,64}\/?$/.exec(String(pathname || ''));
    return m ? m[1] : null;
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { shareKind: shareKind };
  if (root && root.location && root.location.replace) {
    var kind = shareKind(root.location.pathname);
    if (kind) root.location.replace('/open.html?kind=' + kind);
  }
})(typeof window !== 'undefined' ? window : null);
