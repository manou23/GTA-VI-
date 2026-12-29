# DRVCAM Free — LSPosed module foundation

This is a separate, free, experimental LSPosed module APK. Install it alongside the DRVCAM Free host app and enable it in LSPosed. Select only a test application in the LSPosed scope.

## Current milestone

- Registers the legacy Xposed module entry point supported by LSPosed.
- Logs package/process load events so module injection can be verified in LSPosed logs.
- Does **not** replace camera frames yet. The hook entry point is only the injection/diagnostics foundation.

## Next implementation

Add a narrow Camera1 test hook, then verify the target app receives replacement preview frames. Add Camera2 paths only after a real device test. Never treat module activation or a successful APK build as proof of camera replacement.
