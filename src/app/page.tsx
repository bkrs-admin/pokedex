"use client";

import { useState } from "react";
import { api } from "../components/providers";

export default function Home() {
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 6;
  const offset = (currentPage - 1) * limit;

  const { data: pokemonData, isLoading, error } = api.pokemon.getList.useQuery({
    limit,
    offset,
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

  const totalPages = pokemonData ? Math.ceil(pokemonData.total / limit) : 0;

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold text-center mb-8">Pokémon Pokédex</h1>
      
      {pokemonData && (
        <div className="mb-6 text-center">
          <p className="text-gray-600 dark:text-gray-300">
            Showing {pokemonData.pokemon.length} of {pokemonData.total} Pokémon 
            (Page {currentPage} of {totalPages})
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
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

      {/* Pagination Controls */}
      {pokemonData && totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4 mt-8">
          {currentPage > 1 && (
            <button
              onClick={handlePrevPage}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white transition-colors"
            >
              <svg
                className="w-3.5 h-3.5 mr-2"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 14 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M13 5H1m0 0l4-4M1 5l4 4"
                />
              </svg>
              Previous
            </button>
          )}

          <span className="text-sm text-gray-700 dark:text-gray-300">
            Page {currentPage} of {totalPages}
          </span>

          {currentPage < totalPages && (
            <button
              onClick={handleNextPage}
              className="flex items-center px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white transition-colors"
            >
              Next
              <svg
                className="w-3.5 h-3.5 ml-2"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 14 10"
              >
                <path
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M1 5h12m0 0L9 1m4 4L9 9"
                />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
