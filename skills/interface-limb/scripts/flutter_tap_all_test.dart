// interface-limb: press every tappable control of a Flutter screen and report what each press did.
//
// Copy into the app's test/ folder, point `buildScreen` at the screen under test (wrapped in the app's theme and
// any providers it needs), then run:  flutter test test/flutter_tap_all_test.dart
//
// For each control:  ok    something outside the pressed control changed (a sheet, a route, a list, a snackbar);
//                    SELF  only the control itself changed (fine for a toggle, a fake otherwise);
//                    DEAD  nothing changed.
// It also runs Flutter's own accessibility guidelines (tap target size, labels, text contrast) and renders the
// screen at a phone, a tablet and a desktop size, saving a PNG of each under test/shots/ when SHOTS=1.
//
// On Flutter 3.50 and later import material from package:material_ui/material_ui.dart instead.
// Shots draw text in the test font (boxes) unless the app's fonts are loaded in setUpAll with FontLoader; the
// press and layout checks do not need real fonts.

import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';

// ---- point this at the screen under test ----
Widget buildScreen() => const MaterialApp(home: Scaffold(body: Center(child: Text('Replace buildScreen()'))));
// ----------------------------------------------

const sizes = {'phone': Size(390, 844), 'tablet': Size(820, 1180), 'desktop': Size(1440, 900)};

// Controls that are allowed to do nothing visible here (say why next to each), by their printed label.
const allowDead = <String>{};

// pumpAndSettle never settles on an endless spinner; fall back to a fixed pump.
Future<void> _settle(WidgetTester t) async {
  try {
    await t.pumpAndSettle(const Duration(milliseconds: 100), EnginePhase.sendSemanticsUpdate, const Duration(seconds: 5));
  } catch (_) {
    await t.pump(const Duration(seconds: 1));
  }
}

bool _tappable(Widget w) =>
    (w is ButtonStyleButton && w.onPressed != null) ||
    (w is IconButton && w.onPressed != null) ||
    (w is FloatingActionButton && w.onPressed != null) ||
    (w is InkWell && w.onTap != null) ||
    (w is GestureDetector && w.onTap != null) ||
    (w is ListTile && w.onTap != null) ||
    (w is Switch && w.onChanged != null) ||
    (w is Checkbox && w.onChanged != null) ||
    (w is PopupMenuButton);

// A cheap fingerprint of what is on screen: widget types and visible text, in order.
String _fingerprint(WidgetTester t, {Element? skip}) {
  final b = StringBuffer();
  for (final e in find.byWidgetPredicate((_) => true).evaluate()) {
    if (skip != null && _isWithin(e, skip)) continue;
    final w = e.widget;
    b.write(w.runtimeType);
    if (w is Text) b.write(':${w.data ?? w.textSpan?.toPlainText()}');
    if (w is EditableText) b.write(':${w.controller.text}');
    if (w is Switch) b.write(':${w.value}');
    if (w is Checkbox) b.write(':${w.value}');
    if (w is Icon) b.write(':${w.icon}');
    b.write('|');
  }
  return b.toString();
}

bool _isWithin(Element e, Element root) {
  if (identical(e, root)) return true;
  var found = false;
  e.visitAncestorElements((a) {
    if (identical(a, root)) { found = true; return false; }
    return true;
  });
  return found;
}

String _label(WidgetTester t, Finder f) {
  final texts = find.descendant(of: f, matching: find.byType(Text)).evaluate();
  if (texts.isNotEmpty) return (texts.first.widget as Text).data ?? '?';
  final w = f.evaluate().first.widget;
  if (w is IconButton) return 'icon:${w.tooltip ?? (w.icon is Icon ? (w.icon as Icon).icon.toString() : '?')}';
  return w.runtimeType.toString();
}

// Outermost tappable controls only: a button's inner InkWell is the same control.
List<Element> _controls() {
  final all = find.byWidgetPredicate(_tappable).evaluate().toList();
  return all.where((e) {
    var nested = false;
    e.visitAncestorElements((a) {
      if (_tappable(a.widget)) { nested = true; return false; }
      return true;
    });
    return !nested;
  }).toList();
}

Future<void> _pumpAt(WidgetTester t, Size s) async {
  t.view.physicalSize = s;
  t.view.devicePixelRatio = 1;
  await t.pumpWidget(buildScreen());
  await _settle(t);
}

void main() {
  tearDown(() {});

  testWidgets('every control does something', (t) async {
    addTearDown(t.view.reset);
    await _pumpAt(t, sizes['phone']!);
    final count = _controls().length;
    final report = <String>[];
    for (var i = 0; i < count; i++) {
      await _pumpAt(t, sizes['phone']!); // fresh screen for each press
      final els = _controls();
      if (i >= els.length) continue;
      final el = els[i];
      final f = find.byElementPredicate((e) => identical(e, el));
      final label = _label(t, f);
      final before = _fingerprint(t), beforeOutside = _fingerprint(t, skip: el);
      await t.ensureVisible(f);
      await t.tap(f, warnIfMissed: false);
      await _settle(t);
      final after = _fingerprint(t);
      final el2 = f.evaluate().isEmpty ? null : f.evaluate().first;
      final afterOutside = el2 == null ? after : _fingerprint(t, skip: el2);
      final verdict = beforeOutside != afterOutside ? 'ok  ' : (before != after ? 'SELF' : 'DEAD');
      report.add('$verdict  #$i  $label');
    }
    // ignore: avoid_print
    print('tap-all report (${report.length} controls; off-screen items of lazy lists are not reached):\n${report.join('\n')}');
    final dead = report.where((r) => r.startsWith('DEAD') && !allowDead.contains(r.split('  ').last)).toList();
    expect(dead, isEmpty, reason: 'controls that do nothing');
  });

  testWidgets('accessibility guidelines', (t) async {
    addTearDown(t.view.reset);
    final h = t.ensureSemantics();
    await _pumpAt(t, sizes['phone']!);
    await expectLater(t, meetsGuideline(androidTapTargetGuideline));
    await expectLater(t, meetsGuideline(iOSTapTargetGuideline));
    await expectLater(t, meetsGuideline(labeledTapTargetGuideline));
    await expectLater(t, meetsGuideline(textContrastGuideline));
    h.dispose();
  });

  for (final e in sizes.entries) {
    for (final dark in [false, true]) {
    for (final scale in [1.0, 2.0]) {
    final name = '${e.key}${dark ? '-dark' : ''}${scale > 1 ? '-text200' : ''}';
    testWidgets('renders at $name without overflow', (t) async {
      addTearDown(t.view.reset);
      addTearDown(t.platformDispatcher.clearAllTestValues);
      t.platformDispatcher.platformBrightnessTestValue = dark ? Brightness.dark : Brightness.light;
      t.platformDispatcher.textScaleFactorTestValue = scale;
      await _pumpAt(t, e.value);
      expect(t.takeException(), isNull, reason: 'layout error at $name');
      if (Platform.environment['SHOTS'] == '1') {
        final ro = t.renderObject<RenderRepaintBoundary>(find.byType(RepaintBoundary).first);
        final img = await t.runAsync(() => ro.toImage());
        final bytes = await t.runAsync(() => img!.toByteData(format: ui.ImageByteFormat.png));
        Directory('test/shots').createSync(recursive: true);
        File('test/shots/$name.png').writeAsBytesSync(bytes!.buffer.asUint8List());
      }
    });
    }
    }
  }
}
