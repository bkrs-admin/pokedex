"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../../components/providers";
import { FavoriteButton } from "../../../components/favorite-button";

interface PokemonDetailPageProps {
  params: Promise<{
    name: string;
  }>;
}

export default function PokemonDetailPage({ params }: PokemonDetailPageProps) {
  const router = useRouter();
  const { name } = use(params);
  const { data: pokemon, isLoading, error } = api.pokemon.getByName.useQuery({
    name: name,
  });

  // Loading skeleton
  if (isLoading) {
    return (
      <div className="container mx-auto p-8">
        <div className="mb-6">
          <div className="w-20 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left side - Image skeleton */}
            <div className="flex flex-col items-center">
              <div className="w-64 h-64 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse mb-4"></div>
              <div className="w-32 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
              <div className="w-20 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
            </div>
            
            {/* Right side - Info skeleton */}
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="w-24 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                <div className="flex gap-2">
                  <div className="w-16 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  <div className="w-16 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="w-20 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="w-32 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                  ))}
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="w-16 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                <div className="space-y-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="space-y-1">
                      <div className="w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                      <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto p-8">
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-8 text-center">
          <svg className="mx-auto h-12 w-12 text-red-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <h3 className="text-lg font-semibold text-red-800 dark:text-red-200 mb-2">
            Pokémon Not Found
          </h3>
          <p className="text-red-600 dark:text-red-300 mb-4">
            Could not find Pokémon "{name}". Please check the name and try again.
          </p>
          <button
            onClick={() => router.push('/')}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            Return to Pokédex
          </button>
        </div>
      </div>
    );
  }

  if (!pokemon) {
    return null;
  }

  // Helper function to get stat color
  const getStatColor = (value: number) => {
    if (value >= 100) return "bg-green-500";
    if (value >= 70) return "bg-yellow-500";
    if (value >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  // Helper function to format stat names
  const formatStatName = (name: string) => {
    const statNames: { [key: string]: string } = {
      hp: "HP",
      attack: "Attack",
      defense: "Defense",
      "special-attack": "Sp. Attack",
      "special-defense": "Sp. Defense",
      speed: "Speed",
    };
    return statNames[name] || name;
  };

  // Helper function to get type colors
  const getTypeColor = (type: string) => {
    const typeColors: { [key: string]: string } = {
      normal: "bg-gray-400",
      fire: "bg-red-500",
      water: "bg-blue-500",
      electric: "bg-yellow-400",
      grass: "bg-green-500",
      ice: "bg-blue-300",
      fighting: "bg-red-700",
      poison: "bg-purple-500",
      ground: "bg-yellow-600",
      flying: "bg-indigo-400",
      psychic: "bg-pink-500",
      bug: "bg-green-400",
      rock: "bg-yellow-800",
      ghost: "bg-purple-700",
      dragon: "bg-indigo-700",
      dark: "bg-gray-800",
      steel: "bg-gray-500",
      fairy: "bg-pink-300",
    };
    return typeColors[type] || "bg-gray-400";
  };

  return (
    <div className="container mx-auto p-8">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="mb-6 flex items-center text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-200 transition-colors"
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      {/* Pokemon details card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left side - Pokemon image and basic info */}
          <div className="flex flex-col items-center">
            <div className="relative">
              <img
                src={pokemon.officialArtwork || pokemon.sprite || '/placeholder-pokemon.png'}
                alt={pokemon.name}
                className="w-64 h-64 object-contain"
              />
            </div>
            <div className="flex items-center justify-center gap-3 mb-2">
              <h1 className="text-3xl font-bold capitalize text-gray-900 dark:text-white">
                {pokemon.name}
              </h1>
              <FavoriteButton 
                pokemon={{
                  id: pokemon.id,
                  name: pokemon.name,
                  sprite: pokemon.sprite,
                  types: pokemon.types,
                }}
                size="lg"
              />
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-lg mb-4">
              #{pokemon.id.toString().padStart(3, '0')}
            </p>
            
            {/* Basic stats */}
            <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
              <div className="text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">Height</p>
                <p className="text-lg font-semibold">{(pokemon.height! / 10).toFixed(1)} m</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">Weight</p>
                <p className="text-lg font-semibold">{(pokemon.weight! / 10).toFixed(1)} kg</p>
              </div>
            </div>
          </div>

          {/* Right side - Detailed information */}
          <div className="space-y-6">
            {/* Types */}
            <div>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Types</h3>
              <div className="flex gap-2">
                {pokemon.types.map((type: string) => (
                  <span
                    key={type}
                    className={`px-3 py-1 rounded-full text-white text-sm font-medium capitalize ${getTypeColor(type)}`}
                  >
                    {type}
                  </span>
                ))}
              </div>
            </div>

            {/* Abilities */}
            <div>
              <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Abilities</h3>
              <div className="space-y-2">
                {pokemon.abilities.map((ability: any, index: number) => (
                  <div key={index} className="flex items-center">
                    <span className="capitalize text-gray-700 dark:text-gray-300">
                      {ability.name.replace('-', ' ')}
                    </span>
                    {ability.isHidden && (
                      <span className="ml-2 px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-xs rounded">
                        Hidden
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Base Experience */}
            {pokemon.baseExperience && (
              <div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">Base Experience</h3>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{pokemon.baseExperience}</p>
              </div>
            )}

            {/* Stats */}
            <div>
              <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Base Stats</h3>
              <div className="space-y-3">
                {pokemon.stats.map((stat: any, index: number) => (
                  <div key={index}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {formatStatName(stat.name)}
                      </span>
                      <span className="text-sm font-bold text-gray-900 dark:text-white">
                        {stat.value}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getStatColor(stat.value)}`}
                        style={{ width: `${Math.min((stat.value / 150) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 