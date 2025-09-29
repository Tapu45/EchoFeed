/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./utils/dom-helper.ts":
/*!*****************************!*\
  !*** ./utils/dom-helper.ts ***!
  \*****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   createDOMObserver: () => (/* binding */ createDOMObserver),
/* harmony export */   extractTextContent: () => (/* binding */ extractTextContent),
/* harmony export */   extractTitle: () => (/* binding */ extractTitle),
/* harmony export */   generateConversationId: () => (/* binding */ generateConversationId),
/* harmony export */   showNotification: () => (/* binding */ showNotification)
/* harmony export */ });
/**
 * Utility functions for DOM manipulation and monitoring
 */
/**
 * Creates a MutationObserver to watch for changes in the DOM
 */
function createDOMObserver(targetNode, config, callback) {
    const observer = new MutationObserver(callback);
    observer.observe(targetNode, config);
    return observer;
}
/**
 * Extracts text content from an element, handling potential nulls
 */
function extractTextContent(element) {
    if (!element)
        return '';
    return element.textContent?.trim() || '';
}
/**
 * Generates a unique ID for a conversation
 */
function generateConversationId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
}
/**
 * Extracts the title from document or uses a fallback
 */
function extractTitle(defaultPrefix = 'AI Conversation') {
    const title = document.title || '';
    if (title && !title.includes('Chat') && !title.includes('Conversation')) {
        return title.trim();
    }
    return `${defaultPrefix} - ${new Date().toLocaleString()}`;
}
/**
 * Creates a notification to show the user
 */
function showNotification(message, duration = 3000) {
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


/***/ }),

/***/ "./utils/storage.ts":
/*!**************************!*\
  !*** ./utils/storage.ts ***!
  \**************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   deleteConversation: () => (/* binding */ deleteConversation),
/* harmony export */   getAllConversations: () => (/* binding */ getAllConversations),
/* harmony export */   getConversation: () => (/* binding */ getConversation),
/* harmony export */   getRecentConversations: () => (/* binding */ getRecentConversations),
/* harmony export */   saveConversation: () => (/* binding */ saveConversation)
/* harmony export */ });
/**
 * Saves a conversation to local storage
 */
async function saveConversation(conversation) {
    try {
        const { id } = conversation;
        // First, get existing conversations
        const existingData = await chrome.storage.local.get('conversations');
        const conversations = existingData.conversations || {};
        // Add or update this conversation
        conversations[id] = conversation;
        // Save back to storage
        await chrome.storage.local.set({ conversations });
        console.log(`Saved conversation: ${id}`);
        // Also track in recent conversations list for quick access
        await updateRecentConversations(id);
        return Promise.resolve();
    }
    catch (error) {
        console.error('Error saving conversation:', error);
        return Promise.reject(error);
    }
}
/**
 * Retrieves a conversation from storage by ID
 */
async function getConversation(id) {
    try {
        const data = await chrome.storage.local.get('conversations');
        const conversations = data.conversations || {};
        return conversations[id] || null;
    }
    catch (error) {
        console.error('Error retrieving conversation:', error);
        return null;
    }
}
/**
 * Gets all saved conversations
 */
async function getAllConversations() {
    try {
        const data = await chrome.storage.local.get('conversations');
        const conversations = data.conversations || {};
        return Object.values(conversations);
    }
    catch (error) {
        console.error('Error retrieving all conversations:', error);
        return [];
    }
}
/**
 * Keeps track of most recent conversations for quick access
 */
async function updateRecentConversations(id) {
    try {
        const data = await chrome.storage.local.get('recentConversations');
        let recentConversations = data.recentConversations || [];
        // Remove if already exists
        recentConversations = recentConversations.filter((convId) => convId !== id);
        // Add to front of array
        recentConversations.unshift(id);
        // Keep only the 10 most recent
        recentConversations = recentConversations.slice(0, 10);
        await chrome.storage.local.set({ recentConversations });
    }
    catch (error) {
        console.error('Error updating recent conversations:', error);
    }
}
/**
 * Gets the most recent conversations
 */
async function getRecentConversations(limit = 10) {
    try {
        const data = await chrome.storage.local.get(['recentConversations', 'conversations']);
        const recentIds = data.recentConversations || [];
        const conversations = data.conversations || {};
        return recentIds
            .slice(0, limit)
            .map((id) => conversations[id])
            .filter((conv) => !!conv); // Filter out any that may have been deleted
    }
    catch (error) {
        console.error('Error retrieving recent conversations:', error);
        return [];
    }
}
/**
 * Deletes a conversation by ID
 */
async function deleteConversation(id) {
    try {
        // Get existing data
        const data = await chrome.storage.local.get(['conversations', 'recentConversations']);
        const conversations = data.conversations || {};
        let recentConversations = data.recentConversations || [];
        // Delete from main storage
        if (conversations[id]) {
            delete conversations[id];
            await chrome.storage.local.set({ conversations });
        }
        // Remove from recents
        recentConversations = recentConversations.filter((convId) => convId !== id);
        await chrome.storage.local.set({ recentConversations });
        return Promise.resolve();
    }
    catch (error) {
        console.error('Error deleting conversation:', error);
        return Promise.reject(error);
    }
}


