import React from 'react';
import { Download, ShieldCheck, Terminal, Tv } from 'lucide-react';
import { HomerDonutIcon } from './HomerDonutIcon';

interface InstallGuideViewProps {
  onDownloadZip: () => void;
  isDownloading: boolean;
}

export const InstallGuideView: React.FC<InstallGuideViewProps> = ({
  onDownloadZip,
  isDownloading,
}) => {
  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-100">
            Установка и настройка на Android TV
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Как собрать APK из скачанного архива, выдать права оверлея и включить автозапуск на телевизоре или ТВ-приставке.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Скачать проект (.zip)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
            <Tv className="w-4 h-4" />
            01. Почему часы не мешают другим приложениям
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            Окно часов создаётся через{' '}
            <span className="font-mono text-xs text-slate-100">
              TYPE_APPLICATION_OVERLAY
            </span>{' '}
            с флагами{' '}
            <span className="font-mono text-xs text-slate-100">
              FLAG_NOT_FOCUSABLE | FLAG_NOT_TOUCHABLE
            </span>
            . Фокус D-pad пульта всегда остаётся в YouTube, Кинопоиске или плеере.
          </p>
        </div>

        <div className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
            <ShieldCheck className="w-4 h-4" />
            02. Защита от случайных нажатий пульта
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            <span className="font-mono text-xs text-slate-100">
              RemoteDismissAccessibilityService
            </span>{' '}
            сразу возвращает <span className="font-mono text-xs">false</span> для всех кнопок, когда напоминание не горит, а при активной иконке реагирует только на выбранную клавишу сброса.
          </p>
        </div>
      </div>

      <div className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <HomerDonutIcon size={36} />
          <div>
            <h3 className="text-base font-display font-semibold text-slate-100">
              03. Быстрая сборка и развёртывание через ADB
            </h3>
            <p className="text-xs text-slate-400">
              На некоторых телевизорах (Xiaomi, TCL, Sony, Google TV) разрешение «Поверх других приложений» проще выдать одной ADB-командой.
            </p>
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 text-xs font-mono text-slate-200 whitespace-pre-wrap break-all leading-relaxed">
          <code>{`# 1. Сборка APK из скачанного архива
./gradlew assembleDebug

# 2. Подключение к телевизору по Wi-Fi (включите Отладку по USB/сети на ТВ)
adb connect 192.168.1.50:5555
adb install -r app/build/outputs/apk/debug/app-debug.apk

# 3. Разрешение показа часов поверх всех приложений
adb shell appops set com.tvclock.overlay SYSTEM_ALERT_WINDOW allow

# 4. Включение пассивного сброса напоминания с пульта
adb shell settings put secure enabled_accessibility_services com.tvclock.overlay/com.tvclock.overlay.RemoteDismissAccessibilityService`}</code>
        </pre>

        <div className="flex items-start gap-2.5 text-xs text-slate-400">
          <Terminal className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>
            После установки откройте «TV Часы» на главном экране Android TV — все настройки таймеров, будильников и напоминаний выполняются только в этом меню. После перезагрузки телевизора часы стартуют автоматически.
          </span>
        </div>
      </div>
    </div>
  );
};
