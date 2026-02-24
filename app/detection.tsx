/**
 * DetectionScreen — Pose Detection + Segmentation Overlay
 *
 * Displays the captured image and overlays:
 *   - 33 pose landmarks
 *   - Skeleton connecting lines
 *   - Convex-hull segmentation mask
 *
 * Uses @thinksys/react-native-mediapipe's patched detectStaticImage for
 * offline, high-accuracy pose detection on the provided static image.
 */
import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Dimensions,
    Alert,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useBodyStore } from '../src/store/useBodyStore';
import { LandmarkCanvas } from '../src/canvas/LandmarkCanvas';
import { ProcessingOverlay } from '../src/components/ProcessingOverlay';
import { parseLandmarkData, hasValidBodyLandmarks } from '../src/mediapipe/poseDetection';
import { generateSegmentationMask } from '../src/mediapipe/segmentation';
import { COLORS } from '../src/utils/constants';
import type { PoseLandmarks } from '../src/utils/types';

let detectStaticImage: any = null;
let mediapipeAvailable = false;

try {
    const mp = require('@thinksys/react-native-mediapipe');
    detectStaticImage = mp.detectStaticImage;
    mediapipeAvailable = true;
} catch (e) {
    console.warn('[DetectionScreen] @thinksys/react-native-mediapipe not available.');
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISPLAY_WIDTH = SCREEN_WIDTH;
const DISPLAY_HEIGHT = SCREEN_HEIGHT * 0.72;

export default function DetectionScreen() {
    const router = useRouter();

    const userImageUri = useBodyStore((s) => s.userImageUri);
    const landmarks = useBodyStore((s) => s.landmarks);
    const segmentationMask = useBodyStore((s) => s.segmentationMask);
    const processingStep = useBodyStore((s) => s.processingStep);

    // Actions
    const setLandmarks = useBodyStore((s) => s.setLandmarks);
    const setSegmentationMask = useBodyStore((s) => s.setSegmentationMask);
    const setProcessingStep = useBodyStore((s) => s.setProcessingStep);

    const [isDetecting, setIsDetecting] = useState(false);

    // Initial detection kick-off
    useEffect(() => {
        if (!userImageUri) {
            router.replace('/');
            return;
        }

        // If not already processed, run the static image detection
        if (!landmarks && mediapipeAvailable && detectStaticImage) {
            runStaticDetection(userImageUri);
        }
    }, [userImageUri, router, landmarks]);

    /** Run offline detection on the static image */
    const runStaticDetection = async (uri: string) => {
        if (isDetecting) return;

        try {
            setIsDetecting(true);
            setProcessingStep('detecting_pose');

            // Runs our custom patched native function
            const rawData = await detectStaticImage(uri);

            const parsed = parseLandmarkData(rawData);
            if (!parsed || !hasValidBodyLandmarks(parsed)) {
                Alert.alert(
                    "Detection Failed",
                    "Could not detect a clear body pose in this image. Please ensure the full body is visible."
                );
                setIsDetecting(false);
                setProcessingStep('idle');
                return;
            }

            finalizeLandmarks(parsed);
        } catch (error) {
            console.error("Static detection error:", error);
            Alert.alert("Error", "An error occurred while analyzing the image.");
            setIsDetecting(false);
            setProcessingStep('idle');
        }
    };

    /** Finalize landmarks and generate segmentation mask */
    const finalizeLandmarks = useCallback(
        (finalLandmarks: PoseLandmarks) => {
            setIsDetecting(false);
            setProcessingStep('detecting_pose');

            // Store landmarks
            setLandmarks(finalLandmarks);

            // Generate segmentation mask
            setProcessingStep('generating_mask');
            const mask = generateSegmentationMask(
                finalLandmarks,
                DISPLAY_WIDTH,
                DISPLAY_HEIGHT
            );
            setSegmentationMask(mask);

            setProcessingStep('complete');

            // Brief delay to show completion before enabling controls
            setTimeout(() => {
                setProcessingStep('idle');
            }, 800);
        },
        [setLandmarks, setSegmentationMask, setProcessingStep]
    );

    /** Retry detection (can re-run or go back) */
    const handleRetry = useCallback(() => {
        setLandmarks(null);
        setSegmentationMask(null);
        setIsDetecting(false);
        setProcessingStep('idle');
        if (userImageUri && mediapipeAvailable && detectStaticImage) {
            runStaticDetection(userImageUri);
        }
    }, [setLandmarks, setSegmentationMask, setProcessingStep, userImageUri]);

    /** Navigate to measurements */
    const handleContinue = useCallback(() => {
        if (!landmarks) {
            Alert.alert('No Landmarks', 'Please wait for pose detection to complete.');
            return;
        }
        router.push('/measurement');
    }, [landmarks, router]);

    const showProcessing =
        processingStep === 'detecting_pose' ||
        processingStep === 'generating_mask' ||
        processingStep === 'complete';

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            {/* Header */}
            <View className="flex-row justify-between items-center px-4 py-3 bg-white border-b border-gray-200">
                <TouchableOpacity onPress={() => router.back()}>
                    <Text className="text-gray-500 text-base font-semibold">← Back</Text>
                </TouchableOpacity>
                <Text className="text-gray-900 text-[17px] font-bold">Pose Detection</Text>
                <View style={{ width: 60 }} />
            </View>

            <ScrollView
                className="flex-1 bg-gray-50"
                contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Main display area */}
                <View
                    className="bg-gray-200 overflow-hidden relative"
                    style={{ width: DISPLAY_WIDTH, height: DISPLAY_HEIGHT }}
                >
                    {userImageUri && (
                        <Image
                            source={{ uri: userImageUri }}
                            className="absolute"
                            style={{ width: DISPLAY_WIDTH, height: DISPLAY_HEIGHT }}
                            resizeMode="contain"
                        />
                    )}

                    {/* Fallback when native module is not available */}
                    {!mediapipeAvailable && !landmarks && (
                        <View className="absolute inset-0 bg-white/90 justify-center items-center px-8">
                            <Text className="text-4xl mb-3">⚙️</Text>
                            <Text className="text-gray-900 text-lg font-bold mb-2">Dev Client Required</Text>
                            <Text className="text-gray-500 text-[13px] text-center leading-5">
                                MediaPipe pose detection requires a native dev client build.
                                {'\n'}Run: npx expo prebuild{'\n'}Then: npx expo run:android
                            </Text>
                        </View>
                    )}

                    {/* Skia overlay with landmarks + mask */}
                    {landmarks && (
                        <LandmarkCanvas
                            landmarks={landmarks}
                            segmentationMask={segmentationMask}
                            width={DISPLAY_WIDTH}
                            height={DISPLAY_HEIGHT}
                        />
                    )}
                </View>

                {/* Info panel */}
                <View className="px-5 py-4 bg-white border-b border-gray-200 shadow-sm">
                    {landmarks ? (
                        <View className="items-center">
                            <Text className="text-emerald-600 text-base font-bold">✓ Pose Detected</Text>
                            <Text className="text-gray-500 text-[13px] mt-1">
                                {landmarks.length} landmarks • Mask generated
                            </Text>
                        </View>
                    ) : (
                        <View className="items-center">
                            <Text className="text-gray-900 text-base font-bold">
                                {mediapipeAvailable ? (isDetecting ? 'Analyzing Image...' : 'Waiting for Detection') : 'Native Module Required'}
                            </Text>
                            <Text className="text-gray-500 text-[13px] mt-1">
                                {mediapipeAvailable
                                    ? (isDetecting ? 'Please wait, running AI models' : 'Processing image data')
                                    : 'Run expo prebuild + expo run:android'}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Bottom controls */}
                <View className="flex-row px-5 py-4 gap-3">
                    <TouchableOpacity
                        className="flex-1 bg-white rounded-xl py-[14px] items-center border border-gray-300 shadow-sm"
                        onPress={handleRetry}
                        disabled={isDetecting}
                    >
                        <Text className={`text-gray-700 text-[15px] font-semibold ${isDetecting ? 'opacity-50' : ''}`}>
                            {isDetecting ? 'Wait' : 'Retry'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        className={`flex-[2] bg-red-600 rounded-xl py-[14px] items-center shadow-md shadow-red-600/30 ${!landmarks ? 'opacity-40' : ''}`}
                        onPress={handleContinue}
                        disabled={!landmarks || isDetecting}
                    >
                        <Text className="text-white text-[15px] font-bold">
                            Measurements →
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            {/* Processing overlay */}
            <ProcessingOverlay step={processingStep} visible={showProcessing} />
        </SafeAreaView>
    );
}
