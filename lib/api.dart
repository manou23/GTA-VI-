import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

late SharedPreferences prefs;

class Api {
  final String host, user, pass;
  Api(String h, this.user, this.pass) : host = h.trim().replaceAll(RegExp(r'/+$'), '');
  bool get isM3u => user.isEmpty;
  String get id => '$host|$user';
  List<Map<String,dynamic>>? _m3u;
  final Map<String,dynamic> _cache = {};
  final http.Client _client = http.Client();

  Future<http.Response> fetch(Uri uri, int seconds) async {
    Object? lastError;
    for (var attempt=0; attempt<3; attempt++) {
      try {
        final r=await _client.get(uri,headers: const {'User-Agent':'MesutIPTV/2.0','Accept':'*/*'})
          .timeout(Duration(seconds:seconds));
        if(r.statusCode<200 || r.statusCode>=300) throw http.ClientException('HTTP ${r.statusCode}',uri);
        return r;
      } catch(e) {
        lastError=e;
        if(attempt<2) await Future.delayed(Duration(milliseconds:350*(attempt+1)));
      }
    }
    throw Exception('Network request failed: $lastError');
  }

  Future<List<Map<String,dynamic>>> m3u() async {
    if(_m3u!=null) return _m3u!;
    final uri=Uri.tryParse(host);
    if(uri==null || !uri.hasScheme || uri.host.isEmpty) throw const FormatException('Invalid M3U URL');
    final r=await fetch(uri,120);
    final body=utf8.decode(r.bodyBytes,allowMalformed:true);
    if(!body.trimLeft().startsWith('#EXTM3U')) throw const FormatException('Invalid M3U playlist');
    final out=<Map<String,dynamic>>[];
    String? info;
    for(final raw in const LineSplitter().convert(body)) {
      final line=raw.trim();
      if(line.startsWith('#EXTINF')) { info=line; }
      else if(info!=null && line.isNotEmpty && !line.startsWith('#')) {
        String attr(String k)=>RegExp('$k="([^"]*)"',caseSensitive:false).firstMatch(info!)?.group(1)??'';
        final lower=line.toLowerCase();
        final vod=lower.contains('/movie/') || RegExp(r'\.(mp4|mkv|avi|mov|m4v)(\?.*)?$').hasMatch(lower);
        final group=attr('group-title').trim();
        final name=info.substring(info.lastIndexOf(',')+1).trim();
        out.add({'stream_id':line,'url':line,'kind':vod?'vod':'live','name':name.isEmpty?line:name,
          'stream_icon':attr('tvg-logo'),'category_id':group.isEmpty?'غير مصنف':group,
          'category_name':group.isEmpty?'غير مصنف':group});
        info=null;
      }
    }
    if(out.isEmpty) throw const FormatException('No playlist entries found');
    return _m3u=out;
  }

  Future<dynamic> get([String? action, Map<String,String>? extra]) async {
    if(isM3u) {
      final entries=await m3u();
      if(action==null) return {'user_info':{'auth':1}};
      if(action=='get_live_streams') return entries.where((e)=>e['kind']=='live').toList();
      if(action=='get_vod_streams') return entries.where((e)=>e['kind']=='vod').toList();
      if(action=='get_live_categories' || action=='get_vod_categories') {
        final kind=action=='get_live_categories'?'live':'vod';
        final groups=<String>{for(final e in entries.where((e)=>e['kind']==kind)) '${e['category_id']}'};
        return [for(final g in groups) {'category_id':g,'category_name':g}];
      }
      if(action=='get_series' || action=='get_series_categories') return [];
      if(action=='get_short_epg' || action=='get_simple_data_table') return {'epg_listings':[]};
      return <String,dynamic>{};
    }
    final q=<String,String>{'username':user,'password':pass};
    if(action!=null && action.isNotEmpty) q['action']=action;
    if(extra!=null) q.addAll(extra);
    final uri=Uri.parse('$host/player_api.php').replace(queryParameters:q);
    final cacheable=action!=null && !action.contains('epg') && !action.contains('data_table')
      && action!='get_vod_info' && action!='get_series_info';
    final key=uri.toString();
    if(cacheable && _cache.containsKey(key)) return _cache[key];
    final r=await fetch(uri,60);
    final data=jsonDecode(utf8.decode(r.bodyBytes,allowMalformed:true));
    if(data is Map && data['user_info'] is Map && data['user_info']['auth']!=null
      && '${data['user_info']['auth']}'!='1') throw const FormatException('Authentication failed');
    if(cacheable) _cache[key]=data;
    return data;
  }

  String url(String kind,dynamic streamId,String ext)=>
    '$host/$kind/${Uri.encodeComponent(user)}/${Uri.encodeComponent(pass)}/$streamId.$ext';
}

Set<String> get favs=>(prefs.getStringList('favs')??[]).toSet();
Future<void> toggleFav(String key) async {
  final values=favs;
  if(!values.add(key)) values.remove(key);
  await prefs.setStringList('favs',values.toList());
}
List<List<String>> get accounts=>[
  for(final value in prefs.getStringList('accounts')??[]) List<String>.from(jsonDecode(value) as List)
];
Future<void> saveAccounts(List<List<String>> values)=>prefs.setStringList(
  'accounts',[for(final a in values) jsonEncode(a)]
);
final lang=ValueNotifier<int>(0);
String tr(String value)=>value;
String b64(dynamic value) {
  try { return utf8.decode(base64.decode('$value')); } catch (_) { return '$value'; }
}
