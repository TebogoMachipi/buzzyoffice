// Runs first. Decides whether this visit opens with the bee.
(function () {
  var page = document.documentElement;
  page.classList.add('js');
  var seen = true;
  try { seen = sessionStorage.getItem('bee') === '1'; } catch (e) { /* storage blocked: skip the opening */ }
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (seen || calm) return;
  page.classList.add('intro');
  // Whatever goes wrong, the page is never hidden for longer than this.
  setTimeout(function () { page.classList.remove('intro'); }, 7000);
})();
