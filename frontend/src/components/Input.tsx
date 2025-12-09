import React, { useId } from 'react';

interface InputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  error,
}) => {
  const inputId = useId();
  
  const getInputType = () => {
    if (secureTextEntry) return 'password';
    if (keyboardType === 'email-address') return 'email';
    if (keyboardType === 'numeric') return 'number';
    return 'text';
  };

  return (
    <div className="mb-5">
      <label htmlFor={inputId} className="block text-sm font-semibold mb-2.5 text-slate-700">{label}</label>
      <input
        id={inputId}
        type={getInputType()}
        value={value}
        onChange={(e) => onChangeText(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-3.5 border rounded-xl text-base bg-white transition-all duration-200 ${
          error 
            ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200' 
            : 'border-gray-300 focus:border-slate-500 focus:ring-2 focus:ring-slate-200'
        } focus:outline-none`}
      />
      {error && <p className="text-red-600 text-xs mt-1.5 font-medium">{error}</p>}
    </div>
  );
};
