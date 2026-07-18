import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, RefreshControl, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { fetchImages, setSearchQuery, setSelectedFilter, resetGallery, setRefreshing, selectFilteredImages, Photo } from "../../redux/gallerySlice";
import { toggleFavorite } from "../../redux/favoriteSlice";
import C from "../../constants/colors";
import ss from "../../constants/theme";
import Icons from "../../assets/icons";
import SearchBar from "../../components/SearchBar";
import ImageCard from "../../components/ImageCard";
import EmptyState from "../../components/EmptyState";
import Avatar from "../../components/Avatar";
import { useDebounce } from "../../hooks/useDebounce";

const FILTER_OPTIONS = ["All", "Author A-M", "Author N-Z"];

export function HomeScreen() {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();

  const rawImages = useAppSelector((state) => state.gallery.rawImages);
  const filteredPhotos = useAppSelector(selectFilteredImages);
  const favorites = useAppSelector((state) => state.favorites.favoriteIds);
  const profile = useAppSelector((state) => state.profile.user);
  
  const { page, loading, refreshing, hasMore, searchQuery, selectedFilter, error } = useAppSelector(
    (state) => state.gallery
  );

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const debouncedSearch = useDebounce(localSearch, 300);

  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    dispatch(setSearchQuery(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  useEffect(() => {
    if (rawImages.length === 0) {
      dispatch(fetchImages({ page: 1, limit: 50 }));
    }
  }, [dispatch, rawImages.length]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      dispatch(fetchImages({ page: page + 1, limit: 50 }));
    }
  }, [dispatch, page, loading, hasMore]);

  const handleRefresh = useCallback(async () => {
    dispatch(setRefreshing(true));
    dispatch(resetGallery());
    await dispatch(fetchImages({ page: 1, limit: 50 }));
  }, [dispatch]);

  const handleRetry = () => {
    dispatch(fetchImages({ page: 1, limit: 50 }));
  };

  const onToggleFavorite = useCallback((id: string) => {
    dispatch(toggleFavorite(id));
  }, [dispatch]);

  const onPhotoPress = useCallback((photo: Photo) => {
    navigation.navigate("ImageDetails", { photo });
  }, [navigation]);

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return "Good morning,";
    if (hrs < 17) return "Good afternoon,";
    return "Good evening,";
  };

  if (error && rawImages.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.centerContainer}>
          <EmptyState
            icon="⚠️"
            message="Failed to load photos"
            sub={error}
          />
          <TouchableOpacity
            style={[ss.primaryBtn, { width: 220, marginTop: 16 }]}
            onPress={handleRetry}
          >
            <Text style={ss.primaryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.homeHeader}>
        <View>
          <Text style={styles.homeGreeting}>{getGreeting()}</Text>
          <Text style={styles.homeName}>{profile?.fullName || "Guest"} 👋</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate("Main", { screen: "profile" })} style={styles.avatarBorder}>
          <Avatar
            uri={`https://images.unsplash.com/photo-${profile?.avatarId || '1524504388992-f33b3aab1c74'}?w=92&h=92&fit=crop&auto=format`}
            size={40}
            borderWidth={2}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.searchFilterRow}>
        <SearchBar
          value={localSearch}
          onChangeText={setLocalSearch}
          placeholder="Search photos, authors..."
          containerStyle={{ flex: 1 }}
        />
        <View style={{ zIndex: 100 }}>
          <TouchableOpacity
            onPress={() => setFilterOpen(!filterOpen)}
            style={[
              styles.filterBtn,
              { backgroundColor: filterOpen ? C.primary : C.surface },
            ]}
          >
            {Icons.filter(filterOpen)}
          </TouchableOpacity>

          {filterOpen && (
            <View style={styles.filterMenu}>
              {FILTER_OPTIONS.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  onPress={() => {
                    dispatch(setSelectedFilter(cat));
                    setFilterOpen(false);
                  }}
                  style={[
                    styles.filterMenuItem,
                    { backgroundColor: selectedFilter === cat ? C.primary + "25" : "transparent" },
                  ]}
                >
                  <Text style={{ color: selectedFilter === cat ? C.primaryLight : C.text, fontWeight: selectedFilter === cat ? "700" : "400" }}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </View>

      {selectedFilter !== "All" && (
        <View style={styles.activeFilterRow}>
          <View style={styles.filterChip}>
            <Text style={styles.filterChipText}>{selectedFilter}</Text>
            <TouchableOpacity onPress={() => dispatch(setSelectedFilter("All"))} style={styles.clearChip}>
              <Text style={{ color: C.primaryLight, fontSize: 14 }}>×</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.resultText}>{filteredPhotos.length} results</Text>
        </View>
      )}

      {filteredPhotos.length === 0 && !loading ? (
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <EmptyState
            icon="🔍"
            message="No photos found"
            sub="Try adjusting your search, clearing filters, or fetching next pages from the API"
          />
          {hasMore && (
            <TouchableOpacity
              style={[ss.primaryBtn, { width: 220, marginTop: 14 }]}
              onPress={loadMore}
            >
              <Text style={ss.primaryBtnText}>Load More Photos</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredPhotos}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={{ justifyContent: "space-between", paddingHorizontal: 12 }}
          contentContainerStyle={styles.galleryGrid}
          maxToRenderPerBatch={10}
          windowSize={5}
          initialNumToRender={10}
          removeClippedSubviews={Platform.OS === 'android'}
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <ImageCard
                photo={item}
                isFavorited={favorites.includes(item.id)}
                onPress={onPhotoPress}
                onToggleFavorite={onToggleFavorite}
              />
            </View>
          )}
          ListFooterComponent={
            loading ? (
              <ActivityIndicator size="small" color={C.primary} style={{ marginVertical: 16 }} />
            ) : (
              hasMore && searchQuery !== "" ? (
                <TouchableOpacity
                  style={[ss.secondaryBtn, { marginVertical: 16, alignSelf: "center", width: 200 }]}
                  onPress={loadMore}
                >
                  <Text style={ss.secondaryBtnText}>Load More Matches</Text>
                </TouchableOpacity>
              ) : null
            )
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={C.primary}
              colors={[C.primary]}
            />
          }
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
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: C.bg,
    paddingHorizontal: 24,
  },
  homeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 22,
    paddingVertical: 14,
  },
  homeGreeting: {
    color: C.textSub,
    fontSize: 13,
    marginBottom: 2,
  },
  homeName: {
    color: C.text,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  avatarBorder: {
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 3,
  },
  searchFilterRow: {
    flexDirection: "row",
    paddingHorizontal: 22,
    gap: 10,
    marginBottom: 10,
  },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: C.borderMed,
    alignItems: "center",
    justifyContent: "center",
  },
  filterMenu: {
    position: "absolute",
    top: 54,
    right: 0,
    backgroundColor: C.cardElev,
    borderColor: C.borderMed,
    borderWidth: 1,
    borderRadius: 14,
    overflow: "hidden",
    width: 160,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.7,
    shadowRadius: 48,
    elevation: 10,
  },
  filterMenuItem: {
    width: "100%",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  activeFilterRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 22,
    gap: 8,
    marginBottom: 10,
  },
  filterChip: {
    backgroundColor: "rgba(124,58,237,0.1)",
    borderWidth: 1,
    borderColor: "rgba(124,58,237,0.33)",
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  filterChipText: {
    color: C.primaryLight,
    fontSize: 12,
    fontWeight: "700",
  },
  clearChip: {
    padding: 0,
  },
  resultText: {
    color: C.textMuted,
    fontSize: 12,
  },
  galleryGrid: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
});

export default HomeScreen;
