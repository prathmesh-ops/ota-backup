import React from 'react';
import PropTypes from 'prop-types';
import { ACCOUNT_TYPE } from '@/constants/utils/apiUtils';

// Define the prop types using a TypeScript interface
interface SwitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  accountType: string;
  isLoading?: boolean;
}

const SwitchModal: React.FC<SwitchModalProps> = ({ isOpen, onClose, onConfirm, accountType, isLoading = false }) => {
  if (!isOpen) return null;

  const getModalContent = () => {
    if (accountType === ACCOUNT_TYPE?.WATCHER) {
      return {
        title: "Switching to Creator Mode?",
        message: "You're moving to Creator Mode to share and manage content. You can switch back anytime from the top menu.",
        confirmButton: "Switch to Video Creator",
      };
    } else {
      return {
        title: "Switching to Watcher Mode?",
        message: "You're moving to Watcher Mode to explore and enjoy content. Return to Creator Mode anytime from the top menu.",
        confirmButton: "Switch to Video Watcher",
      };
    }
  };

  const { title, message, confirmButton } = getModalContent();

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="absolute inset-0 bg-gray-800 opacity-75"></div>
      <div className="bg-white p-6 rounded-lg z-10 w-[525px]">
        <h2 className="text-[18px] font-medium mb-1 text-[#111827]">{title}</h2>
        <p className="mb-6 text-[14px] text-[#6B7280]">{message}</p>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            disabled={isLoading}
            className={`px-4 py-2 mr-2 text-sm font-medium rounded-lg border border-gray-300 ${
              isLoading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`px-4 py-2 text-sm font-medium text-white bg-primary-default rounded-lg hover:bg-red-700 ${
              isLoading ? 'opacity-70 cursor-not-allowed' : ''
            }`}
          >
            {isLoading ? (
              <div className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Switching...
              </div>
            ) : (
              confirmButton
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// Define PropTypes for compatibility with PropTypes library
SwitchModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  accountType: PropTypes.string.isRequired,
  isLoading: PropTypes.bool,
};

export default SwitchModal;
