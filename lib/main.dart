import 'package:flutter/material.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const MesutIptvApp());
}

class MesutIptvApp extends StatelessWidget {
  const MesutIptvApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Mesut IPTV',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF11121A),
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFFE53945),
          brightness: Brightness.dark,
        ),
        useMaterial3: true,
      ),
      home: const TvHomeScreen(),
    );
  }
}

class TvHomeScreen extends StatefulWidget {
  const TvHomeScreen({super.key});

  @override
  State<TvHomeScreen> createState() => _TvHomeScreenState();
}

class _TvHomeScreenState extends State<TvHomeScreen> {
  int selected = 0;
  final channels = const [
    ('beIN Sports News-AR', 'Bulletin d’information EN DIRECT'),
    ('beIN Sport HD 1', 'Nouvelle-Calédonie vs Jamaïque'),
    ('beIN Sport HD 2', 'Pas d’EPG disponible'),
    ('beIN Sport HD 3', 'Malte vs Luxembourg'),
    ('beIN Sport HD 4', 'Toulouse vs Lorient'),
    ('beIN Sport HD 5', 'FC Machida Zelvia vs Gangwon FC'),
    ('beIN Sport HD 6', 'Delfina Breas Senesi ARG'),
    ('beIN Sport HD 7', 'Martin Landaluce vs Jiri Lehecka'),
    ('beIN Sport HD 8', 'Champions League'),
    ('beIN Sport HD 9', 'Coupe Al Shaqab'),
  ];

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 700;
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: EdgeInsets.all(wide ? 24 : 12),
          child: Row(
            children: [
              Expanded(
                flex: 43,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    const Text('MESUT IPTV', style: TextStyle(
                      fontSize: 18, fontWeight: FontWeight.w900,
                      letterSpacing: 2, color: Color(0xFFE9EAF0),
                    )),
                    const SizedBox(height: 18),
                    Expanded(
                      child: ListView.separated(
                        itemCount: channels.length,
                        separatorBuilder: (_, __) => const SizedBox(height: 5),
                        itemBuilder: (context, index) {
                          final active = selected == index;
                          return InkWell(
                            autofocus: index == 0,
                            onTap: () => setState(() => selected = index),
                            borderRadius: BorderRadius.circular(10),
                            child: AnimatedContainer(
                              duration: const Duration(milliseconds: 160),
                              padding: const EdgeInsets.symmetric(
                                horizontal: 12, vertical: 12,
                              ),
                              decoration: BoxDecoration(
                                color: active
                                    ? const Color(0xFFE53945)
                                    : const Color(0xFF252735),
                                borderRadius: BorderRadius.circular(10),
                                border: Border.all(
                                  color: active
                                      ? const Color(0xFFFF7A82)
                                      : Colors.white10,
                                ),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(channels[index].$1,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w800,
                                      fontSize: 14,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(channels[index].$2,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: Colors.white.withValues(alpha: .78),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          );
                        },
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 18),
              Expanded(
                flex: 57,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Expanded(
                      flex: 6,
                      child: Container(
                        decoration: BoxDecoration(
                          color: const Color(0xFF08090E),
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: Colors.white12),
                        ),
                        child: Center(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.play_circle_outline,
                                size: 54, color: Color(0xFFE53945)),
                              const SizedBox(height: 12),
                              Text(channels[selected].$1,
                                style: const TextStyle(
                                  fontSize: 19, fontWeight: FontWeight.w800,
                                ),
                              ),
                              const SizedBox(height: 6),
                              const Text('اختر قناة لبدء المعاينة',
                                style: TextStyle(color: Colors.white54)),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    Expanded(
                      flex: 4,
                      child: Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: const Color(0xFF292C3A),
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text('دليل البرامج',
                              style: TextStyle(fontWeight: FontWeight.w900,
                                fontSize: 18)),
                            const SizedBox(height: 16),
                            _ProgramRow(time: '15:00', state: 'LIVE',
                              title: channels[selected].$2,
                              subtitle: 'Sports généraux'),
                            const Divider(color: Colors.white12, height: 22),
                            const _ProgramRow(time: '15:30', state: 'NEXT',
                              title: 'البرنامج القادم',
                              subtitle: 'EPG — عند توفر بيانات المزود'),
                            const Spacer(),
                            Align(
                              alignment: Alignment.centerRight,
                              child: FilledButton.icon(
                                onPressed: () {},
                                icon: const Icon(Icons.fullscreen),
                                label: const Text('مشاهدة بملء الشاشة'),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ProgramRow extends StatelessWidget {
  const _ProgramRow({required this.time, required this.state,
    required this.title, required this.subtitle});
  final String time, state, title, subtitle;

  @override
  Widget build(BuildContext context) => Row(
    children: [
      SizedBox(width: 58, child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(time, style: const TextStyle(fontWeight: FontWeight.w900)),
          Text(state, style: const TextStyle(
            color: Color(0xFFE95A63), fontSize: 10,
            fontWeight: FontWeight.w900)),
        ],
      )),
      const SizedBox(width: 12),
      Expanded(child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, maxLines: 1, overflow: TextOverflow.ellipsis,
            style: const TextStyle(fontWeight: FontWeight.w800)),
          Text(subtitle, maxLines: 1, overflow: TextOverflow.ellipsis,
            style: const TextStyle(color: Colors.white54, fontSize: 12)),
        ],
      )),
    ],
  );
}
