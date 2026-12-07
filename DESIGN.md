---
name: "HelmTrack RFID"
description: "Sistem desain minimalis dan presisi untuk dashboard operasional pencatatan produksi helm berbasis UHF RFID dan IoT."
---

## Overview

HelmTrack RFID dirancang untuk operator produksi di lantai pabrik yang membutuhkan keterbacaan cepat, hierarki angka yang tegas, dan navigasi tanpa gangguan. Mengusung gaya **Minimalism** dan **Corporate / Modern** yang terinspirasi dari struktur operasional Zoho Inventory, antarmuka ini memadukan latar hangat bersih (*warm off-white*) dengan bilah samping grafit gelap untuk memisahkan navigasi utama dari area pemantauan data produksi secara real-time.

## Colors

Palet ini menggunakan **Terracotta** sebagai warna aksi utama untuk menekankan kontrol penting dan status pemindaian aktif, dipadukan dengan **Industrial Teal** sebagai aksen sekunder untuk indikator lolos QC dan konektivitas IoT. Permukaan utama menggunakan putih hangat (`#FAF9F6`) dengan kartu putih bersih (`#FFFFFF`) agar angka produksi dan ID tag EPC mudah dipindai dalam pencahayaan pabrik.

- **Primary:** Terracotta tegas untuk tombol aksi utama, indikator aktif, dan sorotan proses produksi.
- **Secondary:** Teal industrial untuk status *Online*, *Lolos QC*, dan pembacaan gerbang RFID yang stabil.
- **Neutral & Surface:** Grafit hangat untuk teks dan bilah navigasi samping, di atas permukaan kertas hangat yang mengurangi silau layar.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  light:
    primary: "#9B2F00"
    on-primary: "#FFFFFF"
    primary-container: "#C2410C"
    on-primary-container: "#FFECE7"
    secondary: "#006A61"
    on-secondary: "#FFFFFF"
    secondary-container: "#86F2E4"
    on-secondary-container: "#006F66"
    tertiary: "#0051AF"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#0069DE"
    on-tertiary-container: "#ECF0FF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF9F6"
    on-background: "#1A1C1A"
    surface: "#FAF9F6"
    surface-dim: "#DBDAD7"
    surface-bright: "#FAF9F6"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F3F1"
    surface-container: "#EFEEEB"
    surface-container-high: "#E9E8E5"
    surface-container-highest: "#E3E2E0"
    on-surface: "#1A1C1A"
    surface-variant: "#FFDBD0"
    on-surface-variant: "#59413A"
    outline: "#8D7168"
    outline-variant: "#E1BFB5"
    inverse-surface: "#2F312F"
    inverse-on-surface: "#F1F1EE"
    inverse-primary: "#FFB59D"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#FFB59D"
    on-primary: "#5D1800"
    primary-container: "#C2410C"
    on-primary-container: "#FFECE7"
    secondary: "#6BD8CB"
    on-secondary: "#003732"
    secondary-container: "#29A195"
    on-secondary-container: "#001D1A"
    tertiary: "#ADC6FF"
    on-tertiary: "#002E69"
    tertiary-container: "#0069DE"
    on-tertiary-container: "#ECF0FF"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121412"
    on-background: "#E3E2E0"
    surface: "#121412"
    surface-dim: "#121412"
    surface-bright: "#383938"
    surface-container-lowest: "#0D0F0D"
    surface-container-low: "#1A1C1A"
    surface-container: "#1F201E"
    surface-container-high: "#292A29"
    surface-container-highest: "#343533"
    on-surface: "#E3E2E0"
    surface-variant: "#59413A"
    on-surface-variant: "#E1BFB5"
    outline: "#A88A81"
    outline-variant: "#59413A"
    inverse-surface: "#E3E2E0"
    inverse-on-surface: "#2F312F"
    inverse-primary: "#AC3400"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

Sistem tipografi memadukan **Outfit** untuk judul dan angka KPI agar mudah dibaca sekilas dari jarak meja operator, **Geist** untuk label navigasi, isi tabel, dan kontrol formulir, serta **Geist Mono** untuk kode tag EPC UHF RFID, nomor batch, dan stempel waktu dengan angka tabular (`tabular-nums`).

```yaml
typography:
  display-lg:
    fontFamily: "Outfit"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Outfit"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Outfit"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Outfit"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Geist"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Geist"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Geist"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Geist Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Tata letak menggunakan **App Shell Operasional**: bilah samping kiri tetap selebar `240px` pada desktop (dapat dilipat di tablet/mobile), bilah atas utilitas setinggi `64px`, dan kanvas konten utama dengan grid 12 kolom yang menggunakan skala spasi kelipatan `4px` / `8px`. Kepadatan informasi dijaga tetap nyaman (*comfortable*) dengan jarak antar kartu `16px`–`24px` agar operator tidak salah baca baris data.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarki visual menggunakan **Tonal Layers** dan **Low-Contrast Outlines** (*ghost borders*). Kartu metrik dan tabel duduk di permukaan putih (`surface-container-lowest`) di atas latar hangat (`surface`), dipisahkan oleh garis batas tipis `1px` (`outline-variant`) tanpa bayangan berat agar tampilan tetap datar, bersih, dan modern.

## Shapes

Sudut membulat yang halus dan terukur (`Soft Crisp 8px`) memberi kesan perangkat lunak industri modern yang ramah namun tetap presisi: `8px` untuk kartu dan panel tabel, `6px` untuk tombol dan kolom input, serta `9999px` (*pill*) khusus untuk lencana status RFID dan QC.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 12px
  full: 9999px
```

## Motion & Micro-interaction

Gerakan bersifat cepat, fungsional, dan tidak berlebihan. Perubahan status tombol dan sorotan baris tabel merespons dalam `100ms`, sedangkan panel detail atau menu muncul dalam `200ms` dengan kurva deselerasi halus. Tidak ada animasi berulang yang mengganggu fokus operator.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Nada bicara:** Ringkas, lugas, dan operasional — ditulis dalam Bahasa Indonesia yang jelas bagi operator produksi tanpa jargon pemasaran.
- **Kapitalisasi:** *Sentence case* untuk judul bagian, label tombol, dan pesan status; *Title Case* hanya untuk nama merek atau kode modul utama.
- **Terminologi:** Gunakan istilah yang konsisten: *Tag EPC*, *Gerbang UHF*, *Lini Produksi*, *Batch*, dan *Lolos QC*.
- **Label aksi:** Gunakan kata kerja spesifik (*Ekspor Laporan CSV*, *Pindai Batch Baru*, *Filter Lini*), bukan label generik seperti *Submit* atau *OK*.
- **Angka & waktu:** Semua metrik, kode EPC, dan waktu pemindaian wajib menggunakan `tabular-nums` dan format 24 jam (`14:32:08 WIB`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
