import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    await db.$connect();
    
    // Get all menu items from database
    const menuItems = await db.menuItem.findMany({
      orderBy: {
        name: 'asc'
      }
    });
    
    return NextResponse.json({
      success: true,
      menuItems: menuItems,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في تحميل القائمة',
      error: error.message
    }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, description, price, category, image } = await request.json();
    
    if (!name || !price || !category) {
      return NextResponse.json({
        success: false,
        message: 'يرجى ملء الحقول الإلزامية'
      }, { status: 400 });
    }
    
    await db.$connect();
    
    // Create new menu item
    const restaurant = await db.restaurant.findFirst();
    if (!restaurant) {
      return NextResponse.json({
        success: false,
        message: 'لم يتم العثور على مطعم'
      }, { status: 404 });
    }

    const menuItem = await db.menuItem.create({
      data: {
        name,
        description,
        price: parseFloat(price),
        category,
        image,
        isActive: true,
        restaurantId: restaurant.id
      }
    });
    
    return NextResponse.json({
      success: true,
      menuItem: menuItem,
      message: 'تم إضافة المنتج بنجاح'
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في إضافة المنتج',
      error: error.message
    }, { status: 500 });
  }
}