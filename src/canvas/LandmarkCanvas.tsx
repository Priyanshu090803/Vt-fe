/**
 * LandmarkCanvas — Skia Overlay Renderer
 *
 * Uses @shopify/react-native-skia to draw:
 *   - 33 pose landmark points
 *   - Skeleton connecting lines
 *   - Convex-hull segmentation mask overlay
 */
import React from 'react';
import { View, Text } from 'react-native';
import type { PoseLandmarks, SegmentationMask } from '../utils/types';
import {
    SKELETON_CONNECTIONS,
    COLORS,
    LANDMARK_RADIUS,
    SKELETON_STROKE_WIDTH,
} from '../utils/constants';

// Lazy-load @shopify/react-native-skia to prevent crash when native module is missing
let Canvas: any = null;
let Circle: any = null;
let Line: any = null;
let Path: any = null;
let Skia: any = null;
let vec: any = null;
let skiaAvailable = false;
try {
    const skia = require('@shopify/react-native-skia');
    Canvas = skia.Canvas;
    Circle = skia.Circle;
    Line = skia.Line;
    Path = skia.Path;
    Skia = skia.Skia;
    vec = skia.vec;
    skiaAvailable = true;
} catch (e) {
    console.warn('[LandmarkCanvas] @shopify/react-native-skia not available. Use expo prebuild first.');
}

interface LandmarkCanvasProps {
    /** 33 normalized pose landmarks */
    landmarks: PoseLandmarks;
    /** Optional convex-hull segmentation mask */
    segmentationMask?: SegmentationMask | null;
    /** Canvas width in pixels (should match display area) */
    width: number;
    /** Canvas height in pixels */
    height: number;
}

export const LandmarkCanvas: React.FC<LandmarkCanvasProps> = ({
    landmarks,
    segmentationMask,
    width,
    height,
}) => {
    // Fallback when native Skia module is not available
    if (!skiaAvailable) {
        return (
            <View style={{ width, height, position: 'absolute', top: 0, left: 0, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: '#888', fontSize: 12 }}>Skia overlay requires dev build</Text>
            </View>
        );
    }

    // Convert normalized landmarks to pixel coordinates for this canvas
    const pixelLandmarks = landmarks.map((lm) => ({
        x: lm.x * width,
        y: lm.y * height,
        visibility: lm.visibility,
    }));

    // Build the segmentation mask path
    const maskPath = React.useMemo(() => {
        if (
            !segmentationMask ||
            segmentationMask.hullPoints.length < 3
        ) {
            return null;
        }

        const path = Skia.Path.Make();
        const { hullPoints, imageWidth, imageHeight } = segmentationMask;

        // Scale hull points from image coordinates to canvas coordinates
        const scaleX = width / imageWidth;
        const scaleY = height / imageHeight;

        const scaledPoints = hullPoints.map((p) => ({
            x: p.x * scaleX,
            y: p.y * scaleY,
        }));

        path.moveTo(scaledPoints[0].x, scaledPoints[0].y);
        for (let i = 1; i < scaledPoints.length; i++) {
            path.lineTo(scaledPoints[i].x, scaledPoints[i].y);
        }
        path.close();

        return path;
    }, [segmentationMask, width, height]);

    // Pre-compute Skia paint objects
    const landmarkPaint = React.useMemo(() => {
        const paint = Skia.Paint();
        paint.setColor(Skia.Color(COLORS.LANDMARK_POINT));
        paint.setAntiAlias(true);
        return paint;
    }, []);

    const faceLandmarkPaint = React.useMemo(() => {
        const paint = Skia.Paint();
        paint.setColor(Skia.Color(COLORS.LANDMARK_POINT_FACE));
        paint.setAntiAlias(true);
        return paint;
    }, []);

    return (
        <Canvas style={{ width, height, position: 'absolute', top: 0, left: 0 }}>
            {/* ── Segmentation Mask ── */}
            {maskPath && (
                <>
                    <Path
                        path={maskPath}
                        color={COLORS.SEGMENTATION_FILL}
                        style="fill"
                    />
                    <Path
                        path={maskPath}
                        color={COLORS.SEGMENTATION_STROKE}
                        style="stroke"
                        strokeWidth={2}
                    />
                </>
            )}

            {/* ── Skeleton Lines ── */}
            {SKELETON_CONNECTIONS.map(([startIdx, endIdx], i) => {
                const start = pixelLandmarks[startIdx];
                const end = pixelLandmarks[endIdx];

                if (!start || !end) return null;

                // Skip if either landmark has low visibility
                const startVis = start.visibility ?? 1;
                const endVis = end.visibility ?? 1;
                if (startVis < 0.3 || endVis < 0.3) return null;

                return (
                    <Line
                        key={`skeleton-${i}`}
                        p1={vec(start.x, start.y)}
                        p2={vec(end.x, end.y)}
                        color={COLORS.SKELETON_LINE}
                        style="stroke"
                        strokeWidth={SKELETON_STROKE_WIDTH}
                    />
                );
            })}

            {/* ── Landmark Points ── */}
            {pixelLandmarks.map((lm, idx) => {
                const vis = lm.visibility ?? 1;
                if (vis < 0.3) return null;

                // Face landmarks (0-10) use gold color, body uses green
                const isFace = idx <= 10;

                return (
                    <Circle
                        key={`landmark-${idx}`}
                        cx={lm.x}
                        cy={lm.y}
                        r={isFace ? LANDMARK_RADIUS - 1 : LANDMARK_RADIUS}
                        color={isFace ? COLORS.LANDMARK_POINT_FACE : COLORS.LANDMARK_POINT}
                    />
                );
            })}
        </Canvas>
    );
};
