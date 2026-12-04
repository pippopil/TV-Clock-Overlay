import React from 'react';
import { BellOff, Check, Film, Play, SlidersHorizontal, Tv } from 'lucide-react';
import {
  AlertItem,
  ClockSettings,
  REMOTE_DISMISS_KEYS,
  SimulatedTvApp,
  formatClockTime,
  formatCountdown,
  formatRussianDate,
} from '../utils/clockLogic';
import { HomerDonutIcon } from './HomerDonutIcon';

interface TvScreenSimulatorProps {
  now: Date;
  settings: ClockSettings;
  alerts: AlertItem[];
  activeApp: SimulatedTvApp;
  focusedIndex: number;
  isPlayingMedia: boolean;
  onSelectApp: (app: SimulatedTvApp) => void;
  onSelectCard: (index: number) => void;
  onTriggerTestAlert: () => void;
  onDismissAlerts: () => void;
}

const CINEMA_CARDS = [
  { title: 'Бегущий по лезвию: Дождь', meta: '2026 · Фантастика · 4K HDR' },
  { title: 'Северный экспресс', meta: '2025 · Драма · 2ч 14м' },
  { title: 'Тайна обсерватории', meta: '2026 · Триллер · Dolby Vision' },
  { title: 'Тихая гавань', meta: '2024 · Детектив · 1ч 52м' },
];

const YOUTUBE_CARDS = [
  { title: 'Альпы 4K: Утренний туман над озером', meta: 'Природа 4K · 52:10' },
  { title: 'Как настроить Android TV без лагов', meta: 'ТехноОбзор · 14:22' },
  { title: 'Джаз для вечернего отдыха (без слов)', meta: 'Аудиопоток · 3:12:00' },
  { title: 'Ночной Токио: прогулка под дождём', meta: '4K 60fps · 38:45' },
];

