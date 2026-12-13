# Verify apps that are not web pages

The same proof as on the web, by other tools: render at the real sizes, press every control, check the
accessibility floor, look at the result. Reading the code is not verifying it; when no tool can run here, say
"not run" and name what the owner should press.

## Contents
- The proof, in any stack
- Flutter
- iOS and Android, native or React Native
- Any mobile app: scripted flows
- Desktop apps
- When nothing can run here

## The proof, in any stack

1. **Render** the screen at each size class it ships to (a small phone, a large phone, a tablet, a desktop window)
   with real and empty data, both themes, and the largest text size the platform offers.
2. **Press every control** from a fresh screen and record what each did: ok (something outside it changed), self
   (only it changed: right for a toggle, a fake otherwise), dead (nothing).
3. **Run the platform's accessibility checks** (target size, labels, contrast) and fix what they find.
4. **Look** at the renders yourself ([review-by-eye.md](review-by-eye.md)); a passing check is not a good screen.
5. **Report** what ran, what failed, and what could not run (a real device's touch, haptics, a screen reader, sun).

## Flutter

[`scripts/flutter_tap_all_test.dart`](../scripts/flutter_tap_all_test.dart) is a test to copy into the app's
`test/` folder. Point `buildScreen()` at the screen wrapped in the app's theme and providers, then
`flutter test test/flutter_tap_all_test.dart` (add `SHOTS=1` for PNGs of each size in `test/shots/`). It:

- presses every outermost tappable control (buttons, icon buttons, ink wells, list tiles, switches, checkboxes,
  menus) from a fresh screen, prints ok, SELF or DEAD for each, and fails on any DEAD not listed in `allowDead`
  with a reason (items of a lazy list that are off screen are not reached: scroll to them in a test of their own);
- runs Flutter's own guidelines: `androidTapTargetGuideline` (48 dp), `iOSTapTargetGuideline` (44 pt),
  `labeledTapTargetGuideline`, `textContrastGuideline`;
- renders at phone, tablet and desktop sizes, each light and dark, at normal and 200 % text, and fails on layout
  errors (overflow stripes); an endless spinner does not hang it.

Also: `flutter analyze` clean; golden tests for screens that must not drift. Fonts must be loaded in `setUpAll`
for shots to show real text. Tested on a demo screen: it caught a dead button and an unlabeled switch.

## iOS and Android, native or React Native

- **Screens:** run on a simulator or emulator at two sizes; capture with `xcrun simctl io booted screenshot f.png`
  (iOS) or `adb exec-out screencap -p > f.png` (Android).
- **Accessibility:** Xcode Accessibility Inspector audit; Android Accessibility Scanner or Espresso
  `AccessibilityChecks.enable()`; React Native: every touchable has `accessibilityLabel` and `accessibilityRole`.
- **Large text:** iOS Dynamic Type at the largest accessibility size; Android font scale 2.0.

## Any mobile app: scripted flows

A flow runner (Maestro, Detox, XCUITest, Espresso) walks each job end to end: open, do the job, check the result
on the next screen and on every screen the ripple reaches ([system.md](../modes/system.md)). Write one flow per
main job; a flow that only taps and never checks a result proves nothing.

## Desktop apps

Render at the smallest supported window and a large one; tab through every control and check the focus order and
visible focus; check keyboard shortcuts do what the menu says; check high-contrast mode and 200 % scaling.

## When nothing can run here

Say so in the first line. Give the owner a short list to press on a real device, in order, each with what should
happen ("Tap Export: a file appears in Downloads"). Never write "verified" for read code.
