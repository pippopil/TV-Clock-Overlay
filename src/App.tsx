import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import {
  AlertItem,
  AlertPresetId,
  ClockSettings,
  DEFAULT_SETTINGS,
  INITIAL_ALERTS,
  OVERLAY_CORNERS,
  REMOTE_DISMISS_KEYS,
  SimulatedTvApp,
  applyAlertPreset,
  createAlarmAlert,
  createReminderAlert,
  createTimerAlert,
  dismissAllTriggeredAlerts,
  shouldDismissAlertOnRemoteKey,
  tickAlerts,
} from './utils/clockLogic';
import { generateAndroidTvProjectFiles } from './utils/androidProjectGenerator';
import { TvScreenSimulator } from './components/TvScreenSimulator';
import { TvRemoteControl } from './components/TvRemoteControl';
import { SettingsPanel } from './components/SettingsPanel';
import { AndroidCodeExplorer } from './components/AndroidCodeExplorer';
import { InstallGuideView } from './components/InstallGuideView';

type MainTab = 'simulator' | 'code' | 'install';

const SETTINGS_STORAGE_KEY = 'tv_clock_overlay_settings_v1';
const ALERTS_STORAGE_KEY = 'tv_clock_overlay_alerts_v1';
const ANY_KEY_MIGRATION_FLAG = 'tv_clock_any_key_default_v1';

