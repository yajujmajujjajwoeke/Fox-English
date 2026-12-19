# Fox English (Expo)

React Native + Expo + TypeScript + Expo Router + Zustand + AsyncStorage.
Maskot: Fox (rubah oranye). Identitas: hitam + oranye di layar sambutan dan ikon; isi aplikasi memakai abu gelap yang lembut di mata.

## Dapatkan APK lewat GitHub
1. Unggah semua isi folder ini ke repositori GitHub (branch `main`).
2. Tab **Actions** → "Build APK" (±15–25 menit). Unduh **Fox-English-APK** di Artifacts, ekstrak, pasang `Fox-English.apk` (arm64).
3. Rilis publik: `git tag v1.0.0 && git push origin v1.0.0`.

## Catatan
- Mikrofon memakai modul native: jalan di APK hasil build, bukan Expo Go.
- Efek suara (benar, salah, ketuk, selesai) ada di `assets/sfx` dan bisa dimatikan di Profil.
- Soal: pilih arti, pasangkan, ketik, susun kata, bicara. Soal yang salah diulang satu kali dan masuk "Ulas Kesalahan".
- Gambar Fox ada di `assets/fox` (4 ekspresi) dan ikon di `assets/icon.png`.
