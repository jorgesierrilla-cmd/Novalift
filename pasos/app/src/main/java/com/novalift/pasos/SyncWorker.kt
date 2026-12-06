package com.novalift.pasos

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters

/** Se ejecuta solo cada hora aunque la app esté cerrada. */
class SyncWorker(ctx: Context, params: WorkerParameters) : CoroutineWorker(ctx, params) {
    override suspend fun doWork(): Result {
        val c = applicationContext
        if (Nova.code(c) == null) return Result.success()
        return try {
            Nova.sync(c)
            Result.success()
        } catch (e: SecurityException) {
            Nova.saveError(c, "Falta el permiso de Salud conectada")
            Result.success()
        } catch (e: Exception) {
            Nova.saveError(c, e.message ?: "No se han podido enviar los pasos")
            if (runAttemptCount < 3) Result.retry() else Result.success()
        }
    }
}
