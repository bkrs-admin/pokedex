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
    other?: {
      'official-artwork'?: {
        front_default: string | null;
      };
    };
  };
  types: {
    type: {
      name: string;
    };
  }[];
  abilities?: {
    ability: {
      name: string;
    };
    is_hidden: boolean;
  }[];
  stats?: {
    base_stat: number;
    stat: {
      name: string;
    };
  }[];
  height?: number;
  weight?: number;
  base_experience?: number;
}

export const pokemonRouter = createTRPCRouter({
  getList: publicProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
      type: z.string().optional(),
      search: z.string().optional(),
    }))
    .query(async ({ input }) => {
      let listResponse;
      let listData;

      if (input.search) {
        // Handle search query
        const searchTerm = input.search.toLowerCase().trim();
        
        try {
          // Try to fetch by exact name first
          const exactResponse = await fetch(`https://pokeapi.co/api/v2/pokemon/${searchTerm}`);
          
          if (exactResponse.ok) {
            const exactDetail = await exactResponse.json() as PokemonDetail;
            return {
              pokemon: [{
                name: exactDetail.name,
                id: exactDetail.id,
                sprite: exactDetail.sprites.front_default,
                types: exactDetail.types.map((t) => t.type.name),
              }],
              total: 1,
              hasNext: false,
              hasPrevious: false,
            };
          }
        } catch (error) {
          // Exact match failed, try partial match approach
        }
        
        // If exact match fails, fetch a larger list and filter
        const searchResponse = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=1000&offset=0`);
        
        if (!searchResponse.ok) {
          throw new Error('Failed to fetch pokemon for search');
        }
        
        const searchData = await searchResponse.json() as PokemonListResponse;
        const filteredPokemon = searchData.results.filter((pokemon: { name: string }) => 
          pokemon.name.toLowerCase().includes(searchTerm)
        );
        
        // Apply pagination to filtered results
        const paginatedPokemon = filteredPokemon.slice(input.offset, input.offset + input.limit);
        
        listData = {
          results: paginatedPokemon,
          count: filteredPokemon.length,
          next: input.offset + input.limit < filteredPokemon.length ? 'has-next' : null,
          previous: input.offset > 0 ? 'has-previous' : null,
        };
      } else if (input.type) {
        // If filtering by type, fetch from type endpoint first
        const typeResponse = await fetch(`https://pokeapi.co/api/v2/type/${input.type}`);
        
        if (!typeResponse.ok) {
          throw new Error(`Failed to fetch pokemon of type: ${input.type}`);
        }
        
        const typeData = await typeResponse.json();
        const allPokemonOfType = typeData.pokemon.map((p: any) => ({
          name: p.pokemon.name,
          url: p.pokemon.url
        }));

        // Apply pagination to filtered results
        const paginatedPokemon = allPokemonOfType.slice(input.offset, input.offset + input.limit);
        
        listData = {
          results: paginatedPokemon,
          count: allPokemonOfType.length,
          next: input.offset + input.limit < allPokemonOfType.length ? 'has-next' : null,
          previous: input.offset > 0 ? 'has-previous' : null,
        };
      } else {
        // Regular pokemon list fetch
        listResponse = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=${input.limit}&offset=${input.offset}`
        );
        
        if (!listResponse.ok) {
          throw new Error('Failed to fetch pokemon list');
        }
        
        listData = await listResponse.json() as PokemonListResponse;
      }
      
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

  getByName: publicProcedure
    .input(z.object({
      name: z.string(),
    }))
    .query(async ({ input }) => {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${input.name.toLowerCase()}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch pokemon: ${input.name}`);
      }
      
      const pokemon = await response.json() as PokemonDetail;
      
      return {
        id: pokemon.id,
        name: pokemon.name,
        sprite: pokemon.sprites.front_default,
        officialArtwork: pokemon.sprites.other?.['official-artwork']?.front_default,
        types: pokemon.types.map((t) => t.type.name),
        abilities: pokemon.abilities?.map((a) => ({
          name: a.ability.name,
          isHidden: a.is_hidden,
        })) || [],
        stats: pokemon.stats?.map((s) => ({
          name: s.stat.name,
          value: s.base_stat,
        })) || [],
        height: pokemon.height,
        weight: pokemon.weight,
        baseExperience: pokemon.base_experience,
      };
    }),
});