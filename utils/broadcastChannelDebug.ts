/**
 * Debug utility for testing BroadcastChannel functionality
 * This file can be used temporarily to test if BroadcastChannel is working
 * across multiple tabs. Remove this file after testing.
 */

import { sendSyncMessage, listenForSyncMessages, MessageType } from './broadcastChannel';

// Debug function to test BroadcastChannel
export const testBroadcastChannel = () => {
  if (typeof window === 'undefined') {
    
    return;
  }

  
  
  // Set up listener
  const cleanup = listenForSyncMessages((messageType) => {
    
  });

  // Send test messages
  
  sendSyncMessage(MessageType.ACCOUNT_TYPE_CHANGED);
  
  setTimeout(() => {
    sendSyncMessage(MessageType.USER_LOGGED_IN);
  }, 1000);

  setTimeout(() => {
    sendSyncMessage(MessageType.USER_LOGGED_OUT);
  }, 2000);

  // Clean up after 5 seconds
  setTimeout(() => {
    cleanup();
    
  }, 5000);
};

// Function to manually trigger sync messages for testing
export const triggerTestMessage = (messageType: MessageType = MessageType.ACCOUNT_TYPE_CHANGED) => {
  
  sendSyncMessage(messageType);
};

// Add to window for easy testing in browser console
if (typeof window !== 'undefined') {
  (window as any).testBroadcastChannel = testBroadcastChannel;
  (window as any).triggerTestMessage = triggerTestMessage;
  (window as any).MessageType = MessageType;
}
