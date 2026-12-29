# DRVCAM reference analysis and free implementation plan

Reference inspected: `DRVCAM-modern-phone.apk`
SHA-256: `ed682ef07db32217fbecd0c30467f764b3197d6842b2c3cf02c0d942a1ea4fec`

This is a clean-room implementation plan. Do not copy the reference APK's proprietary binaries, assets, source, signing identity, backend credentials, or account/entitlement logic.

## Confirmed reference capabilities from APK inspection

- Flutter application with a native Android component.
- Native library `lib/arm64-v8a/libframeengine.so`; exported JNI entry points include renderer creation, camera/OES texture access, photo upload, frozen-frame control, output-surface registration and frame geometry.
- LSPosed/Xposed API integration is present in the DEX.
- Camera replacement paths include Camera1 and Camera2-related code and diagnostics.
- Media pipeline includes RTSP and playlist-related code; Media3 RTSP classes are present.
- Audio modes include `mic`, `video`, and `mixed`.
- Target-app configuration, hook status, module registration, root checks and foreground-service components are present.
- The APK also contains account/authorization/entitlement validation strings and a remote API endpoint. DRVCAM Free must not depend on that paid/remote entitlement system.

These are static-inspection findings, not proof that every feature works on every device. Runtime testing on a rooted test device is still required.

## Current repository baseline

- Flutter UI and local import/storage for image/video sources.
- Source selection persistence.
- Installed launchable-app inventory and target package selection.
- Android diagnostics currently report the camera hook as unavailable.
- No LSPosed module or camera frame substitution implementation.
- RTSP registration exists, but the current app explicitly reports playback/integration as incomplete.
- No video-audio/microphone mixing implementation.

## Required free implementation milestones

1. **Native foundation:** establish a separate Android native module and stable Flutter/native IPC; implement permission/root/framework diagnostics without claiming hook readiness.
2. **Source engine:** native frame decoder and renderer for still images and video, lifecycle-safe texture/output handling, rotation/aspect/crop and frame pacing.
3. **Hook proof of concept:** implement an LSPosed module using the supported Xposed API; begin with one explicitly selected test application and a narrow Camera1/Camera2 path. Never report activation until a real capture from the target app contains replacement frames.
4. **Compatibility expansion:** add Camera1 callback buffers and supported Camera2 session/output paths incrementally, with per-app diagnostics and fail-safe restoration.
5. **Network media:** integrate a verified RTSP-capable playback/decoder path and test reconnect, latency, orientation and stream failures.
6. **Audio:** implement selectable microphone/video/mixed modes only after the video path is stable, with explicit Android audio permissions and routing tests.
7. **Verification:** build debug APKs, run Flutter checks, and maintain a device/API/app compatibility matrix. A successful build is not equivalent to successful camera replacement.

## Free-only constraints

- No subscription, paid unlock, license server, or proprietary account entitlement dependency.
- Prefer open-source components with compatible licenses; record each dependency and its license before integration.
- Do not promise universal compatibility. Root, LSPosed version, Android release, OEM camera implementation and target-app camera API can affect support.
- Keep the implementation independent; visual similarity is secondary to correct, tested functionality.
