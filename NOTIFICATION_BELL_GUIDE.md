# 🔔 Notification Bell Feature - Complete Guide

## ✅ Feature Overview

Your **Orange Biotech** app now has a **fully functional notification center** with a bell icon in the header that displays all push notifications!

### What Was Added

1. **📍 Bell Icon in Header** - Shows unread count badge
2. **📋 Notification Panel** - Dropdown showing all notifications
3. **💾 Persistent Storage** - Notifications saved in localStorage
4. **🔔 Unread Count Badge** - Red badge showing unread notifications
5. **✅ Mark as Read** - Click to mark individual notifications as read
6. **🗑️ Delete Notifications** - Remove individual or all notifications
7. **🧪 Test Interface** - Easy testing in web preview and Android

---

## 🎨 User Interface

### Bell Icon (Header)
- **Location**: Top-right corner of header
- **Appearance**: White bell icon on orange background
- **Badge**: Red circle with unread count (1-9+)
- **Action**: Click to open notification panel

### Notification Panel (Dropdown)
- **Width**: 384px (responsive)
- **Max Height**: 600px with scroll
- **Sections**:
  - Header with unread count
  - Action buttons (Mark all read, Clear all)
  - Scrollable notification list
  - Empty state when no notifications

### Individual Notification
- **Icon**: Emoji based on notification type
  - 💰 Payment received
  - 📦 Order updates
  - 🎉 Product stock
  - 🔔 General notifications
- **Title**: Bold text (bolder if unread)
- **Body**: Description text (2 lines max)
- **Timestamp**: Relative time (e.g., "5 minutes ago")
- **Unread Indicator**: Blue dot on the right
- **Hover Actions**:
  - ✅ Mark as read
  - ❌ Delete notification

---

## 🏗️ Technical Architecture

### Components Created

#### 1. **NotificationContext** (`src/contexts/NotificationContext.tsx`)
```typescript
// Global state for notifications
- notifications: Notification[]
- unreadCount: number
- addNotification()
- markAsRead()
- markAllAsRead()
- clearNotification()
- clearAllNotifications()
```

**Features:**
- Centralized notification state
- Automatic localStorage persistence
- Type-safe notification interface

#### 2. **NotificationBell** (`src/components/NotificationBell.tsx`)
```typescript
// Bell icon with badge in header
- Shows unread count badge
- Opens notification panel on click
- Styled to match header (white on orange)
```

#### 3. **NotificationPanel** (`src/components/NotificationPanel.tsx`)
```typescript
// Dropdown panel showing all notifications
- Displays all notifications
- Mark as read functionality
- Delete functionality
- Navigation on click
- Empty state
- Relative timestamps
```

#### 4. **NotificationTester** (`src/components/NotificationTester.tsx`)
```typescript
// Testing interface (dev tool)
- Send test payment notification
- Send test order notification
- Send test product notification
- Send test promo notification
```

### Integration Flow

```
┌─────────────────────────────────────────────────┐
│ 1. App Launch                                   │
│    └─> NotificationProvider wraps app           │
│        └─> Load notifications from localStorage │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│ 2. FCM Notification Received                    │
│    └─> PushNotificationsProvider                │
│        └─> addNotification() called              │
│            └─> Added to NotificationContext      │
│                └─> Saved to localStorage         │
│                    └─> Badge count updates       │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│ 3. User Clicks Bell Icon                        │
│    └─> NotificationPanel opens                  │
│        └─> Shows all notifications               │
│            └─> Sorted by timestamp (newest)      │
└─────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────┐
│ 4. User Clicks Notification                     │
│    └─> markAsRead() called                      │
│    └─> Navigate based on notification type      │
│        - Payment → /purchase-orders              │
│        - Order → /orders/{id}                    │
│        - Custom → data.url                       │
└─────────────────────────────────────────────────┘
```

---

## 🧪 Testing in Web Preview

### Step 1: Open the App
1. Run the development server (or use Creao preview)
2. Navigate to **Profile** page (bottom navigation)

### Step 2: Send Test Notifications
You'll see the **Notification Tester** card with 4 buttons:

1. **Payment Received** - Simulates payment confirmation
2. **Order Shipped** - Simulates order update
3. **Product Back in Stock** - Simulates inventory update
4. **Promotional Offer** - Simulates marketing notification

### Step 3: Check the Bell Icon
- Look at the **bell icon** in the header
- You should see a **red badge** with the number of notifications
- Example: Red "4" badge if you sent 4 test notifications

### Step 4: Open Notification Panel
- Click the **bell icon**
- A dropdown panel appears showing all notifications
- Each notification shows:
  - Icon (emoji)
  - Title
  - Description
  - Timestamp
  - Unread indicator (blue dot)

