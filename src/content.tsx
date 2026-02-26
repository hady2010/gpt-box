import { createRoot } from 'react-dom/client';
import { useState, useEffect } from 'react';
import ChatDialog from './components/ChatDialog';
import SelectionTooltip from './components/SelectionTooltip';
import SearchSidebar from './components/SearchSidebar';
// Use Vite's feature to import CSS as string
import styleText from './index.css?inline';

function ContentApp() {
    const [isOpen, setIsOpen] = useState(false);
    const [initialPrompt, setInitialPrompt] = useState('');

    useEffect(() => {
        // Listen for context menu 'Summarize' clicks from background script
        const messageListener = (message: any) => {
            if (message.type === 'OPEN_SUMMARIZE') {
                setInitialPrompt(`Please summarize the following text:\n\n${message.payload.text}`);
                setIsOpen(true);
            }
        };
        chrome.runtime.onMessage.addListener(messageListener);
        return () => chrome.runtime.onMessage.removeListener(messageListener);
    }, []);

    const handleTooltipAction = (action: string, text: string) => {
        let prompt = '';
        if (action === 'Summarize') prompt = `Please summarize the following text:\n\n${text}`;
        else if (action === 'Translate') prompt = `Please translate the following text into English (or your default local language if it is already English):\n\n${text}`;
        else if (action === 'Explain') prompt = `Please explain the following text or code in simple terms:\n\n${text}`;
        else if (action === 'Polish') prompt = `Please polish, rewrite, and improve the grammar/style of the following text:\n\n${text}`;

        setInitialPrompt(prompt);
        setIsOpen(true);
    };

    return (
        <>
            <style>{styleText}</style>

            {/* Floating Toggle Button */}
            {!isOpen && (
                <button
                    onClick={() => { setInitialPrompt(''); setIsOpen(true); }}
                    className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-full shadow-lg hover:shadow-2xl hover:scale-105 transition-all flex items-center justify-center z-[999998] text-white text-2xl group border-2 border-white/20"
                    title="Open GPT Box"
                >
                    <span className="group-hover:rotate-12 transition-transform">🤖</span>
                </button>
            )}

            {/* Primary Chat Dialog */}
            {isOpen && (
                <ChatDialog
                    initialPrompt={initialPrompt}
                    onClose={() => setIsOpen(false)}
                />
            )}

            {/* Text Selection Hover Tooltip */}
            <SelectionTooltip onAction={handleTooltipAction} />
        </>
    );
}

// -------------------------------------------------------------
// Injected App Mounting logic
// -------------------------------------------------------------
console.log('GPT Box content script injected');

const container = document.createElement('div');
container.id = 'gpt-box-root';

// Function to inject sidebar container into search engines
const injectSidebarRoot = () => {
    const url = new URL(window.location.href);
    let sidebarContainer = null;

    if (url.hostname.includes('google.com')) {
        const rhs = document.getElementById('rhs');
        const center = document.getElementById('center_col');
        if (rhs) {
            sidebarContainer = document.createElement('div');
            rhs.prepend(sidebarContainer);
        } else if (center) {
            // If no right-hand sidebar yet, inject above main results
            sidebarContainer = document.createElement('div');
            sidebarContainer.style.marginBottom = '20px';
            center.prepend(sidebarContainer);
        }
    } else if (url.hostname.includes('bing.com')) {
        const b_context = document.getElementById('b_context');
        if (b_context) {
            sidebarContainer = document.createElement('div');
            b_context.prepend(sidebarContainer);
        }
    }
    return sidebarContainer;
};

// If we are on a search engine, we want to mount the main root and also the sidebar root
// We will mount a single app, but the sidebar might be far from the main container in the DOM if we don't use absolute positioning.
// Since we use Portals or render twice, we can just render the SearchSidebar in a separate portal OR just absolute position it if possible.
// Wait, rendering it inside the same shadow DOM as the floating button is hard to pin to the #rhs element.
// To keep styling clean and isolated, we will create a *second* shadow dom specifically for the sidebar if on a search page.

// 1. Mount Floating Root (always injected to body)
document.documentElement.appendChild(container);
const shadowRoot = container.attachShadow({ mode: 'open' });
const shadowWrapper = document.createElement('div');
shadowWrapper.id = 'gpt-box-shadow-wrapper';
shadowRoot.appendChild(shadowWrapper);
const root = createRoot(shadowWrapper);
root.render(<ContentApp />);

// 2. Mount Sidebar Root (if on search engine)
const sidebarContainer = injectSidebarRoot();
if (sidebarContainer) {
    const sidebarShadow = sidebarContainer.attachShadow({ mode: 'open' });
    const sidebarWrapper = document.createElement('div');
    sidebarWrapper.style.width = '100%';
    sidebarShadow.appendChild(sidebarWrapper);

    const sidebarRoot = createRoot(sidebarWrapper);
    const url = new URL(window.location.href);
    const q = url.searchParams.get('q');
    if (q) {
        sidebarRoot.render(
            <>
                <style>{styleText}</style>
                <SearchSidebar query={q} />
            </>
        );
    }
}
