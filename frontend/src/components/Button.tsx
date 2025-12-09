import React from 'react';

interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = 'primary',
}) => {
  const getVariantClasses = () => {
    if (disabled) return 'bg-gray-300 cursor-not-allowed text-gray-500';
    switch (variant) {
      case 'primary':
        return 'bg-slate-800 hover:bg-slate-900 text-white shadow-md hover:shadow-lg';
      case 'secondary':
        return 'bg-white hover:bg-gray-50 text-slate-900 border-2 border-slate-300 hover:border-slate-400';
      case 'danger':
        return 'bg-red-600 hover:bg-red-700 text-white shadow-md hover:shadow-lg';
      default:
        return 'bg-slate-800 hover:bg-slate-900 text-white shadow-md hover:shadow-lg';
    }
  };

  return (
    <button
      onClick={onPress}
      disabled={disabled || loading}
      className={`px-6 py-3.5 rounded-xl font-semibold text-base min-h-[48px] flex items-center justify-center transition-all duration-200 ${getVariantClasses()}`}
    >
      {loading ? (
        <svg
          className={`animate-spin h-5 w-5 ${
            variant === 'secondary' ? 'text-slate-900' : 'text-white'
          }`}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
      ) : (
        title
      )}
    </button>
  );
};
