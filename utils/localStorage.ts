/**
 * Utility functions for working with localStorage with cross-tab synchronization
 */

/**
 * Set an item in localStorage
 * @param key The localStorage key
 * @param value The value to store
 */
export function setLocalStorageItem(key: string, value: any): void {
  try {
    let stringValue: string;

    // Handle different types of values
    if (typeof value === 'string') {
      // If it's already a string, check if it's valid JSON
      try {
        // Try to parse it to see if it's valid JSON
        JSON.parse(value);
        // If it parses successfully, it's already a JSON string, so use it directly
        stringValue = value;
      } catch (parseError) {
        // If it's not valid JSON, stringify it to make it valid JSON
        stringValue = JSON.stringify(value);
      }
    } else {
      // For non-string values, stringify them
      stringValue = JSON.stringify(value);
    }

    // Set the new value in localStorage
    localStorage.setItem(key, stringValue);
  } catch (error) {
    console.error(`Error setting localStorage key "${key}":`, error);
  }
}

/**
 * Get an item from localStorage
 * @param key The localStorage key
 * @param defaultValue The default value to return if the key doesn't exist
 * @returns The stored value or defaultValue if not found
 */
export function getLocalStorageItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return defaultValue;

    try {
      // Try to parse as JSON
      return JSON.parse(item);
    } catch (parseError) {
      // If it's not valid JSON, return the raw string for string types
      // or the default value for other types
      if (typeof defaultValue === 'string') {
        return item as unknown as T;
      }
      console.warn(`Invalid JSON in localStorage key "${key}":`, parseError);
      return defaultValue;
    }
  } catch (error) {
    console.error(`Error reading localStorage key "${key}":`, error);
    return defaultValue;
  }
}

/**
 * Remove an item from localStorage
 * @param key The localStorage key to remove
 */
export function removeLocalStorageItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error(`Error removing localStorage key "${key}":`, error);
  }
}

/**
 * Clear all items from localStorage
 */
export function clearLocalStorage(): void {
  try {
    localStorage.clear();
  } catch (error) {
    console.error('Error clearing localStorage:', error);
  }
}

/**
 * Add a listener for localStorage changes from other tabs
 * @param key The localStorage key to listen for
 * @param callback The function to call when the key changes
 * @returns A function to remove the listener
 */
export function addLocalStorageListener(
  key: string,
  callback: (newValue: any, oldValue: any) => void
): () => void {
  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === key) {
      let newValue = null;
      let oldValue = null;

      // Safely parse newValue
      if (e.newValue) {
        try {
          newValue = JSON.parse(e.newValue);
        } catch (error) {
          console.warn(`Error parsing newValue for key "${key}":`, error);
          newValue = e.newValue; // Use the raw string if it's not valid JSON
        }
      }

      // Safely parse oldValue
      if (e.oldValue) {
        try {
          oldValue = JSON.parse(e.oldValue);
        } catch (error) {
          console.warn(`Error parsing oldValue for key "${key}":`, error);
          oldValue = e.oldValue; // Use the raw string if it's not valid JSON
        }
      }

      callback(newValue, oldValue);
    }
  };

  window.addEventListener('storage', handleStorageChange);

  // Return a function to remove the listener
  return () => {
    window.removeEventListener('storage', handleStorageChange);
  };
}
