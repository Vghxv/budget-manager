import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Platform,
  ScrollView,
} from 'react-native';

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
  const isIOS = Platform.OS === 'ios';
  const isWeb = Platform.OS === 'web';

  const handleColorSelect = (color: string) => {
    onColorChange(color);
    setModalVisible(false);
  };

  // Web: Show modal with color grid (similar to Android for consistency)
  if (isWeb) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity
          style={styles.webPickerField}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <View style={styles.colorPickerRow}>
            <View style={[styles.colorPreview, { backgroundColor: value }]}>
              <View style={styles.colorPreviewInner} />
            </View>
            <View style={styles.colorValueContainer}>
              <Text style={styles.webPickerValue}>{value.toUpperCase()}</Text>
            </View>
          </View>
        </TouchableOpacity>

        <Modal
          visible={isModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Select Color</Text>
              <ScrollView style={styles.colorGridContainer}>
                <View style={styles.colorGrid}>
                  {COLOR_PALETTE.map((color) => (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color },
                        value === color && styles.colorOptionSelected,
                      ]}
                      onPress={() => handleColorSelect(color)}
                      activeOpacity={0.7}
                    >
                      {value === color && (
                        <View style={styles.checkmark}>
                          <Text style={styles.checkmarkText}>✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // iOS: Show modal with color grid (visual colors)
  if (isIOS) {
    return (
      <View style={styles.container}>
        <Text style={styles.label}>{label}</Text>
        <TouchableOpacity
          style={styles.iosPickerField}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.7}
        >
          <View style={styles.colorPickerRow}>
            <View style={[styles.colorPreview, { backgroundColor: value }]}>
              <View style={styles.colorPreviewInner} />
            </View>
            <View style={styles.colorValueContainer}>
              <Text style={styles.iosPickerValue}>{value.toUpperCase()}</Text>
            </View>
          </View>
        </TouchableOpacity>

        <Modal
          visible={isModalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Select Color</Text>
              <ScrollView style={styles.colorGridContainer}>
                <View style={styles.colorGrid}>
                  {COLOR_PALETTE.map((color) => (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.colorOption,
                        { backgroundColor: color },
                        value === color && styles.colorOptionSelected,
                      ]}
                      onPress={() => handleColorSelect(color)}
                      activeOpacity={0.7}
                    >
                      {value === color && (
                        <View style={styles.checkmark}>
                          <Text style={styles.checkmarkText}>✓</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  }

  // Android: Show modal with color grid
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.androidPickerField}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.7}
      >
        <View style={styles.colorPickerRow}>
          <View style={[styles.colorPreview, { backgroundColor: value }]}>
            <View style={styles.colorPreviewInner} />
          </View>
          <Text style={styles.androidPickerValue}>{value.toUpperCase()}</Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Color</Text>
            <ScrollView style={styles.colorGridContainer}>
              <View style={styles.colorGrid}>
                {COLOR_PALETTE.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      value === color && styles.colorOptionSelected,
                    ]}
                    onPress={() => handleColorSelect(color)}
                    activeOpacity={0.7}
                  >
                    {value === color && (
                      <View style={styles.checkmark}>
                        <Text style={styles.checkmarkText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },
  colorPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorPreview: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#d1d5db',
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorPreviewInner: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: 'transparent',
  },
  colorValueContainer: {
    flex: 1,
  },
  colorValue: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  iosPickerField: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  iosPickerValue: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  androidPickerField: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  androidPickerValue: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  webPickerField: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
  },
  webPickerValue: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    maxWidth: 400,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  colorGridContainer: {
    maxHeight: 400,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    paddingHorizontal: 4,
  },
  colorOption: {
    width: 70,
    height: 70,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: '#d1d5db',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  colorOptionSelected: {
    borderColor: '#3b82f6',
    borderWidth: 3,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalButtons: {
    marginTop: 16,
    alignItems: 'center',
  },
  modalButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#3b82f6',
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

