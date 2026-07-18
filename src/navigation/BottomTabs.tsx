import React, { useState, useEffect, useCallback } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useAppSelector } from "../redux/hooks";
import C from "../constants/colors";
import Icons from "../assets/icons";

// Import screen components
import HomeScreen from "../screens/Home";
import FavoritesScreen from "../screens/Favorites";
import ProfileScreen from "../screens/Profile";

export type TabKey = "home" | "favorites" | "profile";

interface BottomTabBarProps {
  activeTab: TabKey;
  setActiveTab: (t: TabKey) => void;
  favCount: number;
}

export function BottomTabBar({ activeTab, setActiveTab, favCount }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      {[
        { key: "home" as TabKey, label: "Explore", icon: Icons.home },
        { key: "favorites" as TabKey, label: "Saved", icon: Icons.heartTab, count: favCount },
        { key: "profile" as TabKey, label: "Profile", icon: Icons.user },
      ].map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            style={styles.tabItem}
          >
            <View style={{ position: "relative" }}>
              {tab.icon(isActive)}
              {tab.count !== undefined && tab.count > 0 && (
                <View style={styles.tabBadge}>
                  <Text style={styles.tabBadgeText}>{tab.count}</Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.tabLabel,
                { color: isActive ? C.primaryLight : C.textMuted, fontWeight: isActive ? "700" : "500" },
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function MainTabs() {
  const route = useRoute<any>();
  const initialTab = route.params?.screen || "home";
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const favoriteIds = useAppSelector((state) => state.favorites.favoriteIds);
  const navigation = useNavigation<any>();

  useEffect(() => {
    if (route.params?.screen) {
      setActiveTab(route.params.screen);
    }
  }, [route.params?.screen]);

  const onPhotoPress = useCallback((photo: any) => {
    navigation.navigate("ImageDetails", { photo });
  }, [navigation]);

  return (
    <View style={{ flex: 1, overflow: "hidden", backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>
        {activeTab === "home" && <HomeScreen />}
        {activeTab === "favorites" && <FavoritesScreen onPhotoPress={onPhotoPress} />}
        {activeTab === "profile" && <ProfileScreen />}
      </View>
      <BottomTabBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        favCount={favoriteIds.length}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: C.surface,
    borderTopWidth: 1,
    borderTopColor: C.border,
    flexDirection: "row",
    paddingTop: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBadge: {
    position: "absolute",
    top: -4,
    right: -10,
    backgroundColor: C.error,
    borderRadius: 8,
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  tabBadgeText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "900",
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 5,
  },
});

export default MainTabs;
