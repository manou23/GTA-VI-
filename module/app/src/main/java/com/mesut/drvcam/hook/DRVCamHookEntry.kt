package com.mesut.drvcam.hook

import de.robv.android.xposed.IXposedHookLoadPackage
import de.robv.android.xposed.XposedBridge
import de.robv.android.xposed.callbacks.XC_LoadPackage

/**
 * Experimental LSPosed entry point.
 *
 * This first milestone proves that the module is loaded into a scoped process.
 * It deliberately does not hook or replace camera APIs yet.
 */
class DRVCamHookEntry : IXposedHookLoadPackage {
    override fun handleLoadPackage(param: XC_LoadPackage.LoadPackageParam) {
        XposedBridge.log(
            "DRVCAM_FREE: hook entry loaded package=${param.packageName} process=${param.processName}"
        )
    }
}
