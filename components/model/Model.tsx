// components/Modal.js
import React, { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children }) => {  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 i  flex items-center justify-center bg-black bg-opacity-70 w-full h-full !z-50 overflow-y-auto  ">
      <div className='max-w-7xl w-full my-5'>
    
        {children}
        </div>
      </div>
  );
};

export default Modal;
