import React, { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Image, StyleSheet, Alert, Platform, Share as RNShareNative } from "react-native";
import { useRoute, useNavigation, RouteProp } from "@react-navigation/native";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { toggleFavorite } from "../../redux/favoriteSlice";
import { Photo } from "../../redux/gallerySlice";
import C from "../../constants/colors";
import Icons from "../../assets/icons";

// Safely lazy-load native modules that might not be registered in Expo Go
let RNShare: any = null;
let RNFS: any = null;
let RNPermissions: any = null;

try {
  RNShare = require("react-native-share").default;
} catch (e) {}

try {
  RNFS = require("react-native-fs");
} catch (e) {}

try {
  RNPermissions = require("react-native-permissions");
} catch (e) {}

import * as FileSystem from "expo-file-system/legacy";
import * as MediaLibrary from "expo-media-library";
import ImageView from "react-native-image-viewing";

type RootStackParamList = {
  ImageDetails: { photo: Photo };
};

type ImageDetailsRouteProp = RouteProp<RootStackParamList, "ImageDetails">;

const requestStoragePermission = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') {
    return true;
  }

  try {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status === 'granted') return true;
  } catch {
    try {
      if (RNPermissions) {
        const androidVersion = typeof Platform.Version === 'string' ? parseInt(Platform.Version, 10) : Platform.Version;
        const permission = androidVersion >= 33 
          ? RNPermissions.PERMISSIONS.ANDROID.READ_MEDIA_IMAGES 
          : RNPermissions.PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE;
        const status = await RNPermissions.request(permission);
        return status === RNPermissions.RESULTS.GRANTED;
      }
    } catch (err) {
      console.log('Permission error', err);
    }
  }
  return false;
};

const downloadAndSaveImage = async (url: string, id: string) => {
  const hasPermission = await requestStoragePermission();
  if (!hasPermission) {
    Alert.alert('Permission Denied', 'Please grant library permissions to download photos.');
    return;
  }

  try {
    const filename = `${id}.jpg`;
    
    try {
      const localUri = `${FileSystem.documentDirectory}${filename}`;
      const { uri } = await FileSystem.downloadAsync(url, localUri);
      await MediaLibrary.saveToLibraryAsync(uri);
      Alert.alert('Success', 'Image downloaded and saved to your gallery!');
      return;
    } catch (expoErr) {
      console.log('Expo download failed, trying RNFS', expoErr);
    }

    if (RNFS) {
      const destPath = `${RNFS.DocumentDirectoryPath}/${filename}`;
      const result = await RNFS.downloadFile({
        fromUrl: url,
        toFile: destPath,
      }).promise;

      if (result.statusCode === 200) {
        Alert.alert('Success', `Image saved to document folder: ${destPath}`);
        return;
      }
    }

    throw new Error('Gallery and local download options are unavailable in this environment.');
  } catch (error: any) {
    Alert.alert('Error', error.message || 'Failed to download image');
  }
};

const shareImage = async (author: string, url: string) => {
  const shareMessage = `Check out this stunning photo by ${author} on Aperture!\n${url}`;
  
  try {
    const Sharing = require("expo-sharing");
    if (await Sharing.isAvailableAsync()) {
      const tmpUri = `${FileSystem.cacheDirectory}share_${Date.now()}.jpg`;
      const { uri } = await FileSystem.downloadAsync(url, tmpUri);
      await Sharing.shareAsync(uri);
      return;
    }
  } catch (expoErr) {
    console.log("Expo sharing not available, trying react-native-share", expoErr);
  }

  try {
    if (RNShare) {
      await RNShare.open({
        message: shareMessage,
        url: url,
      });
      return;
    }
  } catch (rnShareErr) {
    console.log('RNShare failed, trying standard Share', rnShareErr);
  }

  try {
    await RNShareNative.share({
      message: shareMessage,
    });
  } catch (error) {
    console.log('Share error', error);
  }
};

