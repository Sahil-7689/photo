import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import C from '../../constants/colors';

interface ProfileItemProps {
  label: string;
  value: string;
  emoji: string;
}

export function ProfileItem({ label, value, emoji }: ProfileItemProps) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.infoEmoji}>{emoji}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.infoLabel}>{label.toUpperCase()}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  infoCard: {
    backgroundColor: C.card,
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: C.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  infoEmoji: {
    fontSize: 18,
    width: 24,
    textAlign: 'center',
  },
  infoLabel: {
    color: C.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  infoValue: {
    color: C.text,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
  },
});

export default ProfileItem;