### Step 5: Interact with Notifications

**Mark as Read:**
- Hover over a notification
- Click the ✅ checkmark icon
- Blue dot disappears
- Badge count decreases

**Delete Notification:**
- Hover over a notification
- Click the ❌ X icon
- Notification removed
- Badge count decreases

**Mark All as Read:**
- Click "Mark all read" button in header
- All blue dots disappear
- Badge resets to 0

**Clear All:**
- Click "Clear all" button in header
- All notifications removed
- Empty state appears

**Navigate:**
- Click on a notification
- App navigates to relevant page
- Notification marked as read
- Panel closes

---

## 📱 Testing on Android Device

### Automatic Integration
Notifications received via FCM are **automatically added** to the notification center!

### Test Flow

1. **Run the App**
   ```bash
   npm run android:run
   ```

2. **Send FCM Notification** (from Firebase Console)
   - Use the FCM token from the device
   - Send a test notification
   - See `FCM_QUICK_TEST.md` for details

3. **Check Notification Handling**

   **If app is in foreground:**
   - Toast notification appears
   - Notification added to bell icon
   - Badge count increases
   - Open bell to see notification

   **If app is in background/closed:**
   - System notification appears in tray
   - Tap notification → app opens
   - Notification added to bell icon
   - Badge count increases

4. **Verify Persistence**
   - Close the app completely
   - Reopen the app
   - Bell icon still shows badge count
   - Notifications still in panel
   - (Stored in localStorage)

---

## 🎯 Notification Types & Navigation

### Payment Received
```json
{
  "title": "Payment Received ✅",
  "body": "Your payment of ₹5,000 has been confirmed",
  "data": {
    "type": "po_payment_received",
    "order_id": "12345"
  }
}
```
**Action:** Navigate to `/purchase-orders`

### Order Status Update
```json
{
  "title": "Order Shipped 📦",
  "body": "Your order #67890 is on the way!",
  "data": {
    "type": "order_status_update",
    "order_id": "67890"
  }
}
```
**Action:** Navigate to `/orders/67890`

### Product Stock
```json
{
  "title": "Product Available 🎉",
  "body": "Reagent XYZ is back in stock!",
  "data": {
    "type": "product_stock",
    "product_id": "456"
  }
}
```
**Action:** Show notification (no specific navigation)

### Custom URL
```json
{
  "title": "Check This Out",
  "body": "New feature available!",
  "data": {
    "url": "/new-feature"
  }
}
```
**Action:** Navigate to specified URL

---

## 💾 Data Persistence

### Storage
- **Location**: `localStorage`
- **Key**: `app_notifications`
- **Format**: JSON array

### Persistence Behavior
- ✅ Notifications saved on app close
- ✅ Notifications restored on app open
- ✅ Survives app restarts
- ✅ Persists across sessions
- ⚠️ Cleared if localStorage is cleared
- ⚠️ Cleared if user clears browser data

### Data Structure
```typescript
interface Notification {
  id: string;              // Unique ID
  title: string;           // Notification title
  body: string;            // Notification body
  timestamp: number;       // Unix timestamp
  read: boolean;           // Read status
  data?: Record<string, string>; // Additional data
  type?: string;           // Notification type
}
```

---

## 🎨 Customization

### Change Badge Color
```typescript
// In NotificationBell.tsx
<Badge
  variant="destructive"  // Change to "default", "secondary", etc.
  className="..."
>
```

### Change Panel Width
```typescript
// In NotificationBell.tsx
<PopoverContent className="w-96 p-0" align="end">
  // Change w-96 to w-80, w-full, etc.
```

### Change Notification Icons
```typescript
// In NotificationPanel.tsx
const getNotificationIcon = (type?: string) => {
  switch (type) {
    case 'po_payment_received':
      return '💰'; // Change emoji
    // Add more types...
  }
}
```

### Change Timestamp Format
```typescript
// In NotificationPanel.tsx
{formatDistanceToNow(notification.timestamp, { addSuffix: true })}
// Options: { addSuffix: false }, { includeSeconds: true }, etc.
```

---

## 🔧 API Integration

### Adding Notifications from Code

```typescript
import { useNotifications } from '@/contexts/NotificationContext';

function MyComponent() {
  const { addNotification } = useNotifications();

  const handlePaymentReceived = () => {
    addNotification({
      title: 'Payment Received',
      body: 'Your payment has been confirmed',
      data: {
        type: 'po_payment_received',
        order_id: '12345'
      }
    } as any);
  };

  return <button onClick={handlePaymentReceived}>Test</button>;
}
```

### Backend Integration (Already Configured)

