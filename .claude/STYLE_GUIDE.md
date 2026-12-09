# Cardiomegaly — UI & Design System Style Guide

> Referensi visual: SaaS product landing layout (`TaskGo` reference) yang diadaptasi ke domain **Clinical Decision Support & Medical Imaging** untuk aplikasi **Cardiomegaly** (`DenseNet121 + Grad-CAM + Supabase`), dengan menjaga disiplin desain bersih dari *unslop* (`@heydamir`, CC BY 4.0).

---

## 1. Product Direction

- **Product:** Aplikasi web skrining Kardiomegali dari citra Rontgen Thorax berbasis `DenseNet121`, visualisasi atensi `Grad-CAM`, dan pencatatan validasi dokter di `Supabase`.
- **Character:** `calm, exact, clinical, airy`
- **World:** Ruang radiologi modern dengan cahaya lembut — latar putih bersih dan kabut biru-indigo tipis pada hero, dipadukan bingkai radiografi gelap (`#090D14`) sebagai titik fokus medis.
- **Moments:**
  1. **Rising Product Window di Hero:** Jendela aplikasi interaktif (`ThoraxScanner`) yang naik ke dalam area hero, berisi form pasien, tombol *1-click sample*, dan viewer X-Ray + Grad-CAM.
  2. **Asymmetric Bento Capabilities & Radiology Viewer:** Kartu fitur dengan pratinjau komponen produk nyata (bukan ilustrasi generik) serta viewer gelap `#090D14` untuk membandingkan X-Ray asli dan heatmap Grad-CAM.
- **Signature:** Indikator telemetri status model live (`● API online · ms`) dan angka `tabular-nums` monospaced di header serta sudut viewer radiografi.

---

## 2. Color Tokens

Menjaga kesan ringan, terang, dan ber-gradient kabut halus seperti referensi, namun dibatasi pada satu keluarga aksen kobalt-indigo medis agar tetap klinis dan memiliki kontras teks `>= 4.5:1`.

### Surfaces & Neutrals
| Token | Hex / Value | Penggunaan |
| --- | --- | --- |
| `--bg-page` | `#FFFFFF` | Latar utama halaman landing & section antar-blok |
| `--bg-subtle` | `#F6F7FB` | Latar kartu fitur bento, metrik, dan input form |
| `--bg-raised` | `#ECEFF6` | Permukaan hover kontrol, tombol sekunder, tab inaktif |
| `--bg-hero-mist` | `radial-gradient(...) + linear-gradient(180deg, #FFFFFF 0%, #F5F9FF 38%, #EBF3FF 74%, #FFFFFF 100%)` | Kabut biru langit lembut di belakang Hero dan kartu highlight |
| `--bg-viewer` | `#090D14` | Latar radiology lightbox untuk citra X-Ray & Grad-CAM |
| `--border-hairline` | `rgba(17, 24, 39, 0.08)` | Garis tepi kartu, tabel, dan pemisah |
| `--border-strong` | `rgba(17, 24, 39, 0.14)` | Garis tepi input aktif dan tombol sekunder |

### Text Roles
| Token | Hex | Penggunaan |
| --- | --- | --- |
| `--text-primary` | `#111827` | Judul utama, angka metrik, nama pasien, tombol gelap navbar |
| `--text-secondary` | `#4B5565` | Subjudul hero, deskripsi kartu, label navigasi |
| `--text-muted` | `#6B7487` | Meta data, timestamp, keterangan pendukung, sumbu grafik |

### Accent & Clinical Semantics
| Token | Hex | Penggunaan |
| --- | --- | --- |
| `--accent-primary` | `#2563EB` (hover `#1D4ED8`) | Tombol aksi utama (`Coba Live Demo`), angka highlight, link aktif |
| `--accent-soft` | `#EFF6FF` | Latar badge langkah (`01`, `02`, `03`) dan pilihan aktif |
| `--cta-dark` | `#111827` (hover `#1F2937`) | Pill button kanan navbar (mengikuti pola tombol `Contact Us` pada referensi) |
| `--clinical-normal` | `#15803D` / `#ECFDF3` | Status kelas `Normal` dan API online |
| `--clinical-cardio` | `#B91C1C` / `#FEF2F2` | Status kelas `Kardiomegali` |
| `--clinical-review` | `#B45309` / `#FFFBEB` | Status keyakinan `< 70%` / koreksi dokter |

