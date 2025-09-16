import { z } from 'zod';
import { createTRPCRouter, publicProcedure } from '../../../utils/trpc';
import { db } from '../../../lib/db';

export const favoritesRouter = createTRPCRouter({
  // Add a Pokemon to favorites
  add: publicProcedure
    .input(z.object({
      pokemonId: z.number(),
      pokemonName: z.string(),
      pokemonSprite: z.string().nullable(),
      pokemonTypes: z.array(z.string()),
      userId: z.string(), // For now, we'll pass userId manually until auth context is fixed
    }))
    .mutation(async ({ input }) => {
      const favorite = await db.favorite.upsert({
        where: {
          userId_pokemonId: {
            userId: input.userId,
            pokemonId: input.pokemonId,
          },
        },
        update: {},
        create: {
          userId: input.userId,
          pokemonId: input.pokemonId,
          pokemonName: input.pokemonName,
          pokemonSprite: input.pokemonSprite,
          pokemonTypes: JSON.stringify(input.pokemonTypes),
        },
      });
      
      return { success: true, favorite };
    }),

  // Remove a Pokemon from favorites
  remove: publicProcedure
    .input(z.object({
      pokemonId: z.number(),
      userId: z.string(), // For now, we'll pass userId manually until auth context is fixed
    }))
    .mutation(async ({ input }) => {
      await db.favorite.delete({
        where: {
          userId_pokemonId: {
            userId: input.userId,
            pokemonId: input.pokemonId,
          },
        },
      });
      
      return { success: true };
    }),

  // Check if a Pokemon is favorited
  isFavorited: publicProcedure
    .input(z.object({
      pokemonId: z.number(),
      userId: z.string().optional(), // Optional for unauthenticated users
    }))
    .query(async ({ input }) => {
      if (!input.userId) {
        return { isFavorited: false };
      }

      const favorite = await db.favorite.findUnique({
        where: {
          userId_pokemonId: {
            userId: input.userId,
            pokemonId: input.pokemonId,
          },
        },
      });
      
      return { isFavorited: !!favorite };
    }),

  // Get all favorites for a user with pagination
  getUserFavorites: publicProcedure
    .input(z.object({
      userId: z.string(),
      limit: z.number().min(1).max(100).default(20),
      offset: z.number().min(0).default(0),
    }))
    .query(async ({ input }) => {
      const [favorites, total] = await Promise.all([
        db.favorite.findMany({
          where: { userId: input.userId },
          orderBy: { createdAt: 'desc' },
          take: input.limit,
          skip: input.offset,
        }),
        db.favorite.count({
          where: { userId: input.userId },
        }),
      ]);

      // Transform favorites back to Pokemon format
      const pokemon = favorites.map((fav) => ({
        id: fav.pokemonId,
        name: fav.pokemonName,
        sprite: fav.pokemonSprite,
        types: JSON.parse(fav.pokemonTypes) as string[],
        isFavorited: true,
      }));

      return {
        pokemon,
        total,
        hasNext: input.offset + input.limit < total,
        hasPrevious: input.offset > 0,
      };
    }),

  // Get favorites count for a user
  getFavoritesCount: publicProcedure
    .input(z.object({
      userId: z.string(),
    }))
    .query(async ({ input }) => {
      const count = await db.favorite.count({
        where: { userId: input.userId },
      });
      
      return { count };
    }),
}); 