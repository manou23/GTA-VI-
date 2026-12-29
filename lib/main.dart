import 'dart:io';
import 'package:file_picker/file_picker.dart';
// The Material library remains the app's UI foundation on Flutter stable.
// ignore: deprecated_member_use
import 'package:flutter/material.dart';
import 'package:path_provider/path_provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:video_player/video_player.dart';
import 'models/media_source.dart';
import 'services/native_bridge.dart';
import 'services/source_store.dart';

void main() => runApp(const DrvCamApp());
const bg = Color(0xFF0C0B12), panel = Color(0xFF191722), accent = Color(0xFF9B7BFF), muted = Color(0xFFAAA5B8);

class DrvCamApp extends StatelessWidget {
  const DrvCamApp({super.key});
  @override Widget build(BuildContext context) => MaterialApp(
    title: 'DRVCAM Free', debugShowCheckedModeBanner: false,
    theme: ThemeData(brightness: Brightness.dark, scaffoldBackgroundColor: bg, colorScheme: const ColorScheme.dark(primary: accent, surface: panel), useMaterial3: true),
    home: const HomePage(),
  );
}
class HomePage extends StatefulWidget {
  const HomePage({super.key});
  @override State<HomePage> createState() => _HomePageState();
}
class _HomePageState extends State<HomePage> {
  final store = SourceStore();
  final native = NativeBridge();
  List<MediaSource> sources = [];
  List<Map<String, dynamic>> apps = [];
  Set<String> targetPackages = {};
  Map<String, dynamic> diagnostics = {};
  String? selected;
  int tab = 0;
  bool loading = true;

