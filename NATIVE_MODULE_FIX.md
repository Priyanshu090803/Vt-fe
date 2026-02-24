# Native Module Fix Guide

## Error: Cannot find native module 'ExponentImagePicker'

This error occurs when the native module for `expo-image-picker` is not linked properly.

## Solutions

### Option 1: Use Expo Go (Easiest - Recommended for Testing)

Expo Go includes all native modules pre-installed:

```bash
# 1. Install Expo Go app on your Android device from Play Store
# 2. Start the dev server
npx expo start

# 3. Scan QR code with Expo Go app
# Gallery will work! ✅
```

**Note**: Camera and MediaPipe won't work in Expo Go, but gallery will.

### Option 2: Build Dev Client (Required for Full Features)

If you need camera and MediaPipe features:

```bash
# 1. Generate native projects
npx expo prebuild

# 2. Build and install on device
npx expo run:android

# This will:
# - Link all native modules including expo-image-picker
# - Build the app with all native dependencies
# - Install on your connected device/emulator
```

### Option 3: Check Installation

If you've already run `npx expo prebuild` but still get the error:

```bash
# 1. Clean everything
rm -rf node_modules
rm -rf android
rm -rf ios

# 2. Reinstall
npm install

# 3. Regenerate native projects
npx expo prebuild --clean

# 4. Rebuild
npx expo run:android
```

## Verification

After building, check that the module is available:

1. Open the app
2. Go to Camera screen
3. Tap gallery button
4. You should see permission request (not error)

## Current Code Behavior

The code now:
- ✅ Handles missing native module gracefully
- ✅ Shows helpful error messages
- ✅ Works in Expo Go (gallery only)
- ✅ Works in dev client (all features)

## Troubleshooting

### Still getting "Cannot find native module"?

1. **Check if you're using Expo Go**:
   - If yes → Gallery should work, error is from other modules (expected)
   - If no → You need to rebuild with `npx expo prebuild`

2. **Check package.json**:
   ```bash
   grep "expo-image-picker" package.json
   ```
   Should show: `"expo-image-picker": "^17.0.10"`

3. **Check app.json plugins**:
   ```json
   [
     "expo-image-picker",
     {
       "photosPermission": "..."
     }
   ]
   ```

4. **Rebuild native projects**:
   ```bash
   npx expo prebuild --clean
   npx expo run:android
   ```

## Quick Test

To test if gallery works:

1. Use Expo Go (easiest):
   ```bash
   npx expo start
   # Scan QR with Expo Go app
   ```

2. Or build dev client:
   ```bash
   npx expo prebuild
   npx expo run:android
   ```

The gallery button should open the image picker! 🎉
