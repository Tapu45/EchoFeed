import {
    Conversation,
    MessageData,
    createDOMObserver,
    extractTextContent,
    generateConversationId,
    extractTitle,
    showNotification
} from '../utils/dom-helper';
import { saveConversation } from '../utils/storage';

// Add this at the top of the file to verify script is loading
console.log('EchoFeed: Content script loaded for ChatGPT', window.location.href);

class ChatGPTCapture {
    private conversation: Conversation;
    private observer: MutationObserver | null = null;
    private lastMessageCount: number = 0;
    private threadContainer: Element | null = null;
    private isCapturing: boolean = false;
    private processingTimeout: ReturnType<typeof setTimeout> | null = null;

    constructor() {
        // Initialize empty conversation
        this.conversation = {
            id: generateConversationId(),
            title: extractTitle('ChatGPT Conversation'),
            platform: 'chatgpt',
            messages: [],
            url: window.location.href,
            capturedAt: Date.now()
        };

        console.log('EchoFeed: Initialized conversation object', this.conversation.id);

        // Start the capture process
        this.init();
    }

    /**
     * Initialize the conversation capture
     */
    private init(): void {
        console.log('EchoFeed: Initializing ChatGPT capture');

        // Wait for the thread container to be available
        this.waitForThreadContainer();
    }

    /**
     * Wait for the thread container to be loaded in the DOM
     */
    private waitForThreadContainer(): void {
        console.log('EchoFeed: Looking for thread container');
        const checkInterval = setInterval(() => {
            // Use the correct selector for the thread container - this is where messages are
            this.threadContainer = document.querySelector('main div#thread');

            if (!this.threadContainer) {
                // Fallback to other selectors
                this.threadContainer = document.querySelector('main');
            }

            // Log whether we found the thread container
            console.log('EchoFeed: Thread container found?', !!this.threadContainer);

            if (this.threadContainer) {
                clearInterval(checkInterval);
                console.log('EchoFeed: Found ChatGPT thread container');
                this.startObserving();
            }
        }, 1000);

        // Don't wait forever
        setTimeout(() => {
            if (!this.threadContainer) {
                clearInterval(checkInterval);
                console.error('EchoFeed: Could not find ChatGPT thread container');
                this.debugDOMStructure();
            }
        }, 30000);
    }

    private startObserving(): void {
        if (!this.threadContainer) return;

        this.isCapturing = true;

        // First, capture the existing conversation
        this.captureMessages();

        // Add retry mechanism to check for messages after the UI has fully loaded
        let retryCount = 0;
        const messageCheckInterval = setInterval(() => {
            // Search the entire document for these elements, not just in threadContainer
            const messageArticles = document.querySelectorAll('[data-testid^="conversation-turn-"]');

            if (messageArticles && messageArticles.length > 0) {
                console.log('EchoFeed: Found messages on retry', messageArticles.length);
                clearInterval(messageCheckInterval);

                // Use these found elements directly rather than searching again
                this.processMessageElements(messageArticles);
            } else if (retryCount++ > 10) {
                console.log('EchoFeed: No messages found after 10 retries');
                clearInterval(messageCheckInterval);
            }
        }, 1000);

        // Then, observe for changes
        this.observer = createDOMObserver(
            this.threadContainer,
            { childList: true, subtree: true, characterData: true },
            this.handleDOMMutation.bind(this)
        );

        console.log('EchoFeed: Observing ChatGPT conversation');
    }

    /**
     * Handle DOM mutations
     */
    private handleDOMMutation(): void {
        // Debounce processing to avoid excessive captures during typing
        if (this.processingTimeout) {
            clearTimeout(this.processingTimeout);
        }

        this.processingTimeout = setTimeout(() => {
            console.log('EchoFeed: DOM changed, capturing messages');
            this.captureMessages();
        }, 1000);
    }

    /**
     * Capture all messages in the conversation
     */
    private captureMessages(): void {
        if (!this.isCapturing) {
            console.log('EchoFeed: Cannot capture - capturing status invalid');
            return;
        }

        try {
            console.log('EchoFeed: Attempting to capture messages');

            // Search the entire document, not just threadContainer
            const messageArticles = document.querySelectorAll('[data-testid^="conversation-turn-"]');
            console.log('EchoFeed: Found message articles:', messageArticles.length);

            if (messageArticles.length > 0) {
                this.processMessageElements(messageArticles);
            } else {
                // Fallback to other selectors if needed
                const messageContainers = document.querySelectorAll('[data-message-author-role]');
                console.log('EchoFeed: Found message containers with data-message-author-role:', messageContainers.length);

                if (messageContainers.length > 0) {
                    this.processMessageElements(messageContainers);
                } else {
                    // Try more alternative selectors
                    console.log('EchoFeed: No messages found with any selector. Debugging DOM structure...');
                    this.debugDOMStructure();
                }
            }

            // Update the title if needed
            this.updateConversationTitle();

        } catch (error) {
            console.error('EchoFeed: Error capturing ChatGPT messages', error);
        }
    }

