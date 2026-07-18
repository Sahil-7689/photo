import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps, TouchableOpacity, StyleSheet } from 'react-native';
import ss from '../../constants/theme';
import C from '../../constants/colors';
import Icons from '../../assets/icons';

interface PasswordInputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: any;
}

export const PasswordInput = React.forwardRef<TextInput, PasswordInputProps>(
  ({ label, error, containerStyle, style, ...props }, ref) => {
    const [showPw, setShowPw] = useState(false);

    return (
      <View style={[styles.container, containerStyle]}>
        {label && <Text style={ss.label}>{label}</Text>}
        <View style={styles.inputWrapper}>
          <TextInput
            ref={ref}
            style={[
              ss.input,
              error ? { borderColor: C.error } : {},
              styles.passwordInput,
              style,
            ]}
            placeholderTextColor={C.textMuted}
            secureTextEntry={!showPw}
            autoCapitalize="none"
            {...props}
          />
          <TouchableOpacity
            onPress={() => setShowPw((prev) => !prev)}
            style={styles.eyeBtn}
            activeOpacity={0.7}
          >
            {Icons.eye(showPw)}
          </TouchableOpacity>
        </View>
        {error && <Text style={styles.errorText}>{error}</Text>}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  inputWrapper: {
    position: 'relative',
    width: '100%',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeBtn: {
    position: 'absolute',
    right: 14,
    top: 14, // Aligns perfectly with paddingVertical: 14 of ss.input
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: C.error,
    fontSize: 12,
    marginTop: 4,
  },
});

export default PasswordInput;
