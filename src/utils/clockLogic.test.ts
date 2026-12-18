import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAlertPreset,
  createAlarmAlert,
  createReminderAlert,
  createTimerAlert,
  dismissAllTriggeredAlerts,
  formatClockTime,
  formatCountdown,
  getNearestRunningTimer,
  getOledPixelShiftOffset,
  resolveAlertVisualBadge,
  shouldDismissAlertOnRemoteKey,
  tickAlerts,
} from './clockLogic';

test('formatClockTime handles 24h and 12h modes with and without seconds', () => {
  const d = new Date(2026, 11, 4, 15, 7, 9);
  assert.deepEqual(formatClockTime(d, true, false), { time: '15:07' });
  assert.deepEqual(formatClockTime(d, true, true), { time: '15:07:09' });
  assert.deepEqual(formatClockTime(d, false, false), { time: '03:07', period: 'PM' });
});

test('formatCountdown formats mm:ss and hh:mm:ss cleanly', () => {
  assert.equal(formatCountdown(65), '01:05');
  assert.equal(formatCountdown(3661), '01:01:01');
  assert.equal(formatCountdown(-5), '00:00');
});

test('timer counts down and triggers silently at zero', () => {
  const timer = createTimerAlert('Пицца', 0, 2);
  const now = new Date(2026, 11, 4, 20, 0, 0);

  const step1 = tickAlerts([timer], now, 1);
  assert.equal(step1.newlyTriggered.length, 0);
  assert.equal(step1.nextAlerts[0].remainingSec, 1);
  assert.equal(step1.nextAlerts[0].triggered, false);

  const step2 = tickAlerts(step1.nextAlerts, now, 1);
  assert.equal(step2.newlyTriggered.length, 1);
  assert.equal(step2.nextAlerts[0].remainingSec, 0);
  assert.equal(step2.nextAlerts[0].triggered, true);
});

test('alarm and reminder trigger only once per target minute', () => {
  const alarm = createAlarmAlert('Утро', '08:30', true);
  const reminder = createReminderAlert('Сериал', '08:30');
  const matchTime = new Date(2026, 11, 4, 8, 30, 15);

  const first = tickAlerts([alarm, reminder], matchTime, 1);
  assert.equal(first.newlyTriggered.length, 2);
  assert.equal(first.nextAlerts[0].triggered, true);
  assert.equal(first.nextAlerts[1].triggered, true);

  // Dismissing in the same minute must not immediately re-trigger in the same minute
  const dismissed = dismissAllTriggeredAlerts(first.nextAlerts);
  assert.equal(dismissed[0].triggered, false);
  assert.equal(dismissed[0].enabled, true); // daily repeat stays armed
  assert.equal(dismissed[1].enabled, false); // one-time reminder disables after dismiss

  const sameMinute = tickAlerts(dismissed, new Date(2026, 11, 4, 8, 30, 45), 1);
  assert.equal(sameMinute.newlyTriggered.length, 0);
});

