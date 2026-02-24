/**
 * Body Measurement Engine
 *
 * Computes real-world body measurements (in cm) from MediaPipe
 * pose landmarks and user-provided height.
 *
 * Strategy:
 *   1. Compute a pixel reference height from the full body (top of head to ankle).
 *   2. Derive a pixel-to-cm ratio from user-provided real height.
 *   3. Compute individual measurements in pixels and convert to cm.
 */
import type { PoseLandmarks, BodyMeasurements, BodyType, PoseLandmark } from '../utils/types';
import { POSE_LANDMARKS } from '../utils/constants';

// ────────────────────── Helpers ──────────────────────

/** Euclidean distance between two normalized landmarks */
function dist(a: PoseLandmark, b: PoseLandmark): number {
    return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

/**
 * Compute full-body pixel height from the topmost to the bottommost
 * detected landmark. Uses NOSE as top and the lowest ANKLE/HEEL as bottom.
 */
function computeBodyPixelHeight(
    landmarks: PoseLandmarks,
    imageHeight: number
): number {
    const nose = landmarks[POSE_LANDMARKS.NOSE];
    const leftAnkle = landmarks[POSE_LANDMARKS.LEFT_ANKLE];
    const rightAnkle = landmarks[POSE_LANDMARKS.RIGHT_ANKLE];
    const leftHeel = landmarks[POSE_LANDMARKS.LEFT_HEEL];
    const rightHeel = landmarks[POSE_LANDMARKS.RIGHT_HEEL];

    // Use the highest point (smallest y in normalized coords)
    const topY = nose.y;

    // Use the lowest point (largest y in normalized coords)
    const bottomY = Math.max(
        leftAnkle.y,
        rightAnkle.y,
        leftHeel.y,
        rightHeel.y
    );

    const normalizedHeight = bottomY - topY;
    return normalizedHeight * imageHeight;
}

/**
 * Convert a pixel distance to centimeters using the known body height.
 *
 * @param pixelDistance   - Distance in pixels
 * @param heightCm       - User's real height in cm
 * @param bodyPixelHeight - Full body height in pixels (nose to ankle)
 */
export function pixelToCm(
    pixelDistance: number,
    heightCm: number,
    bodyPixelHeight: number
): number {
    if (bodyPixelHeight <= 0) return 0;
    const scale = heightCm / bodyPixelHeight;
    return pixelDistance * scale;
}

// ────────────────────── Measurement Functions ──────────────────────

/** Shoulder width: distance between LEFT_SHOULDER and RIGHT_SHOULDER */
function measureShoulderWidth(
    landmarks: PoseLandmarks,
    imageWidth: number,
    imageHeight: number
): number {
    const left = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];
    const right = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];
    // Convert normalized distance to pixel distance using hypotenuse
    const dx = (left.x - right.x) * imageWidth;
    const dy = (left.y - right.y) * imageHeight;
    return Math.sqrt(dx * dx + dy * dy);
}

/** Hip width: distance between LEFT_HIP and RIGHT_HIP */
function measureHipWidth(
    landmarks: PoseLandmarks,
    imageWidth: number,
    imageHeight: number
): number {
    const left = landmarks[POSE_LANDMARKS.LEFT_HIP];
    const right = landmarks[POSE_LANDMARKS.RIGHT_HIP];
    const dx = (left.x - right.x) * imageWidth;
    const dy = (left.y - right.y) * imageHeight;
    return Math.sqrt(dx * dx + dy * dy);
}

/** Torso length: midpoint of shoulders to midpoint of hips */
function measureTorsoLength(
    landmarks: PoseLandmarks,
    imageWidth: number,
    imageHeight: number
): number {
    const ls = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];
    const rs = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];
    const lh = landmarks[POSE_LANDMARKS.LEFT_HIP];
    const rh = landmarks[POSE_LANDMARKS.RIGHT_HIP];

    const shoulderMidX = ((ls.x + rs.x) / 2) * imageWidth;
    const shoulderMidY = ((ls.y + rs.y) / 2) * imageHeight;
    const hipMidX = ((lh.x + rh.x) / 2) * imageWidth;
    const hipMidY = ((lh.y + rh.y) / 2) * imageHeight;

    const dx = shoulderMidX - hipMidX;
    const dy = shoulderMidY - hipMidY;
    return Math.sqrt(dx * dx + dy * dy);
}

