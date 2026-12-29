enum SourceKind { image, video, rtsp }
class MediaSource {
  const MediaSource({required this.id, required this.name, required this.kind, this.path, this.uri});
  final String id, name;
  final SourceKind kind;
  final String? path, uri;
  Map<String, Object?> toJson() => {'id': id, 'name': name, 'kind': kind.name, 'path': path, 'uri': uri};
  factory MediaSource.fromJson(Map<String, dynamic> j) => MediaSource(
    id: j['id'] as String, name: j['name'] as String,
    kind: SourceKind.values.firstWhere((v) => v.name == j['kind'], orElse: () => SourceKind.video),
    path: j['path'] as String?, uri: j['uri'] as String?,
  );
}