---

## 3. Typography & Scale

- **Primary Font:** `Plus Jakarta Sans` atau `IBM Plex Sans` (bobot `400`, `500`, `600` — hindari bobot `800–900` yang terlalu berat).
- **Mono Partner:** `IBM Plex Mono` (`400`, `500`) dengan `font-variant-numeric: tabular-nums` untuk ID pasien, skor keyakinan (`%`), resolusi, dan latensi (`ms`).

| Role | Size (Desktop / Mobile) | Line Height | Weight | Tracking |
| --- | --- | --- | --- | --- |
| Hero Headline | `52px` / `34px` | `1.08` | `600` | `-0.03em` |
| Section Title | `36px` / `26px` | `1.15` | `600` | `-0.025em` |
| Card Heading | `18px` / `16px` | `1.3` | `600` | `-0.01em` |
| Stat Figure | `32px` | `1.0` | `500` | `-0.02em` |
| Hero Subhead | `16px` | `1.6` | `400` | `0` |
| Body & Nav | `14px` | `1.55` | `400–500` | `0` |
| Meta & Mono | `12px` | `1.4` | `400–500` | `0.01em` |

**Aturan Tipografi:**
- Gunakan **sentence case** pada seluruh label form, header tabel, dan tombol (hindari `UPPERCASE` dengan letter-spacing lebar).
- Jangan gunakan `italic` untuk penekanan atau disclaimer.
- Jangan gunakan gradient pada teks heading.

---

## 4. Spacing, Radii & Elevation

- **Spacing Scale (`4px` grid):** `4, 8, 12, 16, 20, 24, 32, 48, 64, 80, 96`.
  - Padding dalam kontrol: `8px–12px`
  - Jarak antar item serumpun: `8px–12px`
  - Padding kartu bento/metrik: `24px`
  - Jarak antar section landing: `80px–96px`
  - Lebar kontainer maksimal: `1280px` (`max-w-7xl`), khusus Hero product window hingga `1152px` (`max-w-6xl`).
- **Nested Radius:**
  - Rising Product Window: `20px` (padding dalam `16px` → panel dalam `12px` → kontrol `8px`)
  - Bento Cards & Metric Cards: `16px`
  - Inner Preview Panels: `12px`
  - Inputs & Standard Buttons: `8px`
  - Hero & Navbar Primary/Secondary CTA Pills (mengikuti referensi): `9999px` (`rounded-full`, tinggi `40px–44px` di hero, `36px` di navbar).
- **Elevation (Light Only):**
  - Kartu standar: `border: 1px solid rgba(17, 24, 39, 0.08)` tanpa shadow berat.
  - Rising Hero Product Window: `0 20px 50px rgba(17, 24, 39, 0.08), 0 1px 3px rgba(17, 24, 39, 0.05)`.

---

## 5. Section Architecture (Adaptasi Referensi ke Cardiomegaly)