When FCM notifications are received, they're **automatically added** to the notification center via the `PushNotificationsProvider`:

```typescript
// In PushNotificationsProvider.tsx
onNotificationReceived: (notification) => {
  addNotification(notification); // ✅ Automatic
  toast.info(notification.title); // Also shows toast
}
```

---

## 📊 Features Summary

| Feature | Status | Description |
|---------|--------|-------------|
| Bell icon in header | ✅ | Shows in top-right corner |
| Unread count badge | ✅ | Red circle with count (1-9+) |
| Notification panel | ✅ | Dropdown on bell click |
| Persistent storage | ✅ | Saved in localStorage |
| Mark as read | ✅ | Individual or all |
| Delete notifications | ✅ | Individual or all |
| Relative timestamps | ✅ | "5 minutes ago" format |
| Empty state | ✅ | Shows when no notifications |
| Navigation on click | ✅ | Based on notification type |
| FCM integration | ✅ | Auto-adds FCM notifications |
| Test interface | ✅ | In Profile page |
| Mobile responsive | ✅ | Works on all screen sizes |

---

## 🚀 Production Checklist

Before going live:

- [ ] **Remove NotificationTester** from Profile page
- [ ] **Test on real device** with actual FCM notifications
- [ ] **Verify navigation** for each notification type
- [ ] **Test persistence** (close and reopen app)
- [ ] **Test badge count** with multiple notifications
- [ ] **Test mark as read** functionality
- [ ] **Test delete** functionality
- [ ] **Verify empty state** when all notifications cleared
- [ ] **Check localStorage** size limits (max ~5MB)
- [ ] **Add analytics** for notification interactions
- [ ] **Implement notification expiry** (optional, 30 days)

---

## 🐛 Troubleshooting

### Badge Not Showing
```typescript
// Check NotificationContext is wrapped around app
// In main.tsx:
<NotificationProvider>
  <PushNotificationsProvider>
    {/* app */}
  </PushNotificationsProvider>
</NotificationProvider>
```

### Notifications Not Persisting
```typescript
// Check localStorage
console.log(localStorage.getItem('app_notifications'));

// Verify browser allows localStorage
if (typeof Storage !== 'undefined') {
  console.log('localStorage is supported');
}
```

### Panel Not Opening
```typescript
// Check Popover component is imported
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
```

### Notifications Not Adding from FCM
```typescript
// Verify NotificationProvider is before PushNotificationsProvider
// PushNotificationsProvider needs access to NotificationContext
```

---

## 📚 File Reference

### New Files Created
```
✅ src/contexts/NotificationContext.tsx         # State management
✅ src/components/NotificationBell.tsx          # Bell icon
✅ src/components/NotificationPanel.tsx         # Notification list
✅ src/components/NotificationTester.tsx        # Testing tool
```

### Modified Files
```
✅ src/main.tsx                                 # Added NotificationProvider
✅ src/components/PushNotificationsProvider.tsx # FCM integration
✅ src/components/MobileHeader.tsx              # Added bell icon
✅ src/routes/profile.tsx                       # Added tester
```

---

## 🎯 Usage Examples

### Web Preview Testing
1. Open app in browser/Creao preview
2. Navigate to Profile page
3. Click "Payment Received" button
4. See bell icon badge change to "1"
5. Click bell icon
6. See notification in panel
7. Click notification → navigate to relevant page

### Android Device Testing
1. Build and run app: `npm run android:run`
2. Send FCM notification from Firebase Console
3. See notification in system tray (if background)
4. Or see toast + bell badge (if foreground)
5. Click bell icon to see all notifications
6. Tap notification to navigate

---

## ✨ Key Benefits

1. **📱 Native-like Experience** - Users expect a notification bell
2. **💾 Persistent History** - Don't lose notifications on refresh
3. **🎯 Centralized Location** - All notifications in one place
4. **✅ User Control** - Mark as read, delete, clear all
5. **🔔 Visual Feedback** - Badge shows unread count at a glance
6. **📍 Smart Navigation** - Auto-navigate based on type
7. **🧪 Easy Testing** - Built-in test interface
8. **📱 Works Everywhere** - Web preview + Android app

---

## 🎉 Complete!

Your **Orange Biotech** app now has a **fully functional notification center**!

### To Test Right Now:
1. Open the app (web or Android)
2. Go to **Profile** page
3. Click **"Payment Received"** test button
4. Look at **bell icon** in header → see red "1" badge
5. Click **bell icon** → see notification panel
6. Click **notification** → navigate to relevant page

**The notification bell is live and ready to use!** 🚀🔔

---

**Questions?** Check the code in `src/components/NotificationBell.tsx` and `src/contexts/NotificationContext.tsx`
