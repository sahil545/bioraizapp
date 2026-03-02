# Capacitor Android Setup - Quick Start

## ✅ What's Been Done

Your web app has been converted to an Android app using **Capacitor**. Here's what was configured:

### Installed Packages
- `@capacitor/core` - Core Capacitor functionality
- `@capacitor/cli` - CLI tools
- `@capacitor/android` - Android platform

### Created Files
- `capacitor.config.ts` - Capacitor configuration
- `android/` - Native Android project folder
- `ANDROID_BUILD.md` - Detailed build documentation

### Modified Files
- `index.html` - Added mobile-optimized meta tags
- `package.json` - Added Android build scripts

### Configuration Applied
```typescript
// capacitor.config.ts
{
  appId: 'com.orangebiotech.app',
  appName: 'Orange Biotech',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true
  }
}
```

## 🚀 Quick Start (3 Steps)

### 1. Open Android Studio
```bash
npm run android:open
```

### 2. Run on Emulator/Device
- Click the **green play button** in Android Studio
- Or use: `npm run android:run`

### 3. See Your App!
Your web app is now running as a native Android app! 🎉

## 📱 Common Commands

```bash
# Build web app
npm run build

# Sync changes to Android
npm run android:sync

# Open in Android Studio
npm run android:open

# Run on connected device
npm run android:run

# Build production APK
npm run android:build
```

## 🔄 Development Workflow

1. **Make changes** to React code in `src/`
2. **Sync to Android**: `npm run android:sync`
3. **Test**: Refresh app on device (Ctrl+R)

## 📦 Building for Release

### Quick APK Build
```bash
npm run android:build
```
APK location: `android/app/build/outputs/apk/release/app-release.apk`

### For Google Play Store
```bash
cd android
./gradlew bundleRelease
```
AAB location: `android/app/build/outputs/bundle/release/app-release.aab`

## 🎨 Customization

### Change App Name
Edit `capacitor.config.ts`:
```typescript
appName: 'Your App Name'
```

### Change Package ID
Edit `capacitor.config.ts`:
```typescript
appId: 'com.yourcompany.yourapp'
```

### Update App Icon
Replace icons in:
```
android/app/src/main/res/mipmap-*/ic_launcher.png
```

## 🔌 Adding Native Features

### Example: Camera Access
```bash
npm install @capacitor/camera
npx cap sync android
```

Then in your React code:
```typescript
import { Camera } from '@capacitor/camera';

const photo = await Camera.getPhoto({
  quality: 90,
  allowEditing: false,
  resultType: CameraResultType.Uri
});
```

### Popular Plugins
- `@capacitor/camera` - Camera/photo library
- `@capacitor/push-notifications` - Push notifications (FCM)
- `@capacitor/filesystem` - File operations
- `@capacitor/share` - Native sharing
- `@capacitor/geolocation` - GPS location
- `@capacitor/splash-screen` - Splash screen

## 🐛 Troubleshooting

### App won't build?
```bash
cd android
./gradlew clean
cd ..
npm run android:sync
```

### Changes not showing?
```bash
npm run build
npx cap sync android --force
```

### Need Android Studio?
Download: https://developer.android.com/studio

## 📖 Documentation

- Full build guide: See `ANDROID_BUILD.md`
- Capacitor docs: https://capacitorjs.com/docs
- Plugin docs: https://capacitorjs.com/docs/plugins

## ✨ Features

✅ **100% Web Code Reuse** - No native code needed
✅ **All APIs Work** - WordPress REST APIs unchanged
✅ **Easy Updates** - Change React code → sync → done
✅ **Native Performance** - Runs in optimized WebView
✅ **Plugin System** - Add native features easily
✅ **Live Reload** - Fast development cycle

## 🎯 Next Steps

1. **Install Android Studio** (if not installed)
2. **Run**: `npm run android:open`
3. **Test**: Click play button in Android Studio
4. **Customize**: Update app name, icon, splash screen
5. **Build**: Create release APK/AAB for distribution

---

**Your Orange Biotech web app is now ready for Android!** 📱

Questions? Check `ANDROID_BUILD.md` for detailed instructions.