  @override void initState() { super.initState(); _load(); }
  Future<void> _load() async {
    final data = await store.load(), installed = await native.apps(), diag = await native.diagnostics();
    final prefs = await SharedPreferences.getInstance();
    final targets = prefs.getStringList('drvcam.targetPackages.v1') ?? <String>[];
    final savedSelection = await store.loadSelectedId();
    final selectedId = data.any((item) => item.id == savedSelection)
        ? savedSelection
        : (data.isEmpty ? null : data.first.id);
    if (!mounted) return;
    setState(() { sources = data; apps = installed; diagnostics = diag; targetPackages = targets.toSet(); selected = selectedId; loading = false; });
    if (selectedId != savedSelection) await store.saveSelectedId(selectedId);
  }
  Future<void> _save() => store.save(sources);
  Future<void> _toggleTarget(String packageName, bool enabled) async {
    final next = Set<String>.from(targetPackages);
    if (enabled) { next.add(packageName); } else { next.remove(packageName); }
    final prefs = await SharedPreferences.getInstance();
    await prefs.setStringList('drvcam.targetPackages.v1', next.toList()..sort());
    if (!mounted) return;
    setState(() => targetPackages = next);
  }
  void _toast(String s) => ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(s)));

  Future<void> _import() async {
    final result = await FilePicker.platform.pickFiles(type: FileType.custom, allowedExtensions: ['jpg','jpeg','png','webp','mp4','mov','mkv']);
    if (result == null || result.files.single.path == null || !mounted) return;
    final f = result.files.single;
    final ext = f.extension?.toLowerCase() ?? '';
    final kind = ['jpg', 'jpeg', 'png', 'webp'].contains(ext)
        ? SourceKind.image
        : SourceKind.video;
    final appDir = await getApplicationDocumentsDirectory();
    final mediaDir = Directory('${appDir.path}/drvcam_media');
    await mediaDir.create(recursive: true);
    final safeName = f.name.replaceAll(RegExp(r'[^a-zA-Z0-9._-]'), '_');
    final storedFile = await File(f.path!).copy(
      '${mediaDir.path}/${DateTime.now().microsecondsSinceEpoch}_$safeName',
    );
    if (!mounted) return;
    final item = MediaSource(
      id: DateTime.now().microsecondsSinceEpoch.toString(),
      name: f.name,
      kind: kind,
      path: storedFile.path,
    );
    setState(() { sources = [...sources, item]; selected = item.id; });
    await _save();
    await store.saveSelectedId(item.id);
  }
  Future<void> _addRtsp() async {
    final c = TextEditingController();
    final value = await showDialog<String>(context: context, builder: (ctx) => AlertDialog(
      title: const Text('Add RTSP stream'), content: TextField(controller: c, keyboardType: TextInputType.url, decoration: const InputDecoration(hintText: 'rtsp://host:8554/live')),
      actions: [TextButton(onPressed: () => Navigator.pop(ctx), child: const Text('Cancel')), FilledButton(onPressed: () => Navigator.pop(ctx, c.text.trim()), child: const Text('Add'))],
    ));
    c.dispose();
    if (!mounted || value == null) return;
    if (!value.startsWith('rtsp://')) { _toast('Address must start with rtsp://'); return; }
    final item = MediaSource(id: DateTime.now().microsecondsSinceEpoch.toString(), name: 'Live stream', kind: SourceKind.rtsp, uri: value);
    setState(() { sources = [...sources, item]; selected = item.id; });
    await _save();
  }
  Future<void> _preview(MediaSource item) async {
    if (item.kind == SourceKind.rtsp) {
      _toast('RTSP address is saved. Live playback needs the native VLC engine, which is not integrated yet.');
      return;
    }
    if (item.kind == SourceKind.image && item.path != null) {
      await showDialog<void>(context: context, builder: (_) => Dialog(child: Image.file(File(item.path!), fit: BoxFit.contain)));
      return;
    }
    final local = item.path != null, address = item.path ?? item.uri;
    if (address == null) return;
    final player = local ? VideoPlayerController.file(File(address)) : VideoPlayerController.networkUrl(Uri.parse(address));
    try {
      await player.initialize();
      if (!mounted) return;
      await player.play();
      if (!mounted) return;
      await showDialog<void>(context: context, builder: (ctx) => AlertDialog(
        title: Text(item.name), content: AspectRatio(aspectRatio: player.value.aspectRatio, child: VideoPlayer(player)),
        actions: [TextButton(onPressed: () { player.pause(); Navigator.pop(ctx); }, child: const Text('Close'))],
      ));
    } catch (e) { if (mounted) _toast('Preview failed: $e'); }
    finally { await player.dispose(); }
  }

  @override Widget build(BuildContext context) {
    final pages = [_home(), _library(), _apps(), _settings()];
    return Scaffold(
      appBar: AppBar(title: const Row(children: [Icon(Icons.camera_alt, color: accent), SizedBox(width: 9), Text('DRVCAM', style: TextStyle(fontWeight: FontWeight.w900, letterSpacing: 1)), SizedBox(width: 7), Text('FREE', style: TextStyle(color: accent, fontSize: 11, fontWeight: FontWeight.bold))]), actions: [IconButton(onPressed: _load, icon: const Icon(Icons.refresh))]),
      body: loading ? const Center(child: CircularProgressIndicator()) : SafeArea(child: pages[tab]),
      bottomNavigationBar: NavigationBar(selectedIndex: tab, onDestinationSelected: (v) => setState(() => tab = v), backgroundColor: panel, destinations: const [
        NavigationDestination(icon: Icon(Icons.dashboard_outlined), label: 'Home'),
        NavigationDestination(icon: Icon(Icons.video_library_outlined), label: 'Sources'),
        NavigationDestination(icon: Icon(Icons.apps), label: 'Apps'),
        NavigationDestination(icon: Icon(Icons.tune), label: 'Settings'),
      ]),
    );
  }
  Widget _home() {
    MediaSource? active;
    for (final item in sources) { if (item.id == selected) active = item; }
    return ListView(padding: const EdgeInsets.all(18), children: [
      Container(padding: const EdgeInsets.all(22), decoration: BoxDecoration(gradient: const LinearGradient(colors: [Color(0xFF352653), Color(0xFF191622)]), borderRadius: BorderRadius.circular(22), border: Border.all(color: accent.withValues(alpha: .35))),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('VIRTUAL CAMERA', style: TextStyle(color: muted, letterSpacing: 2, fontSize: 11)),
          const SizedBox(height: 12), const Text('Your camera.\nYour source.', style: TextStyle(fontSize: 29, fontWeight: FontWeight.w800, height: 1.15)),
          const SizedBox(height: 12), const Text('Manage media sources and target apps.', style: TextStyle(color: muted)),
          const SizedBox(height: 18), FilledButton.icon(onPressed: () => setState(() => tab = 1), icon: const Icon(Icons.add), label: const Text('Add source')),
        ])),
      const SizedBox(height: 18),
      Row(children: [Expanded(child: _stat('Sources', sources.length.toString(), Icons.video_collection)), const SizedBox(width: 10), Expanded(child: _stat('Installed apps', apps.length.toString(), Icons.apps))]),
      const SizedBox(height: 18), _heading('Target apps'),
      Card(child: ListTile(leading: const Icon(Icons.apps, color: accent), title: Text('${targetPackages.length} selected'), subtitle: const Text('Apps marked for future camera-hook integration'), onTap: () => setState(() => tab = 2))),
      const SizedBox(height: 18), _heading('Selected source'),
      Card(child: ListTile(leading: const Icon(Icons.camera, color: accent), title: Text(active?.name ?? 'No source selected'), subtitle: Text(active == null ? 'Import image, video or RTSP' : active.kind.name), onTap: () => setState(() => tab = 1))),
      const SizedBox(height: 18), _heading('System integration'),
      _status('Native camera engine', diagnostics['engineReady'] == true, diagnostics['engineMessage']?.toString() ?? 'Not verified'),
      _status('Root access', diagnostics['root'] == true, diagnostics['rootMessage']?.toString() ?? 'Not verified'),
      _status('LSPosed module', diagnostics['moduleActive'] == true, diagnostics['moduleMessage']?.toString() ?? 'Not verified'),
      const Padding(padding: EdgeInsets.only(top: 12), child: Text('System-wide Camera2 replacement is a separate native milestone and is not reported active until tested.', style: TextStyle(color: muted, fontSize: 12))),
    ]);
  }
  Widget _library() => ListView(padding: const EdgeInsets.all(18), children: [
    _heading('Camera sources'), const Text('Local media and network sources.', style: TextStyle(color: muted)), const SizedBox(height: 14),
    Row(children: [Expanded(child: OutlinedButton.icon(onPressed: _import, icon: const Icon(Icons.file_open), label: const Text('Import media'))), const SizedBox(width: 8), Expanded(child: OutlinedButton.icon(onPressed: _addRtsp, icon: const Icon(Icons.wifi_tethering), label: const Text('RTSP stream')))]),
    const SizedBox(height: 12),
    if (sources.isEmpty) const Padding(padding: EdgeInsets.all(30), child: Center(child: Text('No sources added yet', style: TextStyle(color: muted)))),
    ...sources.map((s) => Card(child: ListTile(
      leading: Icon(s.kind == SourceKind.image ? Icons.image : s.kind == SourceKind.rtsp ? Icons.wifi_tethering : Icons.movie, color: accent),
      title: Text(s.name, maxLines: 1, overflow: TextOverflow.ellipsis), subtitle: Text(s.kind.name),
      selected: selected == s.id, onTap: () async {
        setState(() => selected = s.id);
        await store.saveSelectedId(s.id);
      },
      trailing: PopupMenuButton<String>(onSelected: (v) async {
        if (v == 'preview') {
          _preview(s);
        }
        if (v == 'delete') {
          setState(() {
            sources = sources.where((x) => x.id != s.id).toList();
            if (selected == s.id) {
              selected = sources.isEmpty ? null : sources.first.id;
            }
          });
          await _save();
          await store.saveSelectedId(selected);
          if (s.path != null) {
            final mediaFile = File(s.path!);
            if (await mediaFile.exists()) await mediaFile.delete();
          }
        }
      }, itemBuilder: (_) => const [PopupMenuItem(value: 'preview', child: Text('Preview')), PopupMenuItem(value: 'delete', child: Text('Delete'))]),
    ))),
  ]);
  Widget _apps() => ListView(padding: const EdgeInsets.all(18), children: [
    _heading('Camera-using apps'), const Text('Installed launchable apps discovered on this device.', style: TextStyle(color: muted)), const SizedBox(height: 12),
    if (apps.isEmpty) const Card(child: ListTile(title: Text('App inventory unavailable'), subtitle: Text('Check package visibility on Android.'))),
    ...apps.map((a) {
      final packageName = a['package']?.toString() ?? '';
      final label = a['label']?.toString() ?? 'Android app';
      final checked = targetPackages.contains(packageName);
      return Card(child: CheckboxListTile(
        secondary: const Icon(Icons.android, color: accent),
        title: Text(label), subtitle: Text(packageName), value: checked,
        onChanged: packageName.isEmpty ? null : (value) => _toggleTarget(packageName, value ?? false),
        controlAffinity: ListTileControlAffinity.trailing,
      ));
    }),
    const SizedBox(height: 10),
    Text('${targetPackages.length} app(s) selected. This list is saved locally; selecting an app does not activate camera replacement until the LSPosed hook module is installed and enabled.', style: const TextStyle(color: muted, fontSize: 12)),
  ]);
  Widget _settings() => ListView(padding: const EdgeInsets.all(18), children: [
    _heading('Audio source'),
    const Card(child: Column(children: [
      ListTile(leading: Icon(Icons.mic_none), title: Text('Microphone'), subtitle: Text('Default input source')),
      Divider(height: 1), ListTile(leading: Icon(Icons.music_note), title: Text('Video audio'), subtitle: Text('Audio routing integration pending')),
      Divider(height: 1), ListTile(leading: Icon(Icons.graphic_eq), title: Text('Mix mode'), subtitle: Text('Microphone + video audio')),
    ])),
    const SizedBox(height: 18), _heading('Diagnostics'),
    _status('Camera engine', diagnostics['engineReady'] == true, diagnostics['engineMessage']?.toString() ?? 'Pending'),
    _status('Root', diagnostics['root'] == true, diagnostics['rootMessage']?.toString() ?? 'Not verified'),
    _status('LSPosed', diagnostics['moduleActive'] == true, diagnostics['moduleMessage']?.toString() ?? 'Not verified'),
    const SizedBox(height: 18), const Card(child: ListTile(leading: Icon(Icons.lock_open, color: accent), title: Text('Free edition'), subtitle: Text('No subscriptions or paid feature gates.'))),
  ]);
  Widget _stat(String title, String value, IconData icon) => Card(child: Padding(padding: const EdgeInsets.all(16), child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [Icon(icon, color: accent), const SizedBox(height: 10), Text(value, style: const TextStyle(fontSize: 25, fontWeight: FontWeight.bold)), Text(title, style: const TextStyle(color: muted))])));
  Widget _heading(String s) => Padding(padding: const EdgeInsets.only(bottom: 10), child: Text(s, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold)));
  Widget _status(String title, bool ready, String detail) => Card(child: ListTile(dense: true, leading: Icon(ready ? Icons.check_circle : Icons.info_outline, color: ready ? Colors.greenAccent : Colors.orangeAccent), title: Text(title), subtitle: Text(detail)));
}
