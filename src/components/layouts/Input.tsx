// components/ui/Input.tsx
import React, { forwardRef, InputHTMLAttributes } from 'react';

// EXTEND ALL INPUT ATTRIBUTES
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  className?: string; // Optional: extend with className for styling
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', ...props }, ref) => {
    return (
      <input
        ref={ref}
        {...props} // Includes placeholder, value, onChange, etc.
        className={`border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
      />
    );
  }
);

Input.displayName = 'Input';

export default Input;

