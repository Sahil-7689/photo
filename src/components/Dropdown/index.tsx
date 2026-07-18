import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icons from '../../assets/icons';
import ss from '../../constants/theme';
import C from '../../constants/colors';

interface DropdownProps {
  label?: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  error?: string;
}

export function Dropdown({ label, value, options, onChange, error }: DropdownProps) {
  const [open, setOpen] = useState(false);

  return (
    <View style={{ zIndex: open ? 100 : 1 }}>
      {label && <Text style={ss.label}>{label}</Text>}
      <TouchableOpacity
        style={[ss.input, styles.dropdownBtn, error ? { borderColor: C.error } : {}]}
        onPress={() => setOpen(!open)}
      >
        <Text style={{ color: C.text }}>{value}</Text>
        <View style={{ transform: open ? [{ rotate: '180deg' }] : [{ rotate: '0deg' }] }}>
          {Icons.chevronDown()}
        </View>
      </TouchableOpacity>

      {open && (
        <View style={styles.dropdownMenu}>
          {options.map((opt) => (
            <TouchableOpacity
              key={opt}
              onPress={() => {
                onChange(opt);
                setOpen(false);
              }}
              style={[
                styles.dropdownItem,
                { backgroundColor: value === opt ? C.primary + '20' : 'transparent' },
              ]}
            >
              <Text style={{ color: value === opt ? C.primaryLight : C.text, fontWeight: value === opt ? '700' : '400' }}>
                {opt}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  dropdownBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownMenu: {
    position: 'absolute',
    top: 76,
    left: 0,
    right: 0,
    backgroundColor: C.cardElev,
    borderColor: C.borderMed,
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.6,
    shadowRadius: 48,
    elevation: 10,
  },
  dropdownItem: {
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  errorText: {
    color: C.error,
    fontSize: 12,
    marginTop: 4,
  },
});

export default Dropdown;
