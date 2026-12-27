const $ = s => document.querySelector(s);
const all = Array.from(document.querySelectorAll('main a'));
const [theme, source] = document.querySelectorAll('select');
const query = $('input'), viewer = $('dialog');
let cards = all, current, framed = false;
function filter() {
  const term = query.value.trim().toLowerCase();
  cards = all.filter(card => {
    card.hidden = !(card.textContent + card.id).toLowerCase().includes(term) ||
      (theme.value && card.dataset.theme !== theme.value) ||
      (source.value && card.dataset.kind !== source.value);
    return !card.hidden;
  });
  $('output').textContent = cards.length + ' 张';
  $('#empty').hidden = cards.length > 0;
}
for (const field of [theme, source, query]) field.oninput = filter;
$('#clear').onclick = () => { query.value = theme.value = source.value = ''; filter(); };
$('#mode').onclick = () => {
  framed = !framed;
  $('#mode').setAttribute('aria-pressed', framed);
  $('main').classList.toggle('framed', framed);
  for (const card of all) card.querySelector('img').src = framed ? card.dataset.frame : card.href;
};
function show(card) {
  current = cards.indexOf(card);
  $('#title').textContent = card.querySelector('strong').textContent + ' · ' + card.id;
  $('#art').src = $('#raw').href = card.href;
  $('#framed').src = $('#shot').href = card.dataset.frame;
  for (const size of ['small', 'big']) $('#'+size).href = '../../assets/cards/game/' + card.id + '.' + size + '.webp';
  const pending = card.dataset.frame.endsWith('.small.webp');
  $('#framed').alt = pending ? '手牌图，待实机套框' : '实机套框';
  $('#shot').hidden = pending;
  if (pending) $('#title').textContent += ' · 待实机套框，右侧为手牌图';
  if (!viewer.open) viewer.showModal();
}
for (const card of all) card.onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  show(card);
};
const step = n => show(cards[(current + n + cards.length) % cards.length]);
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
viewer.onkeydown = e => {
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
};
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };
filter();
