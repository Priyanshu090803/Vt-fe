/**
 * FramingGuide — Portrait body framing overlay for CameraScreen
 *
 * Shows a translucent overlay with a cut-out rectangle
 * guiding the user to position their full body within.
 */
import React from 'react';
import { View, StyleSheet, Text, Dimensions } from 'react-native';
import { COLORS, FRAMING_GUIDE } from '../utils/constants';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const GUIDE_WIDTH = SCREEN_WIDTH * FRAMING_GUIDE.WIDTH_RATIO;
const GUIDE_HEIGHT = SCREEN_HEIGHT * FRAMING_GUIDE.HEIGHT_RATIO;
const GUIDE_LEFT = (SCREEN_WIDTH - GUIDE_WIDTH) / 2;
const GUIDE_TOP = (SCREEN_HEIGHT - GUIDE_HEIGHT) / 2;

export const FramingGuide: React.FC = () => {
    return (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {/* Semi-transparent overlay */}
            <View style={styles.overlay}>
                {/* Top bar */}
                <View style={[styles.bar, { height: GUIDE_TOP }]} />

                {/* Middle row */}
                <View style={styles.middleRow}>
                    {/* Left bar */}
                    <View style={[styles.bar, { width: GUIDE_LEFT, height: GUIDE_HEIGHT }]} />

                    {/* Guide cutout */}
                    <View style={styles.cutout}>
                        {/* Corner markers */}
                        <View style={[styles.corner, styles.cornerTL]} />
                        <View style={[styles.corner, styles.cornerTR]} />
                        <View style={[styles.corner, styles.cornerBL]} />
                        <View style={[styles.corner, styles.cornerBR]} />

                        {/* Instruction text */}
                        <Text style={styles.instructionText}>
                            Position your full body{'\n'}within the frame
                        </Text>

                        {/* Head guide circle */}
                        <View style={styles.headGuide} />
                    </View>

                    {/* Right bar */}
                    <View
                        style={[
                            styles.bar,
                            { width: SCREEN_WIDTH - GUIDE_LEFT - GUIDE_WIDTH, height: GUIDE_HEIGHT },
                        ]}
                    />
                </View>

                {/* Bottom bar */}
                <View
                    style={[
                        styles.bar,
                        { height: SCREEN_HEIGHT - GUIDE_TOP - GUIDE_HEIGHT },
                    ]}
                />
            </View>
        </View>
    );
};

const CORNER_SIZE = 30;
const CORNER_THICKNESS = 3;

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
    },
    bar: {
        backgroundColor: 'rgba(0, 0, 0, 0.55)',
        width: '100%',
    },
    middleRow: {
        flexDirection: 'row',
        height: GUIDE_HEIGHT,
    },
    cutout: {
        width: GUIDE_WIDTH,
        height: GUIDE_HEIGHT,
        borderRadius: FRAMING_GUIDE.BORDER_RADIUS,
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 30,
    },
    instructionText: {
        color: COLORS.TEXT_PRIMARY,
        fontSize: 14,
        textAlign: 'center',
        opacity: 0.8,
        fontWeight: '500',
        letterSpacing: 0.5,
    },
    headGuide: {
        position: 'absolute',
        top: 20,
        width: 50,
        height: 60,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: 'rgba(255, 255, 255, 0.4)',
        borderStyle: 'dashed',
        alignSelf: 'center',
    },
    corner: {
        position: 'absolute',
        width: CORNER_SIZE,
        height: CORNER_SIZE,
    },
    cornerTL: {
        top: 0,
        left: 0,
        borderTopWidth: CORNER_THICKNESS,
        borderLeftWidth: CORNER_THICKNESS,
        borderColor: COLORS.ACCENT,
        borderTopLeftRadius: FRAMING_GUIDE.BORDER_RADIUS,
    },
    cornerTR: {
        top: 0,
        right: 0,
        borderTopWidth: CORNER_THICKNESS,
        borderRightWidth: CORNER_THICKNESS,
        borderColor: COLORS.ACCENT,
        borderTopRightRadius: FRAMING_GUIDE.BORDER_RADIUS,
    },
    cornerBL: {
        bottom: 0,
        left: 0,
        borderBottomWidth: CORNER_THICKNESS,
        borderLeftWidth: CORNER_THICKNESS,
        borderColor: COLORS.ACCENT,
        borderBottomLeftRadius: FRAMING_GUIDE.BORDER_RADIUS,
    },
    cornerBR: {
        bottom: 0,
        right: 0,
        borderBottomWidth: CORNER_THICKNESS,
        borderRightWidth: CORNER_THICKNESS,
        borderColor: COLORS.ACCENT,
        borderBottomRightRadius: FRAMING_GUIDE.BORDER_RADIUS,
    },
});
