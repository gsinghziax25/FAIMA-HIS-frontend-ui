'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import useVoiceCommands from '@/hooks/useVoiceCommands';
import VoiceCommandButton from '@/components/VoiceCommandButton';

/**
 * VoiceCommandListener Component
 * 
 * This component listens for voice commands and navigates to specific pages
 * Add this component to your layout.js or dashboard to enable voice commands globally
 * 
 * Usage:
 * <VoiceCommandListener />
 */
const VoiceCommandListener = () => {
    const router = useRouter();

    // Define voice commands - modify these based on your needs
    const voiceCommandsMap = {
        'open patient registration': useCallback(() => {
            router.push('/dashboard/patientCreation/create');
        }, [router]),

        'new patient': useCallback(() => {
            router.push('/dashboard/patientCreation/create');
        }, [router]),

        'register patient': useCallback(() => {
            router.push('/dashboard/patientCreation/create');
        }, [router]),

        'patient form': useCallback(() => {
            router.push('/dashboard/patientCreation/create');
        }, [router]),

        'open patients list': useCallback(() => {
            router.push('/dashboard/allPatients');
        }, [router]),

        'appointments': useCallback(() => {
            router.push('/dashboard/allAppointments');
        }, [router]),

        'open appointments': useCallback(() => {
            router.push('/dashboard/allAppointments');
        }, [router]),

        'dashboard': useCallback(() => {
            router.push('/dashboard');
        }, [router]),

        'home': useCallback(() => {
            router.push('/dashboard');
        }, [router]),
    };

    const { isListening, transcript, error, startListening, stopListening } = useVoiceCommands(
        voiceCommandsMap
    );

    return (
        <div className="fixed bottom-6 right-6 z-50">
            <VoiceCommandButton
                isListening={isListening}
                onStart={startListening}
                onStop={stopListening}
                transcript={transcript}
                error={error}
            />
        </div>
    );
};

export default VoiceCommandListener;
