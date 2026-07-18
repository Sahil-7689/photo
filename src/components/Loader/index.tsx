import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import C from '../../constants/colors';

interface LoaderProps {
  size?: 'small' | 'large';
  color?: string;
  fullScreen?: boolean;
}

export function Loader({ size = 'large', color = C.primary, fullScreen = false }: LoaderProps) {
  return (
    <View style={[styles.container, fullScreen ? styles.fullScreen : {}]}>
      <ActivityIndicator size={size} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  fullScreen: {
    flex: 1,
    backgroundColor: C.bg,
  },
});

export default Loader;
