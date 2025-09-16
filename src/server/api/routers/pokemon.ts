// src/server/api/routers/pokemon.ts
// Using direct fetch API instead of pokenode-ts due to import issues
// import { PokemonApi } from 'pokenode-ts';
import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../../../utils/trpc';

interface PokemonListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: { name: string; url: string }[];
}

interface PokemonDetail {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
  };
  types: {
    type: {
      name: string;
    };
  }[];
}

export const pokemonRouter = createTRPCRouter({
  getList: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ input }) => {
      // Fetch pokemon list
      const listResponse = await fetch(
        `https://pokeapi.co/api/v2/pokemon?limit=${input.limit}&offset=${input.offset}`
      );
      
      if (!listResponse.ok) {
        throw new Error('Failed to fetch pokemon list');
      }
      
      const listData = await listResponse.json() as PokemonListResponse;
      
      // Fetch details for each pokemon
      const pokemonDetails = await Promise.all(
        listData.results.map(async (pokemon: { name: string; url: string }) => {
          const detailResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon.name}`);
          
          if (!detailResponse.ok) {
            throw new Error(`Failed to fetch details for ${pokemon.name}`);
          }
          
          const detail = await detailResponse.json() as PokemonDetail;
          return {
            name: detail.name,
            id: detail.id,
            sprite: detail.sprites.front_default,
            types: detail.types.map((t) => t.type.name),
          };
        })
      );
      
      return {
        pokemon: pokemonDetails,
        total: listData.count,
        hasNext: listData.next !== null,
        hasPrevious: listData.previous !== null,
      };
    }),
});