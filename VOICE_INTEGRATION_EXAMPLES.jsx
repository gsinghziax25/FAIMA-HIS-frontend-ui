'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import useVoiceCommands from '@/hooks/useVoiceCommands';
import VoiceCommandButton from '@/components/VoiceCommandButton';
import { Button } from '@/components/ui/button';
import { Mic } from 'lucide-react';

export function SimpleVoiceExample() {
    const router = useRouter();

    const commands = {
        'open patient registration': useCallback(() => {
            router.push('/dashboard/patientCreation/create');
        }, [router]),

        'open patients': useCallback(() => {
            router.push('/dashboard/allPatients');
        }, [router]),
    };

    const {
        isListening,
        transcript,
        error,
        startListening,
        stopListening,
    } = useVoiceCommands(commands);

    return (
        <div className="p-4">
          <h1>Try saying: {"\"open patient registration\""}</h1>

            <VoiceCommandButton
                isListening={isListening}
                onStart={startListening}
                onStop={stopListening}
                transcript={transcript}
                error={error}
            />
        </div>
    );
}

// Full custom implementation
export default function FullVoiceImplementation() {
    const router = useRouter();
    const [feedback, setFeedback] = useState('');

    const commands = {
        'open patient registration': useCallback(() => {
            setFeedback('Opening patient registration...');
            router.push('/dashboard/patientCreation/create');
        }, [router]),

        'new patient': useCallback(() => {
            setFeedback('Creating new patient...');
            router.push('/dashboard/patientCreation/create');
        }, [router]),

        'patient form': useCallback(() => {
            setFeedback('Loading patient form...');
            router.push('/dashboard/receptionist/patRegisterForm');
        }, [router]),

        'open patients list': useCallback(() => {
            setFeedback('Showing all patients...');
            router.push('/dashboard/allPatients');
        }, [router]),

        appointments: useCallback(() => {
            setFeedback('Showing appointments...');
            router.push('/dashboard/allAppointments');
        }, [router]),

        dashboard: useCallback(() => {
            setFeedback('Going to dashboard...');
            router.push('/dashboard');
        }, [router]),
    };

    const {
        isListening,
        transcript,
        error,
        startListening,
        stopListening,
    } = useVoiceCommands(commands);

    return (
        <div className="fixed bottom-6 right-6 z-50 rounded-lg bg-white p-4 shadow-lg">
            <Button
                onClick={isListening ? stopListening : startListening}
                variant={isListening ? 'destructive' : 'default'}
                className="mb-2 w-full"
            >
                <Mic className="mr-2 h-4 w-4" />
                {isListening ? 'Listening...' : 'Start Voice'}
            </Button>

            {transcript && (
                <p className="mb-2 text-sm text-blue-600">
                    You said: {transcript}
                </p>
            )}

            {feedback && (
                <p className="mb-2 text-sm text-green-600">
                    ✓ {feedback}
                </p>
            )}

            {error && (
                <p className="text-sm text-red-600">
                    Error: {error}
                </p>
            )}

            {isListening && (
                <p className="animate-pulse text-center text-xs text-gray-500">
                    🎤 Listening...
                </p>
            )}
        </div>
    );
}
