# Troubleshooting Guide

## Gallery Not Opening

### Issue
The gallery picker doesn't open when you tap the gallery button.

### Solutions

1. **Ensure you've built the dev client**:
   ```bash
   npx expo prebuild
   npx expo run:android
   ```

2. **Check permissions**: The app will request photo library permissions when you first try to open the gallery. Make sure to grant them.

3. **If running in Expo Go**: 
   - Expo Go has limited support for native modules
   - Gallery picker should work in Expo Go, but camera and MediaPipe won't
   - For full functionality, use a dev client build

4. **Android 13+ Permissions**: 
   - The app requests `READ_MEDIA_IMAGES` permission automatically
   - If denied, go to Settings > Apps > [Your App] > Permissions and enable Photos

## Native Module Warnings

### Warnings You Might See:
```
WARN [CameraScreen] expo-image-picker not available. Use expo prebuild first.
WARN [CameraScreen] react-native-vision-camera not available. Use expo prebuild first.
WARN [LandmarkCanvas] @shopify/react-native-skia not available. Use expo prebuild first.
WARN [DetectionScreen] @thinksys/react-native-mediapipe not available. Use expo prebuild first.
```

### Solution

These warnings appear when:
- Running in Expo Go (expected - some modules don't work in Expo Go)
- Running without a dev client build
- Native modules aren't properly linked

**To fix**:
```bash
# 1. Generate native projects
npx expo prebuild

# 2. Build and run on Android
npx expo run:android

# Or build and run on iOS
npx expo run:ios
```

**Note**: After running `npx expo prebuild`, you'll have `android/` and `ios/` folders. These are native projects that need to be built.

## Android Emulator Taking Too Long

### Issue
`npx expo run:android` times out waiting for the emulator to start.

### Solutions

1. **Start the emulator manually first**:
   ```bash
   # List available emulators
   emulator -list-avds
   
   # Start your emulator (replace Pixel_2 with your emulator name)
   /home/priyanshu/Android/Sdk/emulator/emulator @Pixel_2
   
   # Wait for it to fully boot, then run:
   npx expo run:android
   ```

2. **Use a physical device**:
   ```bash
   # Enable USB debugging on your Android device
   # Connect via USB
   adb devices  # Verify device is connected
   npx expo run:android
   ```

3. **Use a faster emulator**:
   - Create a new AVD with hardware acceleration
   - Use x86/x86_64 system images (faster than ARM)
   - Allocate more RAM (2GB+ recommended)

4. **Check emulator performance**:
   ```bash
   # Check if hardware acceleration is enabled
   emulator -accel-check
   ```

## Gallery Works But Camera Doesn't

### Possible Causes

1. **Camera permission not granted**: Check device settings
2. **No camera device**: Some emulators don't have camera support
3. **Native module not linked**: Run `npx expo prebuild` again

### Solution
```bash
# Rebuild native modules
npx expo prebuild --clean
npx expo run:android
```

## MediaPipe Not Detecting Pose

### Possible Causes

1. **User not fully visible**: Ensure full body is in frame
2. **Poor lighting**: Better lighting improves detection
3. **Native module not available**: Requires dev client build

### Solution
- Ensure you're using a dev client build (not Expo Go)
- Try retry button in the app
- Ensure good lighting and full body visibility

## Quick Fix Checklist

If nothing is working:

1. ✅ Run `npx expo prebuild --clean`
2. ✅ Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
3. ✅ Clear Expo cache: `npx expo start --clear`
4. ✅ Rebuild: `npx expo run:android`
5. ✅ Check device/emulator has required permissions
6. ✅ Verify Android SDK and build tools are up to date

## Still Having Issues?

1. Check Expo SDK version compatibility
2. Verify all dependencies are installed: `npm install`
3. Check Expo documentation for your SDK version
4. Ensure Android Studio and SDK are properly configured
