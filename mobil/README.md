# Sîga Avı — Mobil Paket (Capacitor)

Bu klasör, ana web/PWA uygulamasını (`index.html`, `dunya/`, `sw.js`, kök `package.json`) **hiç bozmadan** ve yeni kütüphane eklemeden Android/iOS yerel paketine çevirir.

## Komutlar

```bash
cd mobil
npm install          # Bir kez Capacitor 7 bağımlılıklarını kurar
npm run hazirla      # Kök uygulamadan mobil/www/ paketini üretir (dunya/ultra ve dunya/img/k3 hariç)
npm run hazirla:ultra # Çok yüksek grafik resimleriyle birlikte üretir
npm run ikon         # manifest.webmanifest içindeki simgeden Android ikon/açılış görseli üretir
npm run sync         # mobil/www/ üretir ve Android projesine eşitler
npm run apk          # Debug APK derler: android/app/build/outputs/apk/debug/app-debug.apk
npm run apk:release  # İmzalı Release APK derler: android/app/build/outputs/apk/release/app-release.apk
npm run aab          # İmzalı Google Play AAB derler: android/app/build/outputs/bundle/release/app-release.aab
npm test             # mobil/www/ açılış, WebGL2 ve sahte Firestore geri yükleme testleri
```

## iOS Paketi (macOS + Xcode gerekir)

```bash
cd mobil
npm install @capacitor/ios@^7.6.11
npx cap add ios
npm run hazirla && npx cap sync ios
npx cap open ios
```

## İmzalı Release APK ve Google Play `.aab`

1. Kalıcı keystore dosyasını (`.jks`) **depoya eklemeden** güvenli bir yerde saklayın (`keytool -genkeypair ...`).
2. `mobil/android/keystore.properties` dosyasını (gitignored) oluşturup şu alanları yazın ya da ortam değişkenlerini (`SIGA_KEYSTORE`, `SIGA_KEYSTORE_PASS`, `SIGA_KEY_ALIAS`, `SIGA_KEY_PASS`) tanımlayın:
   - `storeFile` (mutlak yol veya `mobil/android/` klasörüne göre göreli yol)
   - `storePassword`, `keyAlias`, `keyPassword`
3. `npm run apk:release` ile imzalı APK, `npm run aab` ile Play Console için `.aab` üretin. Yeni sürüm yayınlarken kökteki `mobil-surum.json` dosyasını (`version`, `versionCode`, `apkUrl`, `notes`) güncelleyin.

## Önemli Yerel Notlar (Dağıtmadan Önce Kontrol Edin)

1. **Service Worker devre dışı:** `scripts/hazirla.js` yalnız `mobil/www/index.html` içinde SW kaydını kapatır; tüm dosyalar uygulama paketinden ağsız açılır. Kök `index.html` etkilenmez.
2. **Ayrı depolama ve buluttan geri yükleme:** Yerel uygulamanın `localStorage` alanı tarayıcıdaki PWA'dan ayrıdır. Öğrencilere dağıtmadan önce gerçek bir telefonda **öğrenci koduyla buluttan geri yükleme** ve **cihaz onayı** akışını mutlaka deneyin.
3. **Yönetici Google girişi:** Google, gömülü WebView'de girişe izin vermez. `mobil-kopru.js` düğmeyi değiştirir: giriş tarayıcıda `mobil-giris.html` sayfasında yapılır, sonuç şifreli olarak `sigaavi://giris` adresiyle uygulamaya döner (AndroidManifest'teki `sigaavi` adresi bunun içindir, kaldırmayın). Firebase'de ek ayar ya da SHA-1 kaydı gerekmez.
4. **Bildirimler:** Web Push (VAPID) Android WebView içinde çalışmaz ve otomatik bastırılır. İstenirse ileride FCM (Firebase Cloud Messaging) yerel bildirim eklentisi ayrıca bağlanabilir.