test('remote dismiss never intercepts normal D-pad navigation or inactive alerts', () => {
  // No active alert -> even pressing the dismiss key must not consume or interfere
  assert.deepEqual(
    shouldDismissAlertOnRemoteKey('KEYCODE_PROG_RED', false, 'KEYCODE_PROG_RED', false),
    { shouldDismiss: false, consumed: false }
  );

  // Active alert, but user presses D-pad arrows or OK in another TV app -> ignored, passes through
  for (const navKey of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape']) {
    assert.deepEqual(
      shouldDismissAlertOnRemoteKey(navKey, false, 'KEYCODE_PROG_RED', true),
      { shouldDismiss: false, consumed: false }
    );
  }

  // Long-press Back mode: short Escape does not dismiss; long-press Escape dismisses
  assert.deepEqual(
    shouldDismissAlertOnRemoteKey('Escape', false, 'LONG_PRESS_BACK', true),
    { shouldDismiss: false, consumed: false }
  );
  assert.deepEqual(
    shouldDismissAlertOnRemoteKey('Escape', true, 'LONG_PRESS_BACK', true),
    { shouldDismiss: true, consumed: true }
  );

  // Red button dismisses when active
  assert.deepEqual(
    shouldDismissAlertOnRemoteKey('KEYCODE_PROG_RED', false, 'KEYCODE_PROG_RED', true),
    { shouldDismiss: true, consumed: true }
  );

  // ANY_KEY mode: does nothing when no alert is active
  assert.deepEqual(
    shouldDismissAlertOnRemoteKey('ArrowRight', false, 'ANY_KEY', false),
    { shouldDismiss: false, consumed: false }
  );

  // ANY_KEY mode: any button dismisses active alert AND passes through (consumed: false)
  for (const anyKey of ['ArrowRight', 'Enter', 'Escape', 'Home', 'KEYCODE_PROG_RED', 'a']) {
    assert.deepEqual(
      shouldDismissAlertOnRemoteKey(anyKey, false, 'ANY_KEY', true),
      { shouldDismiss: true, consumed: false }
    );
  }

  // Pure modifier keys do not accidentally dismiss
  assert.deepEqual(
    shouldDismissAlertOnRemoteKey('Shift', false, 'ANY_KEY', true),
    { shouldDismiss: false, consumed: false }
  );
});

test('applyAlertPreset adds curated alerts and skips duplicates on repeat', () => {
  const first = applyAlertPreset([], 'workday');
  assert.equal(first.addedCount, 3);
  assert.equal(first.nextAlerts.length, 3);

  const second = applyAlertPreset(first.nextAlerts, 'workday');
  assert.equal(second.addedCount, 0);
  assert.equal(second.nextAlerts.length, 3);

  const evening = applyAlertPreset(second.nextAlerts, 'evening');
  assert.equal(evening.addedCount, 3);
  assert.equal(evening.nextAlerts.length, 6);
});

test('getNearestRunningTimer picks timer closest to completion and calculates ratios', () => {
  const tLong = createTimerAlert('Долгий', 10, 0);
  const tShort = { ...createTimerAlert('Короткий', 2, 0), remainingSec: 30, durationSec: 120 };
  const tDone = { ...createTimerAlert('Готов', 1, 0), remainingSec: 0, triggered: true };

  const nearest = getNearestRunningTimer([tLong, tShort, tDone]);
  assert.ok(nearest);
  assert.equal(nearest.title, 'Короткий');
  assert.equal(nearest.remainingSec, 30);
  assert.equal(nearest.remainingRatio, 0.25);
  assert.equal(nearest.elapsedRatio, 0.75);

  assert.equal(getNearestRunningTimer([tDone]), null);
});

test('getOledPixelShiftOffset stays zero when disabled and cycles subtly when enabled', () => {
  assert.deepEqual(getOledPixelShiftOffset(45, false), { dx: 0, dy: 0 });
  assert.deepEqual(getOledPixelShiftOffset(0, true, 30), { dx: 0, dy: 0 });
  assert.deepEqual(getOledPixelShiftOffset(30, true, 30), { dx: 2, dy: 0 });
  assert.deepEqual(getOledPixelShiftOffset(60, true, 30), { dx: 3, dy: 2 });
  assert.deepEqual(getOledPixelShiftOffset(240, true, 30), { dx: 0, dy: 0 });
});

test('resolveAlertVisualBadge chooses distinct icons per alert type or honors explicit style', () => {
  assert.equal(resolveAlertVisualBadge('timer', 'auto_by_type').iconKind, 'homer_donut');
  assert.equal(resolveAlertVisualBadge('alarm', 'auto_by_type').iconKind, 'neon_bell');
  assert.equal(resolveAlertVisualBadge('reminder', 'auto_by_type').iconKind, 'reminder_star');

  assert.equal(resolveAlertVisualBadge('timer', 'neon_bell').iconKind, 'neon_bell');
  assert.equal(resolveAlertVisualBadge('alarm', 'minimal_pulse').iconKind, 'minimal_pulse');
  assert.equal(resolveAlertVisualBadge('alarm', 'homer_donut').iconKind, 'homer_donut');
});
