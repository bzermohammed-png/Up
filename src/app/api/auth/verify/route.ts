import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { message: 'رمز المصادقة مطلوب' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    
    // Decode token to get user info (in real app, this would be proper JWT verification)
    try {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      const [userId, email] = decoded.split(':');
      
      if (!userId || !email) {
        return NextResponse.json(
          { message: 'رمز مصادقة غير صالح' },
          { status: 401 }
        );
      }

      // Find user by ID and email
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          restaurant: true
        }
      });

      if (!user || user.email !== email) {
        return NextResponse.json(
          { message: 'المستخدم غير موجود' },
          { status: 401 }
        );
      }

      // Return user data without password
      const { password: _, ...userWithoutPassword } = user;

      return NextResponse.json({
        message: 'المصادقة ناجحة',
        user: userWithoutPassword,
        restaurant: user.restaurant
      });

    } catch (error) {
      return NextResponse.json(
        { message: 'رمز مصادقة غير صالح' },
        { status: 401 }
      );
    }

  } catch (error) {
    console.error('Auth verification error:', error);
    return NextResponse.json(
      { message: 'حدث خطأ أثناء التحقق من المصادقة' },
      { status: 500 }
    );
  }
}