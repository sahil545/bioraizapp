import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { PushNotificationSchema } from '@/services/push-notifications';

export interface Notification {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  read: boolean;
  data?: Record<string, string>;
  type?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: PushNotificationSchema) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotification: (id: string) => void;
  clearAllNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const STORAGE_KEY = 'app_notifications';

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Load notifications from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setNotifications(parsed);
      } catch (error) {
        console.error('Failed to parse stored notifications:', error);
      }
    }
  }, []);

  // Save to localStorage whenever notifications change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  }, [notifications]);

  const addNotification = (notification: PushNotificationSchema) => {
    // Create a unique identifier based on notification content to prevent duplicates
    const contentId = `${notification.title}-${notification.body}-${notification.data?.type || ''}`;

    // Check if a notification with similar content was added in the last 5 seconds
    const isDuplicate = notifications.some((existing) => {
      const existingContentId = `${existing.title}-${existing.body}-${existing.type || ''}`;
      const timeDiff = Date.now() - existing.timestamp;
      return existingContentId === contentId && timeDiff < 5000; // 5 second window
    });

    if (isDuplicate) {
      console.log('🚫 Duplicate notification blocked:', notification.title);
      return;
    }

    const newNotification: Notification = {
      id: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
      title: notification.title || 'New Notification',
      body: notification.body || '',
      timestamp: Date.now(),
      read: false,
      data: notification.data,
      type: notification.data?.type,
    };

    setNotifications((prev) => [newNotification, ...prev]);
    console.log('✅ Notification added to center:', notification.title);
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, read: true } : notif))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
  };

  const clearNotification = (id: string) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearNotification,
        clearAllNotifications,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}
