# Sîga Avı — Mobil Paket (Capacitor)

Bu klasör, ana web/PWA uygulamasını (`index.html`, `dunya/`, `sw.js`, kök `package.json`) **hiç bozmadan** ve yeni kütüphane eklemeden Android/iOS yerel paketine çevirir.

## Komutlar

```bash
cd mobil
npm install          # Bir kez Capacitor 7 bağımlılıklarını kurar
npm run hazirla      # Kök uygulamadan mobil/www/ paketini üretir (dunya/ultra hariç)
npm run hazirla:ultra # Çok yüksek grafik resimleriyle birlikte üretir
npm run ikon         # manifest.webmanifest içindeki simgeden Android ikon/açılış görseli üretir
npm run sync         # mobil/www/ üretir ve Android projesine eşitler
npm run apk          # Debug APK derler: android/app/build/outputs/apk/debug/app-debug.apk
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

## Google Play Release `.aab` İmzalama

1. Kendi bilgisayarınızda bir keystore oluşturun (`keytool -genkey -v -keystore siga-avi.keystore ...`).
2. `mobil/android/app/build.gradle` içine `signingConfigs.release` ayarını ekleyin (keystore şifresini depoya yazmayın!).
3. Android Studio veya `./gradlew bundleRelease` ile `.aab` paketini üretip Play Console'a yükleyin.

## Önemli Yerel Notlar (Dağıtmadan Önce Kontrol Edin)

1. **Service Worker devre dışı:** `scripts/hazirla.js` yalnız `mobil/www/index.html` içinde SW kaydını kapatır; tüm dosyalar uygulama paketinden ağsız açılır. Kök `index.html` etkilenmez.
2. **Ayrı depolama ve buluttan geri yükleme:** Yerel uygulamanın `localStorage` alanı tarayıcıdaki PWA'dan ayrıdır. Öğrencilere dağıtmadan önce gerçek bir telefonda **öğrenci koduyla buluttan geri yükleme** ve **cihaz onayı** akışını mutlaka deneyin.
3. **Yönetici Google girişi:** Google, gömülü WebView'de girişe izin vermez. `mobil-kopru.js` düğmeyi değiştirir: giriş tarayıcıda `mobil-giris.html` sayfasında yapılır, sonuç şifreli olarak `sigaavi://giris` adresiyle uygulamaya döner (AndroidManifest'teki `sigaavi` adresi bunun içindir, kaldırmayın). Firebase'de ek ayar ya da SHA-1 kaydı gerekmez.
4. **Bildirimler:** Web Push (VAPID) Android WebView içinde çalışmaz ve otomatik bastırılır. İstenirse ileride FCM (Firebase Cloud Messaging) yerel bildirim eklentisi ayrıca bağlanabilir.
