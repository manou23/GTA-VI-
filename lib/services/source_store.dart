import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/media_source.dart';
class SourceStore {
  static const key = 'drvcam.sources.v1';
  Future<List<MediaSource>> load() async {
    final p = await SharedPreferences.getInstance(), raw = (await SharedPreferences.getInstance()).getString(key);
    if (raw == null) return [];
    try { return (jsonDecode(raw) as List).map((e) => MediaSource.fromJson(Map<String, dynamic>.from(e as Map))).toList(); }
    catch (_) { return []; }
  }
  Future<void> save(List<MediaSource> items) async {
    final p = await SharedPreferences.getInstance();
    await p.setString(key, jsonEncode(items.map((e) => e.toJson()).toList()));
  }
}
