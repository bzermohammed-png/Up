'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  isActive: boolean;
  image?: string;
}

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newMenuItem, setNewMenuItem] = useState({
    name: '',
    description: '',
    price: '',
    category: 'DRINKS',
    image: '',
  });

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    try {
      const response = await fetch('/api/menu');
      const data = await response.json();
      if (data.success) {
        setMenuItems(data.menuItems);
      }
    } catch (error) {
      toast.error('فشل في تحميل القائمة');
    }
    setLoading(false);
  };

  const createMenuItem = async () => {
    if (!newMenuItem.name || !newMenuItem.price || !newMenuItem.category) {
      toast.error('يرجى ملء الحقول الإلزامية');
      return;
    }

    try {
      const response = await fetch('/api/menu', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newMenuItem.name,
          description: newMenuItem.description,
          price: parseFloat(newMenuItem.price),
          category: newMenuItem.category,
          image: newMenuItem.image,
        }),
      });

      if (response.ok) {
        toast.success('تم إضافة المنتج إلى القائمة بنجاح');
        setIsDialogOpen(false);
        setNewMenuItem({
          name: '',
          description: '',
          price: '',
          category: 'DRINKS',
          image: '',
        });
        fetchMenuItems();
      } else {
        toast.error('فشل في إضافة المنتج');
      }
    } catch (error) {
      toast.error('فشل في إضافة المنتج');
    }
  };

  const deleteMenuItem = async (id: string) => {
    try {
      const response = await fetch(`/api/menu/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('تم حذف المنتج بنجاح');
        fetchMenuItems();
      } else {
        toast.error('فشل في حذف المنتج');
      }
    } catch (error) {
      toast.error('فشل في حذف المنتج');
    }
  };

  const toggleMenuItemStatus = async (id: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/menu/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (response.ok) {
        toast.success(`تم ${!isActive ? 'تفعيل' : 'تعطيل'} المنتج بنجاح`);
        fetchMenuItems();
      } else {
        toast.error('فشل في تحديث حالة المنتج');
      }
    } catch (error) {
      toast.error('فشل في تحديث حالة المنتج');
    }
  };

  const getCategoryName = (category: string) => {
    const categories: { [key: string]: string } = {
      DRINKS: 'المشروبات',
      FOOD: 'الطعام',
      DESSERTS: 'الحلويات',
      APPETIZERS: 'المقبلات',
      MAIN_COURSES: 'الأطباق الرئيسية',
      SPECIALS: 'الأطباق الخاصة',
    };
    return categories[category] || category;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">إدارة القائمة</h2>
          <p className="text-gray-600">إضافة وتعديل المنتجات في القائمة</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              إضافة منتج جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>إضافة منتج جديد</DialogTitle>
              <DialogDescription>
                أدخل معلومات المنتج وارفاق صورة إن أمكن
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  اسم المنتج *
                </label>
                <Input
                  value={newMenuItem.name}
                  onChange={(e) => setNewMenuItem(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="مثال: أمريكانو"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الوصف
                </label>
                <Input
                  value={newMenuItem.description}
                  onChange={(e) => setNewMenuItem(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="مثال: قهوة سوداء خالية من الحليب"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  السعر *
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={newMenuItem.price}
                  onChange={(e) => setNewMenuItem(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="مثال: 3.50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  الفئة *
                </label>
                <select
                  value={newMenuItem.category}
                  onChange={(e) => setNewMenuItem(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="DRINKS">المشروبات</option>
                  <option value="FOOD">الطعام</option>
                  <option value="DESSERTS">الحلويات</option>
                  <option value="APPETIZERS">المقبلات</option>
                  <option value="MAIN_COURSES">الأطباق الرئيسية</option>
                  <option value="SPECIALS">الأطباق الخاصة</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  رابط الصورة
                </label>
                <Input
                  value={newMenuItem.image}
                  onChange={(e) => setNewMenuItem(prev => ({ ...prev, image: e.target.value }))}
                  placeholder="مثال: https://example.com/image.jpg"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button onClick={createMenuItem}>
                  إضافة المنتج
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>المنتجات المتاحة</CardTitle>
          <CardDescription>
            إدارة جميع المنتجات في القائمة
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المنتج</TableHead>
                <TableHead>الوصف</TableHead>
                <TableHead>السعر</TableHead>
                <TableHead>الفئة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {menuItems.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell>{item.description}</TableCell>
                  <TableCell>ر.س {item.price.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{getCategoryName(item.category)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isActive ? 'default' : 'secondary'}>
                      {item.isActive ? 'نشط' : 'غير نشط'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleMenuItemStatus(item.id, item.isActive)}
                      >
                        {item.isActive ? 'تعطيل' : 'تفعيل'}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteMenuItem(item.id)}
                      >
                        حذف
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}