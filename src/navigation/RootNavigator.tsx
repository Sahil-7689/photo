import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Photo } from "../redux/gallerySlice";
import { TabKey } from "./BottomTabs";

// Import screen components
import SplashScreen from "../screens/Splash";
import LoginScreen from "../screens/Login";
import RegisterScreen from "../screens/Register";
import MainTabs from "./BottomTabs";
import ImageDetailsScreen from "../screens/ImageDetails";
import EditProfileScreen from "../screens/EditProfile";

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  Main: { screen?: TabKey } | undefined;
  ImageDetails: { photo: Photo };
  EditProfile: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }} initialRouteName="Splash">
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="ImageDetails" component={ImageDetailsScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    </Stack.Navigator>
  );
}

export default RootNavigator;
