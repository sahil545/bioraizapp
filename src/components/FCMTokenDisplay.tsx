import { useState, useEffect } from 'react';
import { pushNotificationService } from '@/services/push-notifications';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Copy, CheckCircle2, Bell, BellOff } from 'lucide-react';
import { toast } from 'sonner';

/**
 * FCM Token Display Component
 * Shows the FCM token for debugging and testing
 * Add this to any page during development
 */
export function FCMTokenDisplay() {
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<string>('checking...');

  useEffect(() => {
    loadTokenInfo();
  }, []);

  const loadTokenInfo = async () => {
    // Get token from service
    const token = pushNotificationService.getToken();
    setFcmToken(token);

    // Get permission status
    const status = await pushNotificationService.getPermissionStatus();
    setPermissionStatus(status);

    // Also check localStorage
    if (!token) {
      const storedToken = localStorage.getItem('fcm_token');
      if (storedToken) {
        setFcmToken(storedToken);
      }
    }
  };

  const copyToClipboard = async () => {
    if (!fcmToken) return;

    try {
      await navigator.clipboard.writeText(fcmToken);
      setCopied(true);
      toast.success('FCM token copied to clipboard!');

      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy token');
    }
  };

  const requestPermission = async () => {
    const granted = await pushNotificationService.requestPermissions();
    if (granted) {
      toast.success('Notification permission granted!');
      // Wait a bit for token to be generated
      setTimeout(loadTokenInfo, 1000);
    } else {
      toast.error('Notification permission denied');
    }
    await loadTokenInfo();
  };

  const getStatusColor = () => {
    switch (permissionStatus) {
      case 'granted': return 'text-green-600';
      case 'denied': return 'text-red-600';
      case 'prompt': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = () => {
    return permissionStatus === 'granted' ? (
      <Bell className="h-4 w-4 text-green-600" />
    ) : (
      <BellOff className="h-4 w-4 text-gray-400" />
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          FCM Push Notifications
        </CardTitle>
        <CardDescription>
          Firebase Cloud Messaging token for testing push notifications
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Permission Status:</span>
            <span className={`text-sm font-semibold ${getStatusColor()}`}>
              {permissionStatus}
            </span>
          </div>

          {permissionStatus !== 'granted' && (
            <Button
              onClick={requestPermission}
              variant="outline"
              size="sm"
              className="w-full"
            >
              <Bell className="h-4 w-4 mr-2" />
              Request Notification Permission
            </Button>
          )}
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">FCM Token:</label>
          {fcmToken ? (
            <div className="space-y-2">
              <div className="bg-muted p-3 rounded-md overflow-auto">
                <code className="text-xs break-all font-mono">
                  {fcmToken}
                </code>
              </div>
              <Button
                onClick={copyToClipboard}
                variant="secondary"
                size="sm"
                className="w-full"
              >
                {copied ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy Token
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="bg-muted p-3 rounded-md text-center text-sm text-muted-foreground">
              No token available yet. Make sure notifications are enabled.
            </div>
          )}
        </div>

        <div className="pt-4 border-t">
          <p className="text-xs text-muted-foreground mb-2">
            <strong>How to test:</strong>
          </p>
          <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Copy the token above</li>
            <li>Go to Firebase Console → Cloud Messaging</li>
            <li>Click "Send test message"</li>
            <li>Paste the token and send</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
