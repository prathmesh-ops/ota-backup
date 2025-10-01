import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for synchronizing localStorage across multiple tabs
 * @param key The localStorage key to sync
 * @param initialValue The initial value if the key doesn't exist in localStorage
 * @returns [value, setValue] - The current value and a function to update it
 */
export function useLocalStorageSync<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  // Get stored value from localStorage or use initialValue
  const readValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [initialValue, key]);

  // State to store our value
  const [storedValue, setStoredValue] = useState<T>(readValue);

  // Return a wrapped version of useState's setter function that
  // persists the new value to localStorage and triggers the storage event
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      if (typeof window === 'undefined') {
        console.warn(
          `Tried setting localStorage key "${key}" even though environment is not a client`
        );
        return;
      }

      try {
        // Allow value to be a function so we have the same API as useState
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;
        
        // Save to state
        setStoredValue(valueToStore);
        
        // Save to localStorage
        window.localStorage.setItem(key, JSON.stringify(valueToStore));

        // Dispatch a custom event so other tabs can listen for changes
        window.dispatchEvent(new Event('local-storage-update'));
      } catch (error) {
        console.warn(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue]
  );

  // Listen for changes to this localStorage item in other tabs/windows
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          // When localStorage changes in another tab, update state
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          console.warn(`Error parsing localStorage value:`, error);
        }
      }
    };

    // Listen for the custom event in the current tab
    const handleCustomEvent = () => {
      setStoredValue(readValue());
    };

    // Add event listeners
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('local-storage-update', handleCustomEvent);

    // Clean up event listeners
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('local-storage-update', handleCustomEvent);
    };
  }, [key, readValue]);

  return [storedValue, setValue];
}

/**
 * Hook to sync any localStorage key changes across tabs
 * @param keys Array of localStorage keys to watch
 * @param callback Function to call when any of the keys change
 */
export function useLocalStorageListener(
  keys: string[],
  callback: (key: string, newValue: any) => void
): void {
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && keys.includes(e.key) && e.newValue !== null) {
        try {
          const newValue = JSON.parse(e.newValue);
          callback(e.key, newValue);
        } catch (error) {
          console.warn(`Error parsing localStorage value:`, error);
          callback(e.key, e.newValue);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [keys, callback]);
}
