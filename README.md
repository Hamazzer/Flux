# zANTI Pro — Network Security Toolkit (Standalone Build)

A React Native (Expo) mobile client for the zANTI Pro network security toolkit:
network scanner, port scanner, SSL/TLS analyzer, HTTP security audit, DNS
reconnaissance, vulnerability checker, credential auditor, CVE database and
security reports. Includes 7 selectable visual themes.

This is a **self-contained** export — the API client is vendored in
`lib/apiClient/`, so the project no longer depends on the original monorepo.

---

## 1. Prerequisites

- Node.js 20+ and npm (or pnpm/yarn)
- An Expo account (free): https://expo.dev/signup
- EAS CLI:  `npm install -g eas-cli`
- A running **zANTI Pro API server** (the Express backend) reachable from your phone

## 2. Configure the API server URL

The app talks to the backend over HTTP. Copy the example env file and point it
at your API server:

```bash
cp .env.example .env
# then edit .env:
# EXPO_PUBLIC_API_URL=https://your-deployment.example.com
# or, for a server on your LAN:
# EXPO_PUBLIC_API_URL=http://192.168.1.50:5000
```

`EXPO_PUBLIC_*` variables are embedded at build time, so set this **before**
building the APK. If you change it later, rebuild.

## 3. Install dependencies

```bash
npm install
```

## 4. Run in development (optional)

```bash
npm start            # then press "a" for Android, or scan the QR with Expo Go
```

## 5. Build the APK

### Option A — EAS cloud build (recommended, no Android SDK needed)

```bash
eas login
eas init            # creates/links an Expo project, writes the projectId
eas build -p android --profile preview
```

The `preview` profile (see `eas.json`) produces an installable **.apk**.
When the build finishes, EAS gives you a download link. Transfer the APK to your
device and install it (enable "Install unknown apps" for your file manager).

### Option B — Local build on your own machine

Requires Android Studio + Android SDK + JDK 17.

```bash
eas build -p android --profile preview --local
```

or generate the native project and build with Gradle directly:

```bash
npx expo prebuild -p android
cd android
./gradlew assembleRelease
# APK output: android/app/build/outputs/apk/release/app-release.apk
```

## 6. Build types

- `preview`  → APK (sideload / internal testing)
- `production` → AAB (app-bundle, for Play Store)
- `development` → APK with dev client

Edit `eas.json` to adjust.

---

## Project layout

```
app/                Expo Router screens (tabs + tools + cve + scan + settings)
components/          Shared UI components
constants/themes.ts 7 color themes
contexts/           ThemeContext (persisted theme selection)
hooks/useColors.ts  Active-theme color tokens
lib/apiClient/      Vendored API client (fetch + generated hooks/schemas)
assets/             Icons & images
```

## Notes

- All security operations run on the **API server**, not on the device. The app
  is the control surface; scans target whatever is reachable from the server.
- Use only on networks and systems you own or are explicitly authorized to test.
