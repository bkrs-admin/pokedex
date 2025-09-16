"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../lib/auth-client";
import { api } from "./providers";

interface FavoriteButtonProps {
  pokemon: {
    id: number;
    name: string;
    sprite: string | null;
    types: string[];
  };
  size?: "sm" | "md" | "lg";
  showTooltip?: boolean;
}

export function FavoriteButton({ 
  pokemon, 
  size = "md", 
  showTooltip = true 
}: FavoriteButtonProps) {
  const router = useRouter();
  const { data: session } = useAuth();
  const [isOptimisticFavorited, setIsOptimisticFavorited] = useState(false);

  // Get favorite status
  const { data: favoriteStatus } = api.favorites.isFavorited.useQuery({
    pokemonId: pokemon.id,
    userId: session?.user?.id,
  });

  const utils = api.useUtils();

  // Mutations
  const addFavoriteMutation = api.favorites.add.useMutation({
    onSuccess: () => {
      // Invalidate queries to refresh data
      utils.favorites.isFavorited.invalidate();
      utils.favorites.getUserFavorites.invalidate();
    },
  });

  const removeFavoriteMutation = api.favorites.remove.useMutation({
    onSuccess: () => {
      // Invalidate queries to refresh data
      utils.favorites.isFavorited.invalidate();
      utils.favorites.getUserFavorites.invalidate();
    },
  });

  const isFavorited = favoriteStatus?.isFavorited || isOptimisticFavorited;
  const isLoading = addFavoriteMutation.isPending || removeFavoriteMutation.isPending;

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click when on cards

    if (!session?.user) {
      // Redirect to login if not authenticated
      router.push('/login?redirect=' + encodeURIComponent(window.location.pathname));
      return;
    }

    // Optimistic update
    setIsOptimisticFavorited(!isFavorited);

    if (isFavorited) {
      // Remove from favorites
      removeFavoriteMutation.mutate({
        pokemonId: pokemon.id,
        userId: session.user.id,
      });
    } else {
      // Add to favorites
      addFavoriteMutation.mutate({
        pokemonId: pokemon.id,
        pokemonName: pokemon.name,
        pokemonSprite: pokemon.sprite,
        pokemonTypes: pokemon.types,
        userId: session.user.id,
      });
    }
  };

  // Size classes
  const sizeClasses = {
    sm: "w-6 h-6 p-1",
    md: "w-8 h-8 p-1.5",
    lg: "w-10 h-10 p-2",
  };

  const iconSizeClasses = {
    sm: "w-4 h-4",
    md: "w-5 h-5", 
    lg: "w-6 h-6",
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={handleFavoriteClick}
        disabled={isLoading}
        className={`
          ${sizeClasses[size]}
          ${isFavorited 
            ? 'text-red-500 hover:text-red-600' 
            : 'text-gray-400 hover:text-red-500'
          }
          ${isLoading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          transition-all duration-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700
          flex items-center justify-center
        `}
        title={showTooltip ? (isFavorited ? 'Remove from favorites' : 'Add to favorites') : undefined}
      >
        {isLoading ? (
          <svg 
            className={`${iconSizeClasses[size]} animate-spin`} 
            fill="none" 
            viewBox="0 0 24 24"
          >
            <circle 
              className="opacity-25" 
              cx="12" 
              cy="12" 
              r="10" 
              stroke="currentColor" 
              strokeWidth="4"
            />
            <path 
              className="opacity-75" 
              fill="currentColor" 
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        ) : (
          <svg
            className={iconSizeClasses[size]}
            fill={isFavorited ? "currentColor" : "none"}
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={isFavorited ? 0 : 2}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        )}
      </button>
      
      {/* Login prompt tooltip for unauthenticated users */}
      {!session?.user && showTooltip && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-gray-800 rounded opacity-0 hover:opacity-100 transition-opacity pointer-events-none">
          Login to favorite
        </div>
      )}
    </div>
  );
} 