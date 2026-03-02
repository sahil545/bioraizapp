import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNotifications } from '@/contexts/NotificationContext';
import { Bell, Package, DollarSign, Sparkles } from 'lucide-react';

/**
 * Notification Tester Component
 * Allows testing notifications in the web preview
 * Remove this component in production
 */
export function NotificationTester() {
  const { addNotification } = useNotifications();

  const sendTestNotification = (type: string) => {
    const notifications = {
      payment: {
        title: 'Payment Received ✅',
        body: 'Your payment of ₹5,000 has been confirmed for PO #12345',
        data: {
          type: 'po_payment_received',
          order_id: '12345',
          amount: '5000',
        },
      },
      order: {
        title: 'Order Shipped 📦',
        body: 'Your order #67890 is on the way! Expected delivery: Tomorrow',
        data: {
          type: 'order_status_update',
          order_id: '67890',
          status: 'shipped',
        },
      },
      product: {
        title: 'Product Available 🎉',
        body: 'Reagent XYZ is back in stock! Order now before it runs out again',
        data: {
          type: 'product_stock',
          product_id: '456',
          product_name: 'Reagent XYZ',
        },
      },
      promo: {
        title: 'Special Offer 🎁',
        body: 'Get 20% off on all biochemical reagents this weekend only!',
        data: {
          type: 'promotional',
          offer_id: 'SUMMER20',
        },
      },
    };

    const notification = notifications[type as keyof typeof notifications];
    if (notification) {
      addNotification(notification as any);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notification Tester
        </CardTitle>
        <CardDescription>
          Test push notifications in web preview. Click the bell icon in the header to see notifications.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          onClick={() => sendTestNotification('payment')}
          className="w-full justify-start"
          variant="outline"
        >
          <DollarSign className="h-4 w-4 mr-2" />
          Payment Received
        </Button>
        <Button
          onClick={() => sendTestNotification('order')}
          className="w-full justify-start"
          variant="outline"
        >
          <Package className="h-4 w-4 mr-2" />
          Order Shipped
        </Button>
        <Button
          onClick={() => sendTestNotification('product')}
          className="w-full justify-start"
          variant="outline"
        >
          <Sparkles className="h-4 w-4 mr-2" />
          Product Back in Stock
        </Button>
        <Button
          onClick={() => sendTestNotification('promo')}
          className="w-full justify-start"
          variant="outline"
        >
          <Bell className="h-4 w-4 mr-2" />
          Promotional Offer
        </Button>
      </CardContent>
    </Card>
  );
}
