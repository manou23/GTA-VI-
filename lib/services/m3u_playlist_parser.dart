class IptvChannel {
  const IptvChannel({
    required this.name,
    required this.url,
    this.group,
    this.logo,
    this.tvgId,
  });

  final String name;
  final Uri url;
  final String? group;
  final String? logo;
  final String? tvgId;
}

/// Parses standard extended M3U playlists without assuming that every provider
/// formats attributes in the same order. Invalid or non-HTTP entries are skipped.
class M3uPlaylistParser {
  static List<IptvChannel> parse(String source, {Uri? playlistUri}) {
    final lines = source
        .replaceAll('\r\n', '\n')
        .replaceAll('\r', '\n')
        .split('\n');

    final channels = <IptvChannel>[];
    Map<String, String> attributes = {};
    String? displayName;
    String? group;

    for (final rawLine in lines) {
      final line = rawLine.trim();
      if (line.isEmpty || line.startsWith('#EXTM3U')) continue;

      if (line.startsWith('#EXTINF:')) {
        final comma = line.indexOf(',');
        final metadata = comma >= 0 ? line.substring(0, comma) : line;
        displayName = comma >= 0 ? line.substring(comma + 1).trim() : null;
        attributes = _parseAttributes(metadata);
        group = attributes['group-title'];
        continue;
      }

      if (line.startsWith('#')) {
        if (line.startsWith('#EXTGRP:')) {
          group = line.substring('#EXTGRP:'.length).trim();
        }
        continue;
      }

      final resolved = playlistUri == null
          ? Uri.tryParse(line)
          : playlistUri.resolve(line);
      if (resolved == null ||
          !resolved.hasScheme ||
          !{'http', 'https'}.contains(resolved.scheme.toLowerCase())) {
        attributes = {};
        displayName = null;
        group = null;
        continue;
      }

      final name = (displayName?.isNotEmpty == true
              ? displayName
              : attributes['tvg-name'])
          ?.trim();
      channels.add(IptvChannel(
        name: name?.isNotEmpty == true ? name! : 'Channel ${channels.length + 1}',
        url: resolved,
        group: group?.isNotEmpty == true ? group : null,
        logo: attributes['tvg-logo'],
        tvgId: attributes['tvg-id'],
      ));
      attributes = {};
      displayName = null;
      group = null;
    }

    return List.unmodifiable(channels);
  }

  static Map<String, String> _parseAttributes(String line) {
    final result = <String, String>{};
    final expression = RegExp(r'''([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s]+))''');
    for (final match in expression.allMatches(line)) {
      result[match.group(1)!.toLowerCase()] =
          match.group(2) ?? match.group(3) ?? match.group(4) ?? '';
    }
    return result;
  }
}
