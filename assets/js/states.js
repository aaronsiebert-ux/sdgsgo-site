// SDG SGO states directory filter. Client-side only: no network calls, nothing stored or sent.
(function () {
  var input = document.getElementById('state-search');
  var list = document.getElementById('state-list');
  if (!input || !list) return;
  var items = Array.prototype.slice.call(list.querySelectorAll('.state-item'));
  var status = document.getElementById('state-filter-status');
  var nomatch = document.getElementById('state-nomatch');
  function norm(s) { return s.toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function apply() {
    var q = norm(input.value);
    var shown = 0;
    items.forEach(function (li) {
      var ok = !q || norm(li.getAttribute('data-state') || '').indexOf(q) !== -1;
      li.hidden = !ok;
      if (ok) shown++;
    });
    if (nomatch) nomatch.hidden = !(q && shown === 0);
    if (status) status.textContent = !q ? '' : (shown === 0 ? 'No matching states.' : (shown === 1 ? 'Showing 1 match.' : 'Showing ' + shown + ' matches.'));
  }
  input.addEventListener('input', apply);
  input.addEventListener('search', apply);
  apply();
})();
