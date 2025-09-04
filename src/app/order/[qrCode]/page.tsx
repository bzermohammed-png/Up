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

interface TableData {
  id: string;
  number: number;
  qrCode: string;
  isActive: boolean;
}

export default function OrderPage({ params }: { params: { qrCode: string } }) {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [table, setTable] = useState<TableData | null>(null);
  const [cart, setCart] = useState<{ item: MenuItem; quantity: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [orderNotes, setOrderNotes] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      await fetchMenuItems();
      await fetchTableInfo();
    };
    fetchData();
  }, [params.qrCode]);

  const fetchMenuItems = async () => {
    try {
      const response = await fetch('/api/menu');
      const data = await response.json();
      if (data.success) {
        setMenuItems(data.menuItems.filter((item: MenuItem) => item.isActive));
      }
    } catch (error) {
      toast.error('فشل في تحميل القائمة');
    }
    setLoading(false);
  };

  const fetchTableInfo = async () => {
    try {
      const response = await fetch('/api/tables');
      const data = await response.json();
      if (data.success) {
        const foundTable = data.tables.find((t: TableData) => t.qrCode === params.qrCode);
        setTable(foundTable);
      }
    } catch (error) {
      toast.error('فشل في تحميل معلومات الطاولة');
    }
  };

  const addToCart = (item: MenuItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.item.id === item.id);
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.item.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        );
      } else {
        return [...prevCart, { item, quantity: 1 }];
      }
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prevCart => prevCart.filter(cartItem => cartItem.item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(cartItem =>
        cartItem.item.id === itemId
          ? { ...cartItem, quantity }
          : cartItem
      )
    );
  };

  const getTotalPrice = () => {
    return cart.reduce((total, cartItem) => total + (cartItem.item.price * cartItem.quantity), 0);
  };

  const placeOrder = async () => {
    if (cart.length === 0) {
      toast.error('الرجاء إضافة منتجات إلى السلة');
      return;
    }

    try {
      const orderItems = cart.map(cartItem => ({
        menuItemId: cartItem.item.id,
        quantity: cartItem.quantity,
        price: cartItem.item.price,
      }));

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tableId: table?.id,
          items: orderItems,
          notes: orderNotes,
          total: getTotalPrice(),
        }),
      });

      if (response.ok) {
        toast.success('تم تقديم الطلب بنجاح!');
        setCart([]);
        setOrderNotes('');
        setIsOrderDialogOpen(false);
      } else {
        toast.error('فشل في تقديم الطلب');
      }
    } catch (error) {
      toast.error('فشل في تقديم الطلب');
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

  if (!table) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardContent className="text-center p-8">
            <h2 className="text-2xl font-bold text-red-600 mb-4">رمز QR غير صالح</h2>
            <p className="text-gray-600 mb-4">الرجاء التأكد من أنك مسحت رمز QR الصحيح</p>
            <Button onClick={() => window.location.href = '/'}>
              العودة للصفحة الرئيسية
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">قائمة الطلبات</h1>
              <p className="text-sm text-gray-600">طاولة رقم {table.number}</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="outline">طاولة {table.number}</Badge>
              <Button onClick={() => setIsOrderDialogOpen(true)}>
                تقديم الطلب
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Menu Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>القائمة</CardTitle>
                <CardDescription>
                  اختر المنتجات التي ترغب في طلبها
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(
                    menuItems.reduce((acc, item) => {
                      if (!acc[item.category]) acc[item.category] = [];
                      acc[item.category].push(item);
                      return acc;
                    }, {} as { [key: string]: MenuItem[] })
                  ).map(([category, items]) => (
                    <div key={category}>
                      <h3 className="text-lg font-semibold mb-4">{getCategoryName(category)}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {items.map((item) => (
                          <Card key={item.id} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="font-medium">{item.name}</h4>
                                <span className="text-lg font-bold text-green-600">
                                  ر.س {item.price.toFixed(2)}
                                </span>
                              </div>
                              {item.description && (
                                <p className="text-sm text-gray-600 mb-3">{item.description}</p>
                              )}
                              {item.image && (
                                <div className="w-full h-32 bg-gray-200 rounded-lg mb-3 overflow-hidden">
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )}
                              <Button
                                onClick={() => addToCart(item)}
                                className="w-full"
                              >
                                إضافة للسلة
                              </Button>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cart Section */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>السلة</CardTitle>
                <CardDescription>
                  المنتجات المختارة
                </CardDescription>
              </CardHeader>
              <CardContent>
                {cart.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">السلة فارغة</p>
                ) : (
                  <div className="space-y-4">
                    {cart.map((cartItem) => (
                      <div key={cartItem.item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{cartItem.item.name}</h4>
                          <p className="text-xs text-gray-600">ر.س {cartItem.item.price.toFixed(2)}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(cartItem.item.id, cartItem.quantity - 1)}
                          >
                            -
                          </Button>
                          <span className="w-8 text-center">{cartItem.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(cartItem.item.id, cartItem.quantity + 1)}
                          >
                            +
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFromCart(cartItem.item.id)}
                          >
                            ×
                          </Button>
                        </div>
                      </div>
                    ))}
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-semibold">المجموع:</span>
                        <span className="text-xl font-bold text-green-600">
                          ر.س {getTotalPrice().toFixed(2)}
                        </span>
                      </div>
                      <Button
                        onClick={() => setIsOrderDialogOpen(true)}
                        className="w-full"
                      >
                        تقديم الطلب
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Order Confirmation Dialog */}
      <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>تأكيد الطلب</DialogTitle>
            <DialogDescription>
              مراجعة الطلب قبل التقديم
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">المنتجات المختارة:</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {cart.map((cartItem) => (
                  <div key={cartItem.item.id} className="flex justify-between text-sm">
                    <span>{cartItem.item.name} × {cartItem.quantity}</span>
                    <span>ر.س {(cartItem.item.price * cartItem.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t pt-2">
              <div className="flex justify-between font-semibold">
                <span>المجموع:</span>
                <span>ر.س {getTotalPrice().toFixed(2)}</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ملاحظات الطلب (اختياري)
              </label>
              <Input
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="ملاحظات إضافية..."
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsOrderDialogOpen(false)}>
                إلغاء
              </Button>
              <Button onClick={placeOrder}>
                تأكيد الطلب
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}