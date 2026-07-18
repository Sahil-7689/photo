import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Platform } from 'react-native';
import Icons from '../../assets/icons';
import C from '../../constants/colors';
import { Photo } from '../../redux/gallerySlice';

interface ImageCardProps {
  photo: Photo;
  isFavorited: boolean;
  onPress: (photo: Photo) => void;
  onToggleFavorite: (id: string) => void;
}

export const ImageCard = React.memo(({ photo, isFavorited, onPress, onToggleFavorite }: ImageCardProps) => {
  const handlePress = () => onPress(photo);
  const handleToggle = () => onToggleFavorite(photo.id);

  return (
    <TouchableOpacity onPress={handlePress} style={styles.cardContainer}>
      <View style={styles.cardHeroContainer}>
        <Image
          source={{ uri: photo.photoId }}
          style={styles.cardImage}
        />
        <View style={styles.cardOverlay} />
        <TouchableOpacity
          onPress={handleToggle}
          style={[
            styles.cardFavBtn,
            {
              backgroundColor: isFavorited ? 'rgba(239,68,68,0.2)' : 'rgba(0,0,0,0.45)',
              borderColor: isFavorited ? 'rgba(239,68,68,0.5)' : 'transparent',
            },
          ]}
        >
          {Icons.heart(isFavorited)}
        </TouchableOpacity>
        <View style={styles.cardCategoryChip}>
          <Text style={styles.cardCategoryText}>{photo.category}</Text>
        </View>
      </View>
      <View style={styles.cardDetails}>
        <Text style={styles.cardAuthor} numberOfLines={1}>
          {photo.author}
        </Text>
        <Text style={styles.cardId}>{photo.id}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          {Icons.heart(true, 12)}
          <Text style={styles.cardLikesCount}>
            {photo.likes.toLocaleString()}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: C.card,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.border,
  },
  cardHeroContainer: {
    position: 'relative',
    height: 135,
    backgroundColor: C.surface,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  cardOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 60,
    backgroundColor: 'rgba(8,13,30,0.55)',
  },
  cardFavBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cardCategoryChip: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 8,
    paddingVertical: 3,
    paddingHorizontal: 9,
  },
  cardCategoryText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  cardDetails: {
    padding: 10,
  },
  cardAuthor: {
    color: C.text,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 2,
  },
  cardId: {
    color: C.textMuted,
    fontSize: 10,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginBottom: 7,
  },
  cardLikesCount: {
    color: C.textSub,
    fontSize: 11,
    fontWeight: '600',
  },
});

export default ImageCard;
