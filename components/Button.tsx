// components/Button.tsx
import React from 'react';

interface ButtonProps {
  type: 'button' | 'submit' | 'reset';
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean; 

}

const Button: React.FC<ButtonProps> = ({ type, children, className = '', onClick }) => {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`w-full 2xl:h-11 h-10 bg-primary-default text-white text-sm py-2 rounded-lg font-medium leading-5 hover:bg-primary-dark transition duration-300 ${className}`}
      disabled={type === 'submit' &&!children}
    >
      {children}
    </button>
  );
};

export default Button;