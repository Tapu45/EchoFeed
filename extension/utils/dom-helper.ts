/**
 * Utility functions for DOM manipulation and monitoring
 */

export interface MessageData {
    role: 'user' | 'assistant';
    content: string;
    timestamp: number;
}

export interface Conversation {
    id: string;
    title: string;
    platform: 'chatgpt' | 'claude' | 'gemini';
    messages: MessageData[];
    url: string;
    capturedAt: number;
}

/**
 * Creates a MutationObserver to watch for changes in the DOM
 */
export function createDOMObserver(
    targetNode: Node,
    config: MutationObserverInit,
    callback: MutationCallback
): MutationObserver {
    const observer = new MutationObserver(callback);
    observer.observe(targetNode, config);
    return observer;
}

/**
 * Extracts text content from an element, handling potential nulls
 */
export function extractTextContent(element: Element | null): string {
    if (!element) return '';
    return element.textContent?.trim() || '';
}

/**
 * Generates a unique ID for a conversation
 */
export function generateConversationId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
}

/**
 * Extracts the title from document or uses a fallback
 */
export function extractTitle(defaultPrefix: string = 'AI Conversation'): string {
    const title = document.title || '';
    if (title && !title.includes('Chat') && !title.includes('Conversation')) {
        return title.trim();
    }
    return `${defaultPrefix} - ${new Date().toLocaleString()}`;
}

/**
 * Creates a notification to show the user
 */
export function showNotification(message: string, duration: number = 3000): void {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 10px 20px;
    background-color: #4CAF50;
    color: white;
    border-radius: 4px;
    z-index: 9999;
    box-shadow: 0 2px 5px rgba(0,0,0,0.3);
  `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transition = 'opacity 0.5s ease';
        setTimeout(() => notification.remove(), 500);
    }, duration);
}