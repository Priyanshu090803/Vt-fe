/**
 * Virtual Try-On Phase-1 — Type Definitions
 */

/** Single normalized pose landmark from MediaPipe (0..1 range) */
export interface PoseLandmark {
    x: number; // normalized [0, 1] relative to image width
    y: number; // normalized [0, 1] relative to image height
    z: number; // depth, midpoint of hips as origin
    visibility?: number; // confidence score [0, 1]
}

/** All 33 MediaPipe Pose Landmarks */
export type PoseLandmarks = PoseLandmark[];

/** Body measurements in centimeters */
export interface BodyMeasurements {
    shoulderWidth: number;
    hipWidth: number;
    torsoLength: number;
    leftArmLength: number;
    rightArmLength: number;
}

/** Processing pipeline step */
export type ProcessingStep =
    | 'idle'
    | 'capturing'
    | 'detecting_pose'
    | 'generating_mask'
    | 'computing_measurements'
    | 'complete'
    | 'error';

/** Body type classification */
export type BodyType =
    | 'ectomorph'
    | 'mesomorph'
    | 'endomorph'
    | 'unknown';

/** Segmentation mask as a convex hull polygon */
export interface SegmentationMask {
    /** Array of {x, y} points forming the convex hull, in pixel coordinates */
    hullPoints: { x: number; y: number }[];
    /** Width of the source image */
    imageWidth: number;
    /** Height of the source image */
    imageHeight: number;
}

/** 2D point helper */
export interface Point2D {
    x: number;
    y: number;
}
