package com.mesut.drvcam.hook

import android.hardware.Camera
import de.robv.android.xposed.IXposedHookLoadPackage
import de.robv.android.xposed.XC_MethodHook
import de.robv.android.xposed.XposedBridge
import de.robv.android.xposed.callbacks.XC_LoadPackage
import java.util.concurrent.ConcurrentHashMap

/** Camera1 instrumentation only; preview frames are not replaced yet. */
class DRVCamHookEntry : IXposedHookLoadPackage {
    override fun handleLoadPackage(param: XC_LoadPackage.LoadPackageParam) {
        val packageName = param.packageName ?: return
        if (packageName == "com.mesut.drvcam.hook" || packageName == "com.mesut.drvcam") return
        logOnce(packageName, "process-loaded", "DRVCAM_FREE: loaded in $packageName (${param.processName})")
        val cameraClass = try {
            XposedBridge.hookAllMethods(Camera::class.java, "open", object : XC_MethodHook() {
                override fun afterHookedMethod(param: MethodHookParam) {
                    logOnce(packageName, "camera-open", "DRVCAM_FREE: Camera1 open observed in $packageName")
                }
            })
            Camera::class.java
        } catch (error: Throwable) {
            XposedBridge.log("DRVCAM_FREE: Camera1 class unavailable in $packageName: ${error.javaClass.simpleName}")
            return
        }
        listOf("startPreview", "stopPreview", "setPreviewCallback", "setPreviewCallbackWithBuffer", "setPreviewTexture", "setPreviewDisplay", "release").forEach { methodName ->
            try {
                XposedBridge.hookAllMethods(cameraClass, methodName, object : XC_MethodHook() {
                    override fun beforeHookedMethod(param: MethodHookParam) {
                        logOnce(packageName, methodName, "DRVCAM_FREE: Camera1.$methodName observed in $packageName")
                    }
                })
            } catch (error: Throwable) {
                XposedBridge.log("DRVCAM_FREE: unable to observe Camera1.$methodName in $packageName: ${error.javaClass.simpleName}")
            }
        }
    }
    private fun logOnce(packageName: String, event: String, message: String) {
        if (loggedEvents.add("$packageName:$event")) XposedBridge.log(message)
    }
    companion object {
        private val loggedEvents = ConcurrentHashMap.newKeySet<String>()
    }
}
