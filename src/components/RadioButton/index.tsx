import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ss from '../../constants/theme';
import C from '../../constants/colors';

interface RadioButtonProps {
  label?: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  error?: string;
}

export function RadioButton({ label, value, options, onChange, error }: RadioButtonProps) {
  return (
    <View>
      {label && <Text style={ss.label}>{label}</Text>}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt}
            onPress={() => onChange(opt)}
            style={[
              styles.segmentBtn,
              {
                backgroundColor: value === opt ? C.primary : C.surface,
                borderColor: value === opt ? C.primary : C.borderMed,
              },
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                { color: value === opt ? '#fff' : C.textSub },
              ]}
            >
              {opt}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  segmentBtn: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  errorText: {
    color: C.error,
    fontSize: 12,
    marginTop: 4,
  },
});

export default RadioButton;
