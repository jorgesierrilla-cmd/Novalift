package com.novalift.pasos

import android.content.Intent
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.text.format.DateUtils
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.PermissionController
import androidx.lifecycle.lifecycleScope
import kotlinx.coroutines.launch
import java.text.NumberFormat
import java.util.Locale

/** Pantalla única: estado de la conexión, permiso de Salud conectada y pasos de hoy. */
class MainActivity : ComponentActivity() {

    private lateinit var status: TextView
    private lateinit var big: TextView
    private lateinit var bigLabel: TextView
    private lateinit var detail: TextView
    private lateinit var btnMain: Button
    private lateinit var btnSecond: Button
    private lateinit var btnOpen: Button
    private var syncing = false

    private val askPermissions =
        registerForActivityResult(PermissionController.createRequestPermissionResultContract()) {
            refresh(sync = true)
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        buildUi()
        handleLink(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleLink(intent)
    }

    override fun onResume() {
        super.onResume()
        refresh(sync = false)
    }

    /** Enlace desde Novalift: novalift://pair?c=CODIGO */
    private fun handleLink(i: Intent?) {
        val data: Uri? = i?.data
        if (data != null && data.scheme == "novalift" && data.host == "pair") {
            val code = data.getQueryParameter("c")
            if (code != null && Nova.validCode(code)) {
                Nova.setCode(this, code)
                Nova.schedule(this)
                Toast.makeText(this, "Conectada con tu Novalift", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(this, "El enlace no es válido. Vuelve a pulsar «Conectar» en Novalift.", Toast.LENGTH_LONG).show()
            }
        }
        refresh(sync = true)
    }

    private fun refresh(sync: Boolean) {
        lifecycleScope.launch {
            val sdk = HealthConnectClient.getSdkStatus(this@MainActivity)
            if (sdk != HealthConnectClient.SDK_AVAILABLE) {
                showNoHealthConnect(sdk == HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED)
                return@launch
            }
            val code = Nova.code(this@MainActivity)
            val granted = try {
                Nova.granted(this@MainActivity)
            } catch (e: Exception) {
                emptySet()
            }
            val bgSupported = Nova.backgroundSupported(this@MainActivity)
            when {
                code == null -> showNotLinked()
                Nova.STEPS !in granted -> showNeedPermission(bgSupported)
                else -> {
                    showReady(bgSupported, !bgSupported || Nova.BACKGROUND in granted)
                    if (sync) syncNow()
                }
            }
        }
    }

    private fun showNoHealthConnect(updateRequired: Boolean) {
        setStatus("Falta Salud conectada", RED)
        show(big, false); show(bigLabel, false); show(btnSecond, false); show(btnOpen, true)
        detail.text = if (updateRequired) {
            "Tu móvil necesita instalar o actualizar Salud conectada (Health Connect) para poder leer los pasos. Es gratis."
        } else {
            "Este móvil no tiene Salud conectada (Health Connect). En Android 13 o anterior se instala gratis desde Play Store."
        }
        btnMain.text = "Instalar Salud conectada"
        btnMain.isEnabled = true
        btnMain.setOnClickListener { openHealthConnectStore() }
    }

    private fun showNotLinked() {
        setStatus("Sin conectar", MUTED)
        show(big, false); show(bigLabel, false); show(btnSecond, false); show(btnOpen, false)
        detail.text = "Abre Novalift en este móvil, ve a Nutrición › Pasos, pulsa «¿Quieres que se apunten solos?» y después «Conectar»."
        btnMain.text = "Abrir Novalift"
        btnMain.isEnabled = true
        btnMain.setOnClickListener { openNovalift() }
    }

    private fun showNeedPermission(bgSupported: Boolean) {
        setStatus("Conectada con tu Novalift ✓", GREEN)
        show(big, false); show(bigLabel, false); show(btnSecond, false); show(btnOpen, true)
        detail.text = "Falta un paso: deja que Novalift Pasos lea tus pasos en Salud conectada." +
            if (bgSupported) " Activa también el acceso en segundo plano para que se envíen solos aunque no abras esta app." else ""
        btnMain.text = "Dar permiso"
        btnMain.isEnabled = true
        btnMain.setOnClickListener { askPermissions.launch(Nova.permissions(bgSupported)) }
    }

    private fun showReady(bgSupported: Boolean, hasBackground: Boolean) {
        setStatus("Todo listo ✓", GREEN)
        val steps = Nova.lastSteps(this)
        show(big, steps >= 0); show(bigLabel, steps >= 0); show(btnOpen, true)
        if (steps >= 0) big.text = NumberFormat.getIntegerInstance(Locale.forLanguageTag("es-ES")).format(steps)
        val last = Nova.lastSync(this)
        val err = Nova.lastError(this)
        val lines = mutableListOf<String>()
        lines += if (last > 0) {
            "Enviados a Novalift " + DateUtils.getRelativeTimeSpanString(last, System.currentTimeMillis(), DateUtils.MINUTE_IN_MILLIS) + "."
        } else {
            "Aún no se han enviado tus pasos."
        }
        if (err.isNotEmpty()) lines += "Último intento: $err"
        when {
            !bgSupported -> lines += "Tu versión de Salud conectada no deja leer en segundo plano: abre esta app de vez en cuando para enviar los pasos, o actualízala desde Play Store."
            !hasBackground -> lines += "Para que se envíen solos cada hora sin abrir esta app, permite el acceso en segundo plano."
            else -> lines += "Se envían solos más o menos cada hora. No hace falta abrir esta app."
        }
        detail.text = lines.joinToString("\n\n")
        btnMain.text = if (syncing) "Enviando…" else "Enviar ahora"
        btnMain.isEnabled = !syncing
        btnMain.setOnClickListener { syncNow() }
        show(btnSecond, bgSupported && !hasBackground)
        btnSecond.text = "Permitir en segundo plano"
        btnSecond.setOnClickListener { askPermissions.launch(Nova.permissions(true)) }
    }

    private fun syncNow() {
        if (syncing) return
        syncing = true
        btnMain.isEnabled = false
        btnMain.text = "Enviando…"
        lifecycleScope.launch {
            try {
                Nova.sync(this@MainActivity)
            } catch (e: SecurityException) {
                Nova.saveError(this@MainActivity, "Falta el permiso de Salud conectada")
            } catch (e: Exception) {
                Nova.saveError(this@MainActivity, e.message ?: "No se han podido enviar los pasos")
            }
            syncing = false
            refresh(sync = false)
        }
    }

    private fun openNovalift() {
        startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(Nova.NOVALIFT_URL)))
    }

    private fun openHealthConnectStore() {
        try {
            val uri = Uri.parse("market://details?id=${Nova.HC_PACKAGE}&url=healthconnect%3A%2F%2Fonboarding")
            startActivity(Intent(Intent.ACTION_VIEW, uri).setPackage("com.android.vending"))
        } catch (e: Exception) {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=${Nova.HC_PACKAGE}")))
        }
    }

    /* ----- interfaz hecha a mano, sin librerías ----- */
    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    private fun setStatus(s: String, color: Int) {
        status.text = s
        status.setTextColor(color)
    }

    private fun show(v: View, on: Boolean) {
        v.visibility = if (on) View.VISIBLE else View.GONE
    }

    private fun label(s: String, size: Float, color: Int, bold: Boolean = false): TextView = TextView(this).apply {
        text = s
        textSize = size
        setTextColor(color)
        if (bold) typeface = Typeface.DEFAULT_BOLD
    }

    private fun button(primary: Boolean): Button = Button(this).apply {
        isAllCaps = false
        textSize = 17f
        stateListAnimator = null
        setTextColor(if (primary) INK_ON_YELLOW else INK)
        background = GradientDrawable().apply {
            cornerRadius = dp(28).toFloat()
            if (primary) {
                setColor(YELLOW)
            } else {
                setColor(0)
                setStroke(dp(2), LINE)
            }
        }
        minHeight = dp(54)
        layoutParams = LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.WRAP_CONTENT
        ).apply { topMargin = dp(12) }
    }

    private fun buildUi() {
        @Suppress("DEPRECATION")
        window.statusBarColor = BG
        val scroll = ScrollView(this).apply {
            setBackgroundColor(BG)
            isFillViewport = true
            fitsSystemWindows = true
        }
        val col = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(24), dp(28), dp(24), dp(28))
        }
        scroll.addView(col)
        val title = label("Novalift Pasos", 30f, YELLOW, bold = true)
        val sub = label("Tus pasos de Salud conectada, solos en Novalift", 15f, MUTED)
        status = label("", 18f, INK, bold = true).apply { setPadding(0, dp(28), 0, 0) }
        big = label("", 56f, INK, bold = true).apply { setPadding(0, dp(10), 0, 0) }
        bigLabel = label("pasos hoy", 15f, MUTED)
        detail = label("", 16f, INK).apply {
            setPadding(0, dp(16), 0, dp(8))
            setLineSpacing(0f, 1.2f)
        }
        btnMain = button(primary = true)
        btnSecond = button(primary = false)
        btnOpen = button(primary = false).apply {
            text = "Abrir Novalift"
            setOnClickListener { openNovalift() }
        }
        val note = label("Solo se leen los pasos. Se envían a tu cuenta de Novalift con un código aleatorio.", 13f, MUTED).apply {
            setPadding(0, dp(24), 0, 0)
        }
        val privacy = label("Privacidad", 15f, YELLOW, bold = true).apply {
            setPadding(0, dp(14), 0, dp(14))
            setOnClickListener { startActivity(Intent(this@MainActivity, RationaleActivity::class.java)) }
        }
        for (v in listOf(title, sub, status, big, bigLabel, detail, btnMain, btnSecond, btnOpen, note, privacy)) col.addView(v)
        show(big, false); show(bigLabel, false); show(btnSecond, false)
        setContentView(scroll)
    }

    companion object {
        private val BG = 0xFF15181D.toInt()
        private val INK = 0xFFF2F3F5.toInt()
        private val INK_ON_YELLOW = 0xFF111111.toInt()
        private val MUTED = 0xFFA0A7B4.toInt()
        private val YELLOW = 0xFFFFD60A.toInt()
        private val GREEN = 0xFF2FD17A.toInt()
        private val RED = 0xFFFF5A5F.toInt()
        private val LINE = 0x59FFFFFF
    }
}
