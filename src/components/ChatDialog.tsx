import { useState, useEffect } from 'react';

export default function ChatDialog({ initialPrompt, onClose }: { initialPrompt?: string, onClose: () => void }) {
    const [messages, setMessages] = useState<{ role: string, content: string }[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (initialPrompt) {
            handleSend(initialPrompt);
        }
    }, [initialPrompt]);

    const handleSend = (text: string) => {
        if (!text.trim()) return;
        const newMsgs = [...messages, { role: 'user', content: text }];
        setMessages(newMsgs);
        setInput('');
        setLoading(true);

        chrome.runtime.sendMessage(
            { type: 'CHAT_COMPLETION', payload: { messages: newMsgs } },
            (response) => {
                setLoading(false);
                if (response?.success) {
                    setMessages(prev => [...prev, { role: 'assistant', content: response.data }]);
                } else {
                    setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${response?.error}` }]);
                }
            }
        );
    };

    return (
        <div className="fixed bottom-4 right-4 w-[400px] bg-white dark:bg-gray-800 shadow-2xl rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col h-[600px] z-[999999] font-sans overflow-hidden transition-all text-gray-900 dark:text-gray-100 break-words">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                <h3 className="font-bold text-lg flex items-center gap-2">
                    <span className="bg-white/20 p-1.5 rounded-lg">🤖</span> GPT Box
                </h3>
                <button onClick={onClose} className="hover:bg-white/20 p-1.5 rounded-lg transition">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
                {messages.length === 0 && !loading && (
                    <div className="text-center text-gray-500 mt-10">
                        How can I help you today?
                    </div>
                )}
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-2xl p-3.5 shadow-sm ${m.role === 'user' ? 'bg-blue-600 text-white rounded-tr-sm' : 'bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-tl-sm'}`}>
                            <span className="whitespace-pre-wrap text-[15px] leading-relaxed block">{m.content}</span>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-tl-sm p-3.5 shadow-sm flex gap-1">
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                        </div>
                    </div>
                )}
            </div>
            <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2 relative">
                    <textarea
                        rows={1}
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSend(input);
                            }
                        }}
                        className="flex-1 p-3 pr-12 border border-gray-300 rounded-xl dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none min-h-[44px] text-[15px] shadow-sm"
                        placeholder="Message GPT Box..."
                    />
                    <button
                        onClick={() => handleSend(input)}
                        disabled={!input.trim() || loading}
                        className="absolute right-2 bottom-2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        ⇧
                    </button>
                </div>
            </div>
        </div>
    );
}
