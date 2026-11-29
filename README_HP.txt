PIP POP MOBILE - video lagu anak animasi langsung di HP Android
================================================================
Berjalan penuh di HP (tanpa PC, tanpa internet setelah dibuka sekali).
Pilih lagu + tulis lirik -> karakter 2D menari, kata/angka/warna tampil saat
disebut, lirik karaoke -> video MP4 (16:9 atau 9:16 untuk Shorts).

CARA PAKAI (3 pilihan, dari termudah)
-------------------------------------
A. Coba langsung tanpa pasang:
   Salin folder ini ke HP, buka index.html dengan Chrome. Semua fitur jalan,
   tetapi tidak bisa "dipasang" sebagai aplikasi.
B. Pasang seperti aplikasi (PWA):
   1. Unggah isi folder ini ke hosting statis gratis (Netlify Drop:
      app.netlify.com/drop, atau GitHub Pages). Anda dapat alamat https.
   2. Buka alamat itu di Chrome HP -> menu titik tiga -> "Instal aplikasi".
C. Jadi file APK:
   1. Lakukan langkah B-1 dahulu (butuh alamat https).
   2. Buka pwabuilder.com, tempel alamatnya, pilih Package for Stores -> Android,
      unduh paket, lalu pasang APK-nya (aktifkan "pasang dari sumber tidak
      dikenal"). PWABuilder memakai ikon dan nama dari manifest.json.
   (Saya tidak bisa mengompilasi APK di lingkungan saya, jadi jalur ini yang
   disarankan. Hasil akhirnya sama: aplikasi dengan ikon sendiri.)

ALUR
----
1 Lagu     : pilih mp3/m4a/wav. BPM terdeteksi otomatis. Tempel lirik
             (satu baris per kalimat; [chorus] menandai refrain, baris berulang
             otomatis dianggap refrain). "Sinkron ketuk": lagu diputar, ketuk
             tombol besar tiap baris mulai -> waktu pas. "Waktu otomatis"
             membagi rata sesuai suara vokal. Tombol "Lagu demo" untuk mencoba.
2 Karakter : 8 spesies (bebek, anak ayam, kelinci, beruang, kucing, anjing,
             babi, domba) + aksesori + pola. Buat/ubah/acak karakter, simpan di
             pustaka (tersimpan di HP). Atur induk + 1-6 anak. Kata di layar
             bisa diisi otomatis (angka/warna) atau manual.
3 Tampilan : judul, nama channel, teks penutup, siang/sore/malam, 16:9 atau
             9:16, kualitas 540p/720p/1080p.
4 Video    : pratinjau, lalu "Buat video". Perekaman berjalan real-time
             (lagu 2 menit = +-2 menit). Biarkan layar menyala, jangan pindah
             aplikasi. Hasil: tombol Simpan / Bagikan.

BATASAN YANG JUJUR
------------------
- Ini versi ringan: karakter 2D (bukan 3D Blender) dan tidak membuat lagu/lirik
  dengan AI. Lagu dan lirik Anda bawa sendiri (mis. dari KidsSongAI di PC).
- Gerak mulut mengikuti volume suara. Waktu lirik otomatis hanya perkiraan;
  pakai Sinkron ketuk untuk hasil akurat.
- Merekam video butuh Chrome terbaru. HP lama: pilih 540p. Bila layar mati
  atau pindah aplikasi saat merekam, video bisa terpotong.
- Diuji di Chrome desktop (ekspor MP4 berhasil, tampilan karakter dan adegan
  dicek lewat tangkapan layar). Belum diuji di HP Android sungguhan.
