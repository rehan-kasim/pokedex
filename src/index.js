const TYPE_COLORS = {
  normal: 'bg-stone-500',
  fire: 'bg-orange-600',
  water: 'bg-blue-600',
  electric: 'bg-yellow-500 text-neutral-950',
  grass: 'bg-green-600',
  ice: 'bg-cyan-500 text-neutral-950',
  fighting: 'bg-red-700',
  poison: 'bg-purple-600',
  ground: 'bg-amber-700',
  flying: 'bg-indigo-400 text-neutral-950',
  psychic: 'bg-pink-600',
  bug: 'bg-lime-600',
  rock: 'bg-yellow-800',
  ghost: 'bg-violet-800',
  dragon: 'bg-indigo-700',
  dark: 'bg-neutral-800',
  steel: 'bg-slate-500',
  fairy: 'bg-rose-400 text-neutral-950',
};

document.getElementById('theme-toggle').addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
});

const grid = document.getElementById('pokedex-grid');
const statusEl = document.getElementById('status');
const searchEl = document.getElementById('search');
const loadMoreBtn = document.getElementById('load-more');

const PAGE_SIZE = 24;

const detailCache = new Map();
let allPokemon = [];
let filtered = [];
let shown = 0;
let renderToken = 0;

function makeCard(pokemon) {
  const number = String(pokemon.id).padStart(3, '0');

  const name = pokemon.name
    .split('-')
    .map(word => word[0].toUpperCase() + word.slice(1))
    .join(' ');

  const sprite =
    pokemon.sprites.front_default ||
    pokemon.sprites.other?.['official-artwork']?.front_default ||
    '';

  let types = '';
  for (const t of pokemon.types) {
    const typeName = t.type.name;
    const color = TYPE_COLORS[typeName] || 'bg-neutral-600';
    types += `<span class="px-3 py-1 rounded-full ${color} text-white">${typeName}</span>`;
  }

  return `
    <article class="bg-[#DEDEDE] dark:bg-neutral-800 border-4 border-[#8B0000] dark:border-neutral-700 rounded-xl p-5 flex flex-col items-center text-center shadow-lg transition-transform duration-200 hover:-translate-y-1">
      <div class="w-full h-44 bg-[#51AE5F] dark:bg-neutral-900 border-2 border-neutral-800 dark:border-neutral-700 rounded-lg flex items-center justify-center mb-4">
        <img src="${sprite}" alt="${name}" loading="lazy" class="w-28 h-28 object-contain pixelated">
      </div>
      <p class="text-lg text-neutral-900 dark:text-white mb-2">#${number} ${name}</p>
      <div class="flex flex-wrap justify-center gap-2 text-xs font-sans font-bold uppercase">
        ${types}
      </div>
    </article>`;
}

async function fetchPokemon(id) {
  if (detailCache.has(id)) return detailCache.get(id);
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!response.ok) throw new Error(`Pokemon ${id} failed: ${response.status}`);
  const data = await response.json();
  detailCache.set(id, data);
  return data;
}

async function loadAllNames() {
  const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=100000');
  if (!response.ok) throw new Error('Could not load Pokemon list');
  const data = await response.json();
  
  return data.results.map(p => ({
    id: Number(p.url.split('/').filter(Boolean).pop()),
    name: p.name,
  }));
}

async function renderNextPage() {
  const token = renderToken;
  const batch = filtered.slice(shown, shown + PAGE_SIZE);
  loadMoreBtn.disabled = true;
  loadMoreBtn.textContent = 'Loading...';

  const results = await Promise.allSettled(batch.map(p => fetchPokemon(p.id)));
  if (token !== renderToken) return;

  const html = results
    .filter(r => r.status === 'fulfilled')
    .map(r => makeCard(r.value))
    .join('');
  grid.insertAdjacentHTML('beforeend', html);

  shown += batch.length;
  updateStatus();
  loadMoreBtn.disabled = false;
  loadMoreBtn.textContent = 'Load more';
}

function updateStatus() {
  statusEl.textContent = filtered.length
    ? `Showing ${shown} of ${filtered.length} Pokemon`
    : 'No Pokemon found.';
  loadMoreBtn.classList.toggle('hidden', shown >= filtered.length);
}

function applySearch() {
  const q = searchEl.value.trim().toLowerCase().replace(/^#/, '');
  filtered = q
    ? allPokemon.filter(p => p.name.includes(q) || String(p.id).includes(q))
    : allPokemon;

  renderToken++;
  shown = 0;
  grid.innerHTML = '';
  updateStatus();
  if (filtered.length) renderNextPage();
}

let timer;
searchEl.addEventListener('input', () => {
  clearTimeout(timer);
  timer = setTimeout(applySearch, 250);
});

loadMoreBtn.addEventListener('click', renderNextPage);

async function init() {
  grid.innerHTML = '<p class="col-span-full text-center">Loading Pokemon...</p>';
  try {
    allPokemon = await loadAllNames();
    applySearch();
  } catch (error) {
    console.error(error);
    grid.innerHTML = '<p class="col-span-full text-center">Something went wrong, please refresh.</p>';
  }
}

init();