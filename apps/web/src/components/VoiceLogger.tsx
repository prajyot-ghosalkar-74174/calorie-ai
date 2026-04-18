import { useState } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { track } from '../lib/analytics';

export function VoiceLogger() {
  const { isRecording, audioBlob, start, stop } = useVoiceRecorder();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleToggle = async () => {
    if (isRecording) {
      stop();
      setTimeout(() => processAudio(), 300);
    } else {
      setResult(null);
      track('voice_recording_started');
      await start();
    }
  };

  const processAudio = async () => {
    if (!audioBlob) return;
    setLoading(true);
    const startTime = Date.now();

    const formData = new FormData();
    formData.append('audio', audioBlob, 'meal.webm');

    try {
      const res = await fetch(`${import.meta.env.VITE_WORKER_URL}/transcribe`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setResult(data);
      track('meal_logged', {
        time_ms: Date.now() - startTime,
        items_count: data.items?.length,
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 p-8">
      <button
        onClick={handleToggle}
        className={`w-32 h-32 rounded-full flex items-center justify-center transition-all ${
          isRecording 
            ? 'bg-red-500 animate-pulse scale-110' 
            : 'bg-blue-500 hover:bg-blue-600'
        }`}
      >
        {loading ? (
          <Loader2 className="w-12 h-12 text-white animate-spin" />
        ) : isRecording ? (
          <MicOff className="w-12 h-12 text-white" />
        ) : (
          <Mic className="w-12 h-12 text-white" />
        )}
      </button>

      <p className="text-gray-600">
        {isRecording ? 'Listening...' : 'Tap to log your meal'}
      </p>

      {result && (
        <div className="w-full max-w-md p-4 bg-white rounded-xl shadow">
          <h3 className="font-semibold mb-2">Detected:</h3>
          <ul className="space-y-1">
            {result.items?.map((item: any, i: number) => (
              <li key={i} className="flex justify-between">
                <span>{item.name} ({item.quantity} {item.unit})</span>
                <span className="text-gray-600">{item.calories} cal</span>
              </li>
            ))}
          </ul>
          {result.follow_up && (
            <p className="mt-3 text-sm text-blue-600">💬 {result.follow_up}</p>
          )}
        </div>
      )}
    </div>
  );
}
