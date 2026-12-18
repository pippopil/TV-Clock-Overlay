package com.tvclock.overlay

import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.SeekBar
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import java.util.Locale
import java.util.UUID

class MainActivity : AppCompatActivity() {

    private lateinit var prefs: PrefsManager
    private lateinit var alertsContainer: LinearLayout
    private lateinit var rowTimerFields: LinearLayout
    private lateinit var rowTimeFields: LinearLayout
    private lateinit var switchRepeatDaily: Switch

    private var selectedMode: String = "timer" // "timer" | "alarm" | "reminder"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)
        prefs = PrefsManager(this)

        val switchOverlay = findViewById<Switch>(R.id.switch_overlay)
        val switchAutostart = findViewById<Switch>(R.id.switch_autostart)
        val switch24h = findViewById<Switch>(R.id.switch_24h)
        val switchOledShift = findViewById<Switch>(R.id.switch_oled_shift)
        val switchDismissAny = findViewById<Switch>(R.id.switch_dismiss_any_key)
        val seekClockSize = findViewById<SeekBar>(R.id.seek_clock_size)
        val labelClockSize = findViewById<TextView>(R.id.tv_clock_size_value)
        val seekDonutSize = findViewById<SeekBar>(R.id.seek_donut_size)
        val labelDonutSize = findViewById<TextView>(R.id.tv_donut_size_value)
        val seekCornerRadius = findViewById<SeekBar>(R.id.seek_corner_radius)
        val labelCornerRadius = findViewById<TextView>(R.id.tv_corner_radius_value)

        val editTitle = findViewById<EditText>(R.id.et_alert_title)
        val editTimerMinutes = findViewById<EditText>(R.id.et_timer_minutes)
        val editTargetTime = findViewById<EditText>(R.id.et_target_time)
        rowTimerFields = findViewById(R.id.row_timer_fields)
        rowTimeFields = findViewById(R.id.row_time_fields)
        switchRepeatDaily = findViewById(R.id.switch_repeat_daily)
        alertsContainer = findViewById(R.id.ll_alerts_container)

        switchOverlay.isChecked = prefs.overlayEnabled
        switchAutostart.isChecked = prefs.autostartOnBoot
        switch24h.isChecked = prefs.use24Hour
        switchOledShift.isChecked = prefs.oledPixelShift
        switchDismissAny.isChecked = prefs.dismissOnAnyKey

        val btnModeTimer = findViewById<Button>(R.id.btn_mode_timer)
        val btnModeAlarm = findViewById<Button>(R.id.btn_mode_alarm)
        val btnModeReminder = findViewById<Button>(R.id.btn_mode_reminder)

        fun updateModeUi(mode: String) {
            selectedMode = mode
            btnModeTimer.isSelected = mode == "timer"
            btnModeAlarm.isSelected = mode == "alarm"
            btnModeReminder.isSelected = mode == "reminder"
            rowTimerFields.visibility = if (mode == "timer") View.VISIBLE else View.GONE
            rowTimeFields.visibility = if (mode == "timer") View.GONE else View.VISIBLE
            switchRepeatDaily.visibility = if (mode == "alarm") View.VISIBLE else View.GONE
        }

        btnModeTimer.setOnClickListener { updateModeUi("timer") }
        btnModeAlarm.setOnClickListener { updateModeUi("alarm") }
        btnModeReminder.setOnClickListener { updateModeUi("reminder") }
        updateModeUi("timer")

        // Выбор угла экрана на ТВ
        val cornerButtons = mapOf(
            "top_left" to findViewById<Button>(R.id.btn_corner_tl),
            "top_right" to findViewById<Button>(R.id.btn_corner_tr),
            "bottom_left" to findViewById<Button>(R.id.btn_corner_bl),
            "bottom_right" to findViewById<Button>(R.id.btn_corner_br)
        )
        fun refreshCornerSelection() {
            cornerButtons.forEach { (id, btn) -> btn.isSelected = prefs.overlayCorner == id }
        }
        cornerButtons.forEach { (id, btn) ->
            btn.setOnClickListener {
                prefs.overlayCorner = id
                refreshCornerSelection()
                refreshOverlayService()
            }
        }
        refreshCornerSelection()

        // Выбор значков и стиля уведомлений
        val styleButtons = mapOf(
            "auto_by_type" to findViewById<Button>(R.id.btn_style_auto),
            "homer_donut" to findViewById<Button>(R.id.btn_style_homer),
            "neon_bell" to findViewById<Button>(R.id.btn_style_bell),
            "minimal_pulse" to findViewById<Button>(R.id.btn_style_minimal)
        )
        fun refreshStyleSelection() {
            styleButtons.forEach { (id, btn) -> btn.isSelected = prefs.alertIconStyle == id }
        }
        styleButtons.forEach { (id, btn) ->
            btn.setOnClickListener {
                prefs.alertIconStyle = id
                refreshStyleSelection()
                refreshOverlayService()
            }
        }
        refreshStyleSelection()

