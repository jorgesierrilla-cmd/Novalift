package com.novalift.pasos

import android.content.Context
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.HealthConnectFeatures
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateGroupByPeriodRequest
import androidx.health.connect.client.time.TimeRangeFilter
import androidx.work.Constraints
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.NetworkType
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.time.Instant
import java.time.LocalDate
import java.time.Period
import java.util.concurrent.TimeUnit

/** Lee los pasos de Salud conectada y los manda a Novalift (Firestore, documento pasos/CODIGO). */
object Nova {
    private const val PROJECT = "diary-nova-gym"
    private const val API_KEY = "AIzaSyB0iXo556U8hQJTkKvelFDOpv8pBAaRFAQ"
    private const val DAYS = 35
    const val HC_PACKAGE = "com.google.android.apps.healthdata"
    const val NOVALIFT_URL = "https://jorgesierrilla-cmd.github.io/Novalift/"

    val STEPS: String = HealthPermission.getReadPermission(StepsRecord::class)
    val BACKGROUND: String = HealthPermission.PERMISSION_READ_HEALTH_DATA_IN_BACKGROUND

    private fun prefs(c: Context) = c.getSharedPreferences("novalift", Context.MODE_PRIVATE)

    fun code(c: Context): String? = prefs(c).getString("code", null)
    fun setCode(c: Context, code: String) {
        prefs(c).edit().putString("code", code).putString("err", "").apply()
    }
    fun lastSync(c: Context): Long = prefs(c).getLong("last", 0L)
    fun lastSteps(c: Context): Long = prefs(c).getLong("hoy", -1L)
    fun lastError(c: Context): String = prefs(c).getString("err", "") ?: ""
    fun saveError(c: Context, msg: String) {
        prefs(c).edit().putString("err", msg.take(160)).apply()
    }

    fun validCode(s: String?): Boolean =
        s != null && s.length in 32..64 && s.all { it.isLetterOrDigit() || it == '-' || it == '_' }

    fun client(c: Context): HealthConnectClient = HealthConnectClient.getOrCreate(c)

    suspend fun granted(c: Context): Set<String> = client(c).permissionController.getGrantedPermissions()

    fun backgroundSupported(c: Context): Boolean = try {
        client(c).features.getFeatureStatus(HealthConnectFeatures.FEATURE_READ_HEALTH_DATA_IN_BACKGROUND) ==
            HealthConnectFeatures.FEATURE_STATUS_AVAILABLE
    } catch (e: Exception) {
        false
    }

    fun permissions(withBackground: Boolean): Set<String> =
        if (withBackground) setOf(STEPS, BACKGROUND) else setOf(STEPS)

    /** Pasos de cada día (últimos 35 días), sumando todas las fuentes sin duplicar. */
    suspend fun readDays(c: Context): Map<String, Long> {
        val today = LocalDate.now()
        val start = today.minusDays((DAYS - 1).toLong()).atStartOfDay()
        val end = today.plusDays(1).atStartOfDay()
        val groups = client(c).aggregateGroupByPeriod(
            AggregateGroupByPeriodRequest(
                metrics = setOf(StepsRecord.COUNT_TOTAL),
                timeRangeFilter = TimeRangeFilter.between(start, end),
                timeRangeSlicer = Period.ofDays(1)
            )
        )
        val out = LinkedHashMap<String, Long>()
        for (g in groups) {
            val n = g.result[StepsRecord.COUNT_TOTAL] ?: 0L
            if (n > 0) out[g.startTime.toLocalDate().toString()] = n
        }
        return out
    }

    /** Escribe (o sustituye) el documento pasos/CODIGO con una sola petición. */
    fun upload(code: String, days: Map<String, Long>) {
        val d = JSONObject()
        for ((k, v) in days) d.put(k, JSONObject().put("integerValue", v.toString()))
        val fields = JSONObject()
            .put("d", JSONObject().put("mapValue", JSONObject().put("fields", d)))
            .put("at", JSONObject().put("stringValue", Instant.now().toString()))
            .put("v", JSONObject().put("integerValue", "1"))
        val doc = JSONObject()
            .put("name", "projects/$PROJECT/databases/(default)/documents/pasos/$code")
            .put("fields", fields)
        val body = JSONObject().put("writes", JSONArray().put(JSONObject().put("update", doc))).toString()
        val url = URL("https://firestore.googleapis.com/v1/projects/$PROJECT/databases/(default)/documents:commit?key=$API_KEY")
        val con = url.openConnection() as HttpURLConnection
        try {
            con.requestMethod = "POST"
            con.connectTimeout = 15000
            con.readTimeout = 20000
            con.doOutput = true
            con.setRequestProperty("Content-Type", "application/json; charset=utf-8")
            con.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val status = con.responseCode
            if (status !in 200..299) {
                val msg = con.errorStream?.bufferedReader()?.use { it.readText() } ?: ""
                throw IllegalStateException("Novalift ha respondido $status ${msg.take(120)}")
            }
        } finally {
            con.disconnect()
        }
    }

    /** Lee y envía. Devuelve los pasos de hoy. */
    suspend fun sync(c: Context): Long {
        val code = code(c) ?: throw IllegalStateException("Aún no está conectada con tu Novalift")
        val days = readDays(c)
        withContext(Dispatchers.IO) { upload(code, days) }
        val today = days[LocalDate.now().toString()] ?: 0L
        prefs(c).edit()
            .putLong("last", System.currentTimeMillis())
            .putLong("hoy", today)
            .putString("err", "")
            .apply()
        return today
    }

    /** Cada hora, solo con internet. Si ya estaba programado, lo actualiza. */
    fun schedule(c: Context) {
        val req = PeriodicWorkRequestBuilder<SyncWorker>(1, TimeUnit.HOURS)
            .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
            .build()
        WorkManager.getInstance(c).enqueueUniquePeriodicWork("pasos", ExistingPeriodicWorkPolicy.UPDATE, req)
    }
}
