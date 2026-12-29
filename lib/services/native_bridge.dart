import 'package:flutter/services.dart';
class NativeBridge {
  static const channel = MethodChannel('com.mesut.drvcam/native');
  Future<Map<String, dynamic>> diagnostics() async {
    try { return await channel.invokeMapMethod<String, dynamic>('diagnostics') ?? {}; }
    on PlatformException catch (e) { return {'engineReady': false, 'engineMessage': e.message ?? e.code}; }
    on MissingPluginException { return {'engineReady': false, 'engineMessage': 'Native bridge unavailable'}; }
  }
  Future<List<Map<String, dynamic>>> apps() async {
    try {
      final result = await channel.invokeListMethod<dynamic>('installedApps') ?? [];
      return result.whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
    } catch (_) { return []; }
  }
}