function loadSavedSettings(): ClockSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ANY_KEY_MIGRATION_FLAG, '1');
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(raw);
    const shouldMigrateToAnyKey = !localStorage.getItem(ANY_KEY_MIGRATION_FLAG);
    if (shouldMigrateToAnyKey) {
      localStorage.setItem(ANY_KEY_MIGRATION_FLAG, '1');
    }
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      dismissKey: shouldMigrateToAnyKey
        ? 'ANY_KEY'
        : parsed.dismissKey ?? DEFAULT_SETTINGS.dismissKey,
      clockFontSizePx:
        typeof parsed.clockFontSizePx === 'number'
          ? parsed.clockFontSizePx
          : DEFAULT_SETTINGS.clockFontSizePx,
      donutIconSizePx:
        typeof parsed.donutIconSizePx === 'number'
          ? parsed.donutIconSizePx
          : DEFAULT_SETTINGS.donutIconSizePx,
      cornerRadiusPx:
        typeof parsed.cornerRadiusPx === 'number'
          ? parsed.cornerRadiusPx
          : DEFAULT_SETTINGS.cornerRadiusPx,
      overlayCorner: parsed.overlayCorner ?? DEFAULT_SETTINGS.overlayCorner,
      oledPixelShift:
        typeof parsed.oledPixelShift === 'boolean'
          ? parsed.oledPixelShift
          : DEFAULT_SETTINGS.oledPixelShift,
      alertIconStyle: parsed.alertIconStyle ?? DEFAULT_SETTINGS.alertIconStyle,
      soundEnabled: false,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadSavedAlerts(): AlertItem[] {
  try {
    const raw = localStorage.getItem(ALERTS_STORAGE_KEY);
    if (!raw) return INITIAL_ALERTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_ALERTS;
  } catch {
    return INITIAL_ALERTS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('simulator');
  const [settings, setSettings] = useState<ClockSettings>(loadSavedSettings);
  const [alerts, setAlerts] = useState<AlertItem[]>(loadSavedAlerts);
  const [now, setNow] = useState<Date>(() => new Date());

  // Simulated foreground TV app state
  const [activeTvApp, setActiveTvApp] = useState<SimulatedTvApp>('cinema');
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const [isPlayingMedia, setIsPlayingMedia] = useState<boolean>(true);
  const [lastRemoteFeedback, setLastRemoteFeedback] = useState<string>(
    'Пульт управляет только активным ТВ-приложением.'
  );
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const alertsRef = useRef(alerts);
  alertsRef.current = alerts;

  // Persist settings & alerts locally
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts));
    } catch {
      // Ignore storage quota errors
    }
  }, [alerts]);

  // Live 1-second silent clock & timer/alarm/reminder tick
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const current = new Date();
      setNow(current);
      setAlerts((prev) => tickAlerts(prev, current, 1).nextAlerts);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  // Optional ?autostart=1 triggers a test donut alert immediately for fast verification
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setAlerts((prev) =>
        prev.map((a, idx) => (idx === 0 ? { ...a, triggered: true } : a))
      );
    }
  }, []);

  const hasActiveAlert = useMemo(
    () => alerts.some((a) => a.triggered),
    [alerts]
  );

  const handleUpdateSettings = useCallback((patch: Partial<ClockSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch, soundEnabled: false }));
  }, []);

  const handleAddTimer = useCallback(
    (title: string, minutes: number, seconds: number) => {
      const created = createTimerAlert(title, minutes, seconds);
      setAlerts((prev) => [created, ...prev]);
    },
    []
  );

  const handleAddAlarm = useCallback(
    (title: string, targetTime: string, repeatDaily: boolean) => {
      const created = createAlarmAlert(title, targetTime, repeatDaily);
      setAlerts((prev) => [created, ...prev]);
    },
    []
  );

  const handleAddReminder = useCallback((title: string, targetTime: string) => {
    const created = createReminderAlert(title, targetTime);
    setAlerts((prev) => [created, ...prev]);
  }, []);

  const handleToggleAlert = useCallback((id: string) => {
    setAlerts((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              enabled: !item.enabled,
              triggered: !item.enabled ? false : item.triggered,
            }
          : item
      )
    );
  }, []);

  const handleDeleteAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleApplyPreset = useCallback((presetId: AlertPresetId): number => {
    const result = applyAlertPreset(alertsRef.current, presetId);
    alertsRef.current = result.nextAlerts;
    setAlerts(result.nextAlerts);
    return result.addedCount;
  }, []);

  const handleTriggerTestAlert = useCallback(() => {
    setAlerts((prev) => {
      if (prev.some((a) => a.id === 'test-preview' && a.triggered)) {
        return prev;
      }
      const withoutOldPreview = prev.filter((a) => a.id !== 'test-preview');
      return [
        {
          id: 'test-preview',
          type: 'reminder',
          title: 'Пора за пончиками!',
          enabled: true,
          targetTime: 'Сейчас',
          triggered: true,
        },
        ...withoutOldPreview,
      ];
    });
    setLastRemoteFeedback(
      settingsRef.current.dismissKey === 'ANY_KEY'
        ? 'Сработало визуальное напоминание (без звука). Нажмите любую кнопку пульта или клавиатуры для сброса.'
        : 'Сработало визуальное напоминание (без звука). Сбросьте выбранной кнопкой пульта.'
    );
  }, []);

  const handleDismissAlerts = useCallback(() => {
    setAlerts((prev) =>
      dismissAllTriggeredAlerts(prev).filter((a) => a.id !== 'test-preview')
    );
    setLastRemoteFeedback('Напоминание сброшено. Другие приложения не затронуты.');
  }, []);

  // Core Remote Control handler demonstrating zero-interference routing
  const handleRemotePress = useCallback(
    (key: string, isLongPress: boolean = false) => {
      const currentSettings = settingsRef.current;
      const currentAlerts = alertsRef.current;
      const activeAlertNow = currentAlerts.some((a) => a.triggered);

      // 1. Check passive AccessibilityService rule for dismissing active donut alert
      const dismissResult = shouldDismissAlertOnRemoteKey(
        key,
        isLongPress,
        currentSettings.dismissKey,
        activeAlertNow
      );

      if (dismissResult.shouldDismiss) {
        setAlerts((prev) =>
          dismissAllTriggeredAlerts(prev).filter((a) => a.id !== 'test-preview')
        );
        if (dismissResult.consumed) {
          const keyLabel =
            REMOTE_DISMISS_KEYS.find((k) => k.id === currentSettings.dismissKey)
              ?.shortLabel ?? currentSettings.dismissKey;
          setLastRemoteFeedback(
            `Сработала кнопка «${keyLabel}» → иконка Гомера с пончиком погашена.`
          );
          return;
        }
      }

      // 2. Otherwise (and in ANY_KEY pass-through mode), keys go to the foreground TV app!
      // They NEVER open clock settings or block normal TV navigation.
      const dismissedSuffix = dismissResult.shouldDismiss
        ? ' Иконка Гомера погашена, сигнал передан в ТВ-приложение.'
        : '';

      if (key === 'ArrowRight') {
        setFocusedIndex((idx) => (idx + 1) % 4);
        setLastRemoteFeedback(
          dismissResult.shouldDismiss
            ? `Нажата стрелка Вправо →${dismissedSuffix}`
            : 'Стрелка Вправо → переключена карточка в активном ТВ-приложении.'
        );
      } else if (key === 'ArrowLeft') {
        setFocusedIndex((idx) => (idx + 3) % 4);
        setLastRemoteFeedback(
          dismissResult.shouldDismiss
            ? `Нажата стрелка Влево →${dismissedSuffix}`
            : 'Стрелка Влево → переключена карточка в активном ТВ-приложении.'
        );
      } else if (key === 'ArrowUp' || key === 'ArrowDown') {
        setLastRemoteFeedback(
          dismissResult.shouldDismiss
            ? `Нажата стрелка навигации →${dismissedSuffix}`
            : 'Стрелка Вверх/Вниз → передано в ТВ-приложение (часы игнорируют).'
        );
      } else if (key === 'Enter') {
        setIsPlayingMedia((p) => !p);
        setLastRemoteFeedback(
          dismissResult.shouldDismiss
            ? `Нажата кнопка OK →${dismissedSuffix}`
            : 'Кнопка OK → пауза/воспроизведение в ТВ-приложении (часы не затронуты).'
        );
      } else if (key === 'Home') {
        setActiveTvApp('cinema');
        setLastRemoteFeedback(
          dismissResult.shouldDismiss
            ? `Нажата кнопка Домой →${dismissedSuffix}`
            : 'Кнопка Домой → возврат в Кинопоиск ТВ.'
        );
      } else if (key === 'Escape') {
        setLastRemoteFeedback(
          dismissResult.shouldDismiss
            ? `Нажата кнопка «Назад» →${dismissedSuffix}`
            : activeAlertNow
              ? 'Короткое «Назад» ушло в ТВ-приложение. Напоминание не сброшено случайно.'
              : 'Кнопка «Назад» → передана в ТВ-приложение.'
        );
      } else if (dismissResult.shouldDismiss) {
        setLastRemoteFeedback(
          `Нажата кнопка «${key}» →${dismissedSuffix}`
        );
      } else {
        setLastRemoteFeedback(
          activeAlertNow
            ? 'Эта кнопка не назначена на сброс — сигнал пропущен мимо часов.'
            : 'Напоминания не горят — кнопка не перехватывается часами.'
        );
      }
    },
    []
  );

  // Keyboard shortcuts for testing TV remote from desktop keyboard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }
      if (activeTab !== 'simulator') return;

      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown'
      ) {
        e.preventDefault();
        handleRemotePress(e.key, false);
      } else if (e.key === 'r' || e.key === 'R') {
        handleRemotePress('KEYCODE_PROG_RED', false);
      } else if (e.key === 's' || e.key === 'S') {
        handleRemotePress('KEYCODE_MEDIA_STOP', false);
      } else if (e.key === 'F12') {
        e.preventDefault();
        handleRemotePress('KEYCODE_F12', false);
      } else if (e.key === 'Escape') {
        handleRemotePress('Escape', e.shiftKey);
      } else if (
        settingsRef.current.dismissKey === 'ANY_KEY' &&
        alertsRef.current.some((a) => a.triggered)
      ) {
        if (
          (e.key === 'Enter' || e.key === ' ') &&
          (tag === 'BUTTON' || tag === 'A')
        ) {
          return;
        }
        handleRemotePress(e.key, false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, handleRemotePress]);

  const handleDownloadZip = useCallback(async () => {
    setIsDownloading(true);
    try {
      const zip = new JSZip();
      const files = generateAndroidTvProjectFiles(settingsRef.current);
      for (const file of files) {
        zip.file(file.path, file.content);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'TvClockOverlay-AndroidTV.zip';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } finally {
      setIsDownloading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-800/90 bg-[#0B0E14]/95 sticky top-0 z-40 backdrop-blur">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className="text-lg font-display font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            TV Часы
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav
            aria-label="Основные разделы"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('simulator')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'simulator'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Симулятор ТВ и настройки
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('code')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'code'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Код Android TV
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('install')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'install'
                  ? 'border-amber-400 text-amber-300'
                  : 'border-transparent text-slate-400 hover:text-slate-100'
              }`}
            >
              Сборка APK на GitHub
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isDownloading}
              className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isDownloading ? 'Подготовка...' : 'Скачать проект (.zip)'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-4">
        {/* Mobile Section Switcher */}
        <div className="md:hidden grid grid-cols-3 gap-1 p-1 mb-4 bg-[#121722] border border-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('simulator')}
            className={`px-2 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap truncate cursor-pointer ${
              activeTab === 'simulator'
                ? 'bg-slate-800 text-amber-300'
                : 'text-slate-400'
            }`}
          >
            Симулятор
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={`px-2 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap truncate cursor-pointer ${
              activeTab === 'code'
                ? 'bg-slate-800 text-amber-300'
                : 'text-slate-400'
            }`}
          >
            Код Android
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('install')}
            className={`px-2 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap truncate cursor-pointer ${
              activeTab === 'install'
                ? 'bg-slate-800 text-amber-300'
                : 'text-slate-400'
            }`}
          >
            Сборка APK
          </button>
        </div>
        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-5 items-start">
            {/* Left Dominant Anchor: 16:9 Android TV Screen + Remote Control */}
            <div className="flex flex-col gap-4 min-w-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h1 className="text-2xl font-display font-bold text-slate-50 text-balance">
                  Постоянные часы поверх всех приложений Android TV
                </h1>
                <span className="text-xs text-slate-400">
                  {OVERLAY_CORNERS.find((c) => c.id === settings.overlayCorner)?.label ?? 'Верхний правый'} угол · Без звука · Автозапуск с системой
                </span>
              </div>

              <TvScreenSimulator
                now={now}
                settings={settings}
                alerts={alerts}
                activeApp={activeTvApp}
                focusedIndex={focusedIndex}
                isPlayingMedia={isPlayingMedia}
                onSelectApp={(app) => {
                  setActiveTvApp(app);
                  setFocusedIndex(0);
                }}
                onSelectCard={(idx) => setFocusedIndex(idx)}
                onTriggerTestAlert={handleTriggerTestAlert}
                onDismissAlerts={handleDismissAlerts}
              />

              <div className="grid grid-cols-1 md:grid-cols-[340px_1fr] gap-5 items-start">
                <TvRemoteControl
                  configuredDismissKey={settings.dismissKey}
                  hasActiveAlert={hasActiveAlert}
                  lastRemoteFeedback={lastRemoteFeedback}
                  onRemotePress={handleRemotePress}
                  onOpenClockMenu={() => setActiveTvApp('clock_menu')}
                />

                <div className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
                  <h3 className="text-sm font-display font-semibold text-slate-100">
                    Как устроена защита от помех на телевизоре
                  </h3>
                  <div className="flex flex-col gap-2.5 text-xs text-slate-300 leading-relaxed">
                    <p>
                      1. <strong className="text-slate-100">Слой поверх всех окон:</strong> оверлей часов создаётся без фокуса (<span className="font-mono text-amber-300">FLAG_NOT_FOCUSABLE | FLAG_NOT_TOUCHABLE</span>), поэтому пульт всегда управляет текущим фильмом или YouTube.
                    </p>
                    <p>
                      2. <strong className="text-slate-100">Бесшумный сигнал:</strong> при срабатывании таймера, будильника или напоминания рядом с часами молча загорается иконка Гомера с пончиком.
                    </p>
                    <p>
                      3. <strong className="text-slate-100">Безопасный сброс:</strong> пока горит иконка, её можно сбросить нажатием любой кнопки пульта (или только выбранной клавишей), при этом сама кнопка сразу срабатывает в текущем приложении.
                    </p>
                    <p>
                      4. <strong className="text-slate-100">Настройка только в меню приложения:</strong> случайное нажатие на пульте в другом приложении не может открыть или изменить настройки часов.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Sidebar: Main App Settings Panel */}
            <aside aria-label="Меню настройки приложения">
              <SettingsPanel
                settings={settings}
                alerts={alerts}
                onUpdateSettings={handleUpdateSettings}
                onAddTimer={handleAddTimer}
                onAddAlarm={handleAddAlarm}
                onAddReminder={handleAddReminder}
                onToggleAlert={handleToggleAlert}
                onDeleteAlert={handleDeleteAlert}
                onApplyPreset={handleApplyPreset}
                onTriggerTestAlert={handleTriggerTestAlert}
              />
            </aside>
          </div>
        )}

        {activeTab === 'code' && (
          <AndroidCodeExplorer
            settings={settings}
            onDownloadZip={handleDownloadZip}
            isDownloading={isDownloading}
          />
        )}

        {activeTab === 'install' && (
          <InstallGuideView
            settings={settings}
            onDownloadZip={handleDownloadZip}
            isDownloading={isDownloading}
          />
        )}
      </main>
    </div>
  );
}
