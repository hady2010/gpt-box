import { StorageUtils } from './utils/storage';

console.log('Background service worker initialized.');

chrome.runtime.onInstalled.addListener(() => {
    console.log('GPT Box Extension installed');

    chrome.contextMenus.create({
        id: "gpt-box-summarize",
        title: "Summarize with GPT Box",
        contexts: ["all"]
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "gpt-box-summarize" && tab?.id) {
        const text = info.selectionText;
        if (text) {
            // Send message to content script to open summarize dialog with text
            chrome.tabs.sendMessage(tab.id, {
                type: "OPEN_SUMMARIZE",
                payload: { text }
            });
        } else {
            // Send empty message to just open it
            chrome.tabs.sendMessage(tab.id, {
                type: "OPEN_SUMMARIZE",
                payload: { text: "Please help me summarize this page or answer my questions about it." }
            });
        }
    }
});

// Handle API requests from content scripts safely in the background
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message.type === 'CHAT_COMPLETION') {
        handleChatCompletion(message.payload)
            .then(response => sendResponse({ success: true, data: response }))
            .catch(error => sendResponse({ success: false, error: error.message }));
        return true; // Keep the message channel open for async response
    }
});

async function handleChatCompletion(payload: { messages: { role: string, content: string }[], prompt?: string }) {
    const settings = await StorageUtils.getSettings();

    const { messages } = payload;
    if (payload.prompt) {
        messages.push({ role: 'user', content: payload.prompt });
    }

    if (settings.activeProvider === 'openai') {
        return fetchOpenAI(messages, settings);
    } else if (settings.activeProvider === 'ollama') {
        return fetchOllama(messages, settings);
    } else if (settings.activeProvider === 'lmstudio') {
        return fetchLMStudio(messages, settings);
    } else {
        throw new Error(`Provider ${settings.activeProvider} not implemented yet`);
    }
}

async function fetchOpenAI(messages: any[], settings: any) {
    if (!settings.openaiKey) throw new Error('OpenAI API key is required');
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${settings.openaiKey}`
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages
        })
    });
    if (!res.ok) throw new Error('OpenAI API request failed');
    const data = await res.json();
    return data.choices[0].message.content;
}

async function fetchOllama(messages: any[], settings: any) {
    if (!settings.activeModel) throw new Error('Ollama model must be selected in options');
    const res = await fetch(`${settings.ollamaEndpoint}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: settings.activeModel,
            messages,
            stream: false
        })
    });
    if (!res.ok) throw new Error('Ollama API request failed');
    const data = await res.json();
    return data.message.content;
}

async function fetchLMStudio(messages: any[], settings: any) {
    if (!settings.activeModel) throw new Error('LM Studio model must be selected in options');
    const res = await fetch(`${settings.lmstudioEndpoint}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: settings.activeModel,
            messages,
            stream: false
        })
    });
    if (!res.ok) throw new Error('LM Studio API request failed');
    const data = await res.json();
    return data.choices[0].message.content;
}
