import React from 'react';
import { Mic, MicOff } from 'lucide-react';

const VoiceCommandButtonCompact = ({ isListening, onStart, onStop, transcript, error }) => {
    return (
        <div className="relative group">
            {/* Mic Button */}
            <button
                onClick={isListening ? onStop : onStart}
                className={`p-2 rounded-full inline-flex items-center justify-center transition-all ${
                    isListening
                        ? 'bg-red-100 hover:bg-red-200'
                        : 'bg-gray-200 hover:bg-gray-300'
                }`}
                title={isListening ? 'Stop listening' : 'Start voice command'}
            >
                {isListening ? (
                    <Mic className="w-5 h-5 text-red-600" />
                ) : (
                    <MicOff className="w-5 h-5 text-gray-700" />
                )}
            </button>

            {/* Tooltip on hover */}
            {isListening && (
                <div className="absolute right-0 mt-2 px-3 py-1 bg-red-600 text-white text-xs rounded whitespace-nowrap z-50 animate-pulse">
                    🎤 Listening...
                </div>
            )}

            {/* Error tooltip */}
            {error && (
                <div className="absolute right-0 mt-2 px-3 py-1 bg-red-600 text-white text-xs rounded whitespace-nowrap z-50 max-w-xs">
                    {error}
                </div>
            )}
        </div>
    );
};

export default VoiceCommandButtonCompact;
