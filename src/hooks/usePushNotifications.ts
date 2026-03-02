import { useEffect, useState } from 'react';
import { pushNotificationService } from '@/services/push-notifications';
import type { PushNotificationSchema, ActionPerformed } from '@/services/push-notifications';

export function usePushNotifications() {
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'prompt' | 'prompt-with-rationale' | 'unknown'>('unknown');
  const [lastNotification, setLastNotification] = useState<PushNotificationSchema | null>(null);

  useEffect(() => {
    initializePushNotifications();

    return () => {
      // Cleanup on unmount
      pushNotificationService.cleanup();
    };
  }, []);

  const initializePushNotifications = async () => {
    try {
      await pushNotificationService.initialize({
        onTokenReceived: (token) => {
          setFcmToken(token);
          console.log('FCM Token received:', token);
        },
        onNotificationReceived: (notification) => {
          setLastNotification(notification);
          console.log('Notification received:', notification);
        },
        onNotificationActionPerformed: (action: ActionPerformed) => {
          console.log('Notification action performed:', action);
          // Handle navigation based on notification data
          if (action.notification.data?.route) {
            // You can use TanStack Router to navigate
            // navigate({ to: action.notification.data.route });
          }
        },
      });

      setIsInitialized(true);

      // Get current permission status
      const status = await pushNotificationService.getPermissionStatus();
      setPermissionStatus(status);

      // Get current token if available
      const token = pushNotificationService.getToken();
      if (token) {
        setFcmToken(token);
      }
    } catch (error) {
      console.error('Failed to initialize push notifications:', error);
    }
  };

  const requestPermissions = async () => {
    const granted = await pushNotificationService.requestPermissions();
    const status = await pushNotificationService.getPermissionStatus();
    setPermissionStatus(status);
    return granted;
  };

  return {
    fcmToken,
    isInitialized,
    permissionStatus,
    lastNotification,
    requestPermissions,
    getToken: () => pushNotificationService.getToken(),
  };
}
