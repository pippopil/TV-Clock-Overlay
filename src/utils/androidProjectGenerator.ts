import { ClockSettings, RemoteDismissKey } from './clockLogic';

export interface GeneratedAndroidFile {
  path: string;
  language: 'kotlin' | 'xml' | 'gradle' | 'markdown' | 'properties' | 'yaml';
  description: string;
  content: string;
}

function getKeycodeCheckKotlin(dismissKey: RemoteDismissKey): string {
  switch (dismissKey) {
    case 'KEYCODE_PROG_RED':
      return `event.action == KeyEvent.ACTION_DOWN && event.keyCode == KeyEvent.KEYCODE_PROG_RED`;
    case 'KEYCODE_MEDIA_STOP':
      return `event.action == KeyEvent.ACTION_DOWN && event.keyCode == KeyEvent.KEYCODE_MEDIA_STOP`;
    case 'LONG_PRESS_BACK':
      return `event.keyCode == KeyEvent.KEYCODE_BACK && event.action == KeyEvent.ACTION_DOWN && event.isLongPress`;
    case 'KEYCODE_F12':
      return `event.action == KeyEvent.ACTION_DOWN && event.keyCode == KeyEvent.KEYCODE_F12`;
  }
}

export function generateAndroidTvProjectFiles(
  settings: ClockSettings
): GeneratedAndroidFile[] {
  const textSizeSp = Math.round(settings.clockFontSizePx);
  const donutSizeDp = Math.round(settings.donutIconSizePx);
  const cornerRadiusDp = Math.round(settings.cornerRadiusPx);
  const keycodeExpr = getKeycodeCheckKotlin(settings.dismissKey);

  return [
    {
      path: '.github/workflows/build-release.yml',
      language: 'yaml',
      description: 'GitHub Actions: автоматическая сборка APK и публикация в GitHub Releases',
      content: `name: Build and Release Android TV APK

on:
  push:
    branches: [ main, master ]
    tags: [ "v*" ]
  workflow_dispatch:
    inputs:
      release_tag:
        description: "Тег релиза (например v1.0.1; пусто — авто)"
        required: false
        default: ""
        type: string
      release_title:
        description: "Название релиза (необязательно)"
        required: false
        default: ""
        type: string

permissions:
  contents: write

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v5

      - name: Set up JDK 17
        uses: actions/setup-java@v5
        with:
          distribution: temurin
          java-version: "17"

      - name: Set up Android SDK
        uses: android-actions/setup-android@v4
        with:
          packages: platform-tools build-tools;34.0.0 platforms;android-34

      - name: Set up Gradle 8.6
        uses: gradle/actions/setup-gradle@v6
        with:
          gradle-version: "8.6"

      - name: Build Android TV APK
        run: gradle assembleDebug --no-daemon --stacktrace

      - name: Prepare release APK file
        run: |
          mkdir -p dist-apk
          cp app/build/outputs/apk/debug/app-debug.apk dist-apk/TvClockOverlay-AndroidTV.apk

      - name: Determine release tag and title
        id: release_meta
        env:
          INPUT_TAG: \${{ inputs.release_tag }}
          INPUT_TITLE: \${{ inputs.release_title }}
        run: |
          if [ -n "$INPUT_TAG" ]; then
            TAG="$INPUT_TAG"
          elif [[ "$GITHUB_REF" == refs/tags/* ]]; then
            TAG="$GITHUB_REF_NAME"
          else
            TAG="v1.0.$GITHUB_RUN_NUMBER"
          fi
          if [ -n "$INPUT_TITLE" ]; then
            TITLE="$INPUT_TITLE"
          else
            TITLE="TV Clock Overlay $TAG"
          fi
          echo "tag=$TAG" >> "$GITHUB_OUTPUT"
          echo "title=$TITLE" >> "$GITHUB_OUTPUT"

      - name: Upload APK build artifact
        uses: actions/upload-artifact@v6
        with:
          name: TvClockOverlay-AndroidTV-APK
          path: dist-apk/TvClockOverlay-AndroidTV.apk

      - name: Publish GitHub Release
        uses: softprops/action-gh-release@v3
        env:
          GITHUB_TOKEN: \${{ secrets.GITHUB_TOKEN }}
        with:
          tag_name: \${{ steps.release_meta.outputs.tag }}
          name: \${{ steps.release_meta.outputs.title }}
          generate_release_notes: true
          files: dist-apk/TvClockOverlay-AndroidTV.apk
`,
    },
    {
      path: 'gradle/wrapper/gradle-wrapper.properties',
      language: 'properties',
      description: 'Версия Gradle для Android Studio и локальной сборки',
      content: `distributionBase=GRADLE_USER_HOME
distributionPath=wrapper/dists
distributionUrl=https\\://services.gradle.org/distributions/gradle-8.6-bin.zip
zipStoreBase=GRADLE_USER_HOME
zipStorePath=wrapper/dists
`,
    },
    {
      path: 'README_SETUP.md',
      language: 'markdown',
      description: 'Инструкция по сборке APK через GitHub Releases и установке на Android TV',
      content: `# TV Clock Overlay для Android TV

Приложение выводит постоянные часы поверх всех приложений в правом верхнем углу экрана (\`SYSTEM_ALERT_WINDOW\`), запускается автоматически при включении телевизора (\`BOOT_COMPLETED\`), не перехватывает фокус и навигацию пульта в других приложениях, а при срабатывании таймера, будильника или напоминания бесшумно зажигает иконку Гомера с пончиком рядом с часами.

## Сборка и релиз через GitHub (без установки Android Studio)
В проекте уже настроен workflow \`.github/workflows/build-release.yml\`:
1. Создайте новый репозиторий на GitHub и загрузите туда содержимое распакованного архива:
   \`\`\`bash
   git init -b main
   git add .
   git commit -m "Initial Android TV Clock Overlay"
   git remote add origin https://github.com/<ВАШ_ЛОГИН>/<РЕПОЗИТОРИЙ>.git
   git push -u origin main
   \`\`\`
2. Перейдите во вкладку **Actions** в репозитории GitHub — сборка \`Build and Release Android TV APK\` запустится автоматически (занимает ~2 минуты).
3. После завершения откройте раздел **Releases** справа на главной странице репозитория и скачайте готовый файл \`TvClockOverlay-AndroidTV.apk\`.

## Установка на Android TV (через ADB)
\`\`\`bash
adb connect <IP_ВАШЕГО_ТВ>:5555
adb install -r TvClockOverlay-AndroidTV.apk

# Разрешение отображения поверх всех окон (для некоторых прошивок Android TV скрыто в UI):
adb shell appops set com.tvclock.overlay SYSTEM_ALERT_WINDOW allow

# Включение службы пассивного сброса с пульта:
adb shell settings put secure enabled_accessibility_services com.tvclock.overlay/com.tvclock.overlay.RemoteDismissAccessibilityService
\`\`\`

## Настройка
Все настройки (таймер, будильник, напоминания, внешний вид, кнопка сброса с пульта) доступны **только внутри основного меню приложения «TV Часы»**, поэтому случайные нажатия кнопок на пульте во время просмотра фильмов или YouTube никак не влияют на настройки.
`,
    },
    {
      path: 'settings.gradle.kts',
      language: 'gradle',
      description: 'Корневая конфигурация модулей Gradle',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "TvClockOverlay"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      language: 'gradle',
      description: 'Корневой build.gradle.kts',
      content: `plugins {
    id("com.android.application") version "8.3.2" apply false
    id("org.jetbrains.kotlin.android") version "1.9.23" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      description: 'Параметры Gradle и AndroidX',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      path: 'app/build.gradle.kts',
      language: 'gradle',
      description: 'Зависимости модуля :app и targetSdk 34',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.tvclock.overlay"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.tvclock.overlay"
        minSdk = 26
        targetSdk = 34
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("androidx.leanback:leanback:1.0.0")
    implementation("com.google.code.gson:gson:2.11.0")
}
`,
    },
    {
      path: 'app/proguard-rules.pro',
      language: 'properties',
      description: 'Правила ProGuard/R8 для сохранения классов сервиса и Gson-моделей',
      content: `-keep class com.tvclock.overlay.TvAlert { *; }
-keepclassmembers class com.tvclock.overlay.TvAlert { *; }
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      description: 'Манифест Android TV: Leanback, оверлей, автозапуск и служба сброса с пульта',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-feature
        android:name="android.hardware.touchscreen"
        android:required="false" />
    <uses-feature
        android:name="android.software.leanback"
        android:required="false" />

    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_SPECIAL_USE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_app_launcher"
        android:banner="@drawable/tv_banner"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.AppCompat.NoActionBar">

        <!-- Основное меню настроек (единственное место изменения параметров) -->
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="landscape">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
                <category android:name="android.intent.category.LEANBACK_LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Постоянный сервис часов поверх всех окон -->
        <service
            android:name=".OverlayClockService"
            android:exported="false"
            android:foregroundServiceType="specialUse">
            <property
                android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE"
                android:value="Persistent non-interactive top-right TV clock overlay" />
        </service>

        <!-- Автозапуск вместе с загрузкой Android TV -->
        <receiver
            android:name=".BootReceiver"
            android:enabled="true"
            android:exported="true"
            android:directBootAware="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <action android:name="android.intent.action.LOCKED_BOOT_COMPLETED" />
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />
            </intent-filter>
        </receiver>

        <!-- Пассивный перехват ТОЛЬКО кнопки сброса, когда активно напоминание -->
        <service
            android:name=".RemoteDismissAccessibilityService"
            android:exported="true"
            android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE">
            <intent-filter>
                <action android:name="android.accessibilityservice.AccessibilityService" />
            </intent-filter>
            <meta-data
                android:name="android.accessibilityservice"
                android:resource="@xml/accessibility_service_config" />
        </service>

    </application>
</manifest>
`,
    },
    {
      path: 'app/src/main/java/com/tvclock/overlay/OverlayClockService.kt',
      language: 'kotlin',
      description: 'Foreground-сервис с нефокусируемым WindowManager-оверлеем в правом верхнем углу без звука',
      content: `package com.tvclock.overlay

import android.animation.ObjectAnimator
import android.animation.PropertyValuesHolder
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.provider.Settings
import android.view.Gravity
import android.view.LayoutInflater
import android.view.View
import android.view.WindowManager
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.core.app.NotificationCompat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class OverlayClockService : Service() {

    companion object {
        const val ACTION_REFRESH = "com.tvclock.overlay.ACTION_REFRESH"
        const val ACTION_DISMISS_ALERT = "com.tvclock.overlay.ACTION_DISMISS_ALERT"
        const val ACTION_TEST_ALERT = "com.tvclock.overlay.ACTION_TEST_ALERT"
        private const val CHANNEL_ID = "tv_clock_overlay_channel"
        private const val NOTIF_ID = 1001

        @Volatile
        var isAlertActive: Boolean = false
            private set

        @Volatile
        var instance: OverlayClockService? = null
            private set
    }

    private lateinit var windowManager: WindowManager
    private lateinit var prefs: PrefsManager
    private var overlayView: View? = null
    private var clockText: TextView? = null
    private var dateText: TextView? = null
    private var donutBadge: LinearLayout? = null
    private var donutImage: ImageView? = null
    private var alertLabel: TextView? = null
    private var timerContainer: LinearLayout? = null
    private var timerRemainingText: TextView? = null
    private var timerProgressBar: ProgressBar? = null
    private var pulseAnimator: ObjectAnimator? = null

    private val handler = Handler(Looper.getMainLooper())
    private val tickRunnable = object : Runnable {
        override fun run() {
            updateClockAndAlerts()
            handler.postDelayed(this, 1000L)
        }
    }

    override fun onCreate() {
        super.onCreate()
        instance = this
        prefs = PrefsManager(this)
        windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager
        startForeground(NOTIF_ID, buildSilentNotification())
        attachOverlayIfPermitted()
        handler.post(tickRunnable)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_REFRESH -> {
                applyAppearanceSettings()
                updateClockAndAlerts()
            }
            ACTION_DISMISS_ALERT -> dismissActiveVisualAlerts()
            ACTION_TEST_ALERT -> showVisualAlert("Тест напоминания")
        }
        return START_STICKY
    }

    private fun attachOverlayIfPermitted() {
        if (!Settings.canDrawOverlays(this) || overlayView != null) return

        val view = LayoutInflater.from(this).inflate(R.layout.overlay_clock, null)
        clockText = view.findViewById(R.id.tv_overlay_clock)
        dateText = view.findViewById(R.id.tv_overlay_date)
        donutBadge = view.findViewById(R.id.donut_alert_container)
        donutImage = view.findViewById(R.id.iv_homer_donut)
        alertLabel = view.findViewById(R.id.tv_alert_label)
        timerContainer = view.findViewById(R.id.timer_progress_container)
        timerRemainingText = view.findViewById(R.id.tv_timer_remaining)
        timerProgressBar = view.findViewById(R.id.pb_timer_progress)

        // КЛЮЧЕВЫЕ ФЛАГИ: оверлей никогда не получает фокус пульта и не блокирует касания/клики
        val params = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or
                WindowManager.LayoutParams.FLAG_NOT_TOUCHABLE or
                WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.END
            x = prefs.edgePaddingPx
            y = prefs.edgePaddingPx
        }

        overlayView = view
        windowManager.addView(view, params)
        applyAppearanceSettings()
    }

    private fun applyAppearanceSettings() {
        val view = overlayView ?: return
        val enabled = prefs.overlayEnabled
        view.visibility = if (enabled) View.VISIBLE else View.GONE
        view.alpha = prefs.opacityPercent / 100f
        clockText?.textSize = prefs.fontSizeSp.toFloat()
        dateText?.visibility = if (prefs.showDate) View.VISIBLE else View.GONE

        val density = resources.displayMetrics.density
        val donutPx = (prefs.donutSizeDp * density).toInt()
        donutImage?.layoutParams = donutImage?.layoutParams?.apply {
            width = donutPx
            height = donutPx
        }

        val bgDrawable = (view.background?.mutate() as? GradientDrawable) ?: GradientDrawable().apply {
            shape = GradientDrawable.RECTANGLE
            setColor(Color.parseColor("#CC0B0E14"))
            setStroke((1 * density).toInt().coerceAtLeast(1), Color.parseColor("#33FFFFFF"))
        }
        bgDrawable.cornerRadius = prefs.cornerRadiusDp * density
        view.background = bgDrawable

        val lp = view.layoutParams as? WindowManager.LayoutParams ?: return
        lp.x = prefs.edgePaddingPx
        lp.y = prefs.edgePaddingPx
        windowManager.updateViewLayout(view, lp)
    }

    private fun updateClockAndAlerts() {
        val now = Date()
        val pattern = when {
            prefs.use24Hour && prefs.showSeconds -> "HH:mm:ss"
            prefs.use24Hour && !prefs.showSeconds -> "HH:mm"
            !prefs.use24Hour && prefs.showSeconds -> "hh:mm:ss a"
            else -> "hh:mm a"
        }
        clockText?.text = SimpleDateFormat(pattern, Locale("ru")).format(now)
        dateText?.text = SimpleDateFormat("EE, d MMM", Locale("ru")).format(now)

        // Тихая проверка таймеров, будильников и напоминаний (без звука!)
        val newlyFiredTitle = prefs.tickAlerts(now)
        if (newlyFiredTitle != null) {
            showVisualAlert(newlyFiredTitle)
        } else if (!prefs.hasAnyTriggeredAlert() && isAlertActive) {
            hideVisualAlert()
        }

        // Обновление визуального прогресс-бара ближайшего активного таймера
        val activeTimer = prefs.getNearestRunningTimer()
        if (activeTimer != null) {
            timerContainer?.visibility = View.VISIBLE
            val mins = activeTimer.remainingSec / 60
            val secs = activeTimer.remainingSec % 60
            timerRemainingText?.text = String.format(Locale.US, "%02d:%02d", mins, secs)
            val pct = ((activeTimer.remainingSec * 100f) / activeTimer.durationSec.coerceAtLeast(1)).toInt()
            timerProgressBar?.progress = pct.coerceIn(0, 100)
        } else {
            timerContainer?.visibility = View.GONE
        }
    }

    fun showVisualAlert(title: String) {
        isAlertActive = true
        donutBadge?.visibility = View.VISIBLE
        alertLabel?.text = title
        if (pulseAnimator == null && donutImage != null) {
            pulseAnimator = ObjectAnimator.ofPropertyValuesHolder(
                donutImage,
                PropertyValuesHolder.ofFloat(View.SCALE_X, 1f, 1.12f, 1f),
                PropertyValuesHolder.ofFloat(View.SCALE_Y, 1f, 1.12f, 1f)
            ).apply {
                duration = 1400L
                repeatCount = ObjectAnimator.INFINITE
                start()
            }
        }
    }

    fun dismissActiveVisualAlerts() {
        prefs.dismissTriggeredAlerts()
        hideVisualAlert()
    }

    private fun hideVisualAlert() {
        isAlertActive = false
        pulseAnimator?.cancel()
        pulseAnimator = null
        donutBadge?.visibility = View.GONE
    }

    private fun buildSilentNotification(): Notification {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Часы поверх приложений",
                NotificationManager.IMPORTANCE_MIN
            ).apply {
                setSound(null, null)
                enableVibration(false)
            }
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("TV Часы активны")
            .setContentText("Отображение времени в правом верхнем углу")
            .setSmallIcon(R.drawable.ic_homer_donut)
            .setSilent(true)
            .build()
    }

    override fun onDestroy() {
        handler.removeCallbacks(tickRunnable)
        pulseAnimator?.cancel()
        overlayView?.let { windowManager.removeView(it) }
        overlayView = null
        instance = null
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}
`,
    },
    {
      path: 'app/src/main/java/com/tvclock/overlay/BootReceiver.kt',
      language: 'kotlin',
      description: 'Автозапуск сервиса часов при загрузке Android TV',
      content: `package com.tvclock.overlay

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Settings
import androidx.core.content.ContextCompat

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action ?: return
        if (action == Intent.ACTION_BOOT_COMPLETED ||
            action == Intent.ACTION_LOCKED_BOOT_COMPLETED ||
            action == Intent.ACTION_MY_PACKAGE_REPLACED
        ) {
            val prefs = PrefsManager(context)
            if (prefs.autostartOnBoot && Settings.canDrawOverlays(context)) {
                val serviceIntent = Intent(context, OverlayClockService::class.java)
                ContextCompat.startForegroundService(context, serviceIntent)
            }
        }
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/tvclock/overlay/RemoteDismissAccessibilityService.kt',
      language: 'kotlin',
      description: 'Пассивный обработчик пульта: сбрасывает ТОЛЬКО активную иконку Гомера и не мешает другим приложениям',
      content: `package com.tvclock.overlay

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.view.KeyEvent
import android.view.accessibility.AccessibilityEvent

class RemoteDismissAccessibilityService : AccessibilityService() {

    override fun onKeyEvent(event: KeyEvent): Boolean {
        // 1. Если напоминание НЕ горит — вообще ничего не перехватываем
        if (!OverlayClockService.isAlertActive) {
            return false
        }

        // 2. Срабатывает ТОЛЬКО на выбранную в основном меню кнопку пульта
        // Обычные стрелки D-pad, OK, Громкость, короткий Back не затрагиваются
        val matchesConfiguredDismissKey = ${keycodeExpr}

        if (matchesConfiguredDismissKey) {
            val dismissIntent = Intent(this, OverlayClockService::class.java).apply {
                action = OverlayClockService.ACTION_DISMISS_ALERT
            }
            startService(dismissIntent)
            // Возвращаем true только для самой кнопки сброса в момент активного напоминания
            return true
        }

        return false
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Не отслеживаем содержимое других приложений
    }

    override fun onInterrupt() {}
}
`,
    },
    {
      path: 'app/src/main/java/com/tvclock/overlay/PrefsManager.kt',
      language: 'kotlin',
      description: 'Хранение настроек и расписания (таймеры, будильники, напоминания) только из MainActivity',
      content: `package com.tvclock.overlay

import android.content.Context
import com.google.gson.Gson
import com.google.gson.reflect.TypeToken
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

data class TvAlert(
    val id: String,
    val type: String, // "timer" | "alarm" | "reminder"
    val title: String,
    var enabled: Boolean,
    val durationSec: Int = 0,
    var remainingSec: Int = 0,
    val targetHHMM: String = "",
    val repeatDaily: Boolean = false,
    var triggered: Boolean = false,
    var lastMinuteKey: String = ""
)

class PrefsManager(context: Context) {
    private val prefs = context.getSharedPreferences("tv_clock_prefs", Context.MODE_PRIVATE)
    private val gson = Gson()

    var overlayEnabled: Boolean
        get() = prefs.getBoolean("overlay_enabled", ${settings.overlayEnabled})
        set(value) = prefs.edit().putBoolean("overlay_enabled", value).apply()

    var autostartOnBoot: Boolean
        get() = prefs.getBoolean("autostart_boot", ${settings.autostartOnBoot})
        set(value) = prefs.edit().putBoolean("autostart_boot", value).apply()

    var use24Hour: Boolean
        get() = prefs.getBoolean("use_24h", ${settings.use24Hour})
        set(value) = prefs.edit().putBoolean("use_24h", value).apply()

    var showSeconds: Boolean
        get() = prefs.getBoolean("show_seconds", ${settings.showSeconds})
        set(value) = prefs.edit().putBoolean("show_seconds", value).apply()

    var showDate: Boolean
        get() = prefs.getBoolean("show_date", ${settings.showDate})
        set(value) = prefs.edit().putBoolean("show_date", value).apply()

    var opacityPercent: Int
        get() = prefs.getInt("opacity_pct", ${settings.opacityPercent})
        set(value) = prefs.edit().putInt("opacity_pct", value.coerceIn(40, 100)).apply()

    var fontSizeSp: Int
        get() = prefs.getInt("font_size_sp", ${textSizeSp})
        set(value) = prefs.edit().putInt("font_size_sp", value.coerceIn(18, 48)).apply()

    var donutSizeDp: Int
        get() = prefs.getInt("donut_size_dp", ${donutSizeDp})
        set(value) = prefs.edit().putInt("donut_size_dp", value.coerceIn(24, 72)).apply()

    var cornerRadiusDp: Int
        get() = prefs.getInt("corner_radius_dp", ${cornerRadiusDp})
        set(value) = prefs.edit().putInt("corner_radius_dp", value.coerceIn(0, 28)).apply()

    var edgePaddingPx: Int
        get() = prefs.getInt("edge_padding_px", ${settings.edgePaddingPx})
        set(value) = prefs.edit().putInt("edge_padding_px", value).apply()

    fun getAlerts(): MutableList<TvAlert> {
        val raw = prefs.getString("alerts_json", null) ?: return mutableListOf()
        val type = object : TypeToken<MutableList<TvAlert>>() {}.type
        return gson.fromJson(raw, type) ?: mutableListOf()
    }

    fun saveAlerts(list: List<TvAlert>) {
        prefs.edit().putString("alerts_json", gson.toJson(list)).apply()
    }

    fun tickAlerts(now: Date): String? {
        val list = getAlerts()
        if (list.isEmpty()) return null
        val hhmm = SimpleDateFormat("HH:mm", Locale.US).format(now)
        val minuteKey = SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US).format(now)
        var newlyFiredTitle: String? = null
        var changed = false

        for (item in list) {
            if (!item.enabled) continue
            if (item.type == "timer" && !item.triggered && item.remainingSec > 0) {
                item.remainingSec -= 1
                changed = true
                if (item.remainingSec <= 0) {
                    item.triggered = true
                    newlyFiredTitle = item.title
                }
            } else if ((item.type == "alarm" || item.type == "reminder") &&
                item.targetHHMM == hhmm &&
                item.lastMinuteKey != minuteKey &&
                !item.triggered
            ) {
                item.triggered = true
                item.lastMinuteKey = minuteKey
                newlyFiredTitle = item.title
                changed = true
            }
        }
        if (changed) saveAlerts(list)
        return newlyFiredTitle
    }

    fun hasAnyTriggeredAlert(): Boolean = getAlerts().any { it.triggered }

    fun getNearestRunningTimer(): TvAlert? = getAlerts()
        .filter { it.type == "timer" && it.enabled && !it.triggered && it.durationSec > 0 && it.remainingSec > 0 }
        .minByOrNull { it.remainingSec }

    fun dismissTriggeredAlerts() {
        val list = getAlerts()
        for (item in list) {
            if (!item.triggered) continue
            item.triggered = false
            when (item.type) {
                "timer" -> {
                    item.enabled = false
                    item.remainingSec = item.durationSec
                }
                "reminder" -> item.enabled = false
                "alarm" -> item.enabled = item.repeatDaily
            }
        }
        saveAlerts(list)
    }
}
`,
    },
    {
      path: 'app/src/main/java/com/tvclock/overlay/MainActivity.kt',
      language: 'kotlin',
      description: 'Основное меню настройки приложения (D-pad навигация, выдача прав и добавление таймеров/напоминаний)',
      content: `package com.tvclock.overlay

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.widget.Button
import android.widget.EditText
import android.widget.SeekBar
import android.widget.Switch
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import java.util.UUID

class MainActivity : AppCompatActivity() {

    private lateinit var prefs: PrefsManager

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        prefs = PrefsManager(this)

        val switchOverlay = findViewById<Switch>(R.id.switch_overlay)
        val switchAutostart = findViewById<Switch>(R.id.switch_autostart)
        val switch24h = findViewById<Switch>(R.id.switch_24h)
        val seekClockSize = findViewById<SeekBar>(R.id.seek_clock_size)
        val labelClockSize = findViewById<TextView>(R.id.tv_clock_size_value)
        val seekDonutSize = findViewById<SeekBar>(R.id.seek_donut_size)
        val labelDonutSize = findViewById<TextView>(R.id.tv_donut_size_value)
        val seekCornerRadius = findViewById<SeekBar>(R.id.seek_corner_radius)
        val labelCornerRadius = findViewById<TextView>(R.id.tv_corner_radius_value)
        val editTimerMinutes = findViewById<EditText>(R.id.et_timer_minutes)
        val editTitle = findViewById<EditText>(R.id.et_alert_title)

        switchOverlay.isChecked = prefs.overlayEnabled
        switchAutostart.isChecked = prefs.autostartOnBoot
        switch24h.isChecked = prefs.use24Hour

        seekClockSize.progress = (prefs.fontSizeSp - 18).coerceIn(0, 30)
        labelClockSize.text = "\${prefs.fontSizeSp} sp"
        seekClockSize.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                val sp = 18 + progress
                prefs.fontSizeSp = sp
                labelClockSize.text = "\$sp sp"
                if (fromUser) refreshOverlayService()
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        seekDonutSize.progress = (prefs.donutSizeDp - 24).coerceIn(0, 48)
        labelDonutSize.text = "\${prefs.donutSizeDp} dp"
        seekDonutSize.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                val dp = 24 + progress
                prefs.donutSizeDp = dp
                labelDonutSize.text = "\$dp dp"
                if (fromUser) refreshOverlayService()
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        seekCornerRadius.progress = prefs.cornerRadiusDp.coerceIn(0, 28)
        labelCornerRadius.text = "Скругление углов: \${prefs.cornerRadiusDp} dp"
        seekCornerRadius.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                val dp = progress.coerceIn(0, 28)
                prefs.cornerRadiusDp = dp
                labelCornerRadius.text = "Скругление углов: \$dp dp"
                if (fromUser) refreshOverlayService()
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        switchOverlay.setOnCheckedChangeListener { _, checked ->
            prefs.overlayEnabled = checked
            refreshOverlayService()
        }
        switchAutostart.setOnCheckedChangeListener { _, checked ->
            prefs.autostartOnBoot = checked
        }
        switch24h.setOnCheckedChangeListener { _, checked ->
            prefs.use24Hour = checked
            refreshOverlayService()
        }

        findViewById<Button>(R.id.btn_grant_overlay).setOnClickListener {
            if (!Settings.canDrawOverlays(this)) {
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName")
                )
                startActivity(intent)
            } else {
                startOverlayService()
            }
        }

        findViewById<Button>(R.id.btn_grant_accessibility).setOnClickListener {
            startActivity(Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS))
        }

        findViewById<Button>(R.id.btn_add_timer).setOnClickListener {
            val mins = editTimerMinutes.text.toString().toIntOrNull()?.coerceAtLeast(1) ?: 5
            val title = editTitle.text.toString().ifBlank { "Таймер ($mins мин)" }
            val list = prefs.getAlerts()
            list.add(
                TvAlert(
                    id = UUID.randomUUID().toString(),
                    type = "timer",
                    title = title,
                    enabled = true,
                    durationSec = mins * 60,
                    remainingSec = mins * 60
                )
            )
            prefs.saveAlerts(list)
            startOverlayService()
        }

        findViewById<Button>(R.id.btn_test_donut).setOnClickListener {
            val intent = Intent(this, OverlayClockService::class.java).apply {
                action = OverlayClockService.ACTION_TEST_ALERT
            }
            ContextCompat.startForegroundService(this, intent)
        }

        if (Settings.canDrawOverlays(this) && prefs.overlayEnabled) {
            startOverlayService()
        }
    }

    private fun startOverlayService() {
        val intent = Intent(this, OverlayClockService::class.java)
        ContextCompat.startForegroundService(this, intent)
    }

    private fun refreshOverlayService() {
        val intent = Intent(this, OverlayClockService::class.java).apply {
            action = OverlayClockService.ACTION_REFRESH
        }
        ContextCompat.startForegroundService(this, intent)
    }
}
`,
    },
    {
      path: 'app/src/main/res/layout/overlay_clock.xml',
      language: 'xml',
      description: 'Макет плавающего окна в правом верхнем углу: часы + иконка Гомера с пончиком',
      content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="wrap_content"
    android:layout_height="wrap_content"
    android:gravity="center_vertical"
    android:orientation="horizontal"
    android:background="@drawable/overlay_bg"
    android:paddingStart="14dp"
    android:paddingEnd="14dp"
    android:paddingTop="8dp"
    android:paddingBottom="8dp">

    <!-- Иконка Гомера Симпсона с пончиком: загорается только при активном напоминании -->
    <LinearLayout
        android:id="@+id/donut_alert_container"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginEnd="12dp"
        android:gravity="center_vertical"
        android:orientation="horizontal"
        android:visibility="gone">

        <ImageView
            android:id="@+id/iv_homer_donut"
            android:layout_width="${donutSizeDp}dp"
            android:layout_height="${donutSizeDp}dp"
            android:contentDescription="@string/donut_alert_desc"
            android:src="@drawable/ic_homer_donut" />

        <TextView
            android:id="@+id/tv_alert_label"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginStart="6dp"
            android:maxWidth="140dp"
            android:ellipsize="end"
            android:singleLine="true"
            android:textColor="#FDE047"
            android:textSize="13sp"
            android:textStyle="bold" />
    </LinearLayout>

    <LinearLayout
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:gravity="end"
        android:orientation="vertical">

        <TextView
            android:id="@+id/tv_overlay_clock"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:fontFamily="monospace"
            android:text="21:45"
            android:textColor="#F8FAFC"
            android:textSize="${textSizeSp}sp"
            android:textStyle="bold" />

        <TextView
            android:id="@+id/tv_overlay_date"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Пт, 4 дек"
            android:textColor="#CBD5E1"
            android:textSize="12sp" />

        <LinearLayout
            android:id="@+id/timer_progress_container"
            android:layout_width="match_parent"
            android:layout_height="wrap_content"
            android:layout_marginTop="4dp"
            android:gravity="center_vertical"
            android:orientation="horizontal"
            android:visibility="gone">

            <TextView
                android:id="@+id/tv_timer_remaining"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:fontFamily="monospace"
                android:text="04:55"
                android:textColor="#FBBF24"
                android:textSize="11sp" />

            <ProgressBar
                android:id="@+id/pb_timer_progress"
                style="?android:attr/progressBarStyleHorizontal"
                android:layout_width="56dp"
                android:layout_height="4dp"
                android:layout_marginStart="6dp"
                android:max="100"
                android:progress="80"
                android:progressTint="#F59E0B" />
        </LinearLayout>
    </LinearLayout>
</LinearLayout>
`,
    },
    {
      path: 'app/src/main/res/layout/activity_main.xml',
      language: 'xml',
      description: 'Макет основного меню настроек приложения для ТВ-пульта',
      content: `<?xml version="1.0" encoding="utf-8"?>
<ScrollView xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#0B0E14"
    android:padding="40dp">

    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="vertical">

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="TV Часы — Настройка оверлея"
            android:textColor="#F8FAFC"
            android:textSize="28sp"
            android:textStyle="bold" />

        <Switch
            android:id="@+id/switch_overlay"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="20dp"
            android:focusable="true"
            android:text="Показывать часы поверх всех приложений"
            android:textColor="#E2E8F0" />

        <Switch
            android:id="@+id/switch_autostart"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:focusable="true"
            android:text="Автозапуск при включении ТВ"
            android:textColor="#E2E8F0" />

        <Switch
            android:id="@+id/switch_24h"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:focusable="true"
            android:text="24-часовой формат времени"
            android:textColor="#E2E8F0" />

        <TextView
            android:id="@+id/tv_clock_size_value"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="12dp"
            android:text="Размер цифр часов: ${textSizeSp} sp"
            android:textColor="#E2E8F0" />

        <SeekBar
            android:id="@+id/seek_clock_size"
            android:layout_width="match_parent"
            android:layout_height="36dp"
            android:focusable="true"
            android:max="30" />

        <TextView
            android:id="@+id/tv_donut_size_value"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:text="Размер иконки Гомера: ${donutSizeDp} dp"
            android:textColor="#E2E8F0" />

        <SeekBar
            android:id="@+id/seek_donut_size"
            android:layout_width="match_parent"
            android:layout_height="36dp"
            android:focusable="true"
            android:max="48" />

        <TextView
            android:id="@+id/tv_corner_radius_value"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="8dp"
            android:text="Скругление углов: ${cornerRadiusDp} dp"
            android:textColor="#E2E8F0" />

        <SeekBar
            android:id="@+id/seek_corner_radius"
            android:layout_width="match_parent"
            android:layout_height="36dp"
            android:focusable="true"
            android:max="28" />

        <EditText
            android:id="@+id/et_alert_title"
            android:layout_width="match_parent"
            android:layout_height="48dp"
            android:layout_marginTop="16dp"
            android:hint="Название таймера или напоминания"
            android:textColor="#F8FAFC"
            android:textColorHint="#64748B" />

        <EditText
            android:id="@+id/et_timer_minutes"
            android:layout_width="220dp"
            android:layout_height="48dp"
            android:layout_marginTop="8dp"
            android:hint="Минуты (например, 15)"
            android:inputType="number"
            android:textColor="#F8FAFC"
            android:textColorHint="#64748B" />

        <LinearLayout
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="20dp"
            android:orientation="horizontal">

            <Button
                android:id="@+id/btn_add_timer"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:focusable="true"
                android:text="Запустить таймер" />

            <Button
                android:id="@+id/btn_test_donut"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="12dp"
                android:focusable="true"
                android:text="Тест иконки с пончиком" />
        </LinearLayout>

        <LinearLayout
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_marginTop="24dp"
            android:orientation="horizontal">

            <Button
                android:id="@+id/btn_grant_overlay"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:focusable="true"
                android:text="1. Разрешить поверх окон" />

            <Button
                android:id="@+id/btn_grant_accessibility"
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:layout_marginStart="12dp"
                android:focusable="true"
                android:text="2. Разрешить сброс с пульта" />
        </LinearLayout>
    </LinearLayout>
</ScrollView>
`,
    },
    {
      path: 'app/src/main/res/drawable/overlay_bg.xml',
      language: 'xml',
      description: 'Полупрозрачная подложка для читаемости часов на любом видео',
      content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <solid android:color="#CC0B0E14" />
    <corners android:radius="${cornerRadiusDp}dp" />
    <stroke android:width="1dp" android:color="#33FFFFFF" />
</shape>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_homer_donut.xml',
      language: 'xml',
      description: 'Векторная иконка Гомера с розовым пончиком для оверлея',
      content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="48dp"
    android:height="48dp"
    android:viewportWidth="64"
    android:viewportHeight="64">
    <!-- Голова персонажа -->
    <path
        android:fillColor="#FDD835"
        android:strokeColor="#1E293B"
        android:strokeWidth="2"
        android:pathData="M24,10 C15,10 11,17 11,26 L11,40 C11,47 17,52 25,52 C33,52 38,47 38,40 L38,24 C38,15 33,10 24,10 Z" />
    <!-- Два фирменных волоска сверху -->
    <path
        android:strokeColor="#1E293B"
        android:strokeWidth="2"
        android:fillColor="#00000000"
        android:pathData="M20,10 C19,5 25,4 26,9 M25,10 C26,5 31,5 30,10" />
    <!-- Ухо -->
    <path
        android:fillColor="#FDD835"
        android:strokeColor="#1E293B"
        android:strokeWidth="1.8"
        android:pathData="M11,30 C7,30 7,37 11,37" />
    <!-- Глаза -->
    <path
        android:fillColor="#FFFFFF"
        android:strokeColor="#1E293B"
        android:strokeWidth="1.8"
        android:pathData="M23,24 a5,5 0 1,0 10,0 a5,5 0 1,0 -10,0" />
    <path
        android:fillColor="#FFFFFF"
        android:strokeColor="#1E293B"
        android:strokeWidth="1.8"
        android:pathData="M31,24 a4.5,4.5 0 1,0 9,0 a4.5,4.5 0 1,0 -9,0" />
    <path android:fillColor="#0F172A" android:pathData="M27,24 a1.5,1.5 0 1,0 3,0 a1.5,1.5 0 1,0 -3,0" />
    <path android:fillColor="#0F172A" android:pathData="M35,24 a1.5,1.5 0 1,0 3,0 a1.5,1.5 0 1,0 -3,0" />
    <!-- Бородка / щетина -->
    <path
        android:fillColor="#D4A373"
        android:strokeColor="#1E293B"
        android:strokeWidth="1.8"
        android:pathData="M20,36 C20,32 39,32 40,38 C41,44 35,48 26,48 C21,48 20,42 20,36 Z" />
    <!-- Розовый пончик в руке -->
    <path
        android:fillColor="#E59866"
        android:strokeColor="#1E293B"
        android:strokeWidth="1.8"
        android:pathData="M37,42 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0" />
    <path
        android:fillColor="#F472B6"
        android:pathData="M39,41 a9,9 0 1,0 18,0 a9,9 0 1,0 -18,0" />
    <path
        android:fillColor="#0B0E14"
        android:strokeColor="#1E293B"
        android:strokeWidth="1.5"
        android:pathData="M45,42 a3,3 0 1,0 6,0 a3,3 0 1,0 -6,0" />
    <!-- Посыпка -->
    <path android:strokeColor="#FDE047" android:strokeWidth="1.6" android:pathData="M43,36 L45,38" />
    <path android:strokeColor="#38BDF8" android:strokeWidth="1.6" android:pathData="M51,37 L53,35" />
    <path android:strokeColor="#FFFFFF" android:strokeWidth="1.6" android:pathData="M52,47 L54,45" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_app_launcher.xml',
      language: 'xml',
      description: 'Оригинальная векторная иконка приложения TV Часы для лаунчера Android TV',
      content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="64"
    android:viewportHeight="64">
    <!-- Фон-сквиркл -->
    <path
        android:fillColor="#0B0E14"
        android:pathData="M14,2 L50,2 C56.6,2 62,7.4 62,14 L62,50 C62,56.6 56.6,62 50,62 L14,62 C7.4,62 2,56.6 2,50 L2,14 C2,7.4 7.4,2 14,2 Z" />
    <!-- Корпус телевизора -->
    <path
        android:fillColor="#141B27"
        android:strokeColor="#475569"
        android:strokeWidth="2.2"
        android:pathData="M11,17 L53,17 C54.7,17 56,18.3 56,20 L56,43 C56,44.7 54.7,46 53,46 L11,46 C9.3,46 8,44.7 8,43 L8,20 C8,18.3 9.3,17 11,17 Z" />
    <!-- Подставка ТВ -->
    <path
        android:strokeColor="#475569"
        android:strokeWidth="2.4"
        android:strokeLineCap="round"
        android:pathData="M23,50 L41,50" />
    <!-- Дуга таймера и часов в правом верхнем углу -->
    <path
        android:fillColor="#00000000"
        android:strokeColor="#334155"
        android:strokeWidth="2"
        android:pathData="M45,21 a6.5,6.5 0 1,0 0.01,0 Z" />
    <path
        android:fillColor="#00000000"
        android:strokeColor="#F59E0B"
        android:strokeWidth="2.2"
        android:strokeLineCap="round"
        android:pathData="M45,21 A6.5,6.5 0 1,1 39.2,30.5" />
    <path
        android:strokeColor="#FBBF24"
        android:strokeWidth="1.8"
        android:strokeLineCap="round"
        android:pathData="M45,24.5 L45,27.5 L47.5,29" />
    <!-- Розовое кольцо-пончик рядом с часами -->
    <path
        android:fillColor="#F472B6"
        android:pathData="M31,27.5 m-5,0 a5,5 0 1,0 10,0 a5,5 0 1,0 -10,0" />
    <path
        android:fillColor="#141B27"
        android:pathData="M31,27.5 m-2,0 a2,2 0 1,0 4,0 a2,2 0 1,0 -4,0" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/drawable/tv_banner.xml',
      language: 'xml',
      description: 'Фирменный 16:9 баннер для главного экрана Android TV Leanback Launcher',
      content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="320dp"
    android:height="180dp"
    android:viewportWidth="320"
    android:viewportHeight="180">
    <!-- Тёмный фон баннера -->
    <path
        android:fillColor="#0B0E14"
        android:pathData="M0,0 L320,0 L320,180 L0,180 Z" />
    <!-- Силуэт экрана ТВ по центру -->
    <path
        android:fillColor="#121722"
        android:strokeColor="#334155"
        android:strokeWidth="3"
        android:pathData="M48,32 L272,32 C278.6,32 284,37.4 284,44 L284,136 C284,142.6 278.6,148 272,148 L48,148 C41.4,148 36,142.6 36,136 L36,44 C36,37.4 41.4,32 48,32 Z" />
    <path
        android:strokeColor="#475569"
        android:strokeWidth="4"
        android:strokeLineCap="round"
        android:pathData="M116,158 L204,158" />
    <!-- Оверлей в правом верхнем углу экрана ТВ -->
    <path
        android:fillColor="#1A2232"
        android:strokeColor="#475569"
        android:strokeWidth="1.5"
        android:pathData="M170,46 L266,46 C270.4,46 274,49.6 274,54 L274,78 C274,82.4 270.4,86 266,86 L170,86 C165.6,86 162,82.4 162,78 L162,54 C162,49.6 165.6,46 170,46 Z" />
    <!-- Розовый пончик -->
    <path
        android:fillColor="#F472B6"
        android:pathData="M184,66 m-10,0 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0" />
    <path
        android:fillColor="#1A2232"
        android:pathData="M184,66 m-4,0 a4,4 0 1,0 8,0 a4,4 0 1,0 -8,0" />
    <!-- Янтарное кольцо таймера -->
    <path
        android:fillColor="#00000000"
        android:strokeColor="#F59E0B"
        android:strokeWidth="3.2"
        android:strokeLineCap="round"
        android:pathData="M214,55 A11,11 0 1,1 205,73" />
    <!-- Стилизованные штрихи цифр часов -->
    <path
        android:strokeColor="#F8FAFC"
        android:strokeWidth="3.5"
        android:strokeLineCap="round"
        android:pathData="M236,61 L252,61 M236,71 L258,71" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/xml/accessibility_service_config.xml',
      language: 'xml',
      description: 'Конфигурация службы для пассивного прослушивания кнопки сброса',
      content: `<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagRequestFilterKeyEvents"
    android:canRequestFilterKeyEvents="true"
    android:description="@string/accessibility_service_desc"
    android:notificationTimeout="100" />
`,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      description: 'Строковые ресурсы приложения',
      content: `<resources>
    <string name="app_name">TV Часы</string>
    <string name="donut_alert_desc">Иконка Гомера с пончиком — активное напоминание</string>
    <string name="accessibility_service_desc">Позволяет сбрасывать активное напоминание с пульта ТВ выбранной кнопкой, не мешая другим приложениям.</string>
</resources>
`,
    },
  ];
}
