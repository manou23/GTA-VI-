import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../models/media_source.dart';

class SourceStore {
  static const key = 'drvcam.sources.v1';

  Future<List<MediaSource>> load() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(key);
    if (raw == null) return [];
    try {
      final decoded = jsonDecode(raw) as List<dynamic>;
      return decoded
          .map((entry) => MediaSource.fromJson(
                Map<String, dynamic>.from(entry as Map),
              ))
          .toList();
    } catch (_) {
      return [];
    }
  }

  Future<void> save(List<MediaSource> items) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(
      key,
      jsonEncode(items.map((item) => item.toJson()).toList()),
    );
  }
}