/***/ })

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!************************************!*\
  !*** ./content-scripts/chatgpt.ts ***!
  \************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _utils_dom_helper__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../utils/dom-helper */ "./utils/dom-helper.ts");
/* harmony import */ var _utils_storage__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../utils/storage */ "./utils/storage.ts");


// Add this at the top of the file to verify script is loading
console.log('EchoFeed: Content script loaded for ChatGPT', window.location.href);
class ChatGPTCapture {
    constructor() {
        this.observer = null;
        this.lastMessageCount = 0;
        this.threadContainer = null;
        this.isCapturing = false;
        this.processingTimeout = null;
        // Initialize empty conversation
        this.conversation = {
            id: (0,_utils_dom_helper__WEBPACK_IMPORTED_MODULE_0__.generateConversationId)(),
            title: (0,_utils_dom_helper__WEBPACK_IMPORTED_MODULE_0__.extractTitle)('ChatGPT Conversation'),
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
    init() {
        console.log('EchoFeed: Initializing ChatGPT capture');
        // Wait for the thread container to be available
        this.waitForThreadContainer();
    }
    /**
     * Wait for the thread container to be loaded in the DOM
     */
    waitForThreadContainer() {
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
    startObserving() {
        if (!this.threadContainer)
            return;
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
            }
            else if (retryCount++ > 10) {
                console.log('EchoFeed: No messages found after 10 retries');
                clearInterval(messageCheckInterval);
            }
        }, 1000);
        // Then, observe for changes
        this.observer = (0,_utils_dom_helper__WEBPACK_IMPORTED_MODULE_0__.createDOMObserver)(this.threadContainer, { childList: true, subtree: true, characterData: true }, this.handleDOMMutation.bind(this));
        console.log('EchoFeed: Observing ChatGPT conversation');
    }
    /**
     * Handle DOM mutations
     */
    handleDOMMutation() {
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
    captureMessages() {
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
            }
            else {
                // Fallback to other selectors if needed
                const messageContainers = document.querySelectorAll('[data-message-author-role]');
                console.log('EchoFeed: Found message containers with data-message-author-role:', messageContainers.length);
                if (messageContainers.length > 0) {
                    this.processMessageElements(messageContainers);
                }
                else {
                    // Try more alternative selectors
                    console.log('EchoFeed: No messages found with any selector. Debugging DOM structure...');
                    this.debugDOMStructure();
                }
            }
            // Update the title if needed
            this.updateConversationTitle();
        }
        catch (error) {
            console.error('EchoFeed: Error capturing ChatGPT messages', error);
        }
    }
    /**
     * Process message elements and extract data
     */
    processMessageElements(elements) {
        console.log('EchoFeed: Processing', elements.length, 'message elements');
        const newMessages = [];
        elements.forEach((element) => {
            // Find role
            let role = 'assistant';
            const authorDiv = element.querySelector('[data-message-author-role]');
            if (authorDiv && authorDiv.getAttribute('data-message-author-role') === 'user') {
                role = 'user';
            }
            // Extract content
            let content = '';
            const markdownDiv = element.querySelector('.markdown, .prose');
            if (markdownDiv) {
                content = (0,_utils_dom_helper__WEBPACK_IMPORTED_MODULE_0__.extractTextContent)(markdownDiv);
            }
            else if (authorDiv) {
                content = (0,_utils_dom_helper__WEBPACK_IMPORTED_MODULE_0__.extractTextContent)(authorDiv);
            }
            else {
                content = (0,_utils_dom_helper__WEBPACK_IMPORTED_MODULE_0__.extractTextContent)(element);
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
        }
        else {
            console.log('EchoFeed: No new messages to save');
        }
    }
    /**
     * Update the conversation title from the page
     */
    updateConversationTitle() {
        // Check for title in sidebar
        const sidebarTitle = document.querySelector('nav a.hover\\:bg-gray-800 div');
        if (sidebarTitle) {
            const title = (0,_utils_dom_helper__WEBPACK_IMPORTED_MODULE_0__.extractTextContent)(sidebarTitle);
            console.log('EchoFeed: Found sidebar title:', title);
            if (title && title !== 'New chat') {
                this.conversation.title = title;
            }
        }
        else {
            console.log('EchoFeed: No sidebar title found');
        }
    }
    /**
     * Save the current conversation to storage
     */
    saveCurrentConversation() {
        if (this.conversation.messages.length > 0) {
            console.log('EchoFeed: Saving conversation with', this.conversation.messages.length, 'messages');
            (0,_utils_storage__WEBPACK_IMPORTED_MODULE_1__.saveConversation)(this.conversation)
                .then(() => {
                console.log('EchoFeed: Conversation saved successfully');
                // First save, show notification
                if (this.conversation.messages.length <= 3) {
                    (0,_utils_dom_helper__WEBPACK_IMPORTED_MODULE_0__.showNotification)('EchoFeed: Started capturing this conversation');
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
    stopCapture() {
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
    debugDOMStructure() {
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
        capture.debugDOMStructure();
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
        }
        else {
            console.log('EchoFeed: No conversations found in storage');
        }
    });
}, 10000);

})();

/******/ })()
;
//# sourceMappingURL=chatgpt.js.map