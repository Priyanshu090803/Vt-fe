/**
 * MeasurementScreen — Body measurements from pose landmarks
 *
 * - Requires user height input
 * - Computes shoulder width, hip width, torso length, arm length
 * - Converts pixel distances → cm using the known height reference
 * - Classifies body type
 */
import React, { useState, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useBodyStore } from '../src/store/useBodyStore';
import { calculateMeasurements, classifyBodyType } from '../src/engine/measurements';
import { COLORS } from '../src/utils/constants';
import type { BodyMeasurements } from '../src/utils/types';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISPLAY_WIDTH = SCREEN_WIDTH;
const DISPLAY_HEIGHT = SCREEN_HEIGHT * 0.72;

export default function MeasurementScreen() {
    const router = useRouter();

    const landmarks = useBodyStore((s) => s.landmarks);
    const heightCm = useBodyStore((s) => s.heightCm);
    const measurements = useBodyStore((s) => s.measurements);
    const bodyType = useBodyStore((s) => s.bodyType);
    const setHeightCm = useBodyStore((s) => s.setHeightCm);
    const setMeasurements = useBodyStore((s) => s.setMeasurements);
    const setBodyType = useBodyStore((s) => s.setBodyType);
    const setProcessingStep = useBodyStore((s) => s.setProcessingStep);

    const [heightInput, setHeightInput] = useState(
        heightCm ? String(heightCm) : ''
    );

    /** Compute measurements from landmarks + height */
    const handleCompute = useCallback(() => {
        const height = parseFloat(heightInput);
        if (isNaN(height) || height < 100 || height > 250) {
            Alert.alert(
                'Invalid Height',
                'Please enter your height in centimeters (100–250 cm).'
            );
            return;
        }

        if (!landmarks) {
            Alert.alert(
                'No Landmarks',
                'Pose detection did not complete. Please go back and retry.'
            );
            return;
        }

        setHeightCm(height);
        setProcessingStep('computing_measurements');

        try {
            const result = calculateMeasurements(
                landmarks,
                height,
                DISPLAY_WIDTH,
                DISPLAY_HEIGHT
            );
            setMeasurements(result);

            const type = classifyBodyType(result);
            setBodyType(type);

            setProcessingStep('complete');
            setTimeout(() => setProcessingStep('idle'), 500);
        } catch (error) {
            console.error('[MeasurementScreen] Computation error:', error);
            setProcessingStep('error');
            Alert.alert('Error', 'Failed to compute measurements.');
        }
    }, [
        heightInput,
        landmarks,
        setHeightCm,
        setMeasurements,
        setBodyType,
        setProcessingStep,
    ]);

    /** Restart the entire flow */
    const handleStartOver = useCallback(() => {
        router.replace('/');
    }, [router]);

    return (
        <SafeAreaView className="flex-1 bg-gray-50">
            <ScrollView
                contentContainerStyle={{ paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Header */}
                <View className="flex-row justify-between items-center px-4 py-3 bg-white border-b border-gray-200">
                    <TouchableOpacity onPress={() => router.back()}>
                        <Text className="text-gray-500 text-base font-semibold">← Back</Text>
                    </TouchableOpacity>
                    <Text className="text-gray-900 text-[17px] font-bold">Measurements</Text>
                    <View style={{ width: 60 }} />
                </View>

                {/* Height input */}
                <View className="bg-white mx-4 rounded-2xl p-5 mt-4 border border-gray-200 shadow-sm">
                    <Text className="text-gray-900 text-[15px] font-bold mb-2">Your Height (cm)</Text>
                    <TextInput
                        className="bg-gray-50 rounded-xl px-4 py-3 text-lg text-gray-900 font-semibold border border-gray-200 mb-4"
                        placeholder="e.g. 175"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                        value={heightInput}
                        onChangeText={setHeightInput}
                        maxLength={5}
                    />
                    <TouchableOpacity
                        className="bg-red-600 rounded-xl py-[14px] items-center shadow-md shadow-red-600/30"
                        onPress={handleCompute}
                        activeOpacity={0.85}
                    >
                        <Text className="text-white text-[15px] font-bold">
                            Compute Measurements
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Results */}
                {measurements && (
                    <View className="mt-6 px-4">
                        <Text className="text-gray-900 text-lg font-extrabold mb-3 px-1">Body Measurements</Text>

                        <MeasurementRow
                            label="Shoulder Width"
                            value={measurements.shoulderWidth}
                            icon="↔️"
                        />
                        <MeasurementRow
                            label="Hip Width"
                            value={measurements.hipWidth}
                            icon="↔️"
                        />
                        <MeasurementRow
                            label="Torso Length"
                            value={measurements.torsoLength}
                            icon="↕️"
                        />
                        <MeasurementRow
                            label="Left Arm Length"
                            value={measurements.leftArmLength}
                            icon="💪"
                        />
                        <MeasurementRow
                            label="Right Arm Length"
                            value={measurements.rightArmLength}
                            icon="💪"
                        />

                        {/* Body type */}
                        <View className="bg-white rounded-2xl p-5 mt-4 items-center border-[1.5px] border-red-500 shadow-md shadow-red-500/10">
                            <Text className="text-gray-500 text-xs uppercase tracking-widest font-semibold">Body Type</Text>
                            <Text className="text-red-600 text-[26px] font-extrabold mt-1">
                                {bodyType.charAt(0).toUpperCase() + bodyType.slice(1)}
                            </Text>
                            <Text className="text-gray-500 text-[13px] mt-1 text-center font-medium">
                                {bodyType === 'ectomorph' && 'Lean build, narrower frame'}
                                {bodyType === 'mesomorph' && 'Athletic build, broad shoulders'}
                                {bodyType === 'endomorph' && 'Wider build, fuller frame'}
                                {bodyType === 'unknown' && 'Could not determine'}
                            </Text>
                        </View>

                        {/* Summary */}
                        <View className="bg-white rounded-2xl p-5 mt-4 border border-gray-200 shadow-sm">
                            <Text className="text-gray-900 text-[15px] font-bold mb-3">📊 Scan Summary</Text>
                            <Text className="text-gray-500 text-[13px] leading-relaxed font-medium">
                                Height: {heightCm} cm
                            </Text>
                            <Text className="text-gray-500 text-[13px] leading-relaxed font-medium">
                                Landmarks: {landmarks?.length ?? 0} detected
                            </Text>
                            <Text className="text-gray-500 text-[13px] leading-relaxed font-medium">
                                Body type: {bodyType}
                            </Text>
                            <Text className="text-gray-500 text-[13px] leading-relaxed font-medium">
                                Shoulder-to-hip ratio:{' '}
                                {measurements.hipWidth > 0
                                    ? (measurements.shoulderWidth / measurements.hipWidth).toFixed(2)
                                    : 'N/A'}
                            </Text>
                        </View>
                    </View>
                )}

                {/* Restart button */}
                <TouchableOpacity
                    className="mx-4 mt-6 bg-red-50 rounded-xl py-[14px] items-center border border-red-200"
                    onPress={handleStartOver}
                >
                    <Text className="text-red-600 text-[15px] font-bold">Start Over</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

function MeasurementRow({
    label,
    value,
    icon,
}: {
    label: string;
    value: number;
    icon: string;
}) {
    return (
        <View className="flex-row justify-between items-center bg-white rounded-xl p-4 mb-2 border border-gray-200 shadow-sm">
            <View className="flex-row items-center">
                <Text className="text-xl mr-3">{icon}</Text>
                <Text className="text-gray-700 text-[14px] font-semibold">{label}</Text>
            </View>
            <Text className="text-gray-900 text-[20px] font-extrabold">
                {value} <Text className="text-[13px] font-normal text-gray-500">cm</Text>
            </Text>
        </View>
    );
}
