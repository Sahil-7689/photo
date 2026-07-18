import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import C from '../../constants/colors';

interface EmptyStateProps {
  icon: string;
  message: string;
  sub: string;
  containerStyle?: any;
}

export function EmptyState({ icon, message, sub, containerStyle }: EmptyStateProps) {
  return (
    <View style={[styles.emptyContainer, containerStyle]}>
      <Text style={{ fontSize: 44, marginBottom: 12 }}>{icon}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
      <Text style={styles.emptySub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyMessage: {
    color: C.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySub: {
    color: C.textSub,
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});

export default EmptyState;
