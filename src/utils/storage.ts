export interface AppSettings {
    activeProvider: 'openai' | 'ollama' | 'lmstudio' | 'claude';
    openaiKey: string;
    claudeKey: string;
    ollamaEndpoint: string;
    lmstudioEndpoint: string;
    activeModel: string;
}

export const DEFAULT_SETTINGS: AppSettings = {
    activeProvider: 'openai',
    openaiKey: '',
    claudeKey: '',
    ollamaEndpoint: 'http://localhost:11434',
    lmstudioEndpoint: 'http://localhost:1234',
    activeModel: '',
};

export const StorageUtils = {
    async getSettings(): Promise<AppSettings> {
        const result = await chrome.storage.local.get('appSettings');
        return { ...DEFAULT_SETTINGS, ...(result.appSettings || {}) };
    },

    async saveSettings(settings: Partial<AppSettings>): Promise<void> {
        const current = await this.getSettings();
        const updated = { ...current, ...settings };
        await chrome.storage.local.set({ appSettings: updated });
    }
};