export function ImageDetailsScreen() {
  const route = useRoute<ImageDetailsRouteProp>();
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { photo } = route.params;

  const favoriteIds = useAppSelector((state) => state.favorites.favoriteIds);
  const isFavorited = favoriteIds.includes(photo.id);

  const [viewerVisible, setViewerVisible] = useState(false);

  const highResUrl = photo.avatarId || photo.photoId;

  const handleToggleFavorite = () => {
    dispatch(toggleFavorite(photo.id));
  };

  const handleDownload = () => {
    downloadAndSaveImage(highResUrl, photo.id);
  };

  const handleShareClick = () => {
    shareImage(photo.author, highResUrl);
  };

  return (
    <View style={styles.screenContainer}>
      <View style={styles.heroContainer}>
        <TouchableOpacity onPress={() => setViewerVisible(true)} style={{ width: "100%", height: "100%" }}>
          <Image
            source={{ uri: highResUrl }}
            style={styles.heroImage}
          />
        </TouchableOpacity>
        <View style={styles.heroOverlay} />

        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.detailsBackBtn}>
          {Icons.back()}
        </TouchableOpacity>

        <View style={styles.detailsCategoryBadge}>
          <Text style={styles.detailsCategoryText}>{photo.category}</Text>
        </View>

        <View style={styles.detailsAuthorBox}>
          <Text style={styles.detailsAuthorName}>{photo.author}</Text>
          <Text style={styles.detailsPhotoId}>{photo.id}</Text>
        </View>
      </View>

      <ScrollView style={styles.detailsScroll} contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={styles.statsRow}>
          {[
            { label: "Likes", value: photo.likes.toLocaleString() },
            { label: "Downloads", value: photo.downloads.toLocaleString() },
            { label: "Views", value: photo.views.toLocaleString() },
          ].map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.descriptionCard}>
          <Text style={styles.descriptionHeader}>ABOUT THIS PHOTO</Text>
          <Text style={styles.descriptionText}>{photo.description}</Text>
        </View>

        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={handleToggleFavorite}
            style={[
              styles.actionBtn,
              {
                backgroundColor: isFavorited ? "rgba(239,68,68,0.12)" : C.surface,
                borderColor: isFavorited ? "rgba(239,68,68,0.4)" : C.borderMed,
              },
            ]}
          >
            {Icons.heart(isFavorited)}
            <Text style={[styles.actionBtnText, { color: isFavorited ? C.error : C.text }]}>
              {isFavorited ? "Saved" : "Save"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.actionBtn, styles.downloadBtn]} onPress={handleDownload}>
            {Icons.download()}
            <Text style={[styles.actionBtnText, { color: "#fff" }]}>Download</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleShareClick} style={styles.shareBtn}>
            {Icons.share()}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <ImageView
        images={[{ uri: highResUrl }]}
        imageIndex={0}
        visible={viewerVisible}
        onRequestClose={() => setViewerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: C.bg,
    paddingTop: Platform.OS === "android" ? 40 : 0,
  },
  heroContainer: {
    position: "relative",
    height: 300,
    backgroundColor: C.surface,
  },
  heroImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  heroOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "rgba(8,13,30,0.55)",
  },
  detailsBackBtn: {
    position: "absolute",
    top: 16,
    left: 16,
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  detailsCategoryBadge: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingVertical: 5,
    paddingHorizontal: 13,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 4,
  },
  detailsCategoryText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "800",
  },
  detailsAuthorBox: {
    position: "absolute",
    bottom: 16,
    left: 20,
    right: 20,
  },
  detailsAuthorName: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 3,
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 10,
  },
  detailsPhotoId: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 11,
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    letterSpacing: 0.5,
  },
  detailsScroll: {
    flex: 1,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 18,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: C.card,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: C.border,
  },
  statValue: {
    color: C.text,
    fontSize: 17,
    fontWeight: "800",
    marginBottom: 2,
  },
  statLabel: {
    color: C.textSub,
    fontSize: 11,
  },
  descriptionCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: C.border,
    marginHorizontal: 20,
    marginBottom: 18,
  },
  descriptionHeader: {
    color: C.textSub,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  descriptionText: {
    color: C.text,
    fontSize: 14,
    lineHeight: 22,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 20,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  downloadBtn: {
    backgroundColor: C.primary,
    borderColor: "transparent",
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 4,
  },
  shareBtn: {
    width: 50,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.borderMed,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default ImageDetailsScreen;
