import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            نظام إدارة المقاهي والمطاعم
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            حل متكامل لإدارة المطاعم والمقاهي مع نظام QR ordering المتقدم
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/login" className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
              تسجيل الدخول
            </Link>
            <Link href="/register" className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold border border-blue-600 hover:bg-blue-50 transition-colors">
              إنشاء حساب
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-blue-600 mb-4">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">إدارة الطاولات</h3>
            <p className="text-gray-600">
              أنشئ الطاولات وقم بتوليد QR codes لكل طاولة بسهولة
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-green-600 mb-4">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">القائمة الرقمية</h3>
            <p className="text-gray-600">
              إدارة القائمة والمنتجات مع الصور والأسعار
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-purple-600 mb-4">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">نظام QR Ordering</h3>
            <p className="text-gray-600">
              يقوم العملاء بمسح QR code واختيار الطلبات
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-red-600 mb-4">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">الإحصائيات</h3>
            <p className="text-gray-600">
              تقارير أداء متقدمة وبيانات في الوقت الحقيقي
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-yellow-600 mb-4">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">إدارة الوقت</h3>
            <p className="text-gray-600">
              تتبع حالة الطلبات وتحديثها في الوقت الفعلي
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="text-indigo-600 mb-4">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold mb-2">نظام متعدد المستخدمين</h3>
            <p className="text-gray-600">
              دعم لمجموعة من المطاعم مع لوحات تحكم مستقلة
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">كيف يعمل النظام؟</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <div className="text-3xl font-bold text-blue-600 mb-2">1</div>
              <h3 className="font-semibold mb-2">إنشاء الطاولة</h3>
              <p className="text-sm text-gray-600">يقوم المدير بإنشاء الطاولة وتوليد QR code</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-600 mb-2">2</div>
              <h3 className="font-semibold mb-2">مسح QR Code</h3>
              <p className="text-sm text-gray-600">يقوم العميل بمسح QR code الخاص بالطاولة</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-purple-600 mb-2">3</div>
              <h3 className="font-semibold mb-2">اختيار الطلب</h3>
              <p className="text-sm text-gray-600">يختار العميل المنتجات من القائمة الرقمية</p>
            </div>
            <div>
              <div className="text-3xl font-bold text-red-600 mb-2">4</div>
              <h3 className="font-semibold mb-2">تأكيد الطلب</h3>
              <p className="text-sm text-gray-600">يظهر الطلب في لوحة تحكم المدير</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}