# Aperture - Photography Gallery React Native Application

A premium, modern React Native gallery application styled with rich glassmorphism aesthetics, dynamic micro-animations, and complete functional compliance. 

## Features

- **Authentication**: Fully validated user registration and login workflows.
- **Session Management**: Automated auto-login with session checks on splash screen, secure logout preserving user registration credentials.
- **Home Feed**: Picsum API image catalog loading 50 items per page with infinite scrolling, pull-to-refresh, loading indicators, empty states, and failover retry states.
- **Dynamic Search & Filters**: Case-insensitive instant search combined with author index filters ('All', 'A-M', 'N-Z').
- **Favorites Collection**: Instant local favoriting stored persistently via AsyncStorage, allowing favorites to remain intact immediately on app restart without depending on raw image grid loads.
- **Detail Viewer**: High-resolution image card details with shareable links, local downloads saved directly to device libraries (handling permissions), and interactive full-screen image zooming.
- **Profile Settings**: Interactive profile information displaying details with an integrated Unsplash avatar catalog selection modal.
- **Premium UI & UX**: Implements `SafeAreaView` and `KeyboardAvoidingView` to support notches, status bars, and physical keyboards smoothly.

## Folder Structure

```
Aperture/
├── src/
│   ├── assets/          # Icons, SVG assets
│   ├── components/      # Reusable UI components (Input, Dropdown, Button, PasswordInput, etc.)
│   ├── constants/       # Theme, styling tokens, colors
│   ├── hooks/           # Custom React hooks (useApi, useDebounce, etc.)
│   ├── navigation/      # Bottom Tabs and Stack Route configurations
│   ├── redux/           # Redux Toolkit store config and state slices
│   ├── screens/         # Page screen layouts (Splash, Login, Home, Details, Profile, etc.)
│   └── utils/           # AsyncStorage handlers
├── App.tsx              # App Entry Setup
├── package.json         # Package configuration
└── tsconfig.json        # TypeScript configuration
```

## Libraries & Stack

- **Framework**: Expo SDK 54 / React Native 0.81
- **State Management**: Redux Toolkit & React Redux
- **Routing**: React Navigation (Native Stack, Bottom Tabs)
- **Forms & Validation**: React Hook Form & Yup
- **Storage**: AsyncStorage
- **Network Client**: Axios
- **Asset Handling**: Expo Media Library, Expo File System, Expo Sharing, React Native Image Viewing

## Installation & Setup

1. **Clone & Navigate**:
   ```bash
   cd "Modern React Native UI"
   ```
2. **Install Dependencies**:
   ```bash
   npm install
   ```
3. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Or run on simulators directly:
   - iOS: `npm run ios`
   - Android: `npm run android`

## Assumptions

- Mock Unsplash profile photo IDs are used to represent avatar image components.
- Image download requires gallery writing permissions on Android/iOS. If denied, the app falls back to standard user-level notices.
- Photos fetched from the API page feed have deterministically assigned views, likes, and categories based on their numeric ID values.

## APK Build Steps

To compile a production Android APK, use EAS Build (Expo Application Services):

1. **Install EAS CLI globally**:
   ```bash
   npm install -g eas-cli
   ```
2. **Configure project build settings**:
   ```bash
   eas build:configure
   ```
3. **Build local production APK**:
   ```bash
   eas build --platform android --profile preview
   ```
   *Note: Using profile `preview` configured with `"buildType": "apk"` in `eas.json` produces a direct installable APK file rather than an AAB bundle.*