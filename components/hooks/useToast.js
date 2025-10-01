// src/components/hooks/useToast.js
import { useState, useCallback } from 'react';

const useToast = () => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message) => {
    setToasts((prevToasts) => [...prevToasts, message]);
  }, []);

  const removeToast = useCallback((index) => {
    setToasts((prevToasts) => prevToasts.filter((_, i) => i !== index));
  }, []);

  return {
    toasts,
    addToast,
    removeToast,
  };
};

export default useToast;
