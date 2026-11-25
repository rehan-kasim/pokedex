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
})

