import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create a test restaurant
  const restaurant = await prisma.restaurant.create({
    data: {
      name: 'Test Restaurant',
      description: 'A test restaurant for the system',
      address: '123 Test Street',
      phone: '+1234567890',
      email: 'test@test.com',
      ownerId: 'test-owner-id',
    },
  });

  console.log('✅ Restaurant created:', restaurant.name);

  // Create a test user
  const user = await prisma.user.create({
    data: {
      email: 'test@example.com',
      name: 'Test User',
      password: 'hashedpassword123',
      role: 'OWNER',
      restaurantId: restaurant.id,
    },
  });

  console.log('✅ User created:', user.email);

  // Create some test tables
  const tables = [];
  for (let i = 1; i <= 5; i++) {
    const table = await prisma.table.create({
      data: {
        number: i,
        qrCode: `table-${i}-qr-code-${Math.random().toString(36).substr(2, 9)}`,
        restaurantId: restaurant.id,
      },
    });
    tables.push(table);
  }

  console.log('✅ Tables created:', tables.length);

  // Create some test menu items
  const menuItems = [
    {
      name: 'Americano',
      description: 'Classic black coffee',
      price: 3.50,
      category: 'DRINKS',
    },
    {
      name: 'Cappuccino',
      description: 'Espresso with steamed milk',
      price: 4.50,
      category: 'DRINKS',
    },
    {
      name: 'Croissant',
      description: 'Fresh butter croissant',
      price: 3.00,
      category: 'FOOD',
    },
    {
      name: 'Muffin',
      description: 'Fresh blueberry muffin',
      price: 2.50,
      category: 'FOOD',
    },
  ];

  for (const item of menuItems) {
    const menuItem = await prisma.menuItem.create({
      data: {
        ...item,
        restaurantId: restaurant.id,
      },
    });
    console.log('✅ Menu item created:', menuItem.name);
  }

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });