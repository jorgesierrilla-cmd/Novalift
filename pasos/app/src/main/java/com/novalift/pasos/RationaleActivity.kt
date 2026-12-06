package com.novalift.pasos

import android.app.Activity
import android.os.Bundle
import android.widget.ScrollView
import android.widget.TextView

/** Explicación de privacidad que Salud conectada muestra al pedir permiso. */
class RationaleActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val pad = (24 * resources.displayMetrics.density).toInt()
        val tv = TextView(this).apply {
            text = TEXTO
            textSize = 16f
            setTextColor(0xFFF2F3F5.toInt())
            setPadding(pad, pad, pad, pad)
            setLineSpacing(0f, 1.25f)
        }
        val scroll = ScrollView(this).apply {
            setBackgroundColor(0xFF15181D.toInt())
            addView(tv)
        }
        setContentView(scroll)
    }

    companion object {
        private const val TEXTO = """Novalift Pasos · Privacidad

Qué lee: solo el número de pasos de cada día de Salud conectada. No lee ningún otro dato de salud, ni tu ubicación, ni tus contactos.

Para qué: para que tus pasos aparezcan solos en tu app Novalift (Nutrición › Pasos), donde ves tus metas diarias, semanales y mensuales.

Dónde se guardan: en el proyecto de Firebase de Novalift (Google Cloud), en un documento identificado con un código aleatorio que solo conocen tu cuenta de Novalift y esta app. Se guardan los pasos de los últimos 35 días.

Cómo dejar de compartirlos: en Novalift, Nutrición › Pasos › Ajustes › Desconectar, y después desinstala esta app. También puedes quitar el permiso cuando quieras en Ajustes › Salud conectada.

Responsable: Jorge García León, creador de Novalift. Contacto: jorgesierrilla@gmail.com"""
    }
}
