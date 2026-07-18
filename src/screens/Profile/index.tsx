import React from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { logoutUser } from "../../redux/authSlice";
import C from "../../constants/colors";
import Icons from "../../assets/icons";
import Avatar from "../../components/Avatar";
import Button from "../../components/Button";
import ProfileItem from "../../components/ProfileItem";

export function ProfileScreen() {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.profile.user);
  const favoriteIds = useAppSelector((state) => state.favorites.favoriteIds);

  const handleLogout = () => {
    dispatch(logoutUser());
    navigation.replace("Login");
  };

  const infoItems = [
    { label: "Full Name", value: profile?.fullName || "", emoji: "👤" },
    { label: "Email", value: profile?.email || "", emoji: "✉️" },
    { label: "Mobile", value: profile?.mobileNumber || "", emoji: "📱" },
    { label: "Gender", value: profile?.gender || "", emoji: "⚧" },
    { label: "Address", value: profile?.address || "", emoji: "📍" },
    { label: "City", value: profile?.city || "", emoji: "🏙" },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView style={styles.screenScroll} contentContainerStyle={{ paddingBottom: 48 }}>
        <View style={styles.profileHeaderBg}>
          <Text style={styles.profileTitle}>My Profile</Text>

          <View style={styles.avatarSection}>
            <Avatar
              uri={`https://images.unsplash.com/photo-${profile?.avatarId || '1524504388992-f33b3aab1c74'}?w=180&h=180&fit=crop&auto=format`}
              size={90}
              showEditBtn={true}
              onEditPress={() => navigation.navigate("EditProfile")}
            />

            <Text style={styles.profileName}>{profile?.fullName || "Guest"}</Text>
            <Text style={styles.profileEmail}>{profile?.email || ""}</Text>

            <View style={styles.miniStatsRow}>
              {[
                { label: "Photos", value: "0" },
                { label: "Saved", value: favoriteIds.length.toString() },
                { label: "Followers", value: "0" },
              ].map((s) => (
                <View key={s.label} style={{ alignItems: "center" }}>
                  <Text style={styles.miniStatValue}>{s.value}</Text>
                  <Text style={styles.miniStatLabel}>{s.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.personalInfoBox}>
          <Text style={styles.personalInfoHeader}>PERSONAL INFORMATION</Text>
          {infoItems.map((item) => (
            <ProfileItem
              key={item.label}
              label={item.label}
              value={item.value}
              emoji={item.emoji}
            />
          ))}

          <Button
            title="Edit Profile"
            onPress={() => navigation.navigate("EditProfile")}
            style={{ marginTop: 14 }}
          />

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            {Icons.logout()}
            <Text style={styles.logoutBtnText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#110C2E", // Match profile header bg to prevent flickering
  },
  screenScroll: {
    flex: 1,
    backgroundColor: C.bg,
  },
  profileHeaderBg: {
    backgroundColor: "#110C2E",
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  profileTitle: {
    color: C.text,
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.4,
    marginBottom: 20,
  },
  avatarSection: {
    alignItems: "center",
    paddingBottom: 24,
  },
  profileName: {
    color: C.text,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 3,
    marginTop: 14,
  },
  profileEmail: {
    color: C.textSub,
    fontSize: 13,
  },
  miniStatsRow: {
    flexDirection: "row",
    gap: 28,
    marginTop: 20,
    paddingBottom: 4,
  },
  miniStatValue: {
    color: C.text,
    fontSize: 18,
    fontWeight: "800",
  },
  miniStatLabel: {
    color: C.textSub,
    fontSize: 11,
  },
  personalInfoBox: {
    paddingHorizontal: 22,
    paddingBottom: 32,
    gap: 8,
    marginTop: 14,
  },
  personalInfoHeader: {
    color: C.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginBottom: 2,
    marginTop: 4,
  },
  logoutBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.18)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  logoutBtnText: {
    color: C.error,
    fontSize: 16,
    fontWeight: "600",
  },
});

export default ProfileScreen;
