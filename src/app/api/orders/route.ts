import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    await db.$connect();
    
    // Get all orders with related data
    const orders = await db.order.findMany({
      include: {
        table: {
          select: {
            number: true
          }
        },
        orderItems: {
          include: {
            menuItem: {
              select: {
                name: true,
                price: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    // Transform orders to match the expected interface
    const formattedOrders = orders.map(order => ({
      id: order.id,
      tableNumber: order.table.number,
      status: order.status,
      total: order.total,
      createdAt: order.createdAt,
      items: order.orderItems.map(item => ({
        id: item.id,
        menuItem: {
          name: item.menuItem.name,
          price: item.menuItem.price
        },
        quantity: item.quantity,
        price: item.price
      })),
      notes: order.notes
    }));
    
    return NextResponse.json({
      success: true,
      orders: formattedOrders,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في تحميل الطلبات',
      error: error.message
    }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { tableId, items, notes, total } = await request.json();
    
    if (!tableId || !items || items.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'يرجى ملء جميع الحقول الإلزامية'
      }, { status: 400 });
    }
    
    await db.$connect();
    
    // Get table to get restaurant ID
    const table = await db.table.findUnique({
      where: { id: tableId }
    });
    
    if (!table) {
      return NextResponse.json({
        success: false,
        message: 'الطاولة غير موجودة'
      }, { status: 404 });
    }
    
    // Create the order
    const order = await db.order.create({
      data: {
        tableId,
        restaurantId: table.restaurantId,
        total: parseFloat(total),
        status: 'PENDING',
        notes,
        orderItems: {
          create: items.map((item: any) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            price: item.price
          }))
        }
      }
    });
    
    return NextResponse.json({
      success: true,
      order: order,
      message: 'تم إنشاء الطلب بنجاح'
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في إنشاء الطلب',
      error: error.message
    }, { status: 500 });
  }
}