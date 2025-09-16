"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../lib/auth-client";
import { api } from "../../components/providers";
import { FavoriteButton } from "../../components/favorite-button";

export default function FavoritesPage() {
  const router = useRouter();
  const { data: session } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  
  const limit = 6;
  const offset = (currentPage - 1) * limit;

  // Redirect to login if not authenticated
  useEffect(() => {
    if (session === null) {
      router.push('/login?redirect=' + encodeURIComponent('/favorites'));
    }
  }, [session, router]);

  const { data: favoritesData, isLoading, error } = api.favorites.getUserFavorites.useQuery({
    userId: session?.user?.id || '',
    limit,
    offset,
  }, {
    enabled: !!session?.user?.id,
  });

  // Loading state
  if (isLoading || session === undefined) {
    return (
      <div className="container mx-auto p-8">
        <div className="mb-8">
          <div className="w-48 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4"></div>
          <div className="w-64 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 animate-pulse">
              <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded mx-auto mb-4"></div>
              <div className="w-32 h-6 bg-gray-200 dark:bg-gray-700 rounded mx-auto mb-2"></div>
              <div className="w-20 h-4 bg-gray-200 dark:bg-gray-700 rounded mx-auto mb-4"></div>
              <div className="flex justify-center gap-1">
                <div className="w-12 h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="w-12 h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto p-8">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-8 text-center">
          <svg className="mx-auto h-12 w-12 text-red-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
            Error Loading Favorites
          </h3>
          <p className="text-red-600 dark:text-red-300 mb-4">
            {error.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Not authenticated (will redirect but show this briefly)
  if (!session?.user) {
    return (
      <div className="container mx-auto p-8">
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold mb-4">Please log in to view your favorites</h1>
          <button
            onClick={() => router.push('/login')}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const totalPages = favoritesData ? Math.ceil(favoritesData.total / limit) : 0;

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
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => router.back()}
          className="mb-4 flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 transition-colors"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        
        <h1 className="text-3xl font-bold text-center mb-4">My Favorite Pokémon</h1>
        
        {favoritesData && (
          <div className="text-center">
            <p className="text-gray-600 dark:text-gray-300">
              {favoritesData.total === 0 
                ? "You haven't favorited any Pokémon yet"
                : `Showing ${favoritesData.pokemon.length} of ${favoritesData.total} favorites ${totalPages > 1 ? `(Page ${currentPage} of ${totalPages})` : ''}`
              }
            </p>
          </div>
        )}
      </div>

      {/* Empty state */}
      {favoritesData && favoritesData.pokemon.length === 0 && (
        <div className="text-center py-12">
          <svg
            className="mx-auto h-16 w-16 text-gray-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-gray-100">No favorites yet</h3>
          <p className="mt-1 text-gray-500 dark:text-gray-400">
            Start exploring and click the heart icon to add Pokémon to your favorites!
          </p>
          <div className="mt-6">
            <button
              onClick={() => router.push('/')}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Explore Pokédex
            </button>
          </div>
        </div>
      )}

      {/* Favorites grid */}
      {favoritesData && favoritesData.pokemon.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {favoritesData.pokemon.map((pokemon) => (
              <div
                key={pokemon.id}
                onClick={() => router.push(`/pokemon/${pokemon.name}`)}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 text-center cursor-pointer hover:shadow-lg hover:scale-105 transition-all duration-200 relative"
              >
                {/* Favorite button */}
                <div className="absolute top-3 right-3">
                  <FavoriteButton 
                    pokemon={pokemon} 
                    size="sm"
                  />
                </div>
                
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
                  {pokemon.types.map((type: string) => (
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
          {totalPages > 1 && (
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
        </>
      )}
    </div>
  );
} 