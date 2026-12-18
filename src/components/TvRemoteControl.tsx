import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Home,
  RotateCcw,
  SlidersHorizontal,
  Square,
} from 'lucide-react';
import { REMOTE_DISMISS_KEYS, RemoteDismissKey } from '../utils/clockLogic';

interface TvRemoteControlProps {
  configuredDismissKey: RemoteDismissKey;
  hasActiveAlert: boolean;
  lastRemoteFeedback: string;
  onRemotePress: (key: string, isLongPress?: boolean) => void;
  onOpenClockMenu: () => void;
}

export const TvRemoteControl: React.FC<TvRemoteControlProps> = ({
  configuredDismissKey,
  hasActiveAlert,
  lastRemoteFeedback,
  onRemotePress,
  onOpenClockMenu,
}) => {
  const activeKeyMeta = REMOTE_DISMISS_KEYS.find(
    (k) => k.id === configuredDismissKey
  );

  return (
    <div className="bg-[#121722] border border-slate-800 rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Виртуальный пульт ТВ
          </h3>
          <p className="text-xs text-slate-400">
            Проверка навигации без вмешательства
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenClockMenu}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Открыть меню TV Часов на экране"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
          Меню ТВ
        </button>
      </div>

      {/* D-Pad Navigation Cluster */}
      <div className="flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => onRemotePress('ArrowUp')}
          aria-label="Пульт Вверх"
          className="w-10 h-9 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 flex items-center justify-center text-slate-200 active:scale-95 transition cursor-pointer"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onRemotePress('ArrowLeft')}
            aria-label="Пульт Влево"
            className="w-10 h-10 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 flex items-center justify-center text-slate-200 active:scale-95 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onRemotePress('Enter')}
            aria-label="Пульт OK"
            className="w-12 h-10 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs active:scale-95 transition cursor-pointer"
          >
            OK
          </button>
          <button
            type="button"
            onClick={() => onRemotePress('ArrowRight')}
            aria-label="Пульт Вправо"
            className="w-10 h-10 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 flex items-center justify-center text-slate-200 active:scale-95 transition cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => onRemotePress('ArrowDown')}
          aria-label="Пульт Вниз"
          className="w-10 h-9 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 flex items-center justify-center text-slate-200 active:scale-95 transition cursor-pointer"
        >
          <ArrowDown className="w-4 h-4" />
        </button>
      </div>

      {/* System Buttons: Short Back, Long-Press Back, Home */}
      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={() => onRemotePress('Escape', false)}
          aria-label="Короткое нажатие Назад"
          className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/70 text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Назад
        </button>
        <button
          type="button"
          onClick={() => onRemotePress('Escape', true)}
          aria-label="Удержание кнопки Назад"
          className={`px-2.5 py-2 rounded-lg border text-xs font-medium flex items-center justify-center whitespace-nowrap cursor-pointer transition ${
            configuredDismissKey === 'LONG_PRESS_BACK' && hasActiveAlert
              ? 'bg-pink-500/20 border-pink-400 text-pink-200'
              : 'bg-slate-800 hover:bg-slate-700 border-slate-700/70 text-slate-300'
          }`}
        >
          Удерж. Назад
        </button>
        <button
          type="button"
          onClick={() => onRemotePress('Home')}
          aria-label="Кнопка Домой"
          className="px-2.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/70 text-xs font-medium text-slate-200 flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" />
          Домой
        </button>
      </div>

      {/* Dedicated Extra Keys (Red / Stop / F12) */}
      <div className="pt-2 border-t border-slate-800/90 flex flex-col gap-2">
        <div className="text-xs text-slate-400 flex items-center justify-between gap-2">
          <span>Сброс уведомления:</span>
          <span
            className={`font-medium truncate ${
              configuredDismissKey === 'ANY_KEY' && hasActiveAlert
                ? 'text-pink-300'
                : 'text-slate-300'
            }`}
          >
            {configuredDismissKey === 'ANY_KEY' && hasActiveAlert
              ? 'Любая кнопка на пульте'
              : activeKeyMeta?.shortLabel}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onRemotePress('KEYCODE_PROG_RED')}
            aria-label="Красная кнопка пульта"
            className={`px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer border transition ${
              configuredDismissKey === 'KEYCODE_PROG_RED' && hasActiveAlert
                ? 'bg-red-600 border-red-400 text-white shadow-sm'
                : 'bg-red-950/60 hover:bg-red-900/70 border-red-800/70 text-red-200'
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-sm bg-red-400 shrink-0" />
            Красная
          </button>
          <button
            type="button"
            onClick={() => onRemotePress('KEYCODE_MEDIA_STOP')}
            aria-label="Кнопка Стоп на пульте"
            className={`px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer border transition ${
              configuredDismissKey === 'KEYCODE_MEDIA_STOP' && hasActiveAlert
                ? 'bg-amber-500 border-amber-300 text-slate-950'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700/70 text-slate-200'
            }`}
          >
            <Square className="w-3 h-3 fill-current" />
            Стоп
          </button>
          <button
            type="button"
            onClick={() => onRemotePress('KEYCODE_F12')}
            aria-label="Кнопка F12 на пульте"
            className={`px-2.5 py-2 rounded-lg text-xs font-medium flex items-center justify-center whitespace-nowrap cursor-pointer border transition ${
              configuredDismissKey === 'KEYCODE_F12' && hasActiveAlert
                ? 'bg-pink-500 border-pink-300 text-white'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-700/70 text-slate-200'
            }`}
          >
            F12
          </button>
        </div>
      </div>

      {/* Live Key Routing Feedback */}
      <div
        className="text-xs text-slate-400 bg-[#0B0E14] border border-slate-800/80 rounded-lg px-3 py-2 min-h-[36px] flex items-center"
        data-testid="remote-feedback"
      >
        {lastRemoteFeedback}
      </div>
    </div>
  );
};
