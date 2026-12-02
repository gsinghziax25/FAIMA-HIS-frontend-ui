import React from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff } from 'lucide-react';
import { useT } from '@/lib/i18n/useT';

const VoiceCommandButton = ({ isListening, onStart, onStop, transcript, error }) => {
    const t = useT('shell');
    return (
        <div className="flex flex-col gap-2">
            <Button
                onClick={isListening ? onStop : onStart}
                variant={isListening ? 'destructive' : 'default'}
                className="flex items-center gap-2"
                title={t("voice.toggle")}
            >
                {isListening ? (
                    <>
                        <Mic className="w-4 h-4" />
                        {t("voice.stop")}
                    </>
                ) : (
                    <>
                        <MicOff className="w-4 h-4" />
                        {t("voice.start")}
                    </>
                )}
            </Button>

            {/* Display Transcript */}
            {transcript && (
                <div className="text-sm p-2 bg-blue-50 rounded border border-blue-200">
                    <p className="text-gray-700">
                        <strong>{t("voice.youSaid")}</strong> {transcript}
                    </p>
                </div>
            )}

            {/* Display Error */}
            {error && (
                <div className="text-sm p-2 bg-red-50 rounded border border-red-200">
                    <p className="text-red-700">
                        <strong>{t("voice.error")}</strong> {error}
                    </p>
                </div>
            )}

            {isListening && (
                <div className="text-sm text-center text-orange-600 animate-pulse">
                    🎤 {t("voice.listening")}
                </div>
            )}
        </div>
    );
};

export default VoiceCommandButton;
