import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Dimensions, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { loginUser } from "../../redux/authSlice";
import { loadProfile } from "../../redux/profileSlice";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import C from "../../constants/colors";
import Icons from "../../assets/icons";
import Input from "../../components/Input";
import PasswordInput from "../../components/PasswordInput";
import Button from "../../components/Button";

const loginSchema = yup.object().shape({
  email: yup.string().required("Email is required").email("Enter a valid email"),
  password: yup.string().required("Password is required").min(6, "Password must be at least 6 characters"),
});

export function LoginScreen() {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const { control, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: any) => {
    const result = await dispatch(loginUser({ email: data.email, password: data.password }));
    if (loginUser.fulfilled.match(result)) {
      dispatch(loadProfile(data.email));
      navigation.replace("Main");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.screenScroll} contentContainerStyle={styles.authContainer}>
          <View style={{ marginTop: 8, marginBottom: 36 }}>
            <View style={styles.authLogo}>{Icons.camera()}</View>
            <Text style={styles.authTitle}>Welcome back</Text>
            <Text style={styles.authSubtitle}>Sign in to continue to Aperture</Text>
          </View>

          <View style={{ gap: 18, width: "100%" }}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="EMAIL ADDRESS"
                  value={value}
                  onChangeText={onChange}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  error={errors.email?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value } }) => (
                <PasswordInput
                  label="PASSWORD"
                  value={value}
                  onChangeText={onChange}
                  placeholder="••••••••"
                  error={errors.password?.message}
                />
              )}
            />

            {error && (
              <Text style={{ color: C.error, fontSize: 14, textAlign: "center", marginVertical: 4 }}>
                {error}
              </Text>
            )}

            <Button
              title="Sign In"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              style={{ marginTop: 4 }}
            />
          </View>

          <View style={styles.authFooter}>
            <Text style={styles.footerText}>New to Aperture?</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text style={styles.footerLink}>Create Account</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: C.bg,
  },
  screenScroll: {
    flex: 1,
    backgroundColor: C.bg,
  },
  authContainer: {
    paddingHorizontal: 28,
    paddingVertical: 20,
    justifyContent: "center",
    minHeight: Dimensions.get("window").height - 60,
  },
  authLogo: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: C.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 28,
    elevation: 4,
  },
  authTitle: {
    color: C.text,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.6,
    marginBottom: 6,
  },
  authSubtitle: {
    color: C.textSub,
    fontSize: 15,
    lineHeight: 22,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
  },
  dividerText: {
    color: C.textMuted,
    fontSize: 13,
  },
  socialRow: {
    flexDirection: "row",
    gap: 12,
  },
  socialBtn: {
    flex: 1,
    backgroundColor: C.surface,
    borderColor: C.borderMed,
    borderWidth: 1,
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  socialText: {
    color: C.text,
    fontSize: 14,
    fontWeight: "600",
  },
  authFooter: {
    marginTop: 32,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    alignItems: "center",
  },
  footerText: {
    color: C.textSub,
    fontSize: 14,
  },
  footerLink: {
    color: C.primaryLight,
    fontSize: 14,
    fontWeight: "800",
  },
});

export default LoginScreen;
