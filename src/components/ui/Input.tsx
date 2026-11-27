'use client';

import React from 'react';

interface InputProps {
  type: string;
  value: string;
  onChange: React.ChangeEventHandler<HTMLInputElement>;
  label: string;
  name?: string;
  required?: boolean;
  className?: string; // extra styling for input
  labelClassName?: string; // 🎯 new prop for label styling
}

const Input: React.FC<InputProps> = ({
  label,
  value,
  onChange,
  type,
  name,
  required,
  className = '',
  labelClassName = '',
}) => {
  return (
    <div className="mb-4">
      <label
        htmlFor={name}
        className={`block text-sm font-semibold mb-1 ${labelClassName}`}
      >
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        id={name}
        name={name}
        required={required}
        className={`w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-white text-black placeholder-gray-500 ${className}`}
      />
    </div>
  );
};


export default Input;
