import React, { useState, useMemo, useCallback } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { toggleFavorite } from "../../redux/favoriteSlice";
import C from "../../constants/colors";
import SearchBar from "../../components/SearchBar";
import ImageCard from "../../components/ImageCard";
import EmptyState from "../../components/EmptyState";
import { useDebounce } from "../../hooks/useDebounce";

interface FavoritesScreenProps {
  onPhotoPress: (photo: any) => void;
}

export function FavoritesScreen({ onPhotoPress }: FavoritesScreenProps) {
  const dispatch = useAppDispatch();
  const favorites = useAppSelector((state) => state.favorites.favorites);
  const favoriteIds = useAppSelector((state) => state.favorites.favoriteIds);
  
  const [localSearch, setLocalSearch] = useState("");
  const debouncedSearch = useDebounce(localSearch, 300);

  const favoritePhotos = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return favorites.filter((p) => {
      const matchSearch =
        p.author.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchSearch;
    });
  }, [favorites, debouncedSearch]);

  const onToggleFavorite = useCallback((id: string) => {
    dispatch(toggleFavorite(id));
  }, [dispatch]);

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.savedHeader}>
        <Text style={styles.savedTitle}>Saved</Text>
        <Text style={styles.savedSubtitle}>
          {favoritePhotos.length === 0
            ? "Your collection is empty"
            : `${favoritePhotos.length} photo${favoritePhotos.length !== 1 ? "s" : ""} saved`}
        </Text>

        <SearchBar
          value={localSearch}
          onChangeText={setLocalSearch}
          placeholder="Search saved photos..."
        />
      </View>

      {favoritePhotos.length === 0 ? (
        <View style={{ flex: 1 }}>
          <EmptyState
            icon="🤍"
            message="No favorites yet"
            sub="Tap the heart icon on any photo to save it here"
          />
        </View>
      ) : (
        <FlatList
          data={favoritePhotos}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between", paddingHorizontal: 12 }}
          contentContainerStyle={styles.galleryGrid}
          maxToRenderPerBatch={10}
          windowSize={5}
          initialNumToRender={10}
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <ImageCard
                photo={item}
                isFavorited={favoriteIds.includes(item.id)}
                onPress={onPhotoPress}
                onToggleFavorite={onToggleFavorite}
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.bg,
  },
  gridItem: {
    width: "48%",
    marginBottom: 12,
  },
  savedHeader: {
    paddingHorizontal: 22,
    paddingVertical: 14,
  },
  savedTitle: {
    color: C.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  savedSubtitle: {
    color: C.textSub,
    fontSize: 14,
    marginBottom: 16,
  },
  galleryGrid: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
});

export default FavoritesScreen;
