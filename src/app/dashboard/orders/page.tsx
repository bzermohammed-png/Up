'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';

interface Order {
  id: string;
  tableNumber: number;
  status: string;
  total: number;
  createdAt: string;
  items: OrderItem[];
  notes?: string;
}

interface OrderItem {
  id: string;
  menuItem: {
    name: string;
    price: number;
  };
  quantity: number;
  price: number;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await fetch('/api/orders');
      const data = await response.json();
      if (data.success) {
        setOrders(data.orders);
      }
    } catch (error) {
      toast.error('فشل في تحميل الطلبات');
    }
    setLoading(false);
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        toast.success(`تم تحديث حالة الطلب بنجاح`);
        fetchOrders();
      } else {
        toast.error('فشل في تحديث حالة الطلب');
      }
    } catch (error) {
      toast.error('فشل في تحديث حالة الطلب');
    }
  };

  const getStatusName = (status: string) => {
    const statusNames: { [key: string]: string } = {
      PENDING: 'معلق',
      PREPARING: 'جاري التجهيز',
      READY: 'جاهز للتوصيل',
      DELIVERED: 'تم التوصيل',
      CANCELLED: 'ملغى',
    };
    return statusNames[status] || status;
  };

  const getStatusColor = (status: string) => {
    const statusColors: { [key: string]: string } = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      PREPARING: 'bg-blue-100 text-blue-800',
      READY: 'bg-green-100 text-green-800',
      DELIVERED: 'bg-gray-100 text-gray-800',
      CANCELLED: 'bg-red-100 text-red-800',
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString('ar-SA', {
      hour: '2-digit',
      minute: '2-digit',
    });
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
      <div>
        <h2 className="text-3xl font-bold tracking-tight">إدارة الطلبات</h2>
        <p className="text-gray-600">عرض وتحديث حالة الطلبات</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>الطلبات النشطة</CardTitle>
          <CardDescription>
            إدارة جميع الطلبات وتحديث حالاتها
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم الطلب</TableHead>
                <TableHead>طاولة</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>المجموع</TableHead>
                <TableHead>الوقت</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">#{order.id.slice(-6)}</TableCell>
                  <TableCell>طاولة {order.tableNumber}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(order.status)}>
                      {getStatusName(order.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>ر.س {order.total.toFixed(2)}</TableCell>
                  <TableCell>{formatTime(order.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      {order.status === 'PENDING' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateOrderStatus(order.id, 'PREPARING')}
                          >
                            بدء التجهيز
                          </Button>
                        </>
                      )}
                      {order.status === 'PREPARING' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateOrderStatus(order.id, 'READY')}
                          >
                            جاهز للتوصيل
                          </Button>
                        </>
                      )}
                      {order.status === 'READY' && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateOrderStatus(order.id, 'DELIVERED')}
                          >
                            تم التوصيل
                          </Button>
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedOrder(order)}
                      >
                        عرض التفاصيل
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>تفاصيل الطلب</CardTitle>
                  <CardDescription>رقم الطلب: #{selectedOrder.id.slice(-6)}</CardDescription>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => setSelectedOrder(null)}
                >
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold mb-2">طاولة</h4>
                    <p>{selectedOrder.tableNumber}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">الحالة</h4>
                    <Badge className={getStatusColor(selectedOrder.status)}>
                      {getStatusName(selectedOrder.status)}
                    </Badge>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">المجموع</h4>
                    <p className="text-lg font-bold text-green-600">
                      ر.س {selectedOrder.total.toFixed(2)}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">الوقت</h4>
                    <p>{formatTime(selectedOrder.createdAt)}</p>
                  </div>
                </div>

                {selectedOrder.notes && (
                  <div>
                    <h4 className="font-semibold mb-2">ملاحظات</h4>
                    <p className="bg-gray-50 p-3 rounded">{selectedOrder.notes}</p>
                  </div>
                )}

                <div>
                  <h4 className="font-semibold mb-2">المنتجات</h4>
                  <div className="space-y-2">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                        <div>
                          <p className="font-medium">{item.menuItem.name}</p>
                          <p className="text-sm text-gray-600">
                            الكمية: {item.quantity} × ر.س {item.menuItem.price.toFixed(2)}
                          </p>
                        </div>
                        <p className="font-semibold">
                          ر.س {(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}