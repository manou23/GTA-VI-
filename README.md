# DRVCAM Free

Free, no-root Android media-source manager for ordinary Android phones, with Android 14 as the primary compatibility target.

## Implemented
- Flutter dashboard and local source library.
- Import images and videos into app-private storage.
- Persist source metadata and selected source.
- Preview local images and videos inside DRVCAM.
- Register RTSP URLs (live RTSP playback is not yet verified).
- Installed launchable-app inventory and device diagnostics.
- Free-only experience: no subscription, payment, or paid feature gates.

## Android 14 no-root scope
This build does not require Root, Magisk, Shizuku, Xposed, or LSPosed. It does not claim to replace the camera feed inside WhatsApp or other third-party apps. Ordinary Android applications cannot create a system-wide virtual camera through the public Android SDK. Target-app selection is informational only and does not activate camera substitution.

## Not implemented
- System-wide Camera1/Camera2 frame substitution on unmodified Android.
- A verified OEM/ROM virtual-camera integration.
- RTSP playback/decoding.
- Microphone/video audio mixing.
- Reliable device-wide zoom/focus controls.

A successful APK build verifies compilation and automated checks only; it does not prove camera substitution on a physical device.

## Build and checks
```sh
flutter pub get
dart format lib test
flutter analyze
flutter test
flutter build apk --debug
```

This is an independent clean-room implementation. It does not contain proprietary DRVCAM source code, binaries, assets, signing identity, or entitlement logic.
