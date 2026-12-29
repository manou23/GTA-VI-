# DRVCAM Free
Independent free Android camera-source manager. This commit replaces the IPTV app on main; the previous repository history remains available.

## First milestone
- Local image/video source library with persistent metadata.
- RTSP source registration and preview attempt.
- Installed-app inventory and native diagnostics bridge.
- Free edition: no payments, subscriptions, or paid feature flags.

## Native camera replacement status
System-wide Camera2 frame substitution is device/API-specific and is NOT implemented in this first milestone. The app must not report virtual camera replacement as active until a native LSPosed pipeline is implemented and tested on real target apps.

## Build
```sh
flutter pub get
dart format lib
flutter analyze
flutter build apk --debug
```
Do not commit private RTSP credentials, tokens, or media. This is an independent implementation; no proprietary DRVCAM code/assets are included.
