import 'package:flutter_test/flutter_test.dart';
import 'package:drvcam_free/models/media_source.dart';

void main() {
  test('media source survives JSON round trip', () {
    const original = MediaSource(
      id: 'source-1',
      name: 'sample.mp4',
      kind: SourceKind.video,
      path: '/data/user/0/com.mesut.drvcam/files/sample.mp4',
    );

    final restored = MediaSource.fromJson(original.toJson());

    expect(restored.id, original.id);
    expect(restored.name, original.name);
    expect(restored.kind, original.kind);
    expect(restored.path, original.path);
  });

  test('unknown source kind falls back safely', () {
    final restored = MediaSource.fromJson({
      'id': 'source-2',
      'name': 'unknown.bin',
      'kind': 'not-a-kind',
    });

    expect(restored.kind, SourceKind.video);
  });
}
