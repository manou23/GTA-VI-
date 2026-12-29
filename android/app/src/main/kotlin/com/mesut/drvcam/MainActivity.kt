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
        MethodChannel(flutterEngine.dartExecutor.binaryMessenger, "com.mesut.drvcam/native").setMethodCallHandler { call, result ->
            when (call.method) {
                "diagnostics" -> {
                    val root = arrayOf("/system/bin/su", "/system/xbin/su", "/sbin/su").any { java.io.File(it).exists() }
                    result.success(mapOf("engineReady" to false, "engineMessage" to "Native camera replacement hook is not implemented", "root" to root, "rootMessage" to if (root) "su binary detected" else "Root not detected", "moduleActive" to false, "moduleMessage" to "LSPosed integration pending", "androidVersion" to Build.VERSION.RELEASE, "device" to Build.MODEL))
                }
                "installedApps" -> {
                    val intent = Intent(Intent.ACTION_MAIN, null).addCategory(Intent.CATEGORY_LAUNCHER)
                    val matches = if (Build.VERSION.SDK_INT >= 33) packageManager.queryIntentActivities(intent, PackageManager.ResolveInfoFlags.of(0)) else {
                        @Suppress("DEPRECATION")
                        packageManager.queryIntentActivities(intent, 0)
                    }
                    result.success(matches.map { mapOf("package" to it.activityInfo.packageName, "label" to it.loadLabel(packageManager).toString()) }.distinctBy { it["package"] }.sortedBy { it["label"] })
                }
                else -> result.notImplemented()
            }
        }
    }
}
