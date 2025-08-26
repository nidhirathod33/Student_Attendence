import React from 'react';
import { motion } from 'framer-motion';

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  checked,
  onChange,
  label,
  size = 'md'
}) => {
  const sizes = {
    sm: { width: 'w-10', height: 'h-6', dot: 'w-4 h-4' },
    md: { width: 'w-12', height: 'h-7', dot: 'w-5 h-5' },
    lg: { width: 'w-14', height: 'h-8', dot: 'w-6 h-6' }
  };

  const currentSize = sizes[size];

  return (
    <div className="flex items-center space-x-2">
      {label && <span className="text-sm font-medium text-gray-700">{label}</span>}
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`
          ${currentSize.width} ${currentSize.height}
          relative inline-flex items-center
          rounded-full transition-colors duration-300 ease-in-out
          ${checked ? 'bg-green-500' : 'bg-red-500'}
          focus:outline-none focus:ring-4 focus:ring-opacity-30
          ${checked ? 'focus:ring-green-300' : 'focus:ring-red-300'}
        `}
      >
        <motion.span
          className={`
            ${currentSize.dot}
            inline-block rounded-full bg-white shadow-lg
            transform transition-transform duration-300 ease-in-out
          `}
          animate={{
            x: checked ? (size === 'sm' ? 16 : size === 'md' ? 20 : 24) : 2
          }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
};

export default ToggleSwitch;