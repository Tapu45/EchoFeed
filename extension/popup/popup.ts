import { getRecentConversations } from '../utils/storage';
import { Conversation } from '../utils/dom-helper';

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
            } else if (url.includes('claude.ai')) {
                statusElement.textContent = 'Active: Capturing Claude conversation';
                statusElement.style.backgroundColor = '#d4edda';
            } else if (url.includes('gemini.google.com')) {
                statusElement.textContent = 'Active: Capturing Gemini conversation';
                statusElement.style.backgroundColor = '#d4edda';
            } else {
                statusElement.textContent = 'Inactive: Visit ChatGPT, Claude, or Gemini to capture conversations';
                statusElement.style.backgroundColor = '#f8d7da';
            }
        }

        // Load recent conversations
        await loadRecentConversations();

    } catch (error) {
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
        if (!conversationsListElement) return;

        try {
            const conversations = await getRecentConversations(5);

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

        } catch (error) {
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
    function createConversationItem(conversation: Conversation): HTMLElement {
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
    function escapeHTML(str: string): string {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }
});