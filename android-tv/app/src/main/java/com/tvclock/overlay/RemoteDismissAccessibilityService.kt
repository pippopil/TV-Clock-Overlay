package com.tvclock.overlay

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

        val prefs = PrefsManager(this)
        if (prefs.dismissOnAnyKey) {
            // 2a. Режим «Любая кнопка»: при первом нажатии любой кнопки сбрасываем уведомление,
            // но возвращаем false, чтобы кнопка сразу сработала в активном ТВ-приложении
            if (event.action == KeyEvent.ACTION_DOWN && event.repeatCount == 0) {
                val dismissIntent = Intent(this, OverlayClockService::class.java).apply {
                    action = OverlayClockService.ACTION_DISMISS_ALERT
                }
                startService(dismissIntent)
            }
            return false
        }

        // 2b. Режим конкретной кнопки пульта: срабатывает только на выбранную кнопку
        val matchesConfiguredDismissKey = event.action == KeyEvent.ACTION_DOWN && event.keyCode == KeyEvent.KEYCODE_PROG_RED

        if (matchesConfiguredDismissKey) {
            val dismissIntent = Intent(this, OverlayClockService::class.java).apply {
                action = OverlayClockService.ACTION_DISMISS_ALERT
            }
            startService(dismissIntent)
            // Возвращаем true только для самой выделенной кнопки сброса в момент активного напоминания
            return true
        }

        return false
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        // Не отслеживаем содержимое других приложений
    }

    override fun onInterrupt() {}
}
