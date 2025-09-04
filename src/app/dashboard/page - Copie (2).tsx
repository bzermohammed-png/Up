'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AuthClient } from '@/lib/auth-client';
import { User } from '@/lib/auth';
import Link from 'next/link';
import {
  HomeIcon,
  UserIcon,
  ShoppingBagIcon,
  TableIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  CogIcon,
  ArrowLeftOnRectangleIcon
} from '@heroicons/react/24/outline';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // يبدأ بحالة التحميل
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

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

  // تحديد الروابط المتاحة حسب صلاحيات المستخدم
  const getNavigationItems = () => {
    const baseItems = [
      { name: 'الرئيسية', href: '/dashboard', icon: HomeIcon },
      { name: 'الملف الشخصي', href: '/dashboard/profile', icon: UserIcon },
    ];

    if (user.role === 'SUPER_ADMIN' || user.role === 'OWNER') {
      baseItems.push(
        { name: 'المطاعم', href: '/dashboard/restaurants', icon: ShoppingBagIcon },
        { name: 'الطاولات', href: '/dashboard/tables', icon: TableIcon },
        { name: 'القوائم', href: '/dashboard/menu', icon: ClipboardDocumentListIcon },
        { name: 'الطلبات', href: '/dashboard/orders', icon: ShoppingBagIcon },
        { name: 'التقارير', href: '/dashboard/reports', icon: ChartBarIcon },
        { name: 'الإعدادات', href: '/dashboard/settings', icon: CogIcon }
      );
    } else if (user.role === 'STAFF') {
      baseItems.push(
        { name: 'الطاولات', href: '/dashboard/tables', icon: TableIcon },
        { name: 'الطلبات', href: '/dashboard/orders', icon: ShoppingBagIcon }
      );
    } else if (user.role === 'CUSTOMER') {
      baseItems.push(
        { name: 'القوائم', href: '/dashboard/menu', icon: ClipboardDocumentListIcon },
        { name: 'طلباتي', href: '/dashboard/my-orders', icon: ShoppingBagIcon }
      );
    }

    return baseItems;
  };

  const navigationItems = user ? getNavigationItems() : [];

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
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col">
        <div className="flex flex-col flex-grow pt-5 bg-white overflow-y-auto border-r">
          <div className="flex flex-shrink-0 px-4">
            <h1 className="text-xl font-bold text-indigo-600">مطعمي</h1>
          </div>
          <div className="mt-8 flex-grow flex flex-col">
            <nav className="flex-1 px-2 pb-4 space-y-1">
              {navigationItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`${pathname === item.href
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                    } group flex items-center px-2 py-2 text-sm font-medium rounded-md`}
                >
                  <item.icon
                    className={`${pathname === item.href
                      ? 'text-indigo-500'
                      : 'text-gray-400 group-hover:text-gray-500'
                      } mr-3 flex-shrink-0 h-6 w-6`}
                    aria-hidden="true"
                  />
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
            <button
              onClick={handleLogout}
              className="flex-shrink-0 w-full group block"
            >
              <div className="flex items-center">
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                    تسجيل الخروج
                  </p>
                </div>
                <ArrowLeftOnRectangleIcon className="ml-3 h-6 w-6 text-gray-400 group-hover:text-gray-500" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <button
                className="md:hidden text-gray-500 hover:text-gray-700 focus:outline-none"
                onClick={() => setSidebarOpen(true)}
              >
                <span className="sr-only">فتح القائمة الجانبية</span>
                <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="text-xl font-semibold text-gray-900 mr-4">
                لوحة التحكم
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                مرحباً، {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="hidden md:block text-sm text-gray-500 hover:text-gray-700"
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">لوحة التحكم</h1>
            <p className="mt-1 text-sm text-gray-500">
              مرحباً بك في لوحة تحكم مطعمك
            </p>
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-6">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
                    <TableIcon className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">الطاولات</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">12</div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
                    <ShoppingBagIcon className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">الطلبات اليوم</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">24</div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-yellow-500 rounded-md p-3">
                    <ClipboardDocumentListIcon className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">القائمة</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">36</div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0 bg-purple-500 rounded-md p-3">
                    <ChartBarIcon className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">الإيرادات</dt>
                      <dd className="flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">2,450</div>
                        <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                          ريال
                        </div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent activity */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">آخر النشاطات</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">آخر الطلبات والتحديثات في مطعمك</p>
            </div>
            <ul className="divide-y divide-gray-200">
              <li>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-indigo-600 truncate">طلب جديد #1234</p>
                    <div className="ml-2 flex-shrink-0 flex">
                      <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                        قيد التنفيذ
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-500">
                        <TableIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                        الطاولة 5
                      </p>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                      <p>
                        قبل 10 دقائق
                      </p>
                    </div>
                  </div>
                </div>
              </li>
              <li>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-indigo-600 truncate">طلب #1233 مكتمل</p>
                    <div className="ml-2 flex-shrink-0 flex">
                      <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        مكتمل
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-500">
                        <TableIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                        الطاولة 3
                      </p>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                      <p>
                        قبل 25 دقيقة
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>

          {/* Quick actions */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">إجراءات سريعة</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">الوصول السريع للوظائف الأكثر استخدامًا</p>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {user.role === 'SUPER_ADMIN' || user.role === 'OWNER' ? (
                  <>
                    <Link
                      href="/dashboard/tables"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <TableIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة الطاولات
                    </Link>
                    <Link
                      href="/dashboard/menu"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ClipboardDocumentListIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة القائمة
                    </Link>
                    <Link
                      href="/dashboard/orders"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ShoppingBagIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة الطلبات
                    </Link>
                  </>
                ) : user.role === 'STAFF' ? (
                  <>
                    <Link
                      href="/dashboard/tables"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <TableIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة الطاولات
                    </Link>
                    <Link
                      href="/dashboard/orders"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ShoppingBagIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة الطلبات
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/dashboard/menu"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ClipboardDocumentListIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      عرض القائمة
                    </Link>
                    <Link
                      href="/dashboard/my-orders"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ShoppingBagIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      طلباتي
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="md:hidden">
          <div className="fixed inset-0 flex z-40">
            <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
              <div className="absolute top-0 right-0 -mr-12 pt-2">
                <button
                  type="button"
                  className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="sr-only">إغلاق القائمة الجانبية</span>
                  <svg className="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
                <div className="flex-shrink-0 flex items-center px-4">
                  <h1 className="text-xl font-bold text-indigo-600">مطعمي</h1>
                </div>
                <nav className="mt-8 px-2 space-y-1">
                  {navigationItems.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`${pathname === item.href
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <item.icon
                        className={`${pathname === item.href
                          ? 'text-indigo-500'
                          : 'text-gray-400 group-hover:text-gray-500'
                          } mr-4 flex-shrink-0 h-6 w-6`}
                        aria-hidden="true"
                      />
                      {item.name}
                    </Link>
                  ))}
                </nav>
              </div>
              <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
                <button
                  onClick={handleLogout}
                  className="flex-shrink-0 w-full group block"
                >
                  <div className="flex items-center">
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                        تسجيل الخروج
                      </p>
                    </div>
                    <ArrowLeftOnRectangleIcon className="ml-3 h-6 w-6 text-gray-400 group-hover:text-gray-500" />
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
                  </div>
                </div>
              </li>
              <li>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-indigo-600 truncate">طلب #1233 مكتمل</p>
                    <div className="ml-2 flex-shrink-0 flex">
                      <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        مكتمل
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 sm:flex sm:justify-between">
                    <div className="sm:flex">
                      <p className="flex items-center text-sm text-gray-500">
                        <TableIcon className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" />
                        الطاولة 3
                      </p>
                    </div>
                    <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                      <p>
                        قبل 25 دقيقة
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </div>

          {/* Quick actions */}
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
              <h3 className="text-lg leading-6 font-medium text-gray-900">إجراءات سريعة</h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">الوصول السريع للوظائف الأكثر استخدامًا</p>
            </div>
            <div className="px-4 py-5 sm:p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {user.role === 'SUPER_ADMIN' || user.role === 'OWNER' ? (
                  <>
                    <Link
                      href="/dashboard/tables"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <TableIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة الطاولات
                    </Link>
                    <Link
                      href="/dashboard/menu"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ClipboardDocumentListIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة القائمة
                    </Link>
                    <Link
                      href="/dashboard/orders"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ShoppingBagIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة الطلبات
                    </Link>
                  </>
                ) : user.role === 'STAFF' ? (
                  <>
                    <Link
                      href="/dashboard/tables"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <TableIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة الطاولات
                    </Link>
                    <Link
                      href="/dashboard/orders"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ShoppingBagIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      إدارة الطلبات
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      href="/dashboard/menu"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ClipboardDocumentListIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      عرض القائمة
                    </Link>
                    <Link
                      href="/dashboard/my-orders"
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <ShoppingBagIcon className="-ml-1 mr-2 h-5 w-5 text-gray-500" aria-hidden="true" />
                      طلباتي
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="md:hidden">
          <div className="fixed inset-0 flex z-40">
            <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)}></div>
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
              <div className="absolute top-0 right-0 -mr-12 pt-2">
                <button
                  type="button"
                  className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="sr-only">إغلاق القائمة الجانبية</span>
                  <svg className="h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
                <div className="flex-shrink-0 flex items-center px-4">
                  <h1 className="text-xl font-bold text-indigo-600">مطعمي</h1>
                </div>
                <nav className="mt-8 px-2 space-y-1">
                  {navigationItems.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`${pathname === item.href
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                        } group flex items-center px-2 py-2 text-base font-medium rounded-md`}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <item.icon
                        className={`${pathname === item.href
                          ? 'text-indigo-500'
                          : 'text-gray-400 group-hover:text-gray-500'
                          } mr-4 flex-shrink-0 h-6 w-6`}
                        aria-hidden="true"
                      />
                      {item.name}
                    </Link>
                  ))}
                </nav>
              </div>
              <div className="flex-shrink-0 flex border-t border-gray-200 p-4">
                <button
                  onClick={handleLogout}
                  className="flex-shrink-0 w-full group block"
                >
                  <div className="flex items-center">
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-700 group-hover:text-gray-900">
                        تسجيل الخروج
                      </p>
                    </div>
                    <ArrowLeftOnRectangleIcon className="ml-3 h-6 w-6 text-gray-400 group-hover:text-gray-500" />
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}