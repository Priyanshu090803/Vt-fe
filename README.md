# Virtual Try-On Frontend - Body Scan Application

A React Native mobile application built with Expo for body scanning, pose detection, and measurement calculation. This is Phase 1 of a Virtual Try-On system that captures full-body images, detects pose landmarks using MediaPipe, and computes body measurements.

## 📱 Overview

This application enables users to:
- Capture full-body photos with guided framing
- Detect 33 pose landmarks using MediaPipe Pose Detection
- Generate body segmentation masks
- Calculate body measurements (shoulder width, hip width, torso length, arm lengths)
- Classify body type based on measurements

**Privacy Note**: All processing happens locally on the device. No data leaves your device.

## 🛠️ Technologies & Dependencies

### Core Framework
- **React Native** (`0.81.5`) - Mobile framework
- **Expo** (`~54.0.33`) - Development platform and tooling
- **Expo Router** (`~6.0.23`) - File-based routing system
- **TypeScript** (`~5.9.2`) - Type safety

### State Management
- **Zustand** (`^5.0.11`) - Lightweight state management for body scan data

### Computer Vision & ML
- **@thinksys/react-native-mediapipe** (`^0.0.19`) - MediaPipe Pose Detection integration
- **react-native-vision-camera** (`^4.7.3`) - Native camera access
- **@shopify/react-native-skia** (`^2.4.21`) - High-performance 2D graphics rendering

### UI & Navigation
- **react-native-safe-area-context** (`~5.6.0`) - Safe area handling
- **react-native-gesture-handler** (`~2.28.0`) - Gesture recognition
- **react-native-reanimated** (`~4.1.1`) - Animations
- **@expo/vector-icons** (`^15.0.3`) - Icon library

### Media & Image Handling
- **expo-image-picker** (`^17.0.10`) - Image selection from gallery
- **expo-image** (`~3.0.11`) - Optimized image component

### Utilities
- **axios** (`^1.13.5`) - HTTP client (for future API integration)
- **expo-haptics** (`~15.0.8`) - Haptic feedback

## 📁 Project Structure

```
fe/
├── app/                      # Expo Router screens (file-based routing)
│   ├── _layout.tsx          # Root layout with navigation stack
│   ├── index.tsx            # Home screen (entry point)
│   ├── camera.tsx           # Camera capture screen
│   ├── detection.tsx        # Pose detection & visualization screen
│   └── measurement.tsx      # Body measurements screen
│
├── src/
│   ├── store/
│   │   └── useBodyStore.ts  # Zustand state management
│   │
│   ├── utils/
│   │   ├── constants.ts    # MediaPipe landmarks, colors, config
│   │   └── types.ts         # TypeScript type definitions
│   │
│   ├── mediapipe/
│   │   ├── poseDetection.ts # MediaPipe pose detection parsing
│   │   └── segmentation.ts  # Convex hull segmentation mask generation
│   │
│   ├── engine/
│   │   └── measurements.ts # Measurement calculation & body type classification
│   │
│   ├── canvas/
│   │   └── LandmarkCanvas.tsx # Skia overlay renderer for landmarks & mask
│   │
│   └── components/
│       ├── FramingGuide.tsx      # Camera framing overlay
│       └── ProcessingOverlay.tsx # Processing state indicator
│
├── assets/                  # Images, icons, fonts
├── package.json            # Dependencies & scripts
├── app.json               # Expo configuration
└── tsconfig.json          # TypeScript configuration
```

## 🔄 Application Flow

### 1. **Home Screen** (`app/index.tsx`)
- Entry point with "Start Body Scan" button
- Displays feature overview
- Resets any previous session data

### 2. **Camera Screen** (`app/camera.tsx`)
- **Camera Access**: Requests camera permission
- **Framing Guide**: Overlay guides user to position full body in frame
- **Capture Options**:
  - Live camera capture using `react-native-vision-camera`
  - Gallery selection fallback using `expo-image-picker`
- **Navigation**: On capture, navigates to Detection screen

### 3. **Detection Screen** (`app/detection.tsx`)
- **Live Detection**: Uses `@thinksys/react-native-mediapipe` RNMediapipe component
  - Detects 33 pose landmarks in real-time
  - Collects 5 stable frames before finalizing
- **Visualization**: 
  - Shows captured image
  - Overlays detected landmarks using Skia canvas
  - Displays skeleton connections
  - Shows segmentation mask (convex hull)
- **Processing Steps**:
  1. `detecting_pose` - Collecting landmark samples
  2. `generating_mask` - Computing convex hull segmentation
  3. `complete` - Ready for measurements
- **Actions**: Retry detection or continue to measurements

### 4. **Measurement Screen** (`app/measurement.tsx`)
- **Height Input**: User enters their height in centimeters
- **Computation**: Calculates measurements using:
  - Pixel-to-cm conversion based on body height
  - Shoulder width (left ↔ right shoulder)
  - Hip width (left ↔ right hip)
  - Torso length (shoulder midpoint → hip midpoint)
  - Left/Right arm lengths (shoulder → elbow → wrist)
- **Body Type Classification**: 
  - Ectomorph: narrow shoulders (ratio < 1.1)
  - Mesomorph: athletic build (ratio 1.1 - 1.4)
  - Endomorph: wider build (ratio > 1.4 or < 0.95)
