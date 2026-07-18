import React from 'react';
import { View, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Icons from '../../assets/icons';
import C from '../../constants/colors';

interface AvatarProps {
  uri: string;
  size?: number;
  borderWidth?: number;
  borderColor?: string;
  onEditPress?: () => void;
  showEditBtn?: boolean;
}

export function Avatar({
  uri,
  size = 90,
  borderWidth = 3,
  borderColor = C.primary,
  onEditPress,
  showEditBtn = false,
}: AvatarProps) {
  const containerSize = size;
  const imageSize = size - borderWidth * 2;

  return (
    <View style={{ position: 'relative' }}>
      <View
        style={[
          styles.avatarBorder,
          {
            width: containerSize,
            height: containerSize,
            borderRadius: containerSize / 2,
            borderWidth: borderWidth,
            borderColor: borderColor,
          },
        ]}
      >
        <Image
          source={{ uri }}
          style={{ width: '100%', height: '100%', borderRadius: imageSize / 2 }}
          resizeMode="cover"
        />
      </View>
      {showEditBtn && onEditPress && (
        <TouchableOpacity
          onPress={onEditPress}
          style={[
            styles.avatarEditBtn,
            {
              width: size * 0.33,
              height: size * 0.33,
              borderRadius: (size * 0.33) / 2,
            },
          ]}
        >
          {Icons.edit()}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatarBorder: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEditBtn: {
    position: 'absolute',
    bottom: 0,
    right: -2,
    backgroundColor: C.primary,
    borderWidth: 2,
    borderColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 3,
  },
});

export default Avatar;
