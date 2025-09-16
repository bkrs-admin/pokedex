const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkUsers() {
  try {
    console.log('📊 Checking users in database...\n');
    
    // Get all users
    const users = await prisma.user.findMany({
      include: {
        favorites: true,
        sessions: true,
      }
    });
    
    console.log(`👥 Total users: ${users.length}\n`);
    
    if (users.length > 0) {
      users.forEach((user, index) => {
        console.log(`User ${index + 1}:`);
        console.log(`  📧 Email: ${user.email}`);
        console.log(`  🆔 ID: ${user.id}`);
        console.log(`  👤 Name: ${user.name || 'Not set'}`);
        console.log(`  📅 Created: ${user.createdAt}`);
        console.log(`  ✅ Email Verified: ${user.emailVerified ? 'Yes' : 'No'}`);
        console.log(`  ⭐ Favorites: ${user.favorites.length}`);
        console.log(`  🔑 Active Sessions: ${user.sessions.length}`);
        console.log('  ---');
      });
    } else {
      console.log('❌ No users found in database');
    }
    
  } catch (error) {
    console.error('❌ Error checking users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkUsers(); 