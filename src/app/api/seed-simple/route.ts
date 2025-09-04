import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST() {
  try {
    await db.$connect();

    // Clear all data first
    await db.orderItem.deleteMany();
    await db.order.deleteMany();
    await db.menuItem.deleteMany();
    await db.table.deleteMany();
    await db.restaurant.deleteMany();
    await db.user.deleteMany();

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    const adminUser = await db.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'SUPER_ADMIN'
      }
    });

    // Create owner user
    const ownerPassword = await bcrypt.hash('owner123', 12);
    const ownerUser = await db.user.create({
      data: {
        name: 'Restaurant Owner',
        email: 'owner@example.com',
        password: ownerPassword,
        role: 'OWNER',
        phone: '+966 50 123 4567'
      }
    });

    // Create restaurant for owner
    const restaurant = await db.restaurant.create({
      data: {
        name: 'Test Restaurant',
        description: 'A test restaurant for the system',
        address: '123 Test Street, Riyadh',
        phone: '+966 50 123 4567',
        email: 'owner@example.com',
        ownerId: ownerUser.id,
        isActive: true
      }
    });

    // Update owner with restaurant ID
    await db.user.update({
      where: { id: ownerUser.id },
      data: { restaurantId: restaurant.id }
    });

    // Create tables
    const tables = [];
    for (let i = 1; i <= 5; i++) {
      const table = await db.table.create({
        data: {
          number: i,
          qrCode: `table-${i}-qr-${Math.random().toString(36).substr(2, 9)}`,
          restaurantId: restaurant.id,
          isActive: true
        }
      });
      tables.push(table);
    }

    // Create menu items
    const menuItems = [
      {
        name: 'Americano',
        description: 'Classic black coffee',
        price: 3.50,
        category: 'DRINKS',
        image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop'
      },
      {
        name: 'Cappuccino',
        description: 'Espresso with steamed milk',
        price: 4.50,
        category: 'DRINKS',
        image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop'
      },
      {
        name: 'Croissant',
        description: 'Fresh butter croissant',
        price: 3.00,
        category: 'FOOD',
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop'
      },
      {
        name: 'Muffin',
        description: 'Fresh blueberry muffin',
        price: 2.50,
        category: 'FOOD',
        image: 'https://images.unsplash.com/photo-1525373612132-b3e820b87cea?w=400&h=300&fit=crop'
      },
      {
        name: 'Chocolate Cake',
        description: 'Rich chocolate cake',
        price: 5.50,
        category: 'DESSERTS',
        image: 'https://images.unsplash.com/photo-1564093497595-593b96d80180?w=400&h=300&fit=crop'
      },
      {
        name: 'Caesar Salad',
        description: 'Fresh Caesar salad',
        price: 4.00,
        category: 'APPETIZERS',
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop'
      }
    ];

    for (const item of menuItems) {
      await db.menuItem.create({
        data: {
          ...item,
          restaurantId: restaurant.id,
          isActive: true
        }
      });
    }

    return NextResponse.json({
      success: true,
      message: 'تم إنشاء البيانات الأولية بنجاح',
      data: {
        adminUser,
        ownerUser,
        restaurant,
        tables,
        menuItems
      }
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في إنشاء البيانات الأولية',
      error: error.message
    }, { status: 500 });
  }
}