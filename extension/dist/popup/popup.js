/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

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
/*!************************!*\
  !*** ./popup/popup.ts ***!
  \************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _utils_storage__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../utils/storage */ "./utils/storage.ts");

document.addEventListener('DOMContentLoaded', async () => {
    // Get status element
    const statusElement = document.getElementById('capture-status');
    const conversationsListElement = document.getElementById('conversations-list');
    // Check if we're on a supported page
    try {
        // Get active tab to check what page we're on
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        const currentTab = tabs[0];
        const url = currentTab.url || '';
        if (statusElement) {
            if (url.includes('chat.openai.com') || url.includes('chatgpt.com')) {
                statusElement.textContent = 'Active: Capturing ChatGPT conversation';
                statusElement.style.backgroundColor = '#d4edda';
            }
            else if (url.includes('claude.ai')) {
                statusElement.textContent = 'Active: Capturing Claude conversation';
                statusElement.style.backgroundColor = '#d4edda';
            }
            else if (url.includes('gemini.google.com')) {
                statusElement.textContent = 'Active: Capturing Gemini conversation';
                statusElement.style.backgroundColor = '#d4edda';
            }
            else {
                statusElement.textContent = 'Inactive: Visit ChatGPT, Claude, or Gemini to capture conversations';
                statusElement.style.backgroundColor = '#f8d7da';
            }
        }
        // Load recent conversations
        await loadRecentConversations();
    }
    catch (error) {
        console.error('Error in popup script:', error);
        if (statusElement) {
            statusElement.textContent = 'Error: Could not determine current page';
            statusElement.style.backgroundColor = '#f8d7da';
        }
    }
    // Set up click handler for view all button
    document.getElementById('view-all')?.addEventListener('click', () => {
        // For now, just open a new tab with the conversations list
        // Later this will open the web app
        chrome.tabs.create({ url: 'popup/conversations.html' });
    });
    /**
     * Load and display recent conversations
     */
    async function loadRecentConversations() {
        if (!conversationsListElement)
            return;
        try {
            const conversations = await (0,_utils_storage__WEBPACK_IMPORTED_MODULE_0__.getRecentConversations)(5);
            // Clear loading message
            conversationsListElement.innerHTML = '';
            if (conversations.length === 0) {
                conversationsListElement.innerHTML = `
          <div class="empty-state">
            No conversations captured yet.<br>
            Visit ChatGPT, Claude, or Gemini to get started.
          </div>
        `;
                return;
            }
            // Display each conversation
            conversations.forEach(conversation => {
                const item = createConversationItem(conversation);
                conversationsListElement.appendChild(item);
            });
        }
        catch (error) {
            console.error('Error loading conversations:', error);
            conversationsListElement.innerHTML = `
        <div class="empty-state">
          Error loading conversations.
        </div>
      `;
        }
    }
    /**
     * Create a conversation list item element
     */
    function createConversationItem(conversation) {
        const item = document.createElement('div');
        item.className = 'conversation-item';
        // Get date from timestamp
        const date = new Date(conversation.capturedAt);
        const formattedDate = date.toLocaleDateString();
        // Format message count
        const messageCount = conversation.messages.length;
        item.innerHTML = `
      <div class="conversation-title">${escapeHTML(conversation.title)}</div>
      <div class="conversation-meta">
        <span>${formattedDate} • ${messageCount} message${messageCount === 1 ? '' : 's'}</span>
        <span class="platform-tag ${conversation.platform}">${conversation.platform}</span>
      </div>
    `;
        // Add click handler to open this conversation
        item.addEventListener('click', () => {
            // For now, just log the conversation ID
            // Later this will open the conversation in the web app
            console.log('Opening conversation:', conversation.id);
            chrome.storage.local.set({ 'selectedConversation': conversation.id });
            chrome.tabs.create({ url: 'popup/conversation-viewer.html' });
        });
        return item;
    }
    /**
     * Simple HTML escaping for security
     */
    function escapeHTML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
});

})();

/******/ })()
;
//# sourceMappingURL=popup.js.map