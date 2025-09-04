import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    await db.$connect();
    
    // Delete the menu item
    await db.menuItem.delete({
      where: { id }
    });
    
    return NextResponse.json({
      success: true,
      message: 'تم حذف المنتج بنجاح'
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في حذف المنتج',
      error: error.message
    }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const { isActive } = await request.json();
    
    await db.$connect();
    
    // Update menu item status
    const menuItem = await db.menuItem.update({
      where: { id },
      data: { isActive }
    });
    
    return NextResponse.json({
      success: true,
      menuItem: menuItem,
      message: `تم ${isActive ? 'تفعيل' : 'تعطيل'} المنتج بنجاح`
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في تحديث حالة المنتج',
      error: error.message
    }, { status: 500 });
  }
}