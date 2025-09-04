import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({
        success: false,
        message: 'يرجى ملء جميع الحقول'
      }, { status: 400 });
    }

    await db.$connect();

    // Find user by email
    const user = await db.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json({
        success: false,
        message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
      }, { status: 401 });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json({
        success: false,
        message: 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
      }, { status: 401 });
    }

    // Create session data (in a real app, you'd use proper session management)
    const sessionData = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      restaurantId: user.restaurantId
    };

    // Set secure cookie
    const response = NextResponse.json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      user: sessionData
    });

    // In a real app, you'd set a proper session cookie
    // response.cookies.set('session', JSON.stringify(sessionData), {
    //   httpOnly: true,
    //   secure: process.env.NODE_ENV === 'production',
    //   sameSite: 'strict',
    //   maxAge: 3600 // 1 hour
    // });

    return response;
  } catch (error) {
    return NextResponse.json({
      success: false,
      message: 'فشل في تسجيل الدخول',
      error: error.message
    }, { status: 500 });
  }
}