export const TvScreenSimulator: React.FC<TvScreenSimulatorProps> = ({
  now,
  settings,
  alerts,
  activeApp,
  focusedIndex,
  isPlayingMedia,
  onSelectApp,
  onSelectCard,
  onTriggerTestAlert,
  onDismissAlerts,
}) => {
  const { time, period } = formatClockTime(
    now,
    settings.use24Hour,
    settings.showSeconds
  );
  const dateStr = formatRussianDate(now);
  const triggeredAlerts = alerts.filter((a) => a.triggered);
  const hasActiveAlert = triggeredAlerts.length > 0;
  const activeAlert = triggeredAlerts[0];
  const dismissKeyMeta = REMOTE_DISMISS_KEYS.find(
    (k) => k.id === settings.dismissKey
  );

  const fontSizeClass =
    settings.fontScale === 'sm'
      ? 'text-base sm:text-2xl'
      : settings.fontScale === 'lg'
        ? 'text-xl sm:text-4xl'
        : 'text-lg sm:text-3xl';

  const donutSize =
    settings.fontScale === 'sm' ? 34 : settings.fontScale === 'lg' ? 48 : 40;

  return (
    <div className="flex flex-col gap-3">
      {/* App Switcher Toolbar above TV bezel */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#121722] border border-slate-800 rounded-xl"
          role="tablist"
          aria-label="Запущенное приложение на ТВ"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeApp === 'cinema'}
            onClick={() => onSelectApp('cinema')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeApp === 'cinema'
                ? 'bg-slate-800 text-amber-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            Кинопоиск ТВ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeApp === 'youtube'}
            onClick={() => onSelectApp('youtube')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeApp === 'youtube'
                ? 'bg-slate-800 text-amber-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            YouTube TV
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeApp === 'clock_menu'}
            onClick={() => onSelectApp('clock_menu')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
              activeApp === 'clock_menu'
                ? 'bg-slate-800 text-amber-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Меню «TV Часы»
          </button>
        </div>

        <div className="flex items-center gap-2">
          {hasActiveAlert ? (
            <button
              type="button"
              onClick={onDismissAlerts}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-pink-500/20 hover:bg-pink-500/30 border border-pink-400/50 text-pink-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Сбросить иконку сейчас
            </button>
          ) : (
            <button
              type="button"
              onClick={onTriggerTestAlert}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Проверить иконку с пончиком
            </button>
          )}
        </div>
      </div>

      {/* Physical 16:9 Android TV Bezel */}
      <div className="relative w-full aspect-video rounded-2xl border-4 border-slate-800 bg-[#07090D] overflow-hidden shadow-2xl">
        {/* FOREGROUND TV APPLICATION LAYER (receives D-pad navigation) */}
        {activeApp === 'cinema' && (
          <div className="relative w-full h-full flex flex-col justify-between p-3.5 sm:p-8 select-none">
            <img
              src="/src/assets/images/tv_cinema_backdrop_1796394275745.jpg"
              alt="Фон фильма в приложении Кинопоиск ТВ"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/55 to-[#07090D]/35" />

            {/* Top Left App Title */}
            <div className="relative z-10 flex items-center gap-2 sm:gap-3 pr-24 sm:pr-0">
              <span className="text-sm sm:text-lg font-display font-bold tracking-tight text-white">
                Кинопоиск ТВ
              </span>
              <span className="hidden sm:inline text-xs text-slate-300">
                {isPlayingMedia ? 'Воспроизведение · Пауза по ОК' : 'Выбор фильма с пульта'}
              </span>
            </div>

            {/* Bottom Rail */}
            <div className="relative z-10 flex flex-col gap-2 sm:gap-4">
              <div className="max-w-lg">
                <h2 className="text-sm sm:text-2xl font-display font-bold text-white text-balance">
                  {CINEMA_CARDS[focusedIndex]?.title}
                </h2>
                <p className="text-[11px] sm:text-sm text-slate-300 mt-0.5 sm:mt-1">
                  {CINEMA_CARDS[focusedIndex]?.meta}
                </p>
              </div>

              <div className="hidden sm:grid grid-cols-4 gap-3">
                {CINEMA_CARDS.map((card, idx) => {
                  const isFocused = idx === focusedIndex;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => onSelectCard(idx)}
                      data-testid={`tv-card-${idx}`}
                      data-focused={isFocused ? 'true' : 'false'}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        isFocused
                          ? 'bg-slate-900/90 border-amber-400 ring-2 ring-amber-400/50 scale-[1.02]'
                          : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-white truncate">
                          {card.title}
                        </span>
                        {isFocused && isPlayingMedia && (
                          <Play className="w-3 h-3 text-amber-400 shrink-0 fill-current" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-1">
                        {card.meta}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeApp === 'youtube' && (
          <div className="relative w-full h-full flex flex-col justify-between p-3.5 sm:p-8 select-none">
            <img
              src="/src/assets/images/tv_nature_stream_1796394276308.jpg"
              alt="Кадр видеопотока YouTube TV"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/45 to-[#07090D]/30" />

            <div className="relative z-10 flex items-center gap-2 sm:gap-3 pr-24 sm:pr-0">
              <span className="text-sm sm:text-lg font-display font-bold tracking-tight text-white">
                YouTube TV
              </span>
              <span className="hidden sm:inline text-xs text-slate-200">
                {isPlayingMedia ? 'Идёт воспроизведение' : 'Пауза · Стрелки переключают ролики'}
              </span>
            </div>

            <div className="relative z-10 flex flex-col gap-2 sm:gap-3">
              <div className="max-w-xl">
                <h2 className="text-sm sm:text-2xl font-display font-bold text-white text-balance">
                  {YOUTUBE_CARDS[focusedIndex]?.title}
                </h2>
                <p className="text-[11px] sm:text-sm text-slate-200 mt-0.5 sm:mt-1">
                  {YOUTUBE_CARDS[focusedIndex]?.meta}
                </p>
              </div>
              <div className="hidden sm:grid grid-cols-4 gap-3">
                {YOUTUBE_CARDS.map((card, idx) => {
                  const isFocused = idx === focusedIndex;
                  return (
                    <button
                      key={card.title}
                      type="button"
                      onClick={() => onSelectCard(idx)}
                      data-testid={`tv-card-${idx}`}
                      data-focused={isFocused ? 'true' : 'false'}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        isFocused
                          ? 'bg-slate-900/90 border-amber-400 ring-2 ring-amber-400/50 scale-[1.02]'
                          : 'bg-slate-950/75 border-slate-800/80 hover:border-slate-600'
                      }`}
                    >
                      <span className="text-xs font-semibold text-white block truncate">
                        {card.title}
                      </span>
                      <span className="text-[11px] text-slate-400 block truncate mt-1">
                        {card.meta}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeApp === 'clock_menu' && (
          <div className="relative w-full h-full bg-[#0E131D] p-6 sm:p-8 flex flex-col justify-between">
            <div className="max-w-md">
              <p className="text-xs text-amber-400 font-medium">
                MainActivity · Единственное место настроек
              </p>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-white mt-1">
                Настройки приложения «TV Часы»
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1.5">
                В других приложениях пульт не вызывает это меню. Изменяйте параметры справа в панели конфигурации.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-2xl">
              <div className="p-3.5 rounded-xl bg-[#151C2B] border border-slate-800">
                <div className="text-xs text-slate-400">Оверлей поверх окон</div>
                <div className="text-sm font-semibold text-slate-100 mt-1 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-400" />
                  {settings.overlayEnabled ? 'Включён' : 'Отключён'}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#151C2B] border border-slate-800">
                <div className="text-xs text-slate-400">Автозапуск ТВ</div>
                <div className="text-sm font-semibold text-slate-100 mt-1">
                  {settings.autostartOnBoot ? 'При загрузке системы' : 'Вручную'}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#151C2B] border border-slate-800">
                <div className="text-xs text-slate-400">Сброс с пульта</div>
                <div className="text-sm font-semibold text-slate-100 mt-1 truncate">
                  {dismissKeyMeta?.shortLabel}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#151C2B] border border-slate-800 col-span-2 sm:col-span-3">
                <div className="text-xs text-slate-400 mb-1.5">
                  Активные таймеры и напоминания ({alerts.filter((a) => a.enabled).length})
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-200 font-mono tabular-nums">
                  {alerts.length === 0 ? (
                    <span className="text-slate-500 font-sans">Список пуст</span>
                  ) : (
                    alerts.slice(0, 3).map((a) => (
                      <span key={a.id} className="inline-flex items-center gap-1.5">
                        <span className="font-sans text-slate-300">{a.title}:</span>
                        <span className={a.triggered ? 'text-pink-400 font-semibold' : 'text-amber-300'}>
                          {a.type === 'timer'
                            ? formatCountdown(a.remainingSec ?? 0)
                            : a.targetTime}
                        </span>
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SYSTEM_ALERT_WINDOW TOP-RIGHT FLOATING OVERLAY
            pointer-events-none simulates FLAG_NOT_FOCUSABLE | FLAG_NOT_TOUCHABLE */}
        {settings.overlayEnabled && (
          <div
            data-testid="tv-clock-overlay"
            data-alert-active={hasActiveAlert ? 'true' : 'false'}
            style={{
              top: `${settings.edgePaddingPx}px`,
              right: `${settings.edgePaddingPx}px`,
              opacity: settings.opacityPercent / 100,
            }}
            className="pointer-events-none select-none absolute z-30 flex items-center gap-3 rounded-xl bg-[#0B0E14]/90 border border-white/15 px-3.5 py-2 shadow-xl backdrop-blur-sm transition-opacity duration-200"
          >
            {/* Homer with pink donut visual-only alert indicator */}
            {hasActiveAlert && activeAlert && (
              <div
                data-testid="homer-donut-alert"
                className="flex items-center gap-2 pr-2.5 border-r border-white/15"
              >
                <HomerDonutIcon size={donutSize} animated />
                <div className="flex flex-col max-w-[140px]">
                  <span className="text-xs font-semibold text-amber-300 truncate">
                    {activeAlert.title}
                  </span>
                  <span className="text-[10px] text-slate-300 flex items-center gap-1 whitespace-nowrap">
                    <BellOff className="w-2.5 h-2.5 text-pink-300 shrink-0" />
                    Сброс: {dismissKeyMeta?.shortLabel}
                  </span>
                </div>
              </div>
            )}

            {/* Always-on Clock */}
            <div className="flex flex-col items-end">
              <div className="flex items-baseline gap-1.5">
                <span
                  data-testid="overlay-clock-time"
                  className={`font-mono font-bold tracking-tight text-slate-50 tabular-nums leading-none ${fontSizeClass}`}
                >
                  {time}
                </span>
                {period && (
                  <span className="text-xs font-mono font-semibold text-slate-300">
                    {period}
                  </span>
                )}
              </div>
              {settings.showDate && (
                <span className="text-[11px] text-slate-300 mt-1 leading-none">
                  {dateStr}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
