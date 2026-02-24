import { Alert, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useBodyStore } from '../src/store/useBodyStore';

// Add some nice icons as text or vector icons. We'll use simple text for now to avoid dependency issues, 
// but style it nicely.
const GuidelineItem = ({ icon, text }: { icon: string, text: string }) => (
  <View className="flex-row items-center mb-4">
    <Text className="text-2xl mr-4 w-8 text-center">{icon}</Text>
    <Text className="text-gray-800 text-[15px] flex-1 leading-snug">{text}</Text>
  </View>
);

export default function CameraScreen() {
  const router = useRouter();
  const setUserImageUri = useBodyStore((s) => s.setUserImageUri);

  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Permission to access the media library is required.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets[0].uri) {
      setUserImageUri(result.assets[0].uri);
      router.push('/detection');
    }
  };

  const handleOpenCamera = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

    if (!permissionResult.granted) {
      Alert.alert('Permission required', 'Permission to access the camera is required.');
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets[0].uri) {
      setUserImageUri(result.assets[0].uri);
      router.push('/detection');
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-gray-50"
      contentContainerStyle={{ padding: 24, paddingTop: 64, flexGrow: 1 }}
    >
      <View className="mb-6">
        <Text className="text-gray-900 text-[28px] font-extrabold mb-2">Photo Guidelines</Text>
        <Text className="text-gray-500 text-base leading-normal">For accurate AI measurements, please follow these rules:</Text>
      </View>

      <View className="bg-white rounded-2xl p-5 mb-10 border border-gray-200 shadow-sm">
        <GuidelineItem icon="🧍" text="Stand straight with full body visible (head to toes)" />
        <GuidelineItem icon="👕" text="Wear tight, form-fitting clothing" />
        <GuidelineItem icon="👐" text="Keep arms slightly away from your body (A-pose)" />
        <GuidelineItem icon="💡" text="Ensure good lighting and a clear, plain background" />
        <GuidelineItem icon="📸" text="Position phone at waist height, directly in front of you" />
      </View>

      <View className="gap-4 mb-8">
        <TouchableOpacity
          className="bg-red-500 w-full p-4 rounded-xl items-center shadow-md shadow-red-500/30"
          onPress={handleOpenCamera}
        >
          <Text className="text-white text-[17px] font-bold">📸 Open Camera</Text>
        </TouchableOpacity>

        <TouchableOpacity
          className="bg-white border border-gray-300 w-full p-4 rounded-xl items-center shadow-sm"
          onPress={handlePickImage}
        >
          <Text className="text-gray-800 text-[17px] font-semibold">🖼️ Choose from Gallery</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity className="p-4 items-center mt-auto" onPress={() => router.back()}>
        <Text className="text-gray-500 text-base font-semibold">← Back to Home</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
