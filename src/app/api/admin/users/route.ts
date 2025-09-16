import { NextRequest, NextResponse } from "next/server";
import { db } from "../../../../lib/db";

export async function GET(request: NextRequest) {
  try {
    // Only allow in development mode for security
    if (process.env.NODE_ENV !== 'development') {
      return NextResponse.json(
        { error: 'Not available in production' }, 
        { status: 403 }
      );
    }

    const users = await db.user.findMany({
      select: {
        id: true,
        email: true,
        emailVerified: true,
        name: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            favorites: true,
            sessions: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({
      success: true,
      total: users.length,
      users: users.map(user => ({
        ...user,
        favoritesCount: user._count.favorites,
        sessionsCount: user._count.sessions,
        _count: undefined // Remove the _count object for cleaner response
      }))
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' }, 
      { status: 500 }
    );
  }
} 