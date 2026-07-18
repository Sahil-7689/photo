import React, { useState } from "react";
import { View, Text, StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, Modal, TouchableOpacity, Image, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { updateProfile } from "../../redux/profileSlice";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import C from "../../constants/colors";
import Input from "../../components/Input";
import Dropdown from "../../components/Dropdown";
import RadioButton from "../../components/RadioButton";
import Avatar from "../../components/Avatar";
import Header from "../../components/Header";
import { CITIES } from "../../constants/cities";

const AVATAR_PRESETS = [
  "1524504388992-f33b3aab1c74", // Default Portrait
  "1534528741775-53994a69daeb", // Woman Portrait 1
  "1507003211169-0a1dd7228f2d", // Man Portrait 1
  "1500648767791-00dcc994a43e", // Man Portrait 2
  "1494790108377-be9c29b29330", // Woman Portrait 2
  "1522075469751-3a6694fb2f61", // Man Portrait 3
];

const editProfileSchema = yup.object().shape({
  fullName: yup.string().required("Full name is required"),
  email: yup.string().required("Email is required").email("Enter a valid email"),
  mobileNumber: yup
    .string()
    .required("Mobile number is required")
    .matches(/^\d{10}$/, "Mobile number must be exactly 10 digits"),
  address: yup.string().required("Address is required"),
  city: yup.string().required("City is required"),
  gender: yup.string().required("Gender is required"),
});

export function EditProfileScreen() {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();
  const profile = useAppSelector((state) => state.profile.user);

  const [avatarModalOpen, setAvatarModalOpen] = useState(false);
  const [selectedAvatarId, setSelectedAvatarId] = useState(profile?.avatarId || AVATAR_PRESETS[0]);

  const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: yupResolver(editProfileSchema),
    defaultValues: {
      fullName: profile?.fullName || "",
      email: profile?.email || "",
      mobileNumber: profile?.mobileNumber || "",
      address: profile?.address || "",
      city: profile?.city || "Mumbai",
      gender: profile?.gender || "Non-binary",
    },
  });

  const selectedGender = watch("gender");
  const selectedCity = watch("city");

  const onSubmit = async (data: any) => {
    if (!profile) return;
    const result = await dispatch(updateProfile({
      ...profile,
      ...data,
      avatarId: selectedAvatarId,
    }));
    if (updateProfile.fulfilled.match(result)) {
      navigation.goBack();
    } else {
      Alert.alert("Update Failed", (result.payload as string) || "Could not update profile.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Edit Profile"
        subtitle="Update your information"
        onBack={() => navigation.goBack()}
        onSave={handleSubmit(onSubmit)}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView style={styles.screenScroll} contentContainerStyle={styles.formContainer}>
          <View style={styles.avatarPickerSection}>
            <Avatar
              uri={`https://images.unsplash.com/photo-${selectedAvatarId}?w=164&h=164&fit=crop&auto=format`}
              size={82}
              showEditBtn={true}
              onEditPress={() => setAvatarModalOpen(true)}
            />
          </View>

          <View style={{ gap: 16 }}>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="FULL NAME"
                  value={value}
                  onChangeText={onChange}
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
                  keyboardType="email-address"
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
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Avatar Presets Selection Modal */}
      <Modal
        visible={avatarModalOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setAvatarModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choose Avatar</Text>
              <TouchableOpacity onPress={() => setAvatarModalOpen(false)} style={styles.closeBtn}>
                <Text style={styles.closeBtnText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.presetsGrid}>
              {AVATAR_PRESETS.map((id) => {
                const isSelected = selectedAvatarId === id;
                return (
                  <TouchableOpacity
                    key={id}
                    onPress={() => {
                      setSelectedAvatarId(id);
                      setAvatarModalOpen(false);
                    }}
                    style={[
                      styles.presetCard,
                      isSelected ? { borderColor: C.primary, borderWidth: 3 } : {},
                    ]}
                  >
                    <Image
                      source={{ uri: `https://images.unsplash.com/photo-${id}?w=120&h=120&fit=crop&auto=format` }}
                      style={styles.presetImage}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </Modal>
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
  avatarPickerSection: {
    alignItems: "center",
    marginBottom: 28,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: Dimensions.get("window").width - 48,
    backgroundColor: C.cardElev,
    borderColor: C.borderMed,
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.5,
    shadowRadius: 36,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  modalTitle: {
    color: C.text,
    fontSize: 18,
    fontWeight: "800",
  },
  closeBtn: {
    padding: 4,
  },
  closeBtnText: {
    color: C.textSub,
    fontSize: 16,
    fontWeight: "bold",
  },
  presetsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  presetCard: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 14,
    overflow: "hidden",
    borderColor: C.borderMed,
    borderWidth: 1.5,
  },
  presetImage: {
    width: "100%",
    height: "100%",
  },
});

export default EditProfileScreen;
