import React, { useState } from 'react';

interface ColorPickerProps {
  label: string;
  value: string;
  onColorChange: (color: string) => void;
}

// Predefined color palette
const COLOR_PALETTE = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#10b981', // green
  '#f59e0b', // amber
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#6366f1', // indigo
  '#14b8a6', // teal
  '#84cc16', // lime
  '#d946ef', // fuchsia
  '#22c55e', // emerald
  '#64748b', // slate
  '#a855f7', // violet
  '#eab308', // yellow
];

export const ColorPicker: React.FC<ColorPickerProps> = ({
  label,
  value,
  onColorChange,
}) => {
  const [isModalVisible, setModalVisible] = useState(false);

  const handleColorSelect = (color: string) => {
    onColorChange(color);
    setModalVisible(false);
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold mb-2 text-gray-700">{label}</label>
      <button
        type="button"
        onClick={() => setModalVisible(true)}
        className="w-full border border-gray-300 rounded-lg px-4 py-3.5 bg-white flex items-center"
      >
        <div className="flex items-center">
          <div
            className="w-12 h-12 rounded-lg border-2 border-gray-300 mr-3"
            style={{ backgroundColor: value }}
          />
          <span className="text-base font-medium text-gray-900">{value.toUpperCase()}</span>
        </div>
      </button>

      {isModalVisible && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6"
          onClick={() => setModalVisible(false)}
        >
          <div
            className="bg-white rounded-xl p-5 max-w-md w-full max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-gray-900 mb-4 text-center">Select Color</h2>
            <div className="overflow-y-auto max-h-96 mb-4">
              <div className="flex flex-wrap justify-start px-1">
                {COLOR_PALETTE.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleColorSelect(color)}
                    className={`w-16 h-16 rounded-xl border-3 m-3 flex items-center justify-center shadow-sm transition-all ${
                      value === color
                        ? 'border-blue-600 border-3'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    style={{ backgroundColor: color }}
                  >
                    {value === color && (
                      <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center">
                        <span className="text-blue-600 text-base font-bold">✓</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-center mt-4">
              <button
                type="button"
                onClick={() => setModalVisible(false)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold text-base hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

