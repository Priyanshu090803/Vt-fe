/**
 * Pose Detection — MediaPipe Integration
 *
 * Parses the raw `onLandmark` data from @thinksys/react-native-mediapipe
 * into a structured PoseLandmarks array.
 */
import type { PoseLandmark, PoseLandmarks } from '../utils/types';

/**
 * Raw landmark data shape from @thinksys/react-native-mediapipe onLandmark callback.
 * The library returns an object with x, y, z coordinates for each landmark.
 */
export interface RawLandmarkData {
    x: number;
    y: number;
    z: number;
    visibility?: number;
}

/**
 * Parse the raw onLandmark callback data into a PoseLandmarks array.
 *
 * The @thinksys/react-native-mediapipe library returns landmark data
 * as an array of objects with x, y, z, and optionally visibility.
 * Coordinates are normalized to [0, 1] relative to image dimensions.
 */
export function parseLandmarkData(
    rawData: unknown
): PoseLandmarks | null {
    try {
        // The library may return data in different formats.
        // Handle both array and object with numbered keys.
        let landmarks: RawLandmarkData[];

        if (Array.isArray(rawData)) {
            landmarks = rawData;
        } else if (typeof rawData === 'object' && rawData !== null) {
            // Convert object with numbered keys to array
            const entries = Object.values(rawData as Record<string, unknown>);
            if (entries.length === 0) return null;

            // Check if entries are arrays of landmarks (nested structure)
            if (Array.isArray(entries[0])) {
                landmarks = (entries[0] as RawLandmarkData[]);
            } else {
                landmarks = entries as RawLandmarkData[];
            }
        } else {
            return null;
        }

        if (landmarks.length < 33) {
            console.warn(
                `[PoseDetection] Expected 33 landmarks, got ${landmarks.length}`
            );
            return null;
        }

        // Map to our PoseLandmark type
        const parsed: PoseLandmarks = landmarks.slice(0, 33).map((lm) => ({
            x: typeof lm.x === 'number' ? lm.x : 0,
            y: typeof lm.y === 'number' ? lm.y : 0,
            z: typeof lm.z === 'number' ? lm.z : 0,
            visibility: typeof lm.visibility === 'number' ? lm.visibility : undefined,
        }));

        return parsed;
    } catch (error) {
        console.error('[PoseDetection] Failed to parse landmark data:', error);
        return null;
    }
}

/**
 * Check if all critical landmarks for body measurement are visible.
 * Returns true if shoulders, hips, and at least one ankle are detected.
 */
export function hasValidBodyLandmarks(landmarks: PoseLandmarks): boolean {
    const criticalIndices = [11, 12, 23, 24]; // shoulders + hips
    const ankleIndices = [27, 28]; // at least one ankle

    const criticalValid = criticalIndices.every((idx) => {
        const lm = landmarks[idx];
        return lm && (lm.visibility === undefined || lm.visibility > 0.5);
    });

    const ankleValid = ankleIndices.some((idx) => {
        const lm = landmarks[idx];
        return lm && (lm.visibility === undefined || lm.visibility > 0.3);
    });

    return criticalValid && ankleValid;
}

/**
 * Convert normalized landmark coordinates to pixel coordinates.
 */
export function landmarkToPixel(
    landmark: PoseLandmark,
    imageWidth: number,
    imageHeight: number
): { x: number; y: number } {
    return {
        x: landmark.x * imageWidth,
        y: landmark.y * imageHeight,
    };
}
