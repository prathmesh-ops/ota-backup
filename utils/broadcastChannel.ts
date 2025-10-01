/**
 * Utility for cross-tab communication using BroadcastChannel API
 * This implementation sends specific sync messages between tabs
 * to coordinate state changes without causing infinite reload loops
 */

// Channel name
export const OTA_SYNC_CHANNEL = 'ota-sync-tab';

// Message types - more specific than just RELOAD_NEEDED
export enum MessageType {
  ACCOUNT_TYPE_CHANGED = 'ACCOUNT_TYPE_CHANGED',
  USER_LOGGED_OUT = 'USER_LOGGED_OUT',
  USER_LOGGED_IN = 'USER_LOGGED_IN',
}

// Create a broadcast channel
const createChannel = (): BroadcastChannel | null => {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) {
    return null;
  }

  try {
    return new BroadcastChannel(OTA_SYNC_CHANNEL);
  } catch (error) {
    console.error('Failed to create BroadcastChannel:', error);
    return null;
  }
};

// Generate or retrieve a unique ID for this tab session
const getTabId = (): string => {
  if (typeof window === 'undefined') return 'server';

  // Try to get existing tab ID from sessionStorage (specific to this tab)
  let tabId = sessionStorage.getItem('ota_tab_id');

  // If no tab ID exists, create a new one and store it
  if (!tabId) {
    tabId = Math.random().toString(36).substring(2, 15);
    sessionStorage.setItem('ota_tab_id', tabId);
  }

  return tabId;
};

// Get the tab ID (will be consistent across reloads)
const TAB_ID = getTabId();

// Send a sync message to other tabs with a specific message type
export const sendSyncMessage = (messageType: MessageType = MessageType.ACCOUNT_TYPE_CHANGED): void => {
  try {
    // Skip sending messages during email verification flow
    if (typeof window !== 'undefined' &&
        (window.location.pathname.includes('/auth/verify-email') ||
         window.location.pathname.includes('/auth/email-action'))) {
      return;
    }

    const channel = createChannel();
    if (channel) {
      // Send a message with our tab ID and specific message type
      const message = {
        type: messageType,
        senderTabId: TAB_ID,
        timestamp: Date.now()
      };

      channel.postMessage(message);

      // Close the channel after a small delay to ensure message is sent
      setTimeout(() => {
        channel.close();
      }, 100);
    }
  } catch (error) {
    // Handle error silently to avoid console logs
  }
};

// Listen for sync messages from other tabs
export const listenForSyncMessages = (callback: (messageType: MessageType) => void): (() => void) => {
  const channel = createChannel();

  if (!channel) {
    return () => {}; // Return empty cleanup function if channel creation failed
  }

  const handleMessage = (event: MessageEvent<any>) => {
    try {
      const message = event.data;

      // Validate message structure
      if (!message || typeof message !== 'object' || !message.type || !message.senderTabId) {
        return;
      }

      // Only process if the message came from a different tab
      if (message.senderTabId !== TAB_ID) {
        // Skip processing messages during email verification flow
        if (typeof window !== 'undefined' &&
            (window.location.pathname.includes('/auth/verify-email') ||
             window.location.pathname.includes('/auth/email-action'))) {
          return;
        }

        // Validate message type
        if (Object.values(MessageType).includes(message.type)) {
          // Call the callback with the message type
          callback(message.type);
        }
      }
    } catch (error) {
      // Handle error silently to avoid console logs
    }
  };

  channel.addEventListener('message', handleMessage);

  // Return a cleanup function
  return () => {
    channel.removeEventListener('message', handleMessage);
    channel.close();
  };
};
