'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { AuthClient } from '@/lib/auth-client';

interface TableData {
  id: string;
  number: number;
  qrCode: string;
  isActive: boolean;
  orders: any[];
}

export default function TablesPage() {
  const [tables, setTables] = useState<TableData[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTable, setNewTable] = useState({
    number: '',
    qrCode: '',
    restaurantId: '',
  });

  useEffect(() => {
    // Get restaurant ID from user data
    const user = AuthClient.getUser();
    if (user && user.restaurantId) {
      setNewTable(prev => ({ ...prev, restaurantId: user.restaurantId }));
    }
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const response = await fetch('/api/tables');
      const data = await response.json();
      if (data.success) {
        setTables(data.tables);
      }
    } catch (error) {
      toast.error('فشل في تحميل الطاولات');
    }
    setLoading(false);
  };

  const createTable = async () => {
    if (!newTable.number || !newTable.qrCode) {
      toast.error('يرجى ملء جميع الحقول');
      return;
    }

    try {
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTable),
      });

      if (response.ok) {
        toast.success('تم إنشاء الطاولة بنجاح');
        setIsDialogOpen(false);
        setNewTable({ number: '', qrCode: '', restaurantId: newTable.restaurantId });
        fetchTables();
      } else {
        toast.error('فشل في إنشاء الطاولة');
      }
    } catch (error) {
      toast.error('فشل في إنشاء الطاولة');
    }
  };

  const generateQRCode = () => {
    const qrCode = `table-${Math.floor(Math.random() * 1000)}-qr-${Math.random().toString(36).substr(2, 9)}`;
    setNewTable(prev => ({ ...prev, qrCode }));
  };

  const deleteTable = async (id: string) => {
    try {
      const response = await fetch(`/api/tables/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('تم حذف الطاولة بنجاح');
        fetchTables();
      } else {
        toast.error('فشل في حذف الطاولة');
      }
    } catch (error) {
      toast.error('فشل في حذف الطاولة');
    }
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
          <h2 className="text-3xl font-bold tracking-tight">إدارة الطاولات</h2>
          <p className="text-gray-600">إدارة الطاولات وتوليد QR codes</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              إنشاء طاولة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>إنشاء طاولة جديدة</DialogTitle>
              <DialogDescription>
                أدخل معلومات الطاولة وسيتم توليد QR code لها
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  رقم الطاولة
                </label>
                <Input
                  type="number"
                  value={newTable.number}
                  onChange={(e) => setNewTable(prev => ({ ...prev, number: e.target.value }))}
                  placeholder="مثال: 1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  QR Code
                </label>
                <div className="flex space-x-2">
                  <Input
                    value={newTable.qrCode}
                    onChange={(e) => setNewTable(prev => ({ ...prev, qrCode: e.target.value }))}
                    placeholder="مثال: table-1-qr-abc123"
                  />
                  <Button onClick={generateQRCode} variant="outline">
                    توليد QR Code
                  </Button>
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button onClick={createTable}>
                  إنشاء الطاولة
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>الطاولات المتاحة</CardTitle>
          <CardDescription>
            عرض وإدارة جميع الطاولات في المطعم
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>رقم الطاولة</TableHead>
                <TableHead>QR Code</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>الطلبات النشطة</TableHead>
                <TableHead>الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tables.map((table) => (
                <TableRow key={table.id}>
                  <TableCell className="font-medium">{table.number}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center">
                        <span className="text-xs font-mono">{table.qrCode.slice(0, 8)}</span>
                      </div>
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                        {table.qrCode}
                      </code>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={table.isActive ? 'default' : 'secondary'}>
                      {table.isActive ? 'نشطة' : 'غير نشطة'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{table.orders.length} طلب</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          // TODO: Implement QR code view
                          toast.info('عرض QR code قيد التطوير');
                        }}
                      >
                        عرض QR
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteTable(table.id)}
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