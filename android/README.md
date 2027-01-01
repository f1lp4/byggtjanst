# Byggtjänst för Android

Skal som visar webbappen (`index.html`, `lib/` och ikonerna i repots rot) ur appens egna filer. Den fungerar utan nät.
En ändring i webbappen syns i Android-appen först när en ny APK byggs och installeras.

## Bygga

Kräver JDK 17+ och Android SDK 35 (`sdk.dir` i `local.properties` eller `ANDROID_HOME`).

    ./gradlew assembleRelease

Resultat: `app/build/outputs/apk/release/app-release.apk`

## Signeringsnyckel

Lägg `byggtjanst.jks` i `signing/`. Den checkas aldrig in. Utan filen signeras bygget med datorns
felsökningsnyckel, och då går en redan installerad app inte att uppdatera: den måste avinstalleras,
och projekten som ligger i appen försvinner.

## Delar

- `MainActivity.java`: vyn, filval, spara som, utskrift, dialoger och externa länkar
- `shim/android.js`: körs före webbappen och ersätter det som saknas i WebView
