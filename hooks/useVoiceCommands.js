import { useEffect, useCallback, useRef } from 'react';
import useVoiceCommand from './useVoiceCommand';

const useVoiceCommands = (commands = {}) => {
    const { isListening, transcript, error, startListening, stopListening } = useVoiceCommand();
    const lastProcessedTranscript = useRef(null);

    // Simple command matching (can be improved with fuzzy matching library)
    const matchCommand = useCallback((input, command) => {
        const commandLower = command.toLowerCase();
        
        // Exact match
        if (input === commandLower) return true;
        
        // Partial match
        if (input.includes(commandLower)) return true;
        
        // Check if command words are in input
        const commandWords = commandLower.split(' ');
        return commandWords.every(word => input.includes(word));
    }, []);

    useEffect(() => {
        if (!transcript || transcript === lastProcessedTranscript.current) {
            return;
        }

        lastProcessedTranscript.current = transcript;
        const lowerText = transcript.toLowerCase().trim();

        // Match voice command with registered commands
        for (const [commandKey, callback] of Object.entries(commands)) {
            if (matchCommand(lowerText, commandKey)) {
                callback();
                break;
            }
        }
    }, [transcript, commands, matchCommand]);

    return {
        isListening,
        transcript,
        error,
        startListening,
        stopListening,
    };
};

export default useVoiceCommands;