| Urutan | Pola Referensi (`TaskGo`) | Implementasi Nyata (`Cardiomegaly`) |
| --- | --- | --- |
| **Navbar** | Flat mark + wordmark kiri, 4–5 link tengah, tombol gelap pill di kanan | Mark flat + `Cardiomegaly`, link (`Demo`, `Capabilities`, `Workflow`, `Analytics`, `Kontributor`), indikator `API ms` + `ID/EN`, tombol pill gelap `Coba Demo` |
| **1. Hero + Product Window** | Centered headline + subhead + 2 pill CTAs di atas kabut lembut, disambung jendela aplikasi nyata yang naik ke hero | Headline `"Skrining Kardiomegali dari Citra X-Ray Thorax"`, 2 pill CTA (`Coba Live Demo` & `Lihat Arsitektur`), lalu **Rising Live App Window (`#demo`)** berisi form pasien, 1-click sample X-Ray, dan Dropzone/ResultPanel |
| **2. Endorsed / Stack Strip** | Baris teks pendek di kiri + 4 kotak logo di kanan | Teks `"Didukung arsitektur klinis & stack terbuka"` + 4 chip teknis bersih: `RSJ Tampan Riau`, `DenseNet121`, `Grad-CAM`, `Supabase` (tanpa logoipsum fiktif) |
| **3. Asymmetric Bento Grid** | Heading tengah + grid asimetris (2 kartu atas + 1 kartu tinggi kanan + 1 kartu lebar bawah) dengan pratinjau UI di dalam kartu | **`#capabilities`** — 4 kartu nyata:<br>1. **Klasifikasi Biner Presisi** (mini breakdown bar `Normal` vs `Kardiomegali`)<br>2. **Validasi Human-in-the-Loop** (mini card konfirmasi dokter)<br>3. **Riwayat & Audit Log** (list log pasien terbaru di kanan)<br>4. **Analytics Supabase Real-Time** (mini progress + tabel ringkas di bawah) |
| **4. Staggered 4-Metric Strip** | 4 kartu angka besar dengan tinggi/posisi bergantian & kabut lembut di kartu ke-1 dan ke-3 | **`#metrics`** — Fakta terverifikasi sistem:<br>1. `86.5%` (Akurasi validasi kasus RSJ Tampan Riau)<br>2. `256×256` (Resolusi input RGB untuk DenseNet121)<br>3. `2 Kelas` (Klasifikasi biner Normal & Kardiomegali)<br>4. `Grad-CAM` (Peta atensi layer `conv5_block16_2_conv`) |
| **5. 3-Step Interactive Guide** | Layout 2 kolom: visual preview di kiri + 3 kartu langkah bernomor (`01`, `02`, `03`) di kanan | **`#workflow`** — Kiri: pratinjau perbandingan radiografi `Normal` vs `Kardiomegali` di bingkai `#090D14`. Kanan:<br>`01` Unggah citra X-Ray atau pilih sampel demo<br>`02` Inferensi DenseNet121 & peta atensi Grad-CAM<br>`03` Verifikasi dokter, cetak PDF & simpan ke Supabase |
| **6. Live Analytics + Contributors + Footer** | Section lanjutan + penutup | **`#analytics`** (`AnalyticsRecords` lengkap dengan grafik Recharts & tabel pencarian) + **`#team`** (kartu 2 kontributor sejajar) + Footer dengan Medical Disclaimer |

---

## 6. Copywriting, Icons & Motion Rules

1. **Kejujuran Konten:** Dilarang menyalin klaim marketing fiktif seperti `10k+ users`, `3x faster`, `Unlock Premium Benefits`, atau `Endorsed by global enterprises`. Gunakan angka dan kapabilitas nyata milik **Cardiomegaly**.
2. **Icons:** Gunakan satu set ikon (`lucide-react`), ukuran `16px`–`18px`, `strokeWidth={1.5}`, warna mengikuti role teks (`#4B5565` atau `#6B7487`). Dilarang menggunakan emoji di label, tombol, atau badge.
3. **Copy Hygiene:** Tidak ada tanda seru (`!`), tidak ada badge `New / Beta / AI-Powered` di atas headline, tidak ada titik di akhir label atau tombol.
4. **Motion:**
   - Satu kurva easing: `cubic-bezier(0.22, 1, 0.36, 1)`.
   - Durasi: `150ms` untuk hover/focus warna & border, `220ms–320ms` untuk modal & kemunculan hasil.
   - Tidak ada animasi looping (`animate-pulse`, `animate-ping`, floating badges di sekitar window hero seperti `Analyst`/`Programmer` pada referensi sebaiknya dihilangkan atau diganti label statis yang bermakna di dalam frame).
