// Filters the shelves while you type.
const box = document.getElementById('search');
if (box) {
  const shelves = [...document.querySelectorAll('.shelf')];
  const none = document.getElementById('no-match');
  const filter = () => {
    const words = box.value.trim().toLowerCase();
    let found = 0;
    for (const shelf of shelves) {
      shelf.hidden = !shelf.querySelector('.shelf-about').textContent.toLowerCase().includes(words);
      if (!shelf.hidden) found += 1;
    }
    none.hidden = found > 0 || !words;
  };
  box.addEventListener('input', filter);
  if (!box.form.hasAttribute('action')) box.form.addEventListener('submit', (e) => { e.preventDefault(); filter(); });
  filter();
}
