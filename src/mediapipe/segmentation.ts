/**
 * Geometric Segmentation — Convex Hull from Pose Landmarks
 *
 * Generates a body silhouette mask by computing the convex hull
 * of key body landmarks. This is purely geometric (no ML segmentation).
 *
 * Suitable for:
 *  - Body parameter estimation
 *  - Hu Moment shape comparison
 *  - Future model neutralisation
 */
import type { PoseLandmarks, SegmentationMask, Point2D } from '../utils/types';
import { BODY_OUTLINE_LANDMARKS } from '../utils/constants';
import { landmarkToPixel } from './poseDetection';

/**
 * Generate a segmentation mask as a convex hull polygon from pose landmarks.
 *
 * @param landmarks  - 33 normalized pose landmarks
 * @param imageWidth - Width of the source image in pixels
 * @param imageHeight - Height of the source image in pixels
 * @returns SegmentationMask with hull points in pixel coordinates
 */
export function generateSegmentationMask(
    landmarks: PoseLandmarks,
    imageWidth: number,
    imageHeight: number
): SegmentationMask {
    // Extract body outline landmarks in pixel coordinates
    const bodyPoints: Point2D[] = BODY_OUTLINE_LANDMARKS
        .filter((idx) => {
            const lm = landmarks[idx];
            return lm && (lm.visibility === undefined || lm.visibility > 0.3);
        })
        .map((idx) => landmarkToPixel(landmarks[idx], imageWidth, imageHeight));

    if (bodyPoints.length < 3) {
        // Not enough points for a hull — return empty
        return {
            hullPoints: [],
            imageWidth,
            imageHeight,
        };
    }

    const hullPoints = computeConvexHull(bodyPoints);

    return {
        hullPoints,
        imageWidth,
        imageHeight,
    };
}

/**
 * Compute the convex hull of a set of 2D points using Andrew's monotone chain algorithm.
 * Returns points in counter-clockwise order.
 *
 * Time complexity: O(n log n)
 */
export function computeConvexHull(points: Point2D[]): Point2D[] {
    const pts = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
    const n = pts.length;

    if (n <= 1) return pts;

    // Build lower hull
    const lower: Point2D[] = [];
    for (let i = 0; i < n; i++) {
        while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pts[i]) <= 0) {
            lower.pop();
        }
        lower.push(pts[i]);
    }

    // Build upper hull
    const upper: Point2D[] = [];
    for (let i = n - 1; i >= 0; i--) {
        while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pts[i]) <= 0) {
            upper.pop();
        }
        upper.push(pts[i]);
    }

    // Remove last point of each half because it's repeated
    lower.pop();
    upper.pop();

    return lower.concat(upper);
}

/**
 * Cross product of vectors OA and OB where O is the origin point.
 * Positive if counter-clockwise, negative if clockwise, 0 if collinear.
 */
function cross(O: Point2D, A: Point2D, B: Point2D): number {
    return (A.x - O.x) * (B.y - O.y) - (A.y - O.y) * (B.x - O.x);
}