        seekClockSize.progress = (prefs.fontSizeSp - 18).coerceIn(0, 30)
        labelClockSize.text = "Размер цифр часов: ${prefs.fontSizeSp} sp"
        seekClockSize.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                val sp = 18 + progress
                prefs.fontSizeSp = sp
                labelClockSize.text = "Размер цифр часов: $sp sp"
                if (fromUser) refreshOverlayService()
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        seekDonutSize.progress = (prefs.donutSizeDp - 24).coerceIn(0, 48)
        labelDonutSize.text = "Размер иконки уведомления: ${prefs.donutSizeDp} dp"
        seekDonutSize.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                val dp = 24 + progress
                prefs.donutSizeDp = dp
                labelDonutSize.text = "Размер иконки уведомления: $dp dp"
                if (fromUser) refreshOverlayService()
            }
            override fun onStartTrackingTouch(sb: SeekBar?) {}
            override fun onStopTrackingTouch(sb: SeekBar?) {}
        })

        seekCornerRadius.progress = prefs.cornerRadiusDp.coerceIn(0, 28)
        labelCornerRadius.text = "Скругление углов: ${prefs.cornerRadiusDp} dp"
        seekCornerRadius.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(sb: SeekBar?, progress: Int, fromUser: Boolean) {
                val dp = progress.coerceIn(0, 28)
                prefs.cornerRadiusDp = dp
                labelCornerRadius.text = "Скругление углов: $dp dp"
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
        switchOledShift.setOnCheckedChangeListener { _, checked ->
            prefs.oledPixelShift = checked
            refreshOverlayService()
        }
        switchDismissAny.setOnCheckedChangeListener { _, checked ->
            prefs.dismissOnAnyKey = checked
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
            val list = prefs.getAlerts()
            if (selectedMode == "timer") {
                val mins = editTimerMinutes.text.toString().toIntOrNull()?.coerceAtLeast(1) ?: 5
                val title = editTitle.text.toString().ifBlank { "Таймер ($mins мин)" }
                list.add(
                    0,
                    TvAlert(
                        id = UUID.randomUUID().toString(),
                        type = "timer",
                        title = title,
                        enabled = true,
                        durationSec = mins * 60,
                        remainingSec = mins * 60
                    )
                )
            } else {
                val rawTime = editTargetTime.text.toString().trim()
                val validTime = if (Regex("^\\d{2}:\\d{2}$").matches(rawTime)) rawTime else "21:00"
                val defaultTitle = if (selectedMode == "alarm") "Будильник $validTime" else "Напоминание $validTime"
                val title = editTitle.text.toString().ifBlank { defaultTitle }
                list.add(
                    0,
                    TvAlert(
                        id = UUID.randomUUID().toString(),
                        type = selectedMode,
                        title = title,
                        enabled = true,
                        targetHHMM = validTime,
                        repeatDaily = selectedMode == "alarm" && switchRepeatDaily.isChecked
                    )
                )
            }
            editTitle.text.clear()
            prefs.saveAlerts(list)
            renderAlertsList()
            startOverlayService()
        }

        // Быстрые пресеты прямо с пульта ТВ
        findViewById<Button>(R.id.btn_preset_workday).setOnClickListener {
            applyPresetItems(
                listOf(
                    TvAlert(UUID.randomUUID().toString(), "reminder", "Перерыв на обед", true, targetHHMM = "13:00"),
                    TvAlert(UUID.randomUUID().toString(), "reminder", "Разминка для глаз", true, targetHHMM = "16:00"),
                    TvAlert(UUID.randomUUID().toString(), "timer", "Помодоро-фокус", true, durationSec = 1500, remainingSec = 1500)
                )
            )
        }
        findViewById<Button>(R.id.btn_preset_evening).setOnClickListener {
            applyPresetItems(
                listOf(
                    TvAlert(UUID.randomUUID().toString(), "timer", "Заварить чай", true, durationSec = 900, remainingSec = 900),
                    TvAlert(UUID.randomUUID().toString(), "reminder", "Готовиться ко сну", true, targetHHMM = "22:30"),
                    TvAlert(UUID.randomUUID().toString(), "reminder", "Выключить ТВ на ночь", true, targetHHMM = "23:00")
                )
            )
        }
        findViewById<Button>(R.id.btn_preset_morning).setOnClickListener {
            applyPresetItems(
                listOf(
                    TvAlert(UUID.randomUUID().toString(), "alarm", "Утренний подъём", true, targetHHMM = "07:30", repeatDaily = true),
                    TvAlert(UUID.randomUUID().toString(), "timer", "Утренняя зарядка", true, durationSec = 600, remainingSec = 600),
                    TvAlert(UUID.randomUUID().toString(), "reminder", "Выпить стакан воды", true, targetHHMM = "08:15")
                )
            )
        }

        findViewById<Button>(R.id.btn_test_donut).setOnClickListener {
            val intent = Intent(this, OverlayClockService::class.java).apply {
                action = OverlayClockService.ACTION_TEST_ALERT
                putExtra("alert_type", "timer")
                putExtra("alert_title", "Тест таймера")
            }
            ContextCompat.startForegroundService(this, intent)
        }

        findViewById<Button>(R.id.btn_test_alarm).setOnClickListener {
            val intent = Intent(this, OverlayClockService::class.java).apply {
                action = OverlayClockService.ACTION_TEST_ALERT
                putExtra("alert_type", "alarm")
                putExtra("alert_title", "Тест будильника")
            }
            ContextCompat.startForegroundService(this, intent)
        }

        renderAlertsList()

        if (Settings.canDrawOverlays(this) && prefs.overlayEnabled) {
            startOverlayService()
        }
    }

    override fun onResume() {
        super.onResume()
        renderAlertsList()
    }

    private fun applyPresetItems(templates: List<TvAlert>) {
        val current = prefs.getAlerts()
        var added = 0
        for (tpl in templates) {
            val exists = current.any { it.type == tpl.type && it.title == tpl.title }
            if (!exists) {
                current.add(0, tpl)
                added++
            }
        }
        prefs.saveAlerts(current)
        renderAlertsList()
        startOverlayService()
        Toast.makeText(
            this,
            if (added > 0) "Добавлено сигналов: $added" else "Пресет уже добавлен",
            Toast.LENGTH_SHORT
        ).show()
    }

    private fun renderAlertsList() {
        alertsContainer.removeAllViews()
        val list = prefs.getAlerts()
        if (list.isEmpty()) {
            val empty = TextView(this).apply {
                text = "Список сигналов пуст — добавьте таймер, будильник или выберите пресет выше."
                setTextColor(Color.parseColor("#94A3B8"))
                textSize = 14f
            }
            alertsContainer.addView(empty)
            return
        }

        val density = resources.displayMetrics.density
        val pad = (12 * density).toInt()
        val gap = (8 * density).toInt()

        for (item in list) {
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(pad, pad, pad, pad)
                setBackgroundResource(R.drawable.tv_card_selector)
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.MATCH_PARENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { bottomMargin = gap }
            }

            val typeLabel = when (item.type) {
                "alarm" -> "Будильник"
                "reminder" -> "Напоминание"
                else -> "Таймер"
            }
            val timeStr = if (item.type == "timer") {
                String.format(Locale.US, "%02d:%02d", item.remainingSec / 60, item.remainingSec % 60)
            } else {
                item.targetHHMM
            }
            val info = TextView(this).apply {
                text = "$typeLabel · $timeStr — ${item.title}"
                setTextColor(Color.parseColor(if (item.enabled) "#F8FAFC" else "#94A3B8"))
                textSize = 15f
                layoutParams = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
            }

            val btnToggle = Button(this).apply {
                text = if (item.enabled) "Пауза" else "Вкл"
                isFocusable = true
                setTextColor(Color.parseColor("#F8FAFC"))
                setBackgroundResource(R.drawable.tv_button_selector)
                setOnClickListener {
                    val updated = prefs.getAlerts()
                    updated.find { it.id == item.id }?.let {
                        it.enabled = !it.enabled
                        if (it.enabled) it.triggered = false
                    }
                    prefs.saveAlerts(updated)
                    renderAlertsList()
                    refreshOverlayService()
                }
            }

            val btnDelete = Button(this).apply {
                text = "Удалить"
                isFocusable = true
                setTextColor(Color.parseColor("#FCA5A5"))
                setBackgroundResource(R.drawable.tv_button_selector)
                layoutParams = LinearLayout.LayoutParams(
                    LinearLayout.LayoutParams.WRAP_CONTENT,
                    LinearLayout.LayoutParams.WRAP_CONTENT
                ).apply { marginStart = gap }
                setOnClickListener {
                    val updated = prefs.getAlerts().filterNot { it.id == item.id }
                    prefs.saveAlerts(updated)
                    renderAlertsList()
                    refreshOverlayService()
                }
            }

            row.addView(info)
            row.addView(btnToggle)
            row.addView(btnDelete)
            alertsContainer.addView(row)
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
