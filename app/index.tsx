/**
 * HomeScreen — Entry point with "Start Body Scan" button
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useBodyStore } from '../src/store/useBodyStore';
import { COLORS } from '../src/utils/constants';

export default function HomeScreen() {
  const router = useRouter();
  const reset = useBodyStore((s) => s.reset);

  const handleStartScan = () => {
    reset(); // Clear any previous session data
    router.push('/camera');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      <View className="flex-1 px-6 justify-center">
        {/* Hero Section */}
        <View className="items-center mb-10">
          <View className="w-20 h-20 rounded-3xl bg-white justify-center items-center mb-4 border border-red-200 shadow-sm shadow-red-200/50">
            <Text className="text-4xl">📐</Text>
          </View>
          <Text className="text-[32px] font-extrabold text-gray-900 tracking-tight">Body Scan</Text>
          <Text className="text-[13px] text-gray-500 mt-2 tracking-widest uppercase font-semibold">
            Virtual Try-On • Phase 1
          </Text>
        </View>

        {/* Feature Cards */}
        <View className="mb-10 gap-3">
          <FeatureCard
            emoji="📷"
            title="Full Body Capture"
            desc="Portrait-guided camera capture"
          />
          <FeatureCard
            emoji="🦴"
            title="Pose Detection"
            desc="33 landmark points with skeleton"
          />
          <FeatureCard
            emoji="📏"
            title="Measurements"
            desc="Shoulder, hip, torso & arm lengths"
          />
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          className="bg-red-600 rounded-2xl py-4 flex-row justify-center items-center shadow-lg shadow-red-600/40"
          activeOpacity={0.85}
          onPress={handleStartScan}
        >
          <Text className="text-white text-[17px] font-bold tracking-wide">Start Body Scan</Text>
          <Text className="text-white text-xl ml-2 font-bold">→</Text>
        </TouchableOpacity>

        <Text className="text-center text-gray-400 text-[11px] mt-6 leading-relaxed">
          Phase 1 — Pose Detection & Measurements{'\n'}
          No data leaves your device
        </Text>
      </View>
    </SafeAreaView>
  );
}

function FeatureCard({
  emoji,
  title,
  desc,
}: {
  emoji: string;
  title: string;
  desc: string;
}) {
  return (
    <View className="flex-row items-center bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
      <Text className="text-3xl mr-4">{emoji}</Text>
      <View className="flex-1">
        <Text className="text-[15px] font-bold text-gray-900">{title}</Text>
        <Text className="text-[13px] text-gray-500 mt-1 font-medium">{desc}</Text>
      </View>
    </View>
  );
}