    /**
     * Process message elements and extract data
     */
    private processMessageElements(elements: NodeListOf<Element>): void {
        console.log('EchoFeed: Processing', elements.length, 'message elements');
        const newMessages: MessageData[] = [];

        elements.forEach((element) => {
            // Find role
            let role: 'user' | 'assistant' = 'assistant';
            const authorDiv = element.querySelector('[data-message-author-role]');
            if (authorDiv && authorDiv.getAttribute('data-message-author-role') === 'user') {
                role = 'user';
            }

            // Extract content
            let content = '';
            const markdownDiv = element.querySelector('.markdown, .prose');
            if (markdownDiv) {
                content = extractTextContent(markdownDiv);
            } else if (authorDiv) {
                content = extractTextContent(authorDiv);
            } else {
                content = extractTextContent(element);
            }

            if (content) {
                newMessages.push({
                    role,
                    content,
                    timestamp: Date.now()
                });
            }
        });

        if (newMessages.length > 0) {
            this.conversation.messages = newMessages;
            this.lastMessageCount = newMessages.length;
            this.saveCurrentConversation();
        } else {
            console.log('EchoFeed: No new messages to save');
        }
    }

    /**
     * Update the conversation title from the page
     */
    private updateConversationTitle(): void {
        // Check for title in sidebar
        const sidebarTitle = document.querySelector('nav a.hover\\:bg-gray-800 div');
        if (sidebarTitle) {
            const title = extractTextContent(sidebarTitle);
            console.log('EchoFeed: Found sidebar title:', title);
            if (title && title !== 'New chat') {
                this.conversation.title = title;
            }
        } else {
            console.log('EchoFeed: No sidebar title found');
        }
    }

    /**
     * Save the current conversation to storage
     */
    private saveCurrentConversation(): void {
        if (this.conversation.messages.length > 0) {
            console.log('EchoFeed: Saving conversation with', this.conversation.messages.length, 'messages');

            saveConversation(this.conversation)
                .then(() => {
                    console.log('EchoFeed: Conversation saved successfully');
                    // First save, show notification
                    if (this.conversation.messages.length <= 3) {
                        showNotification('EchoFeed: Started capturing this conversation');
                    }
                })
                .catch(error => {
                    console.error('EchoFeed: Error saving conversation:', error);
                });
        }
    }

    /**
     * Stop capturing the conversation
     */
    public stopCapture(): void {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }

        this.isCapturing = false;
        console.log('EchoFeed: Stopped ChatGPT capture');
    }

    /**
     * Debug method to explore the DOM structure
     */
    public debugDOMStructure(): void {
        console.log('EchoFeed DEBUG: Analyzing DOM structure for message elements');

        // Log the main element
        const mainElement = document.querySelector('main');
        console.log('Main element found?', !!mainElement);

        // Try various selectors that might contain messages
        const selectors = [
            'main div.flex.flex-col.items-center',
            'main > div',
            '[data-testid^="conversation-turn-"]',
            '.group.w-full',
            '[data-message-author-role]',
            '[data-message-id]',
            '.markdown',
            '.prose'
        ];

        selectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            console.log(`Selector "${selector}" found ${elements.length} elements`);

            // If we found elements with this selector, log the first one
            if (elements.length > 0) {
                console.log(`First element for "${selector}":`, elements[0]);
            }
        });

        // Log the HTML structure of the main element if found
        if (mainElement) {
            console.log('Main element structure:', mainElement.innerHTML.substring(0, 500) + '...');
        }
    }
}

// Initialize the capture when the content script loads
const capture = new ChatGPTCapture();

// Debug DOM structure after a delay to ensure page is loaded
setTimeout(() => {
    console.log('EchoFeed: Running delayed DOM structure analysis');
    if (capture) {
        (capture as any).debugDOMStructure();
    }
}, 5000);

// Listen for navigation events
window.addEventListener('beforeunload', () => {
    if (capture) {
        capture.stopCapture();
    }
});

// For debugging storage
setTimeout(() => {
    console.log('EchoFeed: Checking storage for saved conversations');
    chrome.storage.local.get('conversations', result => {
        console.log('EchoFeed: Storage contains:', result);
        if (result.conversations) {
            const count = Object.keys(result.conversations).length;
            console.log(`EchoFeed: Found ${count} saved conversations`);
        } else {
            console.log('EchoFeed: No conversations found in storage');
        }
    });
}, 10000);