plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val vCode = (project.findProperty("vCode") as String?)?.toIntOrNull() ?: 1

android {
    namespace = "com.novalift.pasos"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.novalift.pasos"
        minSdk = 26
        targetSdk = 34
        versionCode = vCode
        versionName = "1.$vCode"
    }

    signingConfigs {
        create("novalift") {
            storeFile = file("firma.p12")
            storeType = "pkcs12"
            storePassword = "novalift-pasos"
            keyAlias = "novalift"
            keyPassword = "novalift-pasos"
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = signingConfigs.getByName("novalift")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
    lint {
        checkReleaseBuilds = false
        abortOnError = false
    }
}

dependencies {
    implementation("androidx.health.connect:connect-client:1.1.0")
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.work:work-runtime-ktx:2.10.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
}