/** Left arm length: shoulder → elbow → wrist */
function measureLeftArmLength(
    landmarks: PoseLandmarks,
    imageWidth: number,
    imageHeight: number
): number {
    const shoulder = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];
    const elbow = landmarks[POSE_LANDMARKS.LEFT_ELBOW];
    const wrist = landmarks[POSE_LANDMARKS.LEFT_WRIST];

    const upperArm = Math.sqrt(
        ((shoulder.x - elbow.x) * imageWidth) ** 2 +
        ((shoulder.y - elbow.y) * imageHeight) ** 2
    );
    const forearm = Math.sqrt(
        ((elbow.x - wrist.x) * imageWidth) ** 2 +
        ((elbow.y - wrist.y) * imageHeight) ** 2
    );

    return upperArm + forearm;
}

/** Right arm length: shoulder → elbow → wrist */
function measureRightArmLength(
    landmarks: PoseLandmarks,
    imageWidth: number,
    imageHeight: number
): number {
    const shoulder = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];
    const elbow = landmarks[POSE_LANDMARKS.RIGHT_ELBOW];
    const wrist = landmarks[POSE_LANDMARKS.RIGHT_WRIST];

    const upperArm = Math.sqrt(
        ((shoulder.x - elbow.x) * imageWidth) ** 2 +
        ((shoulder.y - elbow.y) * imageHeight) ** 2
    );
    const forearm = Math.sqrt(
        ((elbow.x - wrist.x) * imageWidth) ** 2 +
        ((elbow.y - wrist.y) * imageHeight) ** 2
    );

    return upperArm + forearm;
}

// ────────────────────── Main ──────────────────────

/**
 * Calculate all body measurements from pose landmarks.
 *
 * @param landmarks   - 33 normalized pose landmarks
 * @param heightCm    - User's real height in cm
 * @param imageWidth  - Width of the captured image in pixels
 * @param imageHeight - Height of the captured image in pixels
 */
export function calculateMeasurements(
    landmarks: PoseLandmarks,
    heightCm: number,
    imageWidth: number,
    imageHeight: number
): BodyMeasurements {
    const bodyPixelHeight = computeBodyPixelHeight(landmarks, imageHeight);

    const shoulderPx = measureShoulderWidth(landmarks, imageWidth, imageHeight);
    const hipPx = measureHipWidth(landmarks, imageWidth, imageHeight);
    const torsoPx = measureTorsoLength(landmarks, imageWidth, imageHeight);
    const leftArmPx = measureLeftArmLength(landmarks, imageWidth, imageHeight);
    const rightArmPx = measureRightArmLength(landmarks, imageWidth, imageHeight);

    return {
        shoulderWidth: round(pixelToCm(shoulderPx, heightCm, bodyPixelHeight)),
        hipWidth: round(pixelToCm(hipPx, heightCm, bodyPixelHeight)),
        torsoLength: round(pixelToCm(torsoPx, heightCm, bodyPixelHeight)),
        leftArmLength: round(pixelToCm(leftArmPx, heightCm, bodyPixelHeight)),
        rightArmLength: round(pixelToCm(rightArmPx, heightCm, bodyPixelHeight)),
    };
}

function round(value: number, decimals = 1): number {
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
}

// ────────────────────── Body Type Classifier ──────────────────────

/**
 * Classify body type based on shoulder-to-hip ratio.
 *
 *  - Ectomorph:  narrow shoulders relative to hips (ratio < 1.1)
 *  - Mesomorph:  broad shoulders relative to hips (ratio 1.1 – 1.4)
 *  - Endomorph:  wider hips relative to shoulders (ratio > 1.4 or <0.95)
 */
export function classifyBodyType(measurements: BodyMeasurements): BodyType {
    const { shoulderWidth, hipWidth } = measurements;
    if (hipWidth <= 0) return 'unknown';

    const ratio = shoulderWidth / hipWidth;

    if (ratio < 0.95) return 'endomorph';
    if (ratio < 1.1) return 'ectomorph';
    if (ratio <= 1.4) return 'mesomorph';
    return 'endomorph';
}
