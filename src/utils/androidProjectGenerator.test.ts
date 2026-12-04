import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from './clockLogic';
import { generateAndroidTvProjectFiles } from './androidProjectGenerator';

test('android project generator produces complete manifest, service, boot receiver, and vector donut', () => {
  const files = generateAndroidTvProjectFiles({
    ...DEFAULT_SETTINGS,
    dismissKey: 'LONG_PRESS_BACK',
    opacityPercent: 90,
  });

  const paths = files.map((f) => f.path);
  assert.ok(paths.includes('app/src/main/AndroidManifest.xml'));
  assert.ok(paths.includes('app/src/main/java/com/tvclock/overlay/OverlayClockService.kt'));
  assert.ok(paths.includes('app/src/main/java/com/tvclock/overlay/BootReceiver.kt'));
  assert.ok(paths.includes('app/src/main/java/com/tvclock/overlay/RemoteDismissAccessibilityService.kt'));
  assert.ok(paths.includes('app/src/main/res/drawable/ic_homer_donut.xml'));

  const manifest = files.find((f) => f.path.endsWith('AndroidManifest.xml'))!;
  assert.match(manifest.content, /SYSTEM_ALERT_WINDOW/);
  assert.match(manifest.content, /RECEIVE_BOOT_COMPLETED/);
  assert.match(manifest.content, /LEANBACK_LAUNCHER/);

  const overlay = files.find((f) => f.path.endsWith('OverlayClockService.kt'))!;
  assert.match(overlay.content, /FLAG_NOT_FOCUSABLE/);
  assert.match(overlay.content, /FLAG_NOT_TOUCHABLE/);
  assert.match(overlay.content, /Gravity\.TOP or Gravity\.END/);

  const remoteService = files.find((f) => f.path.endsWith('RemoteDismissAccessibilityService.kt'))!;
  assert.match(remoteService.content, /event\.isLongPress/);

  const prefs = files.find((f) => f.path.endsWith('PrefsManager.kt'))!;
  assert.match(prefs.content, /90/);
});
