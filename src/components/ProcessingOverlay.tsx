/**
 * ProcessingOverlay — Shows processing state with animated indicator
 */
import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS } from '../utils/constants';
import type { ProcessingStep } from '../utils/types';

interface ProcessingOverlayProps {
    step: ProcessingStep;
    visible: boolean;
}

const STEP_LABELS: Record<ProcessingStep, string> = {
    idle: '',
    capturing: 'Capturing image…',
    detecting_pose: 'Detecting pose landmarks…',
    generating_mask: 'Generating body mask…',
    computing_measurements: 'Computing measurements…',
    complete: 'Processing complete!',
    error: 'An error occurred.',
};

export const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({
    step,
    visible,
}) => {
    if (!visible || step === 'idle') return null;

    const isLoading = step !== 'complete' && step !== 'error';
    const label = STEP_LABELS[step];

    return (
        <View style={styles.container}>
            <View style={styles.card}>
                {isLoading && (
                    <ActivityIndicator
                        size="large"
                        color={COLORS.ACCENT}
                        style={styles.spinner}
                    />
                )}
                {step === 'complete' && <Text style={styles.checkmark}>✓</Text>}
                {step === 'error' && <Text style={styles.errorIcon}>✕</Text>}
                <Text style={styles.label}>{label}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(10, 14, 39, 0.85)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
    },
    card: {
        backgroundColor: COLORS.BG_CARD,
        borderRadius: 20,
        padding: 32,
        alignItems: 'center',
        minWidth: 220,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 12,
    },
    spinner: {
        marginBottom: 16,
    },
    label: {
        color: COLORS.TEXT_PRIMARY,
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
        letterSpacing: 0.3,
    },
    checkmark: {
        fontSize: 40,
        color: COLORS.SUCCESS,
        marginBottom: 12,
    },
    errorIcon: {
        fontSize: 40,
        color: COLORS.ERROR,
        marginBottom: 12,
    },
});