- **Results Display**: Shows all measurements and body type
- **Restart**: Option to start over

## 🏗️ Architecture Details

### State Management (`src/store/useBodyStore.ts`)
Zustand store manages the entire body scan session:
- `userImageUri`: Captured image URI
- `heightCm`: User's real height
- `landmarks`: 33 normalized pose landmarks (0..1 coordinates)
- `segmentationMask`: Convex hull polygon mask
- `measurements`: Computed body measurements in cm
- `bodyType`: Classified body type
- `processingStep`: Current pipeline step

### Pose Detection (`src/mediapipe/poseDetection.ts`)
- Parses raw MediaPipe landmark data into structured format
- Validates critical landmarks (shoulders, hips, ankles)
- Converts normalized coordinates to pixel coordinates

### Segmentation (`src/mediapipe/segmentation.ts`)
- Generates geometric segmentation mask using convex hull algorithm
- Uses Andrew's monotone chain algorithm (O(n log n))
- Focuses on body outline landmarks (excludes face/hands)

### Measurements Engine (`src/engine/measurements.ts`)
- **Reference Scaling**: Uses full body height (nose to ankle) as reference
- **Pixel-to-CM Conversion**: Derives scale factor from user-provided height
- **Measurement Functions**: Euclidean distance calculations between landmarks
- **Body Type Classifier**: Based on shoulder-to-hip ratio

### Rendering (`src/canvas/LandmarkCanvas.tsx`)
- Uses `@shopify/react-native-skia` for high-performance 2D rendering
- Draws:
  - 33 landmark points (green for body, gold for face)
  - Skeleton connecting lines (cyan)
  - Segmentation mask overlay (semi-transparent cyan fill + stroke)

## 🚀 Setup & Installation

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- For native modules: Android Studio (Android) or Xcode (iOS)

### Installation

1. **Install dependencies**:
   ```bash
   cd fe
   npm install
   ```

2. **For development with native modules** (required for camera & MediaPipe):
   ```bash
   # Generate native projects
   npx expo prebuild

   # Run on Android
   npx expo run:android

   # Run on iOS
   npx expo run:ios
   ```

3. **For Expo Go** (limited functionality):
   ```bash
   npx expo start
   ```
   Note: Camera and MediaPipe features require a dev client build and won't work in Expo Go.

## 📱 Development

### Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run in web browser (limited functionality)
- `npm run lint` - Run ESLint

### Development Workflow

1. **Start development server**:
   ```bash
   npm start
   ```

2. **Build dev client** (first time or after adding native modules):
   ```bash
   npx expo prebuild
   npx expo run:android  # or run:ios
   ```

3. **Hot Reload**: Changes to JavaScript/TypeScript files reload automatically

### Native Module Requirements

The following features require native modules and a dev client build:
- **Camera**: `react-native-vision-camera`
- **MediaPipe**: `@thinksys/react-native-mediapipe`
- **Skia Rendering**: `@shopify/react-native-skia`

The app gracefully handles missing native modules by showing fallback UI and allowing gallery image selection.

## 🎨 UI/UX Features

- **Dark Theme**: Consistent dark color scheme (`#0A0E27` background)
- **Framing Guide**: Visual overlay for proper body positioning
- **Processing Indicators**: Animated overlays showing current processing step
- **Error Handling**: Graceful fallbacks when native modules unavailable
- **Safe Areas**: Proper handling of notches and system UI

## 📊 Data Flow

```
User Action → State Update → Processing → Visualization
     ↓              ↓             ↓            ↓
  Capture    →  Image URI  →  MediaPipe  →  Landmarks
     ↓              ↓             ↓            ↓
  Detection  →  Landmarks  →  Convex Hull →  Mask
     ↓              ↓             ↓            ↓
  Height     →  Height CM  →  Calculate   →  Measurements
     ↓              ↓             ↓            ↓
  Results    →  Display     →  Body Type   →  Summary
```

## 🔐 Permissions

The app requires the following permissions:
- **Camera** (`android.permission.CAMERA`): For capturing body photos
- **Photo Library** (iOS/Android): For selecting images from gallery

Permissions are requested at runtime with user-friendly messages.

## 🐛 Troubleshooting

### Camera not working
- Ensure you've run `npx expo prebuild` and `npx expo run:android`
- Check that camera permission is granted in device settings
- Verify `react-native-vision-camera` is properly linked

### MediaPipe not detecting pose
- Ensure dev client build includes `@thinksys/react-native-mediapipe`
- Check that user is fully visible in frame
- Ensure good lighting conditions
- Try retry button to re-detect

### Skia overlay not rendering
- Verify `@shopify/react-native-skia` is installed and linked
- Check that landmarks are successfully detected
- Ensure canvas dimensions match display area

## 📝 Notes

- **Phase 1 Focus**: Pose detection and measurements only
- **Privacy**: All processing is local, no data transmission
- **Accuracy**: Measurements depend on image quality, pose visibility, and accurate height input
- **Future Phases**: This foundation supports future virtual try-on features

## 🤝 Contributing

When adding features:
1. Follow TypeScript strict mode
2. Use Zustand for state management
3. Handle missing native modules gracefully
4. Update types in `src/utils/types.ts`
5. Add constants to `src/utils/constants.ts`

## 📄 License

[Add your license information here]

---

**Built with ❤️ using React Native, Expo, and MediaPipe**
