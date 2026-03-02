import { useEffect, useRef } from 'react';
import { router } from '@/router';
import { pushNotificationService } from '@/services/push-notifications';
import { toast } from 'sonner';
import type { PushNotificationSchema } from '@/services/push-notifications';
import { useNotifications } from '@/contexts/NotificationContext';

/**
 * PushNotifications Provider Component
 * Initializes push notifications and handles notification events
 */
export function PushNotificationsProvider({ children }: { children: React.ReactNode }) {
  const { addNotification } = useNotifications();
  const lastToastRef = useRef<{ title: string; timestamp: number } | null>(null);
  useEffect(() => {
    // Only initialize on mobile platforms
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (!isMobile) {
      console.log('Push notifications are only available on mobile devices');
      return;
    }

    const initPushNotifications = async () => {
      try {
        await pushNotificationService.initialize({
          onTokenReceived: (token) => {
            console.log('✅ FCM Token received:', token);
            // Store token in localStorage for debugging
            localStorage.setItem('fcm_token', token);

            // Success toast removed - no need to show popup on app open
          },

          onNotificationReceived: (notification: PushNotificationSchema) => {
            console.log('📬 Notification received (app in foreground):', notification);

            // Add to notification center (deduplication handled in context)
            addNotification(notification);

            // Prevent duplicate toast popups
            const now = Date.now();
            const title = notification.title || 'New notification';

            if (
              lastToastRef.current?.title === title &&
              now - lastToastRef.current.timestamp < 3000 // 3 second window
            ) {
              console.log('🚫 Duplicate toast blocked:', title);
              return;
            }

            // Show notification as toast when app is in foreground
            toast.info(title, {
              description: notification.body,
            });

            lastToastRef.current = { title, timestamp: now };
          },

          onNotificationActionPerformed: (action) => {
            console.log('🔔 Notification tapped (from background/closed):', action);

            // Add to notification center (deduplication prevents duplicate if already added)
            addNotification(action.notification);

            // Handle navigation based on notification data
            const data = action.notification.data;

            if (data?.type === 'po_payment_ready') {
              // Navigate to payment page with PO details
              const poNumber = data.po_number || '';
              const amount = data.amount || '0';
              const pdfUrl = data.pdf_url || '';
              const paymentTypes = data.payment_types || '["full"]';

              // Navigate using React Router to maintain app state
              router.navigate({
                to: '/payment/$poNumber',
                params: { poNumber },
                search: {
                  type: data.type,
                  amount,
                  pdf_url: pdfUrl,
                  payment_types: paymentTypes,
                },
              });
            } else if (data?.type === 'po_payment_received') {
              // Navigate to my orders page (purchase orders route doesn't exist yet)
              router.navigate({ to: '/my-orders' });
            } else if (data?.type === 'order_status_update') {
              // Navigate to my orders page (specific order route doesn't exist yet)
              router.navigate({ to: '/my-orders' });
            } else if (data?.url) {
              // For custom URLs, navigate to home as fallback
              router.navigate({ to: '/' });
            }
          },

          onRegistrationError: (error) => {
            console.error('❌ Push notification registration error:', error);
            toast.error('Failed to enable notifications', {
              description: 'Please check app permissions',
            });
          },
        });

        console.log('🚀 Push notifications initialized');
      } catch (error) {
        console.error('Failed to initialize push notifications:', error);
      }
    };

    initPushNotifications();

    // Cleanup on unmount
    return () => {
      pushNotificationService.cleanup();
    };
  }, [addNotification]);

  return <>{children}</>;
}
