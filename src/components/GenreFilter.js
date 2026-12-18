// Botones para filtrar los libros por género literario.
export default function GenreFilter({ genres, selected, onSelect }) {
  return (
    <div role="group" aria-label="Filtrar por género" className="flex flex-wrap gap-2">
      {genres.map((genre) => {
        const active = genre === selected;
        return (
          <button
            key={genre}
            type="button"
            data-testid={`genre-${genre}`}
            aria-pressed={active}
            onClick={() => onSelect(genre)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              active
                ? 'border-slate-900 bg-slate-900 text-amber-300'
                : 'border-stone-300 bg-white text-stone-700 hover:border-slate-900'
            }`}
          >
            {genre}
          </button>
        );
      })}
    </div>
  );
}
