import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SETTINGS } from './clockLogic';
import { generateAndroidTvProjectFiles } from './androidProjectGenerator';

test('android project generator produces complete manifest, service, boot receiver, and vector donut', () => {
  const files = generateAndroidTvProjectFiles({
    ...DEFAULT_SETTINGS,
    dismissKey: 'LONG_PRESS_BACK',
    opacityPercent: 90,
    clockFontSizePx: 36,
    donutIconSizePx: 58,
    cornerRadiusPx: 24,
  });

  const paths = files.map((f) => f.path);
  assert.ok(paths.includes('.github/workflows/build-release.yml'));
  assert.ok(paths.includes('gradle/wrapper/gradle-wrapper.properties'));
  assert.ok(paths.includes('app/proguard-rules.pro'));
  assert.ok(paths.includes('app/src/main/AndroidManifest.xml'));
  assert.ok(paths.includes('app/src/main/java/com/tvclock/overlay/OverlayClockService.kt'));
  assert.ok(paths.includes('app/src/main/java/com/tvclock/overlay/BootReceiver.kt'));
  assert.ok(paths.includes('app/src/main/java/com/tvclock/overlay/RemoteDismissAccessibilityService.kt'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_homer_donut.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_app_launcher.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/tv_banner.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/tv_card_selector.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/tv_button_selector.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_alarm_bell.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_reminder_star.xml'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_minimal_ring.xml'));

  const workflow = files.find((f) => f.path === '.github/workflows/build-release.yml')!;
  assert.match(workflow.content, /workflow_dispatch:/);
  assert.match(workflow.content, /release_tag:/);
  assert.match(workflow.content, /actions\/checkout@v5/);
  assert.match(workflow.content, /actions\/setup-java@v5/);
  assert.match(workflow.content, /android-actions\/setup-android@v4/);
  assert.match(workflow.content, /gradle\/actions\/setup-gradle@v6/);
  assert.match(workflow.content, /actions\/upload-artifact@v6/);
  assert.match(workflow.content, /softprops\/action-gh-release@v3/);
  assert.match(workflow.content, /TvClockOverlay-AndroidTV\.apk/);
  assert.match(workflow.content, /contents:\s*write/);

  const manifest = files.find((f) => f.path.endsWith('AndroidManifest.xml'))!;
  assert.match(manifest.content, /SYSTEM_ALERT_WINDOW/);
  assert.match(manifest.content, /RECEIVE_BOOT_COMPLETED/);
  assert.match(manifest.content, /LEANBACK_LAUNCHER/);
  assert.match(manifest.content, /@drawable\/ic_app_launcher/);
  assert.match(manifest.content, /@drawable\/tv_banner/);

  const overlay = files.find((f) => f.path.endsWith('OverlayClockService.kt'))!;
  assert.match(overlay.content, /FLAG_NOT_FOCUSABLE/);
  assert.match(overlay.content, /FLAG_NOT_TOUCHABLE/);
  assert.match(overlay.content, /resolveOverlayGravity/);
  assert.match(overlay.content, /pixelShiftOrbit/);
  assert.match(overlay.content, /Gravity\.TOP or Gravity\.END/);
  assert.match(overlay.content, /donutSizeDp/);
  assert.match(overlay.content, /cornerRadiusDp/);
  assert.match(overlay.content, /ic_alarm_bell/);
  assert.match(overlay.content, /ic_reminder_star/);
  assert.match(overlay.content, /ic_minimal_ring/);

  const mainActivity = files.find((f) => f.path.endsWith('MainActivity.kt'))!;
  assert.match(mainActivity.content, /applyPresetItems/);
  assert.match(mainActivity.content, /renderAlertsList/);
  assert.match(mainActivity.content, /btn_preset_workday/);
  assert.match(mainActivity.content, /btn_corner_bl/);
  assert.match(mainActivity.content, /btn_style_auto/);

  const remoteService = files.find((f) => f.path.endsWith('RemoteDismissAccessibilityService.kt'))!;
  assert.match(remoteService.content, /event\.isLongPress/);
  assert.match(remoteService.content, /prefs\.dismissOnAnyKey/);
  assert.match(remoteService.content, /event\.repeatCount == 0/);

  const prefs = files.find((f) => f.path.endsWith('PrefsManager.kt'))!;
  assert.match(prefs.content, /90/);
  assert.match(prefs.content, /36/);
  assert.match(prefs.content, /58/);
  assert.match(prefs.content, /24/);
  assert.match(prefs.content, /dismissOnAnyKey/);
  assert.match(prefs.content, /overlayCorner/);
  assert.match(prefs.content, /oledPixelShift/);
  assert.match(prefs.content, /alertIconStyle/);

  const overlayXml = files.find((f) => f.path.endsWith('overlay_clock.xml'))!;
  assert.match(overlayXml.content, /36sp/);
  assert.match(overlayXml.content, /58dp/);
  assert.match(overlayXml.content, /tv_alert_type/);

  const overlayBg = files.find((f) => f.path.endsWith('overlay_bg.xml'))!;
  assert.match(overlayBg.content, /24dp/);
});

