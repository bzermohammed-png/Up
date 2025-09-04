import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    await db.$connect();
    
    // Check if table has active orders
    const table = await db.table.findUnique({
      where: { id },
      include: {
        orders: {
          where: {
            status: {
              in: ['PENDING', 'PREPARING']
            }
          }
        }
      }
    });
    
    if (!table) {
      return NextResponse.json({
        success: false,
        message: 'الطاولة غير موجودة'
      }, { status: 404 });
    }
    
    if (table.orders.length > 0) {
      return NextResponse.json({
        success: false,
        message: 'لا يمكن حذف الطاولة لأنها تحتوي على طلبات نشطة'
      }, { status: 400 });
    }
    
    // Delete the table
    await db.table.delete({
      where: { id }
    });
    
    return NextResponse.json({
      success: true,
      message: 'تم حذف الطاولة بنجاح'
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في حذف الطاولة',
      error: error.message
    }, { status: 500 });
  }
}