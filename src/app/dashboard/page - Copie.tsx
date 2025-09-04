'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AuthClient } from '@/lib/auth-client';
import { User } from '@/lib/auth';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // يبدأ بحالة التحميل
  const router = useRouter();

  useEffect(() => {
    // التحقق من وجود المستخدم عند تحميل المكون
    const currentUser = AuthClient.getUser();

    if (!currentUser) {
      // إذا لم يكن المستخدم مسجلاً، قم بإعادة التوجيه إلى صفحة تسجيل الدخول
      router.push('/login');
    } else {
      // إذا كان المستخدم موجودًا، قم بتحديث الحالة وإيقاف التحميل
      setUser(currentUser);
      setLoading(false);
    }
  }, []); // <--- التعديل الأهم: مصفوفة فارغة ليعمل مرة واحدة فقط

  const handleLogout = () => {
    AuthClient.logout();
    router.push('/login');
  };

  // عرض شاشة تحميل بينما يتم التحقق من المستخدم
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  // هذا الشرط يضمن عدم عرض أي شيء إذا لم يتم العثور على المستخدم (قبل إعادة التوجيه)
  if (!user) {
    return null; // سيتم إعادة التوجيه بالفعل بواسطة useEffect
  }

  // عرض لوحة التحكم بعد التأكد من وجود المستخدم
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-xl font-semibold text-gray-900">
              لوحة التحكم
            </h1>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                مرحباً، {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              معلومات الحساب
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  المعلومات الشخصية
                </h3>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">الاسم</dt>
                    <dd className="text-sm text-gray-900">{user.name}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">البريد الإلكتروني</dt>
                    <dd className="text-sm text-gray-900">{user.email}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">رقم الهاتف</dt>
                    <dd className="text-sm text-gray-900">{user.phone || 'غير محدد'}</dd>
                  </div>
                </dl>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  الصلاحيات
                </h3>
                <dl className="space-y-2">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">نوع الحساب</dt>
                    <dd className="text-sm text-gray-900 capitalize">{user.role}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">تاريخ الإنشاء</dt>
                    <dd className="text-sm text-gray-900">{new Date(user.createdAt).toLocaleDateString('ar-EG')}</dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Role-based content */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-medium text-gray-500 mb-4">
                الوصول حسب الصلاحيات
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {user.role === 'SUPER_ADMIN' && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 className="font-medium text-blue-900">مدير النظام</h4>
                    <p className="text-sm text-blue-700 mt-1">الوصول الكامل للنظام</p>
                    <button className="mt-2 text-sm text-blue-600 hover:text-blue-800">
                      الانتقال لوحة التحكم الرئيسية
                    </button>
                  </div>
                )}
                
                {user.role === 'OWNER' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-medium text-green-900">صاحب المطعم</h4>
                    <p className="text-sm text-green-700 mt-1">إدارة مطعمك</p>
                    <button className="mt-2 text-sm text-green-600 hover:text-green-800">
                      إدارة المطعم
                    </button>
                  </div>
                )}
                
                {user.role === 'STAFF' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <h4 className="font-medium text-yellow-900">موظف</h4>
                    <p className="text-sm text-yellow-700 mt-1">إدارة الطلبات</p>
                    <button className="mt-2 text-sm text-yellow-600 hover:text-yellow-800">
                      إدارة الطلبات
                    </button>
                  </div>
                )}
                
                {user.role === 'CUSTOMER' && (
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <h4 className="font-medium text-purple-900">عميل</h4>
                    <p className="text-sm text-purple-700 mt-1">الطلبات والقوائم</p>
                    <button className="mt-2 text-sm text-purple-600 hover:text-purple-800">
                      القوائم المتاحة
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}