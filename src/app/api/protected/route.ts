import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth';

export const GET = withAuth(async (request, user) => {
  return NextResponse.json({
    message: 'هذه صفحة محمية',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    timestamp: new Date().toISOString()
  });
});

export const POST = withAuth(async (request, user) => {
  try {
    const data = await request.json();
    
    return NextResponse.json({
      message: 'تم إنشاء البيانات بنجاح',
      data: data,
      user: user.name,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return NextResponse.json(
      { message: 'خطأ في معالجة البيانات' },
      { status: 400 }
    );
  }
});