import { useState, useEffect } from 'react';

export default function SelectionTooltip({ onAction }: { onAction: (action: string, text: string) => void }) {
    const [position, setPosition] = useState<{ x: number, y: number } | null>(null);
    const [selectedText, setSelectedText] = useState('');

    useEffect(() => {
        const handleMouseUp = (e: MouseEvent) => {
            // Don't hide tooltip if clicking inside it
            const composedPath = e.composedPath() as HTMLElement[];
            if (composedPath.some(el => el.id === 'gpt-box-root' || el.tagName === 'SELECTION-TOOLTIP')) return;

            setTimeout(() => {
                const selection = window.getSelection();
                const text = selection?.toString()?.trim() || '';
                if (text && text.length > 5) {
                    setPosition({ x: e.pageX, y: e.pageY + 15 });
                    setSelectedText(text);
                } else {
                    setPosition(null);
                }
            }, 10);
        };

        document.addEventListener('mouseup', handleMouseUp);
        return () => document.removeEventListener('mouseup', handleMouseUp);
    }, []);

    if (!position) return null;

    const actions = [
        { id: 'Summarize', icon: '📝' },
        { id: 'Translate', icon: '🌍' },
        { id: 'Explain', icon: '💡' },
        { id: 'Polish', icon: '✨' }
    ];

    return (
        <div
            className="absolute bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-xl rounded-xl border border-gray-200/50 dark:border-gray-700/50 flex p-1.5 z-[999999] font-sans transition-all animate-in fade-in zoom-in-95"
            style={{ top: position.y, left: position.x }}
        >
            <div className="flex gap-1">
                {actions.map(action => (
                    <button
                        key={action.id}
                        onClick={() => { onAction(action.id, selectedText); setPosition(null); }}
                        className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-gray-700 dark:text-gray-200 cursor-pointer transition-colors"
                    >
                        <span>{action.icon}</span>
                        <span>{action.id}</span>
                    </button>
                ))}
            </div>
        </div>
    );
}
