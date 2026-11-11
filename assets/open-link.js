// T-544: wording for open.html. Only the word "spot" or "clip" comes from the address, and only
// those two values are accepted, so nothing from the address is ever put on the page as text.
(function () {
  var kind = /[?&]kind=(spot|clip)\b/.exec(location.search);
  var word = kind ? kind[1] : 'spot';
  document.getElementById('what').textContent = word === 'clip'
    ? 'Someone shared a clip from the Pushinn app.'
    : 'Someone shared a spot from the Pushinn app.';
})();
