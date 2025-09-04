'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function SeedPage() {
  const [loading, setLoading] = useState(false);

  const runSeed = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/seed', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.success) {
        toast.success('تم إنشاء البيانات الأولية بنجاح!');
        toast.info('بيانات الدخول:');
        toast.info('Admin: admin@example.com / admin123');
        toast.info('Owner: owner@example.com / owner123');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error('فشل في إنشاء البيانات الأولية');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>إعداد البيانات الأولية</CardTitle>
          <CardDescription>
            سيتم إنشاء بيانات تجريبية لاختبار النظام
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">البيانات التي سيتم إنشاؤها:</h4>
            <ul className="text-sm space-y-1">
              <li>• مستخدم مدير منصة (SUPER_ADMIN)</li>
              <li>• مستخدم مدير مطعم (OWNER)</li>
              <li>• مطعم تجريبي</li>
              <li>• 5 طاولات مع QR codes</li>
              <li>• 6 منتجات في القائمة</li>
            </ul>
          </div>
          
          <div className="bg-yellow-50 p-4 rounded-lg">
            <h4 className="font-semibold mb-2">بيانات الدخول:</h4>
            <ul className="text-sm space-y-1">
              <li>• Admin: admin@example.com / admin123</li>
              <li>• Owner: owner@example.com / owner123</li>
            </ul>
          </div>
          
          <Button 
            onClick={runSeed} 
            disabled={loading}
            className="w-full"
          >
            {loading ? 'جاري إنشاء البيانات...' : 'إنشاء البيانات الأولية'}
          </Button>
          
          <div className="text-center">
            <p className="text-sm text-gray-600">
              بعد الإنشاء، يمكنك الدخول باستخدام بيانات الدخول
            </p>
            <p className="text-sm text-blue-600">
              <a href="/login">اذهب إلى صفحة الدخول</a>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}