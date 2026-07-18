import React from 'react';
import { View, Text, TextInput, TextInputProps, StyleSheet } from 'react-native';
import ss from '../../constants/theme';
import C from '../../constants/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: any;
}

export const Input = React.forwardRef<TextInput, InputProps>(
  ({ label, error, containerStyle, style, ...props }, ref) => {
    return (
      <View style={containerStyle}>
        {label && <Text style={ss.label}>{label}</Text>}
        <TextInput
          ref={ref}
          style={[ss.input, error ? { borderColor: C.error } : {}, style]}
          placeholderTextColor={C.textMuted}
          {...props}
        />
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  errorText: {
    color: C.error,
    fontSize: 12,
    marginTop: 4,
  },
});

export default Input;
