export type AlertType = 'timer' | 'alarm' | 'reminder';

export type RemoteDismissKey =
  | 'ANY_KEY'
  | 'KEYCODE_PROG_RED'
  | 'KEYCODE_MEDIA_STOP'
  | 'LONG_PRESS_BACK'
  | 'KEYCODE_F12';

export type OverlayCorner =
  | 'top_left'
  | 'top_right'
  | 'bottom_left'
  | 'bottom_right';

export type AlertIconStyle =
  | 'auto_by_type'
  | 'homer_donut'
  | 'neon_bell'
  | 'minimal_pulse';

export type SimulatedTvApp = 'cinema' | 'youtube' | 'clock_menu';

export interface ClockSettings {
  overlayEnabled: boolean;
  autostartOnBoot: boolean;
  use24Hour: boolean;
  showSeconds: boolean;
  showDate: boolean;
  opacityPercent: number;
  clockFontSizePx: number;
  donutIconSizePx: number;
  cornerRadiusPx: number;
  edgePaddingPx: number;
  overlayCorner: OverlayCorner;
  oledPixelShift: boolean;
  alertIconStyle: AlertIconStyle;
  dismissKey: RemoteDismissKey;
  soundEnabled: false;
}

export interface AlertItem {
  id: string;
  type: AlertType;
  title: string;
  enabled: boolean;
  durationSec?: number;
  remainingSec?: number;
  targetTime?: string;
  repeatDaily?: boolean;
  triggered: boolean;
  lastTriggeredMinuteKey?: string;
}

export interface RemoteKeyMeta {
  id: RemoteDismissKey;
  label: string;
  shortLabel: string;
  androidKeycodeConst: string;
  keyboardShortcut: string;
  description: string;
}

export const REMOTE_DISMISS_KEYS: RemoteKeyMeta[] = [
  {
    id: 'ANY_KEY',
    label: 'Любая кнопка пульта',
    shortLabel: 'Любая кнопка',
    androidKeycodeConst: 'Any KeyEvent.ACTION_DOWN (без блокировки)',
    keyboardShortcut: 'Любая клавиша / кнопка пульта',
    description: 'При активной иконке нажатие любой кнопки сбрасывает уведомление и сразу передаёт сигнал в ТВ-приложение.',
  },
  {
    id: 'KEYCODE_PROG_RED',
    label: 'Красная кнопка пульта (PROG_RED)',
    shortLabel: 'Красная кнопка',
    androidKeycodeConst: 'KeyEvent.KEYCODE_PROG_RED',
    keyboardShortcut: 'R / Красная кнопка',
    description: 'Выделенная цветная кнопка — никогда не используется в навигации других приложений.',
  },
  {
    id: 'KEYCODE_MEDIA_STOP',
    label: 'Кнопка «Стоп» (MEDIA_STOP)',
    shortLabel: 'Стоп',
    androidKeycodeConst: 'KeyEvent.KEYCODE_MEDIA_STOP',
    keyboardShortcut: 'S / Стоп',
    description: 'Отдельная клавиша остановки на пульте, безопасна при просмотре меню.',
  },
  {
    id: 'LONG_PRESS_BACK',
    label: 'Удержание «Назад» 1.5 сек (LONG_PRESS BACK)',
    shortLabel: 'Удержание Назад',
    androidKeycodeConst: 'KeyEvent.KEYCODE_BACK (Long Press)',
    keyboardShortcut: 'Удержание Esc / Back',
    description: 'Обычное короткое нажатие «Назад» работает в других приложениях, удержание сбрасывает иконку.',
  },
  {
    id: 'KEYCODE_F12',
    label: 'Сервисная кнопка F12 (KEYCODE_F12)',
    shortLabel: 'F12 / Переназначенная',
    androidKeycodeConst: 'KeyEvent.KEYCODE_F12',
    keyboardShortcut: 'F12',
    description: 'Удобно при переназначении клавиш через Button Mapper или на аэропультах.',
  },
];

export interface OverlayCornerMeta {
  id: OverlayCorner;
  label: string;
  shortLabel: string;
  androidGravity: string;
}

