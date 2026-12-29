# DRVCAM Free

Independent free Android camera-source manager.

## Implemented in this milestone
- Flutter dashboard and source library.
- Import images/videos and copy them into app-private storage so selected media does not depend on a temporary picker cache.
- Persistent source metadata.
- RTSP URL registration and preview attempt through the bundled player backend (RTSP playback must be verified on the target device).
- Installed launchable-app inventory and Android diagnostics bridge.
- Free-only experience: no subscription, payment, or paid feature gates.

## Not yet implemented
System-wide Camera2 frame substitution, per-app LSPosed activation, microphone/video audio mixing, and reliable device-wide zoom/focus controls are not implemented in this milestone. The UI deliberately reports the native camera engine as unavailable until that pipeline is built and tested on real target apps.

## Build and checks
```sh
flutter pub get
dart format lib test
flutter analyze
flutter test
flutter build apk --debug
```

This is an independent implementation and does not contain proprietary DRVCAM source code or assets. Do not commit private RTSP credentials or personal media.
