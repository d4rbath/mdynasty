
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting safe seed (no data deletion)...');


  let testUser = await prisma.user.findUnique({
    where: { email: 'test@example.com' },
  });

  if (!testUser) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    testUser = await prisma.user.create({
      data: {
        username: 'testuser',
        email: 'test@example.com',
        passwordHash: hashedPassword,
        balance: 5000,
      },
    });
    console.log('Created test user:', testUser.username, testUser.email);
  } else {
    console.log('Test user already exists:', testUser.username, testUser.email);
  }


  console.log('Safe seed completed!');
  console.log('Note: This script does not delete existing data.');
  console.log('Use updatePrices.js to update item prices.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });



