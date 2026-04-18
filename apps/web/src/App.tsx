import { useEffect } from 'react';
import { VoiceLogger } from './components/VoiceLogger';
import { initAnalytics } from './lib/analytics';

function App() {
  useEffect(() => {
    // Only init analytics if key is configured
    if (import.meta.env.VITE_POSTHOG_KEY) {
      initAnalytics();
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <header className="p-6">
        <h1 className="text-3xl font-bold text-gray-800">🍽️ Calorie AI</h1>
        <p className="text-gray-600">Talk. Track. Transform.</p>
      </header>
      <main className="flex justify-center items-center py-12">
        <VoiceLogger />
      </main>
    </div>
  );
}

export default App;
