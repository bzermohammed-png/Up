import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const { name, email, password, phone, role } = await request.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json({
        success: false,
        message: 'يرجى ملء جميع الحقول الإلزامية'
      }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({
        success: false,
        message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'
      }, { status: 400 });
    }

    await db.$connect();

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json({
        success: false,
        message: 'هذا البريد الإلكتروني مسجل بالفعل'
      }, { status: 409 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone,
        role
      }
    });

    // Create a sample restaurant for owners
    if (role === 'OWNER') {
      const restaurant = await db.restaurant.create({
        data: {
          name: `${name}'s Restaurant`,
          description: 'مطعم جديد في النظام',
          address: 'العنوان سيتم تحديثه لاحقاً',
          phone: phone || '+966 50 123 4567',
          email,
          ownerId: user.id,
          isActive: true
        }
      });

      // Update user with restaurant ID
      await db.user.update({
        where: { id: user.id },
        data: { restaurantId: restaurant.id }
      });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return NextResponse.json({
      success: true,
      message: 'تم إنشاء الحساب بنجاح',
      user: userWithoutPassword
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في إنشاء الحساب',
      error: error.message
    }, { status: 500 });
  }
}