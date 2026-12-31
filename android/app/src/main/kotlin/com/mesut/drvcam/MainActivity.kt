package com.mesut.drvcam

import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.plugin.common.MethodChannel

class MainActivity : FlutterActivity() {
    override fun configureFlutterEngine(flutterEngine: FlutterEngine) {
        super.configureFlutterEngine(flutterEngine)
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "com.mesut.drvcam/native")
            .setMethodCallHandler { call, result ->
                when (call.method) {
                    "diagnostics" -> {
                        result.success(
                            mapOf(
                                "engineReady" to false,
                                "engineMessage" to "In-app media playback is separate from system-wide camera substitution; no public Android API enables that for ordinary apps.",
                                "root" to false,
                                "rootMessage" to "This build is designed for an unmodified, non-rooted phone.",
                                "moduleActive" to false,
                                "moduleMessage" to "LSPosed is intentionally not required or used in the Android 14 no-root build.",
                                "androidVersion" to Build.VERSION.RELEASE,
                                "sdkInt" to Build.VERSION.SDK_INT,
                                "device" to Build.MODEL
                            )
                        )
                    }
                    "installedApps" -> {
                        val intent = Intent(Intent.ACTION_MAIN, null)
                            .addCategory(Intent.CATEGORY_LAUNCHER)
                        val matches = if (Build.VERSION.SDK_INT >= 33) {
                            packageManager.queryIntentActivities(
                                intent,
                                PackageManager.ResolveInfoFlags.of(0)
                            )
                        } else {
                            @Suppress("DEPRECATION")
                            packageManager.queryIntentActivities(intent, 0)
                        }
                        result.success(
                            matches.map {
                                mapOf(
                                    "package" to it.activityInfo.packageName,
                                    "label" to it.loadLabel(packageManager).toString()
                                )
                            }.distinctBy { it["package"] }.sortedBy { it["label"] }
                        )
                    }
                    else -> result.notImplemented()
                }
            }
    }
}
