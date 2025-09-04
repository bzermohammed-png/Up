import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    await db.$connect();
    
    // Get all tables from database
    const tables = await db.table.findMany({
      include: {
        orders: {
          where: {
            status: 'PENDING'
          }
        }
      },
      orderBy: {
        number: 'asc'
      }
    });
    
    return NextResponse.json({
      success: true,
      tables: tables,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في تحميل الطاولات',
      error: error.message
    }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { number, qrCode, restaurantId } = await request.json();
    
    if (!number || !qrCode) {
      return NextResponse.json({
        success: false,
        message: 'يرجى ملء جميع الحقول'
      }, { status: 400 });
    }
    
    await db.$connect();
    
    // Create new table
    const table = await db.table.create({
      data: {
        number: parseInt(number),
        qrCode: qrCode,
        isActive: true,
        restaurant: {
          connect: {
            id: restaurantId
          }
        }
      }
    });
    
    return NextResponse.json({
      success: true,
      table: table,
      message: 'تم إنشاء الطاولة بنجاح'
    });
  } catch (error) {
    console.error('Error creating table:', error);
    return NextResponse.json({
      success: false,
      message: 'فشل في إنشاء الطاولة',
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}