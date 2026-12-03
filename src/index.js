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

function makeCard(pokemon) {
  const number = String(pokemon.id).padStart(3, '0');

  const name = pokemon.name.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');

  let types = '';
  for (const t of pokemon.types) {
    const typeName = t.type.name;
    const color = TYPE_COLORS[typeName] || 'bg-neutral-600';
    types += `<span class="px-3 py-1 rounded-full ${color} text-white">${typeName}</span>`;
  }

  return `
    <article class="bg-[#DEDEDE] dark:bg-neutral-800 border-4 border-[#8B0000] dark:border-neutral-700 rounded-xl p-5 flex flex-col items-center text-center shadow-lg transition-transform duration-200 hover:-translate-y-1">
      <div class="w-full h-44 bg-[#51AE5F] dark:bg-neutral-900 border-2 border-neutral-800 dark:border-neutral-700 rounded-lg flex items-center justify-center mb-4">
        <img src="${pokemon.sprites.front_default}" alt="${name}" loading="lazy" class="w-28 h-28 object-contain pixelated">
      </div>
      <p class="text-lg text-neutral-900 dark:text-white mb-2">#${number} ${name}</p>
      <div class="flex flex-wrap justify-center gap-2 text-xs font-sans font-bold uppercase">
        ${types}
      </div>
    </article>`;
}

async function fetchPokemon(id) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  if (!response.ok) throw new Error(`Pokemon ${id} failed: ${response.status}`);
  return response.json();
}

async function loadPokemons() {
  grid.innerHTML = '<p class="col-span-full text-center">Loading Pokemon...</p>';

  try {
    const requests = Array.from({ length: 151 }, (_, i) => fetchPokemon(i + 1));
    const allPokemons = await Promise.all(requests); // keeps Pokedex order

    grid.innerHTML = allPokemons.map(makeCard).join('');
  } catch (error) {
    console.error(error);
    grid.innerHTML = '<p class="col-span-full text-center">Something went wrong, please refresh.</p>';
  }
}

loadPokemons();