export const OVERLAY_CORNERS: OverlayCornerMeta[] = [
  {
    id: 'top_left',
    label: 'Верхний левый',
    shortLabel: 'Сверху слева',
    androidGravity: 'Gravity.TOP or Gravity.START',
  },
  {
    id: 'top_right',
    label: 'Верхний правый',
    shortLabel: 'Сверху справа',
    androidGravity: 'Gravity.TOP or Gravity.END',
  },
  {
    id: 'bottom_left',
    label: 'Нижний левый',
    shortLabel: 'Снизу слева',
    androidGravity: 'Gravity.BOTTOM or Gravity.START',
  },
  {
    id: 'bottom_right',
    label: 'Нижний правый',
    shortLabel: 'Снизу справа',
    androidGravity: 'Gravity.BOTTOM or Gravity.END',
  },
];

export interface AlertStyleMeta {
  id: AlertIconStyle;
  label: string;
  description: string;
}

export const ALERT_ICON_STYLES: AlertStyleMeta[] = [
  {
    id: 'auto_by_type',
    label: 'Разные по типу сигнала',
    description: 'Таймер — Гомер с пончиком, будильник — неоновый звонок, напоминание — звезда.',
  },
  {
    id: 'homer_donut',
    label: 'Всегда Гомер с пончиком',
    description: 'Классическая анимация Гомера с розовым пончиком для любых срабатываний.',
  },
  {
    id: 'neon_bell',
    label: 'Янтарный колокольчик',
    description: 'Чёткий пульсирующий колокольчик для будильников и важных дел.',
  },
  {
    id: 'minimal_pulse',
    label: 'Минималистичное кольцо',
    description: 'Аккуратный световой маячок без иллюстраций, не отвлекает от фильма.',
  },
];

export const DEFAULT_SETTINGS: ClockSettings = {
  overlayEnabled: true,
  autostartOnBoot: true,
  use24Hour: true,
  showSeconds: false,
  showDate: true,
  opacityPercent: 85,
  clockFontSizePx: 28,
  donutIconSizePx: 40,
  cornerRadiusPx: 12,
  edgePaddingPx: 28,
  overlayCorner: 'top_right',
  oledPixelShift: true,
  alertIconStyle: 'auto_by_type',
  dismissKey: 'ANY_KEY',
  soundEnabled: false,
};

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'timer-tea',
    type: 'timer',
    title: 'Чай готов',
    enabled: true,
    durationSec: 300,
    remainingSec: 300,
    triggered: false,
  },
  {
    id: 'alarm-morning',
    type: 'alarm',
    title: 'Подъём',
    enabled: false,
    targetTime: '08:00',
    repeatDaily: true,
    triggered: false,
  },
  {
    id: 'reminder-series',
    type: 'reminder',
    title: 'Проверить духовку',
    enabled: true,
    targetTime: '21:30',
    repeatDaily: false,
    triggered: false,
  },
];

export function formatClockTime(
  date: Date,
  use24Hour: boolean,
  showSeconds: boolean
): { time: string; period?: string } {
  const hours24 = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');

  if (use24Hour) {
    const h = hours24.toString().padStart(2, '0');
    return {
      time: showSeconds ? `${h}:${minutes}:${seconds}` : `${h}:${minutes}`,
    };
  }

  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  const h12 = hours12.toString().padStart(2, '0');
  return {
    time: showSeconds ? `${h12}:${minutes}:${seconds}` : `${h12}:${minutes}`,
    period,
  };
}

const RU_DAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const RU_MONTHS = [
  'янв',
  'фев',
  'мар',
  'апр',
  'мая',
  'июн',
  'июл',
  'авг',
  'сен',
  'окт',
  'ноя',
  'дек',
];

