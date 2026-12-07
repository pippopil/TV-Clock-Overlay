import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  GitBranch,
  Loader2,
  RefreshCw,
  Rocket,
  ShieldCheck,
  Terminal,
  Tv,
} from 'lucide-react';
import { ClockSettings } from '../utils/clockLogic';
import { generateAndroidTvProjectFiles } from '../utils/androidProjectGenerator';
import {
  GitHubReleaseResult,
  fetchLatestBuildStatus,
  publishAndroidProjectToGitHub,
  triggerActionsReleaseDispatch,
  validateReleaseTag,
  validateRepoName,
} from '../utils/githubBuilder';
import { HomerDonutIcon } from './HomerDonutIcon';
import { AppBrandIcon } from './AppBrandIcon';

interface InstallGuideViewProps {
  settings: ClockSettings;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

export const InstallGuideView: React.FC<InstallGuideViewProps> = ({
  settings,
  onDownloadZip,
  isDownloading,
}) => {
  const [token, setToken] = useState('');
  const [repoName, setRepoName] = useState('tv-clock-overlay-android-tv');
  const [releaseTag, setReleaseTag] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [errorText, setErrorText] = useState('');
  const [buildResult, setBuildResult] = useState<GitHubReleaseResult | null>(
    null
  );

  useEffect(() => {
    if (
      !buildResult ||
      !token.trim() ||
      buildResult.runStatus === 'completed'
    ) {
      return;
    }

    const intervalId = window.setInterval(async () => {
      try {
        const update = await fetchLatestBuildStatus({
          token,
          repoFullName: buildResult.repoFullName,
          commitSha: buildResult.commitSha,
        });
        setBuildResult((prev) => (prev ? { ...prev, ...update } : prev));
      } catch {
        // Ignore transient polling errors
      }
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [buildResult, token]);

  const handlePublishAndBuild = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');

    const repoValidation = validateRepoName(repoName);
    if (repoValidation) {
      setErrorText(repoValidation);
      return;
    }
    if (!token.trim()) {
      setErrorText(
        'Вставьте GitHub Token с правами repo и workflow (токен используется только в оперативной памяти браузера).'
      );
      return;
    }

    setIsPublishing(true);
    setProgressText('Подготовка файлов Android TV...');
    try {
      const files = generateAndroidTvProjectFiles(settings);
      const result = await publishAndroidProjectToGitHub({
        token,
        repoName,
        isPrivate,
        files,
        onProgress: (msg) => setProgressText(msg),
      });
      setBuildResult(result);
      setProgressText('Коммит отправлен — GitHub Actions собирает APK...');
    } catch (err) {
      setErrorText(
        err instanceof Error
          ? err.message
          : 'Не удалось отправить проект в GitHub.'
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDispatchActionsRelease = async () => {
    setErrorText('');
    const repoValidation = validateRepoName(repoName);
    if (repoValidation) {
      setErrorText(repoValidation);
      return;
    }
    const tagValidation = validateReleaseTag(releaseTag);
    if (tagValidation) {
      setErrorText(tagValidation);
      return;
    }
    if (!token.trim()) {
      setErrorText(
        'Вставьте GitHub Token с правами repo и workflow (токен используется только в оперативной памяти браузера).'
      );
      return;
    }

    setIsPublishing(true);
    setProgressText('Запуск релиза через GitHub Actions...');
    try {
      const result = await triggerActionsReleaseDispatch({
        token,
        repoName,
        releaseTag,
        onProgress: (msg) => setProgressText(msg),
      });
      setBuildResult(result);
      setProgressText('Workflow запущен во вкладке Actions — сборка APK и релиза...');
    } catch (err) {
      setErrorText(
        err instanceof Error
          ? err.message
          : 'Не удалось запустить workflow во вкладке Actions.'
      );
    } finally {
      setIsPublishing(false);
    }
  };

  const handleRefreshStatus = async () => {
    if (!buildResult || !token.trim()) return;
    setErrorText('');
    try {
      const update = await fetchLatestBuildStatus({
        token,
        repoFullName: buildResult.repoFullName,
        commitSha: buildResult.commitSha,
      });
      setBuildResult((prev) => (prev ? { ...prev, ...update } : prev));
    } catch (err) {
      setErrorText(
        err instanceof Error
          ? err.message
          : 'Не удалось обновить статус сборки.'
      );
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 flex-1 min-w-[260px]">
          <AppBrandIcon size={52} />
          <div>
            <h2 className="text-xl font-display font-bold text-slate-100">
              Сборка APK через GitHub и установка на Android TV
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Создайте репозиторий и соберите готовый{' '}
              <span className="font-mono text-xs text-slate-200">
                TvClockOverlay-AndroidTV.apk
              </span>{' '}
              прямо на GitHub Actions — без установки Android Studio.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {isDownloading ? 'Подготовка...' : 'Скачать архив (.zip)'}
        </button>
      </div>

      {/* 01. One-Click Direct GitHub Actions APK Publisher */}
      <section className="bg-[#121722] border border-amber-500/35 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
              <Rocket className="w-4 h-4 shrink-0" />
              01. Автоматически создать репозиторий и собрать APK в GitHub
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Все ваши текущие настройки (размер шрифта {settings.clockFontSizePx} px, иконка{' '}
              {settings.donutIconSizePx} px, скругление {settings.cornerRadiusPx} px) будут сразу вшиты в APK. Токен не сохраняется на диске.
            </p>
          </div>

          <a
            href="https://github.com/settings/tokens/new?scopes=repo,workflow&description=TV%20Clock%20Overlay%20APK"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B0E14] hover:bg-slate-800 border border-slate-700 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap shrink-0"
          >
            Создать GitHub Token (repo + workflow)
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <form onSubmit={handlePublishAndBuild} className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="gh-repo-name" className="text-xs text-slate-300">
              Название репозитория на GitHub
            </label>
            <input
              id="gh-repo-name"
              type="text"
              value={repoName}
              onChange={(e) => {
                setRepoName(e.target.value);
                if (errorText) setErrorText('');
              }}
              placeholder="tv-clock-overlay-android-tv"
              className="px-3.5 py-2 text-sm font-mono rounded-lg bg-[#0B0E14] border border-slate-700/80 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="gh-pat-input" className="text-xs text-slate-300">
              GitHub Personal Access Token (права: repo, workflow)
            </label>
            <input
              id="gh-pat-input"
              type="password"
              autoComplete="off"
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                if (errorText) setErrorText('');
              }}
              placeholder="ghp_... или github_pat_..."
              className="px-3.5 py-2 text-sm font-mono rounded-lg bg-[#0B0E14] border border-slate-700/80 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label htmlFor="gh-release-tag" className="text-xs text-slate-300">
              Тег релиза для запуска через вкладку Actions (необязательно, например v1.0.1)
            </label>
            <input
              id="gh-release-tag"
              type="text"
              value={releaseTag}
              onChange={(e) => {
                setReleaseTag(e.target.value);
                if (errorText) setErrorText('');
              }}
              placeholder="Оставьте пустым для автоматического тега v1.0.N"
              className="px-3.5 py-2 text-sm font-mono rounded-lg bg-[#0B0E14] border border-slate-700/80 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="accent-amber-500"
              />
              Сделать репозиторий приватным (для бесплатной сборки без лимитов лучше оставить публичным)
            </label>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isPublishing}
                onClick={handleDispatchActionsRelease}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 disabled:opacity-60 text-slate-100 font-semibold text-sm transition-colors cursor-pointer"
              >
                <Rocket className="w-4 h-4 text-amber-400" />
                Запустить релиз через Actions
              </button>

              <button
                type="submit"
                disabled={isPublishing}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                {isPublishing ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <GitBranch className="w-4 h-4" />
                )}
                {isPublishing
                  ? 'Отправка в GitHub...'
                  : 'Создать репозиторий и собрать APK'}
              </button>
            </div>
          </div>
        </form>

        {errorText && (
          <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3 py-2" role="alert">
            {errorText}
          </p>
        )}

        {(isPublishing || buildResult) && (
          <div className="bg-[#0B0E14] border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-slate-200">
                {buildResult?.runStatus === 'completed' &&
                buildResult.runConclusion === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <Loader2 className="w-4 h-4 text-amber-400 animate-spin shrink-0" />
                )}
                <span>
                  {buildResult?.runStatus === 'completed' &&
                  buildResult.runConclusion === 'success'
                    ? `APK успешно собран в ${buildResult.repoFullName}!`
                    : buildResult?.runStatus === 'completed'
                      ? `Сборка завершилась со статусом: ${buildResult.runConclusion}`
                      : progressText || 'Ожидание сборки GitHub Actions...'}
                </span>
              </div>

              {buildResult && (
                <button
                  type="button"
                  onClick={handleRefreshStatus}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Обновить статус
                </button>
              )}
            </div>

            {buildResult && (
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <a
                  href={buildResult.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-slate-300 hover:text-amber-300 underline"
                >
                  Репозиторий {buildResult.repoFullName}
                  <ExternalLink className="w-3 h-3" />
                </a>

                {buildResult.runUrl && (
                  <a
                    href={buildResult.runUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-amber-300 underline"
                  >
                    Лог сборки GitHub Actions
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {buildResult.releaseUrl && (
                  <a
                    href={buildResult.releaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 underline"
                  >
                    Открыть GitHub Release
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}

                {buildResult.apkDownloadUrl && (
                  <a
                    href={buildResult.apkDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold no-underline"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Скачать TvClockOverlay-AndroidTV.apk
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 02. Manual Git CLI Pipeline Card */}
      <div className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center gap-2.5 text-amber-400 text-sm font-semibold">
          <GitBranch className="w-4 h-4 shrink-0" />
          02. Запуск релиза вручную через вкладку Actions в GitHub
        </div>
        <p className="text-sm text-slate-300 leading-relaxed">
          Workflow{' '}
          <span className="font-mono text-xs text-slate-100">
            .github/workflows/build-release.yml
          </span>{' '}
          поддерживает ручной запуск прямо из вкладки{' '}
          <strong className="text-slate-100">Actions</strong> на GitHub с указанием тега и названия релиза, автоматически поднимает JDK 17, Android SDK и Gradle 8.6, собирает{' '}
          <span className="font-mono text-xs text-slate-100">
            TvClockOverlay-AndroidTV.apk
          </span>{' '}
          и публикует его в <strong className="text-slate-100">Releases</strong>.
        </p>

        <pre className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 text-xs font-mono text-slate-200 whitespace-pre-wrap break-all leading-relaxed">
          <code>{`# Способ А: загрузка проекта в GitHub (если ещё не загружен)
git init -b main
git add .
git commit -m "TV Clock Overlay Android TV"
git remote add origin https://github.com/<ВАШ_ЛОГИН>/<РЕПОЗИТОРИЙ>.git
git push -u origin main

# Способ Б: выпуск нового релиза через вкладку Actions на GitHub
# 1. Откройте репозиторий на GitHub -> вкладка Actions
# 2. Выберите слева "Build and Release Android TV APK"
# 3. Нажмите "Run workflow", при желании укажите тег (например v1.0.1) и подтвердите "Run workflow"
# 4. После завершения (~2 мин) скачайте TvClockOverlay-AndroidTV.apk во вкладке Releases`}</code>
        </pre>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-[#121722] border border-slate-800 rounded-2xl p-5 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
            <Tv className="w-4 h-4" />
            03. Почему часы не мешают другим приложениям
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
            04. Защита от случайных нажатий пульта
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
              05. Установка готового APK из GitHub Release на телевизор
            </h3>
            <p className="text-xs text-slate-400">
              Скачайте APK из GitHub Releases и установите по Wi-Fi (ADB) либо с USB-флешки.
            </p>
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-[#0B0E14] border border-slate-800 text-xs font-mono text-slate-200 whitespace-pre-wrap break-all leading-relaxed">
          <code>{`# Подключение к телевизору по Wi-Fi (включите Отладку по сети в настройках ТВ)
adb connect 192.168.1.50:5555
adb install -r TvClockOverlay-AndroidTV.apk

# Разрешение показа часов поверх всех приложений
adb shell appops set com.tvclock.overlay SYSTEM_ALERT_WINDOW allow

# Включение пассивного сброса напоминания с пульта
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
