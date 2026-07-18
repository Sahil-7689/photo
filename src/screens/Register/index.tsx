import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { registerUser } from "../../redux/authSlice";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import C from "../../constants/colors";
import Input from "../../components/Input";
import Dropdown from "../../components/Dropdown";
import RadioButton from "../../components/RadioButton";
import PasswordInput from "../../components/PasswordInput";
import Button from "../../components/Button";
import Header from "../../components/Header";
import { CITIES } from "../../constants/cities";

const registerSchema = yup.object().shape({
  fullName: yup.string().required("Full name is required"),
  email: yup.string().required("Email is required").email("Enter a valid email"),
  mobileNumber: yup
    .string()
    .required("Mobile number is required")
    .matches(/^\d{10}$/, "Mobile number must be exactly 10 digits"),
  address: yup.string().required("Address is required"),
  city: yup.string().required("City is required"),
  password: yup.string().required("Password is required").min(6, "Password must be at least 6 characters"),
  confirmPassword: yup
    .string()
    .required("Please confirm your password")
    .oneOf([yup.ref("password")], "Passwords must match"),
  gender: yup.string().required("Gender is required"),
});

export function RegisterScreen() {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      mobileNumber: "",
      address: "",
      city: "Mumbai",
      password: "",
      confirmPassword: "",
      gender: "Non-binary",
    },
  });

  const selectedGender = watch("gender");
  const selectedCity = watch("city");

  const onSubmit = async (data: any) => {
    const { confirmPassword, ...registerData } = data;
    const result = await dispatch(registerUser(registerData));
    if (registerUser.fulfilled.match(result)) {
      Alert.alert("Registration Successful", "Please log in to continue.", [
        { text: "OK", onPress: () => navigation.navigate("Login") }
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Create Account"
        subtitle="Join the Aperture community"
        onBack={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.screenScroll} contentContainerStyle={styles.formContainer}>
          <Controller
            control={control}
            name="fullName"
            render={({ field: { onChange, value } }) => (
              <Input
                label="FULL NAME"
                value={value}
                onChangeText={onChange}
                placeholder="Aarav Sharma"
                error={errors.fullName?.message}
              />
            )}
          />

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
            name="mobileNumber"
            render={({ field: { onChange, value } }) => (
              <Input
                label="MOBILE NUMBER"
                value={value}
                onChangeText={onChange}
                placeholder="10-digit mobile number"
                keyboardType="phone-pad"
                error={errors.mobileNumber?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="address"
            render={({ field: { onChange, value } }) => (
              <Input
                label="ADDRESS"
                value={value}
                onChangeText={onChange}
                placeholder="Connaught Place, New Delhi"
                error={errors.address?.message}
              />
            )}
          />

          <RadioButton
            label="GENDER"
            value={selectedGender}
            options={["Male", "Female", "Non-binary"]}
            onChange={(g) => setValue("gender", g)}
          />

          <Dropdown
            label="CITY"
            value={selectedCity}
            options={CITIES}
            onChange={(c) => setValue("city", c)}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <PasswordInput
                label="PASSWORD"
                value={value}
                onChangeText={onChange}
                placeholder="Create a strong password"
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, value } }) => (
              <PasswordInput
                label="CONFIRM PASSWORD"
                value={value}
                onChangeText={onChange}
                placeholder="Repeat your password"
                error={errors.confirmPassword?.message}
              />
            )}
          />

          {error && (
            <Text style={{ color: C.error, fontSize: 14, textAlign: "center", marginVertical: 4 }}>
              {error}
            </Text>
          )}

          <Button
            title="Create Account"
            onPress={handleSubmit(onSubmit)}
            loading={loading}
            style={{ marginTop: 6 }}
          />

          <View style={styles.authFooter}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
              <Text style={styles.footerLink}>Sign In</Text>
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
  formContainer: {
    paddingHorizontal: 24,
    paddingBottom: 48,
    gap: 16,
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

export default RegisterScreen;
