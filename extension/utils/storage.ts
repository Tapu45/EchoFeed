import { Conversation } from './dom-helper';

/**
 * Saves a conversation to local storage
 */
export async function saveConversation(conversation: Conversation): Promise<void> {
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
    } catch (error) {
        console.error('Error saving conversation:', error);
        return Promise.reject(error);
    }
}

/**
 * Retrieves a conversation from storage by ID
 */
export async function getConversation(id: string): Promise<Conversation | null> {
    try {
        const data = await chrome.storage.local.get('conversations');
        const conversations = data.conversations || {};
        return conversations[id] || null;
    } catch (error) {
        console.error('Error retrieving conversation:', error);
        return null;
    }
}

/**
 * Gets all saved conversations
 */
export async function getAllConversations(): Promise<Conversation[]> {
    try {
        const data = await chrome.storage.local.get('conversations');
        const conversations = data.conversations || {};
        return Object.values(conversations);
    } catch (error) {
        console.error('Error retrieving all conversations:', error);
        return [];
    }
}

/**
 * Keeps track of most recent conversations for quick access
 */
async function updateRecentConversations(id: string): Promise<void> {
    try {
        const data = await chrome.storage.local.get('recentConversations');
        let recentConversations = data.recentConversations || [];

        // Remove if already exists
        recentConversations = recentConversations.filter((convId: string) => convId !== id);

        // Add to front of array
        recentConversations.unshift(id);

        // Keep only the 10 most recent
        recentConversations = recentConversations.slice(0, 10);

        await chrome.storage.local.set({ recentConversations });
    } catch (error) {
        console.error('Error updating recent conversations:', error);
    }
}

/**
 * Gets the most recent conversations
 */
export async function getRecentConversations(limit: number = 10): Promise<Conversation[]> {
    try {
        const data = await chrome.storage.local.get(['recentConversations', 'conversations']);
        const recentIds = data.recentConversations || [];
        const conversations = data.conversations || {};

        return recentIds
            .slice(0, limit)
            .map((id: string | number) => conversations[id])
            .filter((conv: any) => !!conv); // Filter out any that may have been deleted
    } catch (error) {
        console.error('Error retrieving recent conversations:', error);
        return [];
    }
}

/**
 * Deletes a conversation by ID
 */
export async function deleteConversation(id: string): Promise<void> {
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
        recentConversations = recentConversations.filter((convId: string) => convId !== id);
        await chrome.storage.local.set({ recentConversations });

        return Promise.resolve();
    } catch (error) {
        console.error('Error deleting conversation:', error);
        return Promise.reject(error);
    }
}