test('synced workspace root contains automatic push workflow and materialized android-tv Gradle project', () => {
  const rootDir = process.cwd();
  const rootWorkflowPath = path.join(rootDir, '.github/workflows/build-release.yml');
  assert.ok(fs.existsSync(rootWorkflowPath), 'root .github/workflows/build-release.yml must exist');
  assert.ok(
    !fs.existsSync(path.join(rootDir, '.github/workflows/main.yml')),
    'empty main.yml workflow should not exist'
  );

  const rootWorkflow = fs.readFileSync(rootWorkflowPath, 'utf8');
  assert.match(rootWorkflow, /on:\s*\n\s*push:/);
  assert.match(rootWorkflow, /workflow_dispatch:/);
  assert.match(rootWorkflow, /actions\/checkout@v5/);
  assert.match(rootWorkflow, /actions\/setup-java@v5/);
  assert.match(rootWorkflow, /android-actions\/setup-android@v4/);
  assert.match(rootWorkflow, /gradle\/actions\/setup-gradle@v6/);
  assert.match(rootWorkflow, /actions\/upload-artifact@v6/);
  assert.match(rootWorkflow, /working-directory: android-tv/);
  assert.match(rootWorkflow, /gradle assembleDebug --no-daemon --stacktrace/);
  assert.match(rootWorkflow, /softprops\/action-gh-release@v3/);
  assert.match(rootWorkflow, /TvClockOverlay-AndroidTV\.apk/);

  const expectedAndroidFiles = [
    'android-tv/settings.gradle.kts',
    'android-tv/build.gradle.kts',
    'android-tv/app/build.gradle.kts',
    'android-tv/app/proguard-rules.pro',
    'android-tv/app/src/main/AndroidManifest.xml',
    'android-tv/app/src/main/java/com/tvclock/overlay/MainActivity.kt',
    'android-tv/app/src/main/java/com/tvclock/overlay/OverlayClockService.kt',
    'android-tv/app/src/main/java/com/tvclock/overlay/RemoteDismissAccessibilityService.kt',
    'android-tv/app/src/main/res/drawable/ic_app_launcher.xml',
    'android-tv/app/src/main/res/drawable/tv_banner.xml',
    'android-tv/app/src/main/res/drawable/tv_card_selector.xml',
    'android-tv/app/src/main/res/drawable/tv_button_selector.xml',
    'android-tv/app/src/main/res/drawable/ic_alarm_bell.xml',
    'android-tv/app/src/main/res/drawable/ic_reminder_star.xml',
    'android-tv/app/src/main/res/drawable/ic_minimal_ring.xml',
  ];

  for (const rel of expectedAndroidFiles) {
    assert.ok(fs.existsSync(path.join(rootDir, rel)), `Missing materialized file: ${rel}`);
  }

  const materializedPrefs = fs.readFileSync(
    path.join(rootDir, 'android-tv/app/src/main/java/com/tvclock/overlay/PrefsManager.kt'),
    'utf8'
  );
  assert.match(materializedPrefs, /getBoolean\("dismiss_any_key", true\)/);
  assert.match(materializedPrefs, /getString\("overlay_corner", "top_right"\)/);
  assert.match(materializedPrefs, /getBoolean\("oled_pixel_shift", true\)/);
  assert.match(materializedPrefs, /getString\("alert_icon_style", "auto_by_type"\)/);
});
