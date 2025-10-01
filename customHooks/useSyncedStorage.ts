import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for using localStorage with cross-tab synchronization
 * @param key The localStorage key to sync
 * @param initialValue The initial value if the key doesn't exist in localStorage
 * @returns [value, setValue, removeValue] - The current value, a function to update it, and a function to remove it
 */
export function useSyncedStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void, () => void] {
  // Function to get the value from localStorage
  const getStoredValue = useCallback((): T => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = localStorage.getItem(key);
      if (!item) return initialValue;

      try {
        // Try to parse as JSON
        return JSON.parse(item);
      } catch (parseError) {
        // If it's not valid JSON, return the raw string for string types
        // or the default value for other types
        if (typeof initialValue === 'string') {
          return item as unknown as T;
        }
        console.warn(`Invalid JSON in localStorage key "${key}":`, parseError);
        return initialValue;
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  }, [key, initialValue]);

  // Get stored value from localStorage or use initialValue
  const [storedValue, setStoredValue] = useState<T>(getStoredValue);

  // Listen for changes to this localStorage item from other tabs
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key) {
        if (e.newValue === null) {
          setStoredValue(initialValue);
        } else {
          try {
            // Try to parse the new value
            const newValue = JSON.parse(e.newValue);
            setStoredValue(newValue);
          } catch (error) {
            // If it's not valid JSON, use the raw string for string types
            if (typeof initialValue === 'string') {
              setStoredValue(e.newValue as unknown as T);
            } else {
              console.warn(`Error parsing localStorage value for key "${key}":`, error);
              setStoredValue(initialValue);
            }
          }
        }
      }
    };

    // Add event listener for storage events from other tabs
    window.addEventListener('storage', handleStorageChange);

    // Clean up
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, initialValue]);

  // Update function that saves to localStorage and updates state
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;

      // Save to state
      setStoredValue(valueToStore);

      // Save to localStorage
      if (typeof valueToStore === 'string') {
        localStorage.setItem(key, valueToStore);
      } else {
        localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  // Remove function that removes from localStorage and updates state
  const removeValue = () => {
    try {
      // Reset to initial value
      setStoredValue(initialValue);

      // Remove from localStorage
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue, removeValue];
}

/**
 * Custom hook for using JSON objects in localStorage with cross-tab synchronization
 * @param key The localStorage key to sync
 * @param initialValue The initial value if the key doesn't exist in localStorage
 * @returns [value, setValue, removeValue] - The current value, a function to update it, and a function to remove it
 */
export function useSyncedStorageObject<T extends object>(
  key: string,
  initialValue: T
): [T, (value: Partial<T> | ((val: T) => T)) => void, () => void] {
  const [storedObject, setStoredObject, removeStoredObject] = useSyncedStorage<T>(key, initialValue);

  // Update function that merges with existing object
  const updateObject = (value: Partial<T> | ((val: T) => T)) => {
    if (value instanceof Function) {
      setStoredObject(value);
    } else {
      setStoredObject(prevValue => ({
        ...prevValue,
        ...value
      }));
    }
  };

  return [storedObject, updateObject, removeStoredObject];
}
