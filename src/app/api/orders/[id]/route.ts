import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { status } = await request.json();
    
    await db.$connect();
    
    // Update order status
    const order = await db.order.update({
      where: { id },
      data: { status }
    });
    
    return NextResponse.json({
      success: true,
      order: order,
      message: `تم تحديث حالة الطلب بنجاح`
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في تحديث حالة الطلب',
      error: error.message
    }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    await db.$connect();
    
    // Delete the order
    await db.order.delete({
      where: { id }
    });
    
    return NextResponse.json({
      success: true,
      message: 'تم حذف الطلب بنجاح'
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في حذف الطلب',
      error: error.message
    }, { status: 500 });
  }
}