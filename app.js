// Works grid and viewer. Pure helpers build markup from data; the only state is which work and photo are open.
const INQUIRE_URL = 'https://ig.me/m/cory.paint';

const el = (tag, attrs = {}, children = []) => {
  const node = Object.assign(document.createElement(tag), attrs);
  children.forEach((child) => node.append(child));
  return node;
};

const metaLine = (work) => [work.size, work.frame].filter(Boolean).join(', ');
const statusClass = (work) => (work.status === 'SOLD' ? 'status status--sold' : 'status');

const money = (work) => new Intl.NumberFormat('en-US', { style: 'currency', currency: work.currency, maximumFractionDigits: 0 }).format(work.price);

const card = (work) =>
  el('li', {}, [
    el('a', { className: 'card', href: `works/${work.slug}/`, ariaLabel: `${work.title}, ${metaLine(work)}, ${money(work)}, ${work.status.toLowerCase()}. View details.` }, [
      el('img', { src: work.images[0], alt: `${work.title}, painting by Cory Stout`, loading: 'lazy', width: 1080, height: 1350 }),
      el('span', { className: 'card__title', textContent: work.title }),
      el('span', { className: 'card__meta', textContent: metaLine(work) }),
      el('span', { className: 'card__price', textContent: money(work) }),
      el('span', { className: statusClass(work), textContent: work.status }),
    ]),
  ]);

const wrap = (index, length) => (index + length) % length;

const viewer = (() => {
  const dialog = document.getElementById('viewer');
  const img = document.getElementById('viewer-img');
  const get = (id) => document.getElementById(id);
  let state = { work: null, index: 0 };

  const render = () => {
    const { work, index } = state;
    const many = work.images.length > 1;
    img.src = work.images[index];
    img.alt = `${work.title}, photo ${index + 1} of ${work.images.length}`;
    get('viewer-title').textContent = work.title;
    get('viewer-meta').textContent = metaLine(work);
    get('viewer-status').textContent = work.status;
    get('viewer-status').className = statusClass(work);
    get('viewer-count').textContent = many ? `${index + 1} / ${work.images.length}` : '';
    get('viewer-prev').hidden = !many;
    get('viewer-next').hidden = !many;
    get('viewer-inquire').href = INQUIRE_URL;
    get('viewer-inquire').hidden = work.status === 'SOLD';
  };
  const step = (delta) => { state = { ...state, index: wrap(state.index + delta, state.work.images.length) }; render(); };

  get('viewer-prev').addEventListener('click', () => step(-1));
  get('viewer-next').addEventListener('click', () => step(1));
  get('viewer-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });

  return { open: (work) => { state = { work, index: 0 }; render(); dialog.showModal(); } };
})();

fetch('works.json')
  .then((response) => response.json())
  .then((works) => document.getElementById('grid').append(...works.map(card)))
  .catch(() => { document.getElementById('grid').append(el('li', { textContent: 'The works could not be loaded.' })); });
