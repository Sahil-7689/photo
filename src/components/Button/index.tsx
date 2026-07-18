import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import ss from '../../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'secondary';
  style?: any;
}

export function Button({ title, onPress, loading = false, disabled = false, variant = 'primary', style }: ButtonProps) {
  const isPrimary = variant === 'primary';
  const buttonStyle = isPrimary ? ss.primaryBtn : ss.secondaryBtn;
  const textStyle = isPrimary ? ss.primaryBtnText : ss.secondaryBtnText;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[buttonStyle, style, disabled || loading ? { opacity: 0.7 } : {}]}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text style={textStyle}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

export default Button;
