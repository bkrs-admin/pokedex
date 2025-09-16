"use client";

import { api } from "../components/providers";

export default function Home() {
  const { data: pokemonData, isLoading, error } = api.pokemon.getList.useQuery({
    limit: 6,
    offset: 0,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading Pokémon data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-red-500">Error: {error.message}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold text-center mb-8">Pokémon Pokédex</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pokemonData?.pokemon.map((pokemon) => (
          <div
            key={pokemon.id}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 text-center"
          >
            {pokemon.sprite && (
              <img
                src={pokemon.sprite}
                alt={pokemon.name}
                className="w-24 h-24 mx-auto mb-4"
              />
            )}
            <h2 className="text-xl font-semibold mb-2 capitalize">
              {pokemon.name}
            </h2>
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-2">
              #{pokemon.id.toString().padStart(3, '0')}
            </p>
            <div className="flex flex-wrap justify-center gap-1">
              {pokemon.types.map((type) => (
                <span
                  key={type}
                  className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full"
                >
                  {type}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {pokemonData && (
        <div className="mt-8 text-center">
          <p className="text-gray-600 dark:text-gray-300">
            Showing {pokemonData.pokemon.length} of {pokemonData.total} Pokémon
          </p>
        </div>
      )}
    </div>
  );
}
