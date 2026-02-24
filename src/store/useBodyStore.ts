import { create } from 'zustand';
import type {
    PoseLandmarks,
    SegmentationMask,
    BodyMeasurements,
    ProcessingStep,
    BodyType,
} from '../utils/types';

interface BodyState {
    /** URI of the captured full-body image */
    userImageUri: string | null;
    /** User's real height in centimeters */
    heightCm: number | null;
    /** 33 MediaPipe pose landmarks (normalized 0..1) */
    landmarks: PoseLandmarks | null;
    /** Geometric segmentation mask (convex hull from landmarks) */
    segmentationMask: SegmentationMask | null;
    /** Computed body measurements in cm */
    measurements: BodyMeasurements | null;
    /** Classified body type */
    bodyType: BodyType;
    /** Current pipeline processing step */
    processingStep: ProcessingStep;

    // ── Actions ──
    setUserImageUri: (uri: string | null) => void;
    setHeightCm: (height: number | null) => void;
    setLandmarks: (landmarks: PoseLandmarks | null) => void;
    setSegmentationMask: (mask: SegmentationMask | null) => void;
    setMeasurements: (measurements: BodyMeasurements | null) => void;
    setBodyType: (bodyType: BodyType) => void;
    setProcessingStep: (step: ProcessingStep) => void;
    reset: () => void;
}

const initialState = {
    userImageUri: null,
    heightCm: null,
    landmarks: null,
    segmentationMask: null,
    measurements: null,
    bodyType: 'unknown' as BodyType,
    processingStep: 'idle' as ProcessingStep,
};

export const useBodyStore = create<BodyState>((set) => ({
    ...initialState,

    setUserImageUri: (uri) => set({ userImageUri: uri }),
    setHeightCm: (height) => set({ heightCm: height }),
    setLandmarks: (landmarks) => set({ landmarks }),
    setSegmentationMask: (mask) => set({ segmentationMask: mask }),
    setMeasurements: (measurements) => set({ measurements }),
    setBodyType: (bodyType) => set({ bodyType }),
    setProcessingStep: (step) => set({ processingStep: step }),
    reset: () => set(initialState),
}));
