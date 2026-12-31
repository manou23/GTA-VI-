# DRVCAM Free — LSPosed module

This is a separate, free, experimental LSPosed module APK. Install it alongside the DRVCAM Free host app and enable it in LSPosed. Begin with a disposable test app in the LSPosed scope.

## Current milestone: Camera1 lifecycle instrumentation

- Registers the legacy Xposed module entry point supported by LSPosed.
- Logs package/process load events.
- Observes Camera1 calls: open, start/stop preview, preview callback registration, preview texture/display setup, and release.
- Logs each observed event once per package to keep LSPosed logs readable.

## Important limitation

This milestone is **instrumentation only**. It does not intercept or replace preview frame bytes, does not implement Camera2, and does not provide RTSP playback or audio routing. A successful build is not proof of camera replacement.

## Next milestone

Use LSPosed logs from a real rooted test device to confirm which Camera1 path the selected test app uses. Then implement and verify a controlled preview-frame source before expanding to Camera2.