export function formatRussianDate(date: Date): string {
  const dayName = RU_DAYS[date.getDay()];
  const dayNum = date.getDate();
  const monthName = RU_MONTHS[date.getMonth()];
  return `${dayName}, ${dayNum} ${monthName}`;
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${hrs.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

export function getMinuteKey(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  const hh = date.getHours().toString().padStart(2, '0');
  const mm = date.getMinutes().toString().padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

export function getTimeHHMM(date: Date): string {
  const hh = date.getHours().toString().padStart(2, '0');
  const mm = date.getMinutes().toString().padStart(2, '0');
  return `${hh}:${mm}`;
}

export function tickAlerts(
  alerts: AlertItem[],
  now: Date,
  elapsedSec: number = 1
): { nextAlerts: AlertItem[]; newlyTriggered: AlertItem[] } {
  const currentHHMM = getTimeHHMM(now);
  const currentMinuteKey = getMinuteKey(now);
  const newlyTriggered: AlertItem[] = [];

  const nextAlerts = alerts.map((alert) => {
    if (!alert.enabled) {
      return alert;
    }

    if (alert.type === 'timer') {
      if (alert.triggered) {
        return alert;
      }
      const prevRemaining = alert.remainingSec ?? alert.durationSec ?? 0;
      const nextRemaining = Math.max(0, prevRemaining - elapsedSec);
      if (nextRemaining === 0 && prevRemaining > 0) {
        const updated: AlertItem = {
          ...alert,
          remainingSec: 0,
          triggered: true,
        };
        newlyTriggered.push(updated);
        return updated;
      }
      return {
        ...alert,
        remainingSec: nextRemaining,
      };
    }

    // Alarm or Reminder matched by HH:MM once per minuteKey
    if (
      alert.targetTime === currentHHMM &&
      alert.lastTriggeredMinuteKey !== currentMinuteKey &&
      !alert.triggered
    ) {
      const updated: AlertItem = {
        ...alert,
        triggered: true,
        lastTriggeredMinuteKey: currentMinuteKey,
      };
      newlyTriggered.push(updated);
      return updated;
    }

    return alert;
  });

  return { nextAlerts, newlyTriggered };
}

export function dismissAllTriggeredAlerts(alerts: AlertItem[]): AlertItem[] {
  return alerts.map((alert) => {
    if (!alert.triggered) {
      return alert;
    }
    if (alert.type === 'timer') {
      return {
        ...alert,
        triggered: false,
        enabled: false,
        remainingSec: alert.durationSec ?? 0,
      };
    }
    if (alert.type === 'reminder') {
      return {
        ...alert,
        triggered: false,
        enabled: false,
      };
    }
    // Daily alarm stays enabled if repeatDaily, otherwise turns off
    return {
      ...alert,
      triggered: false,
      enabled: Boolean(alert.repeatDaily),
    };
  });
}

export function shouldDismissAlertOnRemoteKey(
  pressedKey: string,
  isLongPress: boolean,
  configuredKey: RemoteDismissKey,
  hasActiveAlert: boolean
): { shouldDismiss: boolean; consumed: boolean } {
  // Never interfere with other TV apps when no alert is active
  if (!hasActiveAlert) {
    return { shouldDismiss: false, consumed: false };
  }

  if (configuredKey === 'ANY_KEY') {
    const isModifierOnly =
      pressedKey === 'Shift' ||
      pressedKey === 'Control' ||
      pressedKey === 'Alt' ||
      pressedKey === 'Meta' ||
      pressedKey === 'CapsLock' ||
      pressedKey === 'Tab';
    if (isModifierOnly || !pressedKey) {
      return { shouldDismiss: false, consumed: false };
    }
    // Dismiss visual alert on ANY button press while letting the key pass through to the TV app
    return { shouldDismiss: true, consumed: false };
  }

  let matched = false;
  switch (configuredKey) {
    case 'KEYCODE_PROG_RED':
      matched = pressedKey === 'KEYCODE_PROG_RED' || pressedKey === 'Red' || pressedKey === 'r' || pressedKey === 'R';
      break;
    case 'KEYCODE_MEDIA_STOP':
      matched = pressedKey === 'KEYCODE_MEDIA_STOP' || pressedKey === 'Stop' || pressedKey === 's' || pressedKey === 'S';
      break;
    case 'LONG_PRESS_BACK':
      matched =
        isLongPress &&
        (pressedKey === 'KEYCODE_BACK' || pressedKey === 'Back' || pressedKey === 'Escape');
      break;
    case 'KEYCODE_F12':
      matched = pressedKey === 'KEYCODE_F12' || pressedKey === 'F12';
      break;
  }

  if (!matched) {
    // Normal D-pad arrows, OK, short Back, Volume, etc. ALWAYS pass through untouched
    return { shouldDismiss: false, consumed: false };
  }

  // Passive dismissal: clears visual icon while never trapping normal TV navigation
  return { shouldDismiss: true, consumed: true };
}

export function createTimerAlert(
  title: string,
  minutes: number,
  seconds: number = 0
): AlertItem {
  const safeMins = Math.max(0, Math.floor(minutes));
  const safeSecs = Math.max(0, Math.floor(seconds));
  const totalSec = Math.max(1, safeMins * 60 + safeSecs);
  return {
    id: `timer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'timer',
    title: title.trim() || 'Таймер',
    enabled: true,
    durationSec: totalSec,
    remainingSec: totalSec,
    triggered: false,
  };
}

export function createAlarmAlert(
  title: string,
  targetTime: string,
  repeatDaily: boolean
): AlertItem {
  return {
    id: `alarm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'alarm',
    title: title.trim() || 'Будильник',
    enabled: true,
    targetTime,
    repeatDaily,
    triggered: false,
  };
}

export function createReminderAlert(
  title: string,
  targetTime: string
): AlertItem {
  return {
    id: `reminder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type: 'reminder',
    title: title.trim() || 'Напоминание',
    enabled: true,
    targetTime,
    repeatDaily: false,
    triggered: false,
  };
}

export type AlertPresetId = 'workday' | 'evening' | 'morning';

export interface AlertPresetItemTemplate {
  type: AlertType;
  title: string;
  minutes?: number;
  targetTime?: string;
  repeatDaily?: boolean;
}

export interface AlertPreset {
  id: AlertPresetId;
  label: string;
  summary: string;
  items: AlertPresetItemTemplate[];
}

export const ALERT_PRESETS: AlertPreset[] = [
  {
    id: 'workday',
    label: 'Рабочее время',
    summary: 'Перерыв 13:00, разминка глаз 16:00, фокус-таймер 25 мин',
    items: [
      { type: 'reminder', title: 'Перерыв на обед', targetTime: '13:00' },
      { type: 'reminder', title: 'Разминка для глаз', targetTime: '16:00' },
      { type: 'timer', title: 'Помодоро-фокус', minutes: 25 },
    ],
  },
  {
    id: 'evening',
    label: 'Вечер отдыха',
    summary: 'Чай 15 мин, подготовка ко сну 22:30, выключить ТВ 23:00',
    items: [
      { type: 'timer', title: 'Заварить чай', minutes: 15 },
      { type: 'reminder', title: 'Готовиться ко сну', targetTime: '22:30' },
      { type: 'reminder', title: 'Выключить ТВ на ночь', targetTime: '23:00' },
    ],
  },
  {
    id: 'morning',
    label: 'Утренний режим',
    summary: 'Будильник 07:30, зарядка 10 мин, стакан воды 08:15',
    items: [
      { type: 'alarm', title: 'Утренний подъём', targetTime: '07:30', repeatDaily: true },
      { type: 'timer', title: 'Утренняя зарядка', minutes: 10 },
      { type: 'reminder', title: 'Выпить стакан воды', targetTime: '08:15' },
    ],
  },
];

export function applyAlertPreset(
  existingAlerts: AlertItem[],
  presetId: AlertPresetId
): { nextAlerts: AlertItem[]; addedCount: number } {
  const preset = ALERT_PRESETS.find((p) => p.id === presetId);
  if (!preset) {
    return { nextAlerts: existingAlerts, addedCount: 0 };
  }

  const additions: AlertItem[] = [];
  for (const tpl of preset.items) {
    const duplicate = existingAlerts.some(
      (a) => a.type === tpl.type && a.title === tpl.title
    );
    if (duplicate) continue;

    if (tpl.type === 'timer') {
      additions.push(createTimerAlert(tpl.title, tpl.minutes ?? 5, 0));
    } else if (tpl.type === 'alarm') {
      additions.push(
        createAlarmAlert(tpl.title, tpl.targetTime ?? '08:00', Boolean(tpl.repeatDaily))
      );
    } else {
      additions.push(createReminderAlert(tpl.title, tpl.targetTime ?? '21:00'));
    }
  }

  return {
    nextAlerts: [...additions, ...existingAlerts],
    addedCount: additions.length,
  };
}

export interface RunningTimerProgress {
  id: string;
  title: string;
  remainingSec: number;
  durationSec: number;
  remainingRatio: number;
  elapsedRatio: number;
}

export function getNearestRunningTimer(
  alerts: AlertItem[]
): RunningTimerProgress | null {
  const activeTimers = alerts.filter(
    (a) =>
      a.type === 'timer' &&
      a.enabled &&
      !a.triggered &&
      (a.durationSec ?? 0) > 0 &&
      (a.remainingSec ?? 0) > 0
  );

  if (activeTimers.length === 0) {
    return null;
  }

  const nearest = activeTimers.reduce((best, curr) => {
    const bestRem = best.remainingSec ?? Number.MAX_SAFE_INTEGER;
    const currRem = curr.remainingSec ?? Number.MAX_SAFE_INTEGER;
    return currRem < bestRem ? curr : best;
  });

  const durationSec = Math.max(1, nearest.durationSec ?? 1);
  const remainingSec = Math.max(0, nearest.remainingSec ?? 0);
  const remainingRatio = Math.min(1, Math.max(0, remainingSec / durationSec));

  return {
    id: nearest.id,
    title: nearest.title,
    remainingSec,
    durationSec,
    remainingRatio,
    elapsedRatio: 1 - remainingRatio,
  };
}

const PIXEL_SHIFT_ORBIT: Array<{ dx: number; dy: number }> = [
  { dx: 0, dy: 0 },
  { dx: 2, dy: 0 },
  { dx: 3, dy: 2 },
  { dx: 2, dy: 3 },
  { dx: 0, dy: 3 },
  { dx: -2, dy: 2 },
  { dx: -3, dy: 0 },
  { dx: -2, dy: -2 },
];

export function getOledPixelShiftOffset(
  elapsedSeconds: number,
  enabled: boolean,
  intervalSeconds: number = 30
): { dx: number; dy: number } {
  if (!enabled) {
    return { dx: 0, dy: 0 };
  }
  const safeInterval = Math.max(1, Math.floor(intervalSeconds));
  const step = Math.floor(Math.max(0, elapsedSeconds) / safeInterval) % PIXEL_SHIFT_ORBIT.length;
  return PIXEL_SHIFT_ORBIT[step];
}

export type ResolvedAlertIconKind =
  | 'homer_donut'
  | 'neon_bell'
  | 'reminder_star'
  | 'minimal_pulse';

export function resolveAlertVisualBadge(
  alertType: AlertType,
  styleMode: AlertIconStyle
): {
  iconKind: ResolvedAlertIconKind;
  typeTag: string;
  accentTextClass: string;
} {
  if (styleMode === 'auto_by_type') {
    if (alertType === 'alarm') {
      return {
        iconKind: 'neon_bell',
        typeTag: 'Будильник',
        accentTextClass: 'text-amber-300',
      };
    }
    if (alertType === 'reminder') {
      return {
        iconKind: 'reminder_star',
        typeTag: 'Напоминание',
        accentTextClass: 'text-cyan-300',
      };
    }
    return {
      iconKind: 'homer_donut',
      typeTag: 'Таймер',
      accentTextClass: 'text-pink-300',
    };
  }

  if (styleMode === 'neon_bell') {
    return {
      iconKind: 'neon_bell',
      typeTag: alertType === 'alarm' ? 'Будильник' : alertType === 'timer' ? 'Таймер' : 'Напоминание',
      accentTextClass: 'text-amber-300',
    };
  }

  if (styleMode === 'minimal_pulse') {
    return {
      iconKind: 'minimal_pulse',
      typeTag: alertType === 'alarm' ? 'Будильник' : alertType === 'timer' ? 'Таймер' : 'Напоминание',
      accentTextClass: 'text-emerald-300',
    };
  }

  return {
    iconKind: 'homer_donut',
    typeTag: alertType === 'alarm' ? 'Будильник' : alertType === 'timer' ? 'Таймер' : 'Напоминание',
    accentTextClass: 'text-pink-300',
  };
}

