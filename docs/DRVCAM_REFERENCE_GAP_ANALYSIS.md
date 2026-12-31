# DRVCAM reference analysis and Android 14 no-root plan

Reference inspected: `DRVCAM-modern-phone.apk`
SHA-256: `ed682ef07db32217fbecd0c30467f764b3197d6842b2c3cf02c0d942a1ea4fec`

This is a clean-room implementation plan. Do not copy the reference APK's proprietary binaries, assets, source, signing identity, backend credentials, or account/entitlement logic.

## Static inspection findings
- Flutter application with native Android components.
- Native library `lib/arm64-v8a/libframeengine.so`; JNI exports indicate renderer, camera/OES texture, photo upload, frozen-frame control, output-surface and frame-geometry functionality.
- LSPosed/Xposed APIs and Camera1/Camera2-related paths are present.
- Media3 RTSP classes and audio mode strings (`mic`, `video`, `mixed`) are present.
- Target-app configuration, hook status, module registration, root checks and remote account/authorization strings are present.

These are static-inspection findings, not proof that every feature works on every device.

## User device constraint
The target phone is unmodified, non-rooted Android 14. Therefore the LSPosed module is not a viable primary implementation path. Shizuku alone would not provide a general cross-process camera hook.

The public Android SDK does not expose a supported API for an ordinary third-party app to replace the system camera feed in unrelated apps. A working no-root implementation would require an explicit OEM/ROM virtual-camera feature, a supported integration provided by the target app, or a different workflow such as in-app media playback/sharing.

## Current repository baseline
- Flutter UI and local import/storage for image/video sources.
- Source selection persistence and in-app image/video preview.
- Installed launchable-app inventory and informational target-app selection.
- Diagnostics explicitly report system-wide camera substitution as unavailable.
- RTSP URL registration exists; playback still requires integration and device testing.
- No video-audio/microphone mixing implementation.

## No-root milestones
1. Keep the main APK independent of Root, Magisk, Xposed and LSPosed.
2. Make local image/video import, persistence, preview and lifecycle robust.
3. Investigate OEM/ROM-specific virtual-camera APIs only when documented for the user's exact device.
4. Integrate RTSP playback using a maintained, license-compatible decoder and verify on Android 14.
5. Add audio modes only after a stable playback pipeline exists.
6. Test on the physical target device and maintain a compatibility matrix.

## Verification rules
- Do not label app selection as an active camera hook.
- Do not report camera substitution as ready based on compilation.
- Require a real target-app capture containing replacement frames before claiming success.
- Keep the implementation free: no paid SDK, subscription, license server, or proprietary entitlement dependency.
