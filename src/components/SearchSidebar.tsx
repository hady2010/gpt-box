import { useState, useEffect } from 'react';

export default function SearchSidebar({ query }: { query: string }) {
    const [response, setResponse] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!query) return;

        chrome.runtime.sendMessage(
            {
                type: 'CHAT_COMPLETION',
                payload: {
                    messages: [{ role: 'user', content: `Please provide a concise answer to the search query: "${query}"` }]
                }
            },
            (res) => {
                setLoading(false);
                if (res?.success) {
                    setResponse(res.data);
                } else {
                    setError(res?.error || 'Unknown error');
                }
            }
        );
    }, [query]);

    return (
        <div className="w-full bg-white dark:bg-gray-800 shadow-xl rounded-xl border border-gray-200 dark:border-gray-700 p-4 mb-4 font-sans text-gray-900 dark:text-gray-100 overflow-hidden break-words">
            <div className="flex items-center gap-2 mb-3 border-b border-gray-100 dark:border-gray-700 pb-2">
                <span className="text-xl">🤖</span>
                <h3 className="font-bold text-[15px] bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    GPT Box Summary
                </h3>
            </div>

            <div className="text-[14px] leading-relaxed">
                {loading && (
                    <div className="flex gap-1 items-center text-gray-500">
                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></span>
                        <span className="ml-2">Analyzing search query...</span>
                    </div>
                )}
                {error && <div className="text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-800">Error: {error}</div>}
                {response && <div className="whitespace-pre-wrap">{response}</div>}
            </div>
        </div>
    );
}
