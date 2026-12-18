import React, { useState } from 'react';
import { BellOff, Plus, Trash2, Zap } from 'lucide-react';
import {
  ALERT_ICON_STYLES,
  ALERT_PRESETS,
  AlertIconStyle,
  AlertItem,
  AlertPresetId,
  AlertType,
  ClockSettings,
  OVERLAY_CORNERS,
  OverlayCorner,
  REMOTE_DISMISS_KEYS,
  RemoteDismissKey,
  formatCountdown,
} from '../utils/clockLogic';
import { AlertBadgeIcon } from './AlertBadgeIcon';

interface SettingsPanelProps {
  settings: ClockSettings;
  alerts: AlertItem[];
  onUpdateSettings: (patch: Partial<ClockSettings>) => void;
  onAddTimer: (title: string, minutes: number, seconds: number) => void;
  onAddAlarm: (title: string, targetTime: string, repeatDaily: boolean) => void;
  onAddReminder: (title: string, targetTime: string) => void;
  onToggleAlert: (id: string) => void;
  onDeleteAlert: (id: string) => void;
  onApplyPreset: (presetId: AlertPresetId) => number;
  onTriggerTestAlert: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  alerts,
  onUpdateSettings,
  onAddTimer,
  onAddAlarm,
  onAddReminder,
  onToggleAlert,
  onDeleteAlert,
  onApplyPreset,
  onTriggerTestAlert,
}) => {
  const [newType, setNewType] = useState<AlertType>('timer');
  const [newTitle, setNewTitle] = useState('');
  const [timerMins, setTimerMins] = useState('5');
  const [timerSecs, setTimerSecs] = useState('0');
  const [targetTime, setTargetTime] = useState('21:00');
  const [repeatDaily, setRepeatDaily] = useState(true);
  const [formError, setFormError] = useState('');
  const [presetNotice, setPresetNotice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (newType === 'timer') {
      const m = Number.parseInt(timerMins || '0', 10);
      const s = Number.parseInt(timerSecs || '0', 10);
      if (Number.isNaN(m) || Number.isNaN(s) || m * 60 + s <= 0) {
        setFormError('Укажите длительность таймера больше 0 секунд.');
        return;
      }
      onAddTimer(newTitle || `Таймер (${m} мин)`, m, s);
      setNewTitle('');
      return;
    }

    if (!/^\d{2}:\d{2}$/.test(targetTime)) {
      setFormError('Укажите время в формате ЧЧ:ММ.');
      return;
    }

    if (newType === 'alarm') {
      onAddAlarm(newTitle || `Будильник ${targetTime}`, targetTime, repeatDaily);
    } else {
      onAddReminder(newTitle || `Напоминание ${targetTime}`, targetTime);
    }
    setNewTitle('');
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Section 1: Timers, Alarms & Reminders */}
      <section className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-display font-semibold text-slate-100">
              Таймеры, будильники и напоминания
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              <BellOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Только визуальная иконка Гомера с пончиком, без звука
            </p>
          </div>
          <button
            type="button"
            onClick={onTriggerTestAlert}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            Тест иконки
          </button>
        </div>

        {/* Quick Presets */}
        <div className="flex flex-col gap-2 pt-1 border-t border-slate-800/70">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-300">
              Быстрые пресеты
            </span>
            {presetNotice && (
              <span className="text-[11px] text-amber-300">
                {presetNotice}
              </span>
            )}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {ALERT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                title={preset.summary}
                onClick={() => {
                  const added = onApplyPreset(preset.id);
                  setPresetNotice(
                    added > 0
                      ? `Добавлено: ${added}`
                      : `Пресет «${preset.label}» уже добавлен`
                  );
                }}
                className="px-2 py-2 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-800 hover:border-amber-500/40 text-xs font-medium text-slate-200 transition-colors truncate cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Add Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 pt-1">
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0E14] border border-slate-800 rounded-xl">
            {(
              [
                { id: 'timer', label: 'Таймер' },
                { id: 'alarm', label: 'Будильник' },
                { id: 'reminder', label: 'Напоминание' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setNewType(tab.id);
                  setFormError('');
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  newType === tab.id
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5">
            <div>
              <label htmlFor="alert-title-input" className="sr-only">
                Подпись напоминания
              </label>
              <input
                id="alert-title-input"
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={
                  newType === 'timer'
                    ? 'Например: Пицца в духовке'
                    : newType === 'alarm'
                      ? 'Например: Утренний подъём'
                      : 'Например: Выключить плиту'
                }
                className="w-full px-3.5 py-2 text-sm rounded-lg bg-[#0B0E14] border border-slate-700/80 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            {newType === 'timer' ? (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <label htmlFor="timer-mins" className="text-xs text-slate-400">
                    Мин:
                  </label>
                  <input
                    id="timer-mins"
                    type="number"
                    min={0}
                    max={999}
                    value={timerMins}
                    onChange={(e) => setTimerMins(e.target.value)}
                    className="w-20 px-2.5 py-1.5 text-sm font-mono tabular-nums rounded-lg bg-[#0B0E14] border border-slate-700/80 text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <label htmlFor="timer-secs" className="text-xs text-slate-400">
                    Сек:
                  </label>
                  <input
                    id="timer-secs"
                    type="number"
                    min={0}
                    max={59}
                    value={timerSecs}
                    onChange={(e) => setTimerSecs(e.target.value)}
                    className="w-20 px-2.5 py-1.5 text-sm font-mono tabular-nums rounded-lg bg-[#0B0E14] border border-slate-700/80 text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTimerMins('0');
                    setTimerSecs('3');
                  }}
                  className="px-2.5 py-1.5 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer whitespace-nowrap"
                >
                  3 сек (быстрый тест)
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="target-time" className="text-xs text-slate-400">
                    Время:
                  </label>
                  <input
                    id="target-time"
                    type="time"
                    value={targetTime}
                    onChange={(e) => setTargetTime(e.target.value)}
                    className="px-3 py-1.5 text-sm font-mono tabular-nums rounded-lg bg-[#0B0E14] border border-slate-700/80 text-slate-100 focus:outline-none focus:border-amber-400"
                  />
                </div>
                {newType === 'alarm' && (
                  <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={repeatDaily}
                      onChange={(e) => setRepeatDaily(e.target.checked)}
                      className="rounded border-slate-600 bg-[#0B0E14] text-amber-500"
                    />
                    Повторять ежедневно
                  </label>
                )}
              </div>
            )}

            {formError && (
              <p className="text-xs text-rose-400" role="alert">
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Добавить
            </button>
          </div>
        </form>

        {/* Alert List */}
        <div className="divide-y divide-slate-800/80 border-t border-slate-800/80 pt-2">
          {alerts.length === 0 ? (
            <p className="text-xs text-slate-500 py-3 text-center">
              Нет активных таймеров, будильников или напоминаний.
            </p>
          ) : (
            alerts.map((item) => {
              const typeLabel =
                item.type === 'timer'
                  ? 'Таймер'
                  : item.type === 'alarm'
                    ? 'Будильник'
                    : 'Напоминание';
              return (
                <div
                  key={item.id}
                  data-testid={`alert-row-${item.id}`}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span>{typeLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-slate-200">
                        {item.type === 'timer'
                          ? formatCountdown(item.remainingSec ?? 0)
                          : item.targetTime}
                      </span>
                      {item.triggered && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-pink-400 font-medium">
                            Сработало
                          </span>
                        </>
                      )}
                    </div>
                    <p className="text-sm font-medium text-slate-100 truncate mt-0.5">
                      {item.title}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleAlert(item.id)}
                      aria-label={`${item.enabled ? 'Выключить' : 'Включить'} «${item.title}»`}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                        item.enabled
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {item.enabled ? 'Вкл' : 'Выкл'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAlert(item.id)}
                      aria-label={`Удалить «${item.title}»`}
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Section 2: Overlay Appearance & Boot */}
      <section className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-3.5">
        <h2 className="text-base font-display font-semibold text-slate-100">
          Внешний вид часов и автозапуск
        </h2>

        <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
          <span className="text-sm text-slate-200">
            Показывать часы поверх всех приложений
          </span>
          <input
            type="checkbox"
            checked={settings.overlayEnabled}
            onChange={(e) =>
              onUpdateSettings({ overlayEnabled: e.target.checked })
            }
            className="w-4 h-4 accent-amber-500"
          />
        </label>

        <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
          <span className="text-sm text-slate-200">
            Автозапуск при включении телевизора
          </span>
          <input
            type="checkbox"
            checked={settings.autostartOnBoot}
            onChange={(e) =>
              onUpdateSettings({ autostartOnBoot: e.target.checked })
            }
            className="w-4 h-4 accent-amber-500"
          />
        </label>

        <label className="flex items-center justify-between gap-3 py-1 cursor-pointer">
          <div>
            <span className="text-sm text-slate-200 block">
              Защита OLED от выгорания
            </span>
            <span className="text-[11px] text-slate-400 block">
              Плавный сдвиг часов на ±3 px каждые 30 сек
            </span>
          </div>
          <input
            type="checkbox"
            checked={settings.oledPixelShift}
            onChange={(e) =>
              onUpdateSettings({ oledPixelShift: e.target.checked })
            }
            className="w-4 h-4 accent-amber-500 shrink-0"
          />
        </label>

        {/* Screen Corner Position 2x2 Selector */}
        <div className="flex flex-col gap-1.5 pt-1">
          <span className="text-xs text-slate-400">
            Угол экрана для часов
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {OVERLAY_CORNERS.map((corner) => {
              const selected = settings.overlayCorner === corner.id;
              return (
                <button
                  key={corner.id}
                  type="button"
                  data-testid={`corner-btn-${corner.id}`}
                  onClick={() =>
                    onUpdateSettings({
                      overlayCorner: corner.id as OverlayCorner,
                    })
                  }
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-amber-500/15 border-amber-500/60 text-amber-200'
                      : 'bg-[#0B0E14] border-slate-800 hover:border-slate-700 text-slate-300'
                  }`}
                >
                  {corner.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.use24Hour}
              onChange={(e) =>
                onUpdateSettings({ use24Hour: e.target.checked })
              }
              className="accent-amber-500"
            />
            24 часа
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showSeconds}
              onChange={(e) =>
                onUpdateSettings({ showSeconds: e.target.checked })
              }
              className="accent-amber-500"
            />
            Секунды
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showDate}
              onChange={(e) => onUpdateSettings({ showDate: e.target.checked })}
              className="accent-amber-500"
            />
            Дата
          </label>
        </div>

        {/* Clock Digits Size Slider */}
        <div className="flex flex-col gap-1 pt-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="clock-size-range" className="text-slate-400">
              Размер цифр часов
            </label>
            <span className="font-mono tabular-nums text-slate-200">
              {settings.clockFontSizePx} px
            </span>
          </div>
          <input
            id="clock-size-range"
            type="range"
            min={18}
            max={48}
            step={2}
            value={settings.clockFontSizePx}
            onChange={(e) =>
              onUpdateSettings({ clockFontSizePx: Number(e.target.value) })
            }
            className="w-full accent-amber-500"
          />
        </div>

        {/* Donut Alert Icon Size Slider */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="donut-size-range" className="text-slate-400">
              Размер иконки уведомления
            </label>
            <span className="font-mono tabular-nums text-slate-200">
              {settings.donutIconSizePx} px
            </span>
          </div>
          <input
            id="donut-size-range"
            type="range"
            min={24}
            max={72}
            step={2}
            value={settings.donutIconSizePx}
            onChange={(e) =>
              onUpdateSettings({ donutIconSizePx: Number(e.target.value) })
            }
            className="w-full accent-amber-500"
          />
        </div>

        {/* Corner Radius Slider */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="corner-radius-range" className="text-slate-400">
              Скругление углов контейнера
            </label>
            <span className="font-mono tabular-nums text-slate-200">
              {settings.cornerRadiusPx} px
            </span>
          </div>
          <input
            id="corner-radius-range"
            type="range"
            min={0}
            max={28}
            step={2}
            value={settings.cornerRadiusPx}
            onChange={(e) =>
              onUpdateSettings({ cornerRadiusPx: Number(e.target.value) })
            }
            className="w-full accent-amber-500"
          />
        </div>

        {/* Opacity Slider */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="opacity-range" className="text-slate-400">
              Прозрачность оверлея
            </label>
            <span className="font-mono tabular-nums text-slate-200">
              {settings.opacityPercent}%
            </span>
          </div>
          <input
            id="opacity-range"
            type="range"
            min={40}
            max={100}
            step={5}
            value={settings.opacityPercent}
            onChange={(e) =>
              onUpdateSettings({ opacityPercent: Number(e.target.value) })
            }
            className="w-full accent-amber-500"
          />
        </div>

        {/* Edge Padding / TV Overscan */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="padding-range" className="text-slate-400">
              Отступ от края экрана (Overscan)
            </label>
            <span className="font-mono tabular-nums text-slate-200">
              {settings.edgePaddingPx} px
            </span>
          </div>
          <input
            id="padding-range"
            type="range"
            min={12}
            max={64}
            step={4}
            value={settings.edgePaddingPx}
            onChange={(e) =>
              onUpdateSettings({ edgePaddingPx: Number(e.target.value) })
            }
            className="w-full accent-amber-500"
          />
        </div>
      </section>

      {/* Section 2b: Alert Icon Style (Timer vs Alarm vs Reminder) */}
      <section className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
        <div>
          <h2 className="text-base font-display font-semibold text-slate-100">
            Значки и стиль уведомлений
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Выберите разные иконки для таймеров, будильников и напоминаний или единый стиль.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {ALERT_ICON_STYLES.map((styleMeta) => {
            const selected = settings.alertIconStyle === styleMeta.id;
            return (
              <label
                key={styleMeta.id}
                data-testid={`alert-style-${styleMeta.id}`}
                className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-start gap-2.5 ${
                  selected
                    ? 'bg-amber-500/10 border-amber-500/50'
                    : 'bg-[#0B0E14] border-slate-800 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="alert-icon-style"
                  value={styleMeta.id}
                  checked={selected}
                  onChange={() =>
                    onUpdateSettings({
                      alertIconStyle: styleMeta.id as AlertIconStyle,
                    })
                  }
                  className="mt-0.5 accent-amber-500"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">
                      {styleMeta.label}
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      {styleMeta.id === 'auto_by_type' ? (
                        <>
                          <AlertBadgeIcon kind="homer_donut" size={18} animated={false} />
                          <AlertBadgeIcon kind="neon_bell" size={18} animated={false} />
                          <AlertBadgeIcon kind="reminder_star" size={18} animated={false} />
                        </>
                      ) : (
                        <AlertBadgeIcon
                          kind={
                            styleMeta.id === 'neon_bell'
                              ? 'neon_bell'
                              : styleMeta.id === 'minimal_pulse'
                                ? 'minimal_pulse'
                                : 'homer_donut'
                          }
                          size={18}
                          animated={false}
                        />
                      )}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {styleMeta.description}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Section 3: Remote Control Dismiss Key (Non-Interference) */}
      <section className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-3">
        <div>
          <h2 className="text-base font-display font-semibold text-slate-100">
            Кнопка сброса напоминания с пульта
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Срабатывает только при горящей иконке Гомера. Обычные кнопки навигации в других приложениях не затрагиваются.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          {REMOTE_DISMISS_KEYS.map((keyMeta) => {
            const selected = settings.dismissKey === keyMeta.id;
            return (
              <label
                key={keyMeta.id}
                className={`p-3 rounded-xl border cursor-pointer transition-colors flex items-start gap-2.5 ${
                  selected
                    ? 'bg-amber-500/10 border-amber-500/50'
                    : 'bg-[#0B0E14] border-slate-800 hover:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="remote-dismiss-key"
                  value={keyMeta.id}
                  checked={selected}
                  onChange={() =>
                    onUpdateSettings({
                      dismissKey: keyMeta.id as RemoteDismissKey,
                    })
                  }
                  className="mt-0.5 accent-amber-500"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-100">
                    {keyMeta.label}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {keyMeta.description}
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
};
