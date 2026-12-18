import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { ClockSettings } from '../utils/clockLogic';
import {
  GeneratedAndroidFile,
  generateAndroidTvProjectFiles,
} from '../utils/androidProjectGenerator';

interface AndroidCodeExplorerProps {
  settings: ClockSettings;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

export const AndroidCodeExplorer: React.FC<AndroidCodeExplorerProps> = ({
  settings,
  onDownloadZip,
  isDownloading,
}) => {
  const files = useMemo(
    () => generateAndroidTvProjectFiles(settings),
    [settings]
  );
  const [selectedPath, setSelectedPath] = useState<string>(
    'app/src/main/java/com/tvclock/overlay/OverlayClockService.kt'
  );
  const [copied, setCopied] = useState(false);

  const activeFile: GeneratedAndroidFile =
    files.find((f) => f.path === selectedPath) ?? files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-slate-100">
            Исходный код Android TV (Kotlin + Gradle)
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Все выбранные настройки (угол {settings.overlayCorner}, сдвиг OLED{' '}
            {settings.oledPixelShift ? 'вкл' : 'выкл'}, стиль {settings.alertIconStyle}, прозрачность{' '}
            {settings.opacityPercent}%, сброс {settings.dismissKey}) автоматически вшиты в проект.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {isDownloading ? 'Сборка архива...' : 'Скачать весь проект (.zip)'}
        </button>
      </div>

      {/* 2-Column IDE Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] border border-slate-800 rounded-2xl overflow-hidden bg-[#121722]">
        {/* File Tree Sidebar */}
        <aside
          aria-label="Файлы проекта Android Studio"
          className="border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0E131D] p-3 flex flex-col gap-1 max-h-[600px] overflow-y-auto"
        >
          {files.map((file) => {
            const isSelected = file.path === activeFile.path;
            const fileName = file.path.split('/').pop() ?? file.path;
            const folder = file.path.slice(
              0,
              Math.max(0, file.path.length - fileName.length - 1)
            );
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedPath(file.path)}
                className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-start gap-2.5 cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800 text-amber-300'
                    : 'text-slate-300 hover:bg-slate-800/50'
                }`}
              >
                <FileCode2 className="w-4 h-4 mt-0.5 shrink-0 opacity-80" />
                <div className="min-w-0">
                  <div className="text-xs font-mono font-medium truncate">
                    {fileName}
                  </div>
                  {folder && (
                    <div className="text-[11px] text-slate-500 truncate">
                      {folder}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </aside>

        {/* Source Viewer */}
        <div className="flex flex-col min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-800 bg-[#101520]">
            <div className="min-w-0">
              <div className="text-xs font-mono text-slate-200 truncate">
                {activeFile.path}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">
                {activeFile.description}
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Скопировано
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Копировать
                </>
              )}
            </button>
          </div>

          <pre className="p-4 text-xs font-mono text-slate-200 leading-relaxed overflow-x-auto max-h-[540px] bg-[#0B0E14]">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
