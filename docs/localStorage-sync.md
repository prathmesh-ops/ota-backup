# LocalStorage and Route Synchronization Across Tabs

This document explains how localStorage and route synchronization works across multiple browser tabs in the OTA Frontend application.

## Overview

When a user opens the application in multiple tabs, changes to localStorage in one tab are automatically synchronized to all other tabs without requiring a page refresh. Additionally, route changes that should occur based on these localStorage changes (such as redirecting to the home page after logout) are also synchronized across tabs. This is achieved through a combination of:

1. The browser's built-in `storage` event
2. Custom event dispatching
3. React hooks for localStorage synchronization
4. Route synchronization hooks

## Implementation Details

### 1. Utility Functions

The `utils/localStorage.ts` file contains utility functions for working with localStorage:

- `setLocalStorageItem`: Sets an item in localStorage
- `getLocalStorageItem`: Gets an item from localStorage
- `removeLocalStorageItem`: Removes an item from localStorage
- `clearLocalStorage`: Clears all items from localStorage
- `addLocalStorageListener`: Adds a listener for localStorage changes from other tabs

### 2. Custom Hooks for localStorage

Several custom hooks are provided for easy integration with React components:

- `useLocalStorageSync`: A basic hook for synchronizing localStorage across tabs
- `useSyncedStorage`: A hook for using localStorage with cross-tab synchronization
- `useSyncedStorageObject`: A hook specifically for working with JSON objects in localStorage

### 3. Route Synchronization Hooks

Two hooks are provided for route synchronization across tabs:

- `useRouteSync`: A hook that listens for critical localStorage changes (like account type) and updates routes accordingly
- `useLogoutSync`: A hook that specifically handles logout events from other tabs

## Usage Examples

### Using the Utility Functions

```tsx
import {
  setLocalStorageItem,
  getLocalStorageItem,
  removeLocalStorageItem
} from '@/utils/localStorage';

// Get a value
const userData = getLocalStorageItem('userInfo', null);

// Set a value
setLocalStorageItem('userInfo', { name: 'John', email: 'john@example.com' });

// Remove a value
removeLocalStorageItem('userInfo');
```

### Using the Custom Hooks

```tsx
import { useSyncedStorage, useSyncedStorageObject } from '@/customHooks/useSyncedStorage';

function MyComponent() {
  // For simple values
  const [theme, setTheme, removeTheme] = useSyncedStorage('theme', 'light');

  // For objects
  const [userData, setUserData, removeUserData] = useSyncedStorageObject('userInfo', {
    name: '',
    email: ''
  });

  const updateUserName = (name) => {
    // This will only update the name property and preserve other properties
    setUserData({ name });
  };

  return <div>...</div>;
}
```

### Using the Route Synchronization Hooks

```tsx
import { useRouteSync, useLogoutSync } from '@/customHooks/useRouteSync';
import { signOut } from 'firebase/auth';
import { auth } from '@/firebaseConfig';

function MyApp() {
  // Use the route synchronization hook to handle localStorage changes across tabs
  useRouteSync();

  // Define a logout function
  const handleLogout = async () => {
    await signOut(auth);
    localStorage.removeItem('userInfo');
    localStorage.removeItem('account_type');
    // Other logout logic...
  };

  // Use the logout synchronization hook to detect logout events from other tabs
  useLogoutSync(handleLogout);

  return <div>...</div>;
}
```

## How Account Type Synchronization Works

The account type synchronization is handled through the following mechanisms:

1. The `setAccountType` function in `constants/utils/apiUtils.ts` updates the account type in localStorage and dispatches both a storage event and a custom 'account-type-changed' event.

```tsx
export const setAccountType = (type: string): void => {
  if (typeof window !== "undefined") {
    const oldValue = localStorage.getItem("account_type");
    localStorage.setItem("account_type", type);

    // Dispatch a storage event to notify other tabs
    window.dispatchEvent(new StorageEvent('storage', {
      key: 'account_type',
      newValue: type,
      oldValue: oldValue,
      storageArea: localStorage,
      url: window.location.href
    }));

    // Dispatch a custom event for components that are listening
    window.dispatchEvent(new Event('account-type-changed'));

    
  }
};
```

2. The `useRouteSync` hook in `customHooks/useRouteSync.ts` listens for these events and updates the routing accordingly.

3. Components that need to react to account type changes can listen for the 'account-type-changed' event or use the `getAccountType` function to get the current account type.

```tsx
import { useEffect, useState } from 'react';
import { ACCOUNT_TYPE, getAccountType } from '@/constants/utils/apiUtils';

function MyComponent() {
  const [accountType, setAccountType] = useState(getAccountType());

  useEffect(() => {
    // Function to handle account type changes
    const handleAccountTypeChange = () => {
      setAccountType(getAccountType());
    };

    // Listen for the custom event
    window.addEventListener('account-type-changed', handleAccountTypeChange);

    // Clean up
    return () => {
      window.removeEventListener('account-type-changed', handleAccountTypeChange);
    };
  }, []);

  // Render different UI based on account type
  return (
    <div>
      {accountType === ACCOUNT_TYPE.CREATOR ? (
        <div>Creator UI</div>
      ) : accountType === ACCOUNT_TYPE.WATCHER ? (
        <div>Watcher UI</div>
      ) : (
        <div>Default UI</div>
      )}
    </div>
  );
}
```

## Troubleshooting

If you encounter issues with localStorage synchronization:

1. Make sure you're using the provided utility functions and hooks, not direct localStorage access
2. Verify that the browser supports the `storage` event (all modern browsers do)
3. Check for any console errors or warnings related to localStorage access
4. If you see "Invalid JSON" warnings, check the data being stored in localStorage
5. Clear localStorage and reload the application if you suspect corrupted data

## How It Works

### localStorage Synchronization

1. When localStorage is modified in one tab, a `storage` event is dispatched
2. All other tabs listen for this event and update their state accordingly
3. The React components using the synchronized values re-render with the updated data

### Route Synchronization

1. The `useRouteSync` hook listens for changes to critical localStorage items like `account_type` and `userInfo`
2. When these items change in another tab, the hook evaluates the current route
3. If the current route is incompatible with the new state (e.g., a creator-only route when the account type is now "watcher"), the hook redirects to an appropriate route
4. The `useLogoutSync` hook specifically listens for logout events from other tabs and triggers the logout function in the current tab

This approach ensures that all tabs stay in sync without requiring manual refreshes, and routes are updated appropriately based on state changes.

## Handling Invalid JSON

The localStorage synchronization system includes robust error handling for invalid JSON:

1. When retrieving values from localStorage, the system attempts to parse them as JSON
2. If parsing fails (invalid JSON), the system:
   - Returns the raw string value for string types
   - Falls back to the default value for other types
   - Logs a warning to the console
3. When setting values in localStorage, the system:
   - Handles string values specially to avoid double-stringification
   - Safely stringifies non-string values
   - Catches and logs any errors that occur

This approach ensures that even if invalid data is encountered, the application will continue to function without crashing.
