import { useState, useEffect } from 'react';
import { StorageUtils, DEFAULT_SETTINGS } from './utils/storage';
import type { AppSettings } from './utils/storage';

function App() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    StorageUtils.getSettings().then(setSettings);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    await StorageUtils.saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const fetchModels = async () => {
    setFetchingModels(true);
    setFetchError(null);
    setModels([]);

    try {
      if (settings.activeProvider === 'ollama') {
        const res = await fetch(`${settings.ollamaEndpoint}/api/tags`);
        if (!res.ok) throw new Error('Failed to fetch from Ollama');
        const data = await res.json();
        const detected = data.models?.map((m: any) => m.name) || [];
        setModels(detected);
        if (detected.length > 0 && !detected.includes(settings.activeModel)) {
          setSettings(prev => ({ ...prev, activeModel: detected[0] }));
        }
      } else if (settings.activeProvider === 'lmstudio') {
        const res = await fetch(`${settings.lmstudioEndpoint}/v1/models`);
        if (!res.ok) throw new Error('Failed to fetch from LM Studio');
        const data = await res.json();
        const detected = data.data?.map((m: any) => m.id) || [];
        setModels(detected);
        if (detected.length > 0 && !detected.includes(settings.activeModel)) {
          setSettings(prev => ({ ...prev, activeModel: detected[0] }));
        }
      }
    } catch (err: any) {
      setFetchError(err.message || 'Error fetching models');
    } finally {
      setFetchingModels(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-gray-50 dark:bg-gray-900 min-h-screen text-gray-900 dark:text-gray-100">
      <h1 className="text-3xl font-bold mb-6 text-blue-600 dark:text-blue-400">GPT Box Settings</h1>

      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">AI Provider</h2>
          <label className="block mb-2 text-sm font-medium">Active Provider</label>
          <select
            name="activeProvider"
            value={settings.activeProvider}
            onChange={handleChange}
            className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="openai">OpenAI</option>
            <option value="ollama">Ollama (Local)</option>
            <option value="lmstudio">LM Studio (Local)</option>
            <option value="claude">Claude</option>
          </select>
        </div>

        {settings.activeProvider === 'openai' && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">OpenAI Configuration</h2>
            <label className="block mb-2 text-sm font-medium">API Key</label>
            <input
              type="password"
              name="openaiKey"
              value={settings.openaiKey}
              onChange={handleChange}
              placeholder="sk-..."
              className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
            />
          </div>
        )}

        {(settings.activeProvider === 'ollama' || settings.activeProvider === 'lmstudio') && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Local AI Configuration</h2>
            <label className="block mb-2 text-sm font-medium">Endpoint URL</label>
            <input
              type="text"
              name={settings.activeProvider === 'ollama' ? 'ollamaEndpoint' : 'lmstudioEndpoint'}
              value={settings.activeProvider === 'ollama' ? settings.ollamaEndpoint : settings.lmstudioEndpoint}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600 mb-4"
            />

            <div className="mb-4">
              <label className="block mb-2 text-sm font-medium">Select Model</label>
              <div className="flex gap-2">
                <select
                  name="activeModel"
                  value={settings.activeModel}
                  onChange={handleChange}
                  className="flex-1 p-2 border border-gray-300 rounded dark:bg-gray-700 dark:border-gray-600"
                >
                  <option value="">{models.length > 0 ? "Select a model..." : "No models discovered yet..."}</option>
                  {models.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                  {settings.activeModel && !models.includes(settings.activeModel) && (
                    <option value={settings.activeModel}>{settings.activeModel} (Current)</option>
                  )}
                </select>
                <button
                  onClick={fetchModels}
                  disabled={fetchingModels}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600 transition disabled:opacity-50"
                  type="button"
                >
                  {fetchingModels ? 'Fetching...' : 'Discover Models'}
                </button>
              </div>
              {fetchError && <p className="text-red-500 text-sm mt-2">{fetchError}</p>}
            </div>
          </div>
        )}

        <button
          onClick={handleSave}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded transition"
        >
          {saved ? 'Saved!' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}

export default App;
