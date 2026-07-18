import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useAppDispatch } from "../../redux/hooks";
import { checkSession } from "../../redux/authSlice";
import { loadFavorites } from "../../redux/favoriteSlice";
import { loadProfile } from "../../redux/profileSlice";
import Icons from "../../assets/icons";
import C from "../../constants/colors";

export function SplashScreen() {
  const [dotIndex, setDotIndex] = useState(0);
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();

  useEffect(() => {
    const t = setInterval(() => setDotIndex((i) => (i + 1) % 3), 400);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const initSession = async () => {
      dispatch(loadFavorites());
      const sessionRes = await dispatch(checkSession());
      
      setTimeout(() => {
        if (checkSession.fulfilled.match(sessionRes) && sessionRes.payload) {
          dispatch(loadProfile(sessionRes.payload));
          navigation.replace("Main");
        } else {
          navigation.replace("Login");
        }
      }, 2500);
    };

    initSession();
  }, [dispatch, navigation]);

  return (
    <View style={styles.splashContainer}>
      {[180, 260, 340].map((size, i) => (
        <View
          key={i}
          style={[
            styles.ring,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderColor: `rgba(124,58,237,${0.15 - i * 0.04})`,
            },
          ]}
        />
      ))}

      <View style={styles.logoWrapper}>{Icons.camera()}</View>
      <Text style={styles.splashName}>Aperture</Text>
      <Text style={styles.splashSubtitle}>Photography Gallery</Text>

      <View style={styles.dotsContainer}>
        {[0, 1, 2].map((i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                width: i === dotIndex ? 24 : 8,
                backgroundColor: i === dotIndex ? C.primary : C.textMuted,
                opacity: i === dotIndex ? 1 : 0.35,
              },
            ]}
          />
        ))}
      </View>

      <Text style={styles.versionText}>Version 2.4.1</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.bg,
    position: "relative",
  },
  ring: {
    position: "absolute",
    borderWidth: 1,
    top: "50%",
    left: "50%",
    transform: [{ translateX: -90 }, { translateY: -180 }],
  },
  logoWrapper: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.55,
    shadowRadius: 64,
    elevation: 10,
  },
  splashName: {
    color: C.text,
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -0.8,
    marginBottom: 6,
  },
  splashSubtitle: {
    color: C.textSub,
    fontSize: 13,
    letterSpacing: 3,
    textTransform: "uppercase",
    marginBottom: 64,
  },
  dotsContainer: {
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  versionText: {
    position: "absolute",
    bottom: 32,
    color: C.textMuted,
    fontSize: 12,
    letterSpacing: 0.5,
  },
});

export default SplashScreen;
