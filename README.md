<div align="center">
  <img src="static/logo-diskal.png" width="92" alt="Logo RSA DISKAL">
  <h1>RSA DISKAL</h1>
  <p><strong>Praktikum enkripsi pesan pendek di browser</strong></p>
  <p>
    <img src="https://img.shields.io/badge/RSA--OAEP-2048%20bit-b9450f" alt="RSA-OAEP 2048 bit">
    <img src="https://img.shields.io/badge/Web%20Crypto-SHA--256-143946" alt="Web Crypto dan SHA-256">
    <img src="https://img.shields.io/badge/Python-server%20lokal-143946?logo=python&logoColor=white" alt="Server lokal Python">
  </p>
  <p><a href="#mulai">Mulai</a> · <a href="#latihan-dua-tab">Latihan dua tab</a> · <a href="#galeri">Galeri</a> · <a href="#pengujian">Pengujian</a></p>
</div>

![Beranda RSA DISKAL](docs/beranda.png)

Mengapa dua enkripsi untuk teks yang sama bisa menghasilkan keluaran berbeda? Di **Eksperimen**, RSA DISKAL mengenkripsi satu pesan dua kali dengan kunci publik yang sama. Aplikasi kemudian membuka kedua hasil dengan kunci privat pasangannya dan memeriksa apakah teksnya kembali utuh.

Edisi publik ini memakai Web Crypto API di browser. Server Python hanya menyajikan halaman, skrip, gaya, dan logo. Kunci privat dibuat dengan atribut `extractable: false` dan disimpan dalam memori tab.

> [!IMPORTANT]
> Gunakan teks latihan. Membuat ulang kunci, memuat ulang halaman, atau menutup tab akan menghilangkan akses aplikasi ke kunci sebelumnya. Simpan tab penerima selama latihan berlangsung.

## Mulai

Gunakan Python 3.10+ dan browser modern yang mendukung Web Crypto. Aplikasi tidak memerlukan instalasi paket Python, akun, atau file konfigurasi.

**Windows** — klik dua kali `JALANKAN_RSA_DISKAL.bat` atau jalankan dari folder proyek:

```powershell
py -3 app.py
```

**macOS dan Linux**

```bash
python3 app.py
```

Buka [127.0.0.1:8787](http://127.0.0.1:8787/) bila browser tidak terbuka otomatis. Untuk mengganti port, tambahkan angka setelah nama skrip, misalnya `python3 app.py 8788`. Hentikan server dengan **Ctrl+C**.

## Latihan dua tab

| Tab | Langkah | Hasil |
| --- | --- | --- |
| A · Penerima | Buka **Kunci saya**, klik **Buat pasangan kunci**, lalu salin kunci publik. | Teks PEM yang dapat dibagikan. |
| B · Pengirim | Buka alamat lokal di tab baru. Di **Enkripsi**, tempel PEM dari A dan ketik `KRIPTO`. Klik **Enkripsi teks**. | Ciphertext dalam format Base64. |
| A · Penerima | Buka **Dekripsi** lewat menu samping, tempel hasil dari B, lalu klik **Dekripsi teks**. | Pesan `KRIPTO` muncul kembali. |

Untuk latihan satu tab, gunakan **Pakai kunci saya** di menu Enkripsi, lalu pilih **Uji dekripsi**.

```mermaid
sequenceDiagram
    participant A as Penerima (tab A)
    participant B as Pengirim (tab B)
    A->>A: Buat pasangan kunci
    A->>B: Salin kunci publik PEM
    B->>B: Enkripsi pesan pendek
    B->>A: Salin ciphertext Base64
    A->>A: Dekripsi dengan kunci privat lokal
```

## Galeri

| Kunci saya | Enkripsi |
| --- | --- |
| [![Kunci publik dalam format PEM](docs/kunci.png)](docs/kunci.png) | [![Pesan dan hasil enkripsi](docs/enkripsi.png)](docs/enkripsi.png) |
| **Dekripsi** | **Panduan** |
| [![Teks hasil dekripsi](docs/dekripsi.png)](docs/dekripsi.png) | [![Panduan dua tab](docs/panduan.png)](docs/panduan.png) |

### Eksperimen pengacakan OAEP

![Dua hasil enkripsi untuk satu pesan](docs/eksperimen.png)

Buat kunci di tab aktif, lalu jalankan **Eksperimen**. Perhatikan perbedaan hasil A dan B. OAEP menggunakan pengacakan pada setiap enkripsi. Base64 hanya mengubah representasi data biner agar mudah disalin.

## Batas praktikum

- Batas pesan adalah **190 byte UTF-8** untuk RSA-OAEP 2048 bit dengan SHA-256. Beberapa karakter seperti emoji memakai lebih dari satu byte.
- Aplikasi hanya menerima kunci publik RSA 2048 bit berformat SPKI PEM. Dekripsi membutuhkan kunci privat yang sesuai di tab penerima.
- Aplikasi tidak memverifikasi identitas pemilik kunci. Gunakan data fiktif dan jalankan server di komputer sendiri.
- File ekspor, kunci lokal, dan konfigurasi pribadi dikecualikan melalui [aturan Git](.gitignore).

## Pengujian

Dengan Node.js 22+ dari folder utama, jalankan:

```bash
node --test tests/rsa.test.js
```

[Enam pengujian](tests/rsa.test.js) mencakup pertukaran kunci publik, pembatasan ekspor kunci privat, pengacakan OAEP, batas byte, penolakan kunci yang tidak sesuai, dan penolakan input PEM yang tidak valid. Node.js hanya diperlukan untuk menjalankan tes.

## Peta kode

| Berkas | Peran |
| --- | --- |
| [app.py](app.py) | Server lokal dengan daftar aset yang boleh disajikan |
| [static/app.js](static/app.js) | Web Crypto, validasi masukan, navigasi dan clipboard |
| [static/index.html](static/index.html) | Enam halaman praktikum |
| [static/styles.css](static/styles.css) | Tata letak desktop dan layar kecil |
