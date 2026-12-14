// Starts the room once the page and its scripts are ready.
(function () {
  var pill = document.getElementById('cas-status'), label = pill && pill.querySelector('span');
  var t = setTimeout(function () { if (pill && pill.style.display !== 'none') pill.style.opacity = '1'; }, 700);
  function status(st) {
    if (!pill) return;
    if (st === 'ready') { clearTimeout(t); pill.style.opacity = '0'; pill.style.display = 'none'; return; }
    pill.style.display = 'flex';
    label.textContent = st === 'error' ? 'Couldn\u2019t load my room' : st;
  }
  try { bootCAS(document.getElementById('cas-model'), 'model', '/assets/1973a6fee95659d572cf79a314fd5f08.glb', status); }
  catch (e) { status('This site needs WebGL to show my room'); }
})();
