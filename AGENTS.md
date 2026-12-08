# AGENTS.md

Panduan operasional untuk AI agent yang bekerja di repository ini.

**Baca urutan ini sebelum mengubah apa pun:**

1. Bagian 1–4 → pahami struktur, perintah, dan konvensi.
2. Bagian 5 → pilih resep tugas yang sesuai.
3. Bagian 6 → **wajib** dipatuhi saat menambah, mengubah, atau menghapus knowledge.
4. Bagian 7 → knowledge base aktif. Anggap sebagai sumber kebenaran sampai terbukti bertentangan dengan kode.

Jika isi dokumen ini bertentangan dengan kode, **kode yang menang**. Perbaiki dokumen dan catat alasannya (lihat 6.4).

---

## 1. Ringkasan proyek

Monorepo berisi dua workspace Node.js yang independen (tidak ada root `package.json`, tidak ada npm workspaces), plus satu file Compose untuk development (termasuk broker MQTT untuk monitoring RFID ESP32).

| Bagian | Teknologi | Keterangan |
| --- | --- | --- |
| `backend/` | Express 5.1, ESM (`"type": "module"`), sequelize 6.37, driver `mariadb` 3.5, umzug 3.8, dotenv 18, mqtt 5.17 | REST API, SSE RFID, klien MQTT, sumber migrasi database |
| `frontend/` | React 19.3, Vite 8.4, oxlint 1.94 | SPA, dev server mem-proxy `/api` ke backend |
| `docker-compose.yml` | MariaDB 11.4 + eclipse-mosquitto 2 + backend + frontend | Lingkungan dev utama |
| `mqtt/` | `mosquitto.conf` | Konfigurasi broker MQTT dev |

Tidak ada TypeScript, tidak ada CI, tidak ada Dockerfile produksi, tidak ada test suite.

Alur request: browser → Vite `:5173` → proxy `/api` → Express `:3000` → Sequelize → MariaDB (service `db`).

Alur RFID: ESP32 → broker `mqtt` `:1883` → `backend/lib/mqttBridge.js` → state memori `backend/lib/rfidStore.js` → SSE `/api/rfid/events` → `RfidProvider` → halaman React.

---

## 2. Peta file

| Path | Fungsi | Kapan disentuh |
| --- | --- | --- |
| `backend/app.js` | Bootstrap Express, definisi route, koneksi DB sebelum `listen` | Menambah endpoint |
| `backend/config/database.js` | Instance Sequelize, opsi `define`, retry `connectDatabase()` | Menambah env DB, mengubah pool/opsi koneksi |
| `backend/scripts/migrate.js` | Runner Umzug (`up` / `down` / `status`) | Menambah subperintah migrasi |
| `backend/database/migrations/` | File migrasi (blueprint tabel + foreign key) | Setiap perubahan skema |
| `backend/models/` | Model Sequelize (`user.js`, `warna.js`, `varian.js`, `helm.js`, `scanLog.js`) + asosiasi di `index.js` | Setelah membuat tabel |
| `backend/routes/users.js` | Router CRUD `/api/users` + hashing `bcrypt` | Menambah endpoint user / auth |
| `backend/routes/auth.js` | Router `POST /api/auth/login` + tanda tangan JWT | Menambah alur autentikasi |
| `backend/lib/errors.js` | Helper `fail` / `failFromError` (400/401/409/503) | Mengubah bentuk respons error |
| `backend/lib/mqttBridge.js` | Klien MQTT: subscribe telemetry/status, publish perintah scan | Mengubah topik / protokol perangkat |
| `backend/lib/rfidStore.js` | State RFID di memori: tag unik, dedupe, aktivitas, kontrol scan | Mengubah logika pembacaan RFID |
| `backend/routes/rfid.js` | Router `/api/rfid` (`data`, `events` SSE, `control`, `scan`, `mode`, `reset`) | Menambah endpoint RFID |
| `backend/lib/auth.js` | Middleware `requireAuth` (JWT Bearer atau `?token=`) | Mengubah aturan akses |
| `backend/lib/helmService.js` | `processScan`: aturan tiga mode pencatatan helm + `scan_log` | Mengubah alur registrasi/finish good/muat |
| `backend/routes/helm.js` | Router `/api/helm` (daftar, summary, trend harian, registrasi, ubah, hapus) | Menambah endpoint data helm |
| `backend/routes/master.js` | Factory `createMasterRouter` untuk `/api/warna` dan `/api/varian` | Menambah tabel master |
| `backend/routes/scanLog.js` | Router `GET /api/scan-log` | Mengubah tampilan log scan |
| `mqtt/mosquitto.conf` | Konfigurasi broker mosquitto dev | Mengubah listener / auth broker |
| `backend/.env.example` | Daftar env yang dibaca backend | Menambah env bar
| `backend/Dockerfile` | Image dev backend (`node:22-alpine`, `npm ci`) | Menambah tool sistem di image |
| `frontend/vite.config.js` | Proxy `/api`, `host`, `strictPort`, polling watcher | Mengubah target proxy / port |
| `frontend/src/` | Kode React; `App.jsx` = definisi route + transisi halaman, `pages/` = Login/Register + satu halaman per menu (`OverviewPage`, `ScanPage`, `HelmDataPage`, `MasterDataPage`, `DevicePage`), `components/` = `AppShell` (sidebar + topbar), `RfidProvider` (snapshot SSE), panel pemindaian (`ScanResultCard`, `ScanSessionTable`, `HelmRegisterForm`), ringkasan (`OverviewTab`, `TrendChart`), data helm (`HelmDataTab`, `HelmResumeTab`), master, perangkat RFID (`DevicePanels`, `MonitorStats`, `MonitorTables`); `lib/` = sesi, `api.js` (fetch + Bearer), klien RFID & helm, preset animasi `motion.js` | Fitur UI |
| `docker-compose.yml` | Service `db`, `backend`, `frontend` + volume | Menambah service / env / port |
| `.env.example` (root) | Variabel yang dibaca Compose | Menambah variabel Compose |
| `DESIGN.md` | Sistem desain HelmTrack RFID (token warna, tipografi, spasi, radius, motion, voice) | Mengubah tampilan frontend |
| `README.md` | Dokumentasi untuk manusia (Bahasa Indonesia) | Perubahan cara pakai |
| `.qoder/repowiki/` | Wiki & knowledge card **hasil generate tool** | **Jangan edit manual** — regenerate |

---

## 3. Perintah

### Docker (jalur utama)

```bash
cp .env.example .env                # sekali saja
docker compose up -d --build        # nyalakan db + backend + frontend
docker compose logs -f backend
docker compose stop                 # hentikan tanpa hapus container
docker compose down                 # hapus container (volume tetap)
docker compose down -v              # hapus container + data MariaDB
docker compose exec backend npm run db:status
docker compose exec db mariadb -uapp -psecret app
```

### Migrasi (dari `backend/`, atau lewat `docker compose exec backend ...`)

```bash
npm run db:migrate     # node scripts/migrate.js up
npm run db:rollback    # node scripts/migrate.js down  (satu batch terakhir)
npm run db:status      # daftar migrasi sudah/belum jalan
```

### Tanpa Docker

```bash
cd backend  && cp .env.example .env && npm install && npm run db:migrate && npm run dev
cd frontend && npm install && npm run dev
```

### Port default

| Layanan | Host | Container |
| --- | --- | --- |
| Frontend (Vite) | 5173 | 5173 |
| Backend (Express) | 3000 | 3000 |
| MariaDB | **3309** | 3306 |
| MQTT (mosquitto) | 1883 (`MQTT_FORWARD_PORT`) | 1883 |

Port DB di host sengaja 3309: 3306/3307/3308 sudah dipakai MariaDB lokal dan project lain di mesin dev. **Jangan** mengembalikannya ke 3306.

---

## 4. Konvensi wajib

- **ESM saja.** Semua file backend/frontend memakai `import`/`export`. Import relatif wajib menyertakan ekstensi `.js`.
- **Gaya kode:** 2 spasi, tanpa titik koma, kutip tunggal, trailing comma pada literal multi-baris. Ikuti gaya file di sekitarnya.
- **Bahasa:** komentar, pesan log, dan pesan error ditulis Bahasa Indonesia singkat. Komentar hanya untuk hal yang tidak jelas dari kode.
- **Skema database hanya lewat migrasi.** Dilarang `sequelize.sync()` / `sync({ force: true })` di kode aplikasi.
- **Migrasi bernama** `YYYYMMDDHHmmss-kebab-case.js`, diekspor sebagai `export async function up({ context: queryInterface })` dan `down` yang benar-benar membalik `up`.
- **Kolom** memakai `snake_case` (opsi global `underscored: true`), PK `BIGINT.UNSIGNED` auto increment, dan `created_at`/`updated_at` `DATE` `allowNull: false` bila memakai timestamps.
- **Env baru** harus ditambahkan di tiga tempat yang relevan: `backend/.env.example`, blok `environment` service terkait di `docker-compose.yml`, dan (bila dipakai Compose) `.env.example` root.
- **Jangan pernah commit** file `.env` (sudah di-.gitignore) atau kredensial nyata.
- **Dependency baru:** ubah `package.json` workspace terkait lewat npm, lalu commit `package.json` + `package-lock.json` bersamaan.

---

## 5. Resep tugas

### 5.1 Menambah tabel + model + relasi

1. Buat `backend/database/migrations/<timestamp>-create-<tabel>.js`.
2. `up`: `queryInterface.createTable` dengan PK, kolom, dan `references` untuk foreign key.
3. `down`: `dropTable` dengan urutan terbalik (tabel anak lebih dulu).
4. Jalankan `npm run db:migrate`, lalu verifikasi dengan `SHOW CREATE TABLE`.
5. Buat model di `backend/models/<nama>.js` (`sequelize.define(..., { tableName, underscored: true })`).
6. Definisikan asosiasi di `backend/models/index.js` (`User.hasMany(Post)` / `Post.belongsTo(User)`). File ini belum ada — buat saat model pertama ditambahkan, dan ekspor semua model dari situ.

### 5.2 Menambah endpoint yang butuh database

1. Import model/`sequelize` dari jalur relatif ber-ekstensi `.js`.
2. Handler `async` + `try/catch`; kegagalan DB dijawab `503` dengan `{ status: 'error', ... }` (ikuti pola `/api/health/database`).
3. Semua endpoint di bawah prefix `/api`.
4. Verifikasi: `curl -s localhost:3000/api/<endpoint>`.

### 5.3 Menambah dependency

- Di dalam container: `docker compose exec backend npm install <paket>` (masuk ke volume `backend_node_modules`), atau edit `package.json` lalu `docker compose build backend`.
- Commit `package.json` dan `package-lock.json`. Jangan commit `node_modules`.

### 5.4 Mengubah skema tabel yang sudah ada

- Selalu buat migrasi **baru** (`addColumn`, `changeColumn`, `removeColumn`, `addIndex`). Jangan mengedit migrasi yang sudah pernah jalan.
- Pengecualian: migrasi yang belum pernah dijalankan di environment mana pun (belum di-commit) boleh diperbaiki langsung setelah `db:rollback`.

### 5.5 Reset database dev

```bash
docker compose down -v && docker compose up -d --build
```

Semua data hilang; migrasi dijalankan ulang otomatis oleh service `backend`.

---

## 6. Protokol maintenance knowledge

Tujuan: knowledge tetap akurat, tidak duplikat, dan bisa dipakai agent lain tanpa menebak.

### 6.1 Di mana knowledge disimpan

| Lokasi | Peran | Boleh diedit agent? |
| --- | --- | --- |
| `AGENTS.md` bagian 7 | **Sumber utama** knowledge untuk agent | Ya, ikuti 6.2–6.5 |
| `README.md` | Dokumentasi untuk manusia | Ya, jika cara pakai berubah |
| `.qoder/repowiki/` | Wiki & knowledge card hasil generate tool | Tidak — regenerate lewat tool |

### 6.2 Format entry (wajib)

```md
### [K-<nn>] <judul singkat, maksimal 60 karakter>

- **Status**: aktif | deprecated
- **Diverifikasi**: YYYY-MM-DD
- **Topik**: struktur | runtime | skema | env | docker | workflow | pitfall
- **Path**: `path/berkas` (opsional, maksimal 3)
- **Isi**: 1–5 kalimat deklaratif dan spesifik. Sebut nama file/fungsi nyata, bukan "file konfigurasi".
- **Verifikasi**: perintah atau `file:baris` yang membuktikan isi.
- **Perubahan terakhir**: opsional — hanya bila mengubah keputusan, sebutkan alasan singkat.
```

Aturan isi:

- Satu entry = satu topik. Jika satu entry membahas dua hal, pecah.
- Berbasis bukti: harus ada `Verifikasi` yang bisa dijalankan ulang.
- Tanpa opini, tanpa "sebaiknya", tanpa opini gaya. Aturan yang mengikat ditulis di bagian 4, bukan di knowledge.
- Tanpa secret: password, token, kredensial nyata. Nilai dev seperti `secret` hanya boleh muncul sebagai contoh di `.env.example`.
- Bahasa Indonesia, kalimat deklaratif, tanggal `YYYY-MM-DD`.

### 6.3 Menambah knowledge (ADD)

1. Pilih `Topik` yang sesuai; lihat daftar entry di bagian 7.
2. Cek duplikat lebih dulu: `grep -n "<kata kunci>" AGENTS.md`.
3. Bila topik sudah ada → **update** entry tersebut (6.4), jangan buat entry baru.
4. Nomor baru = nomor terbesar + 1, tiga digit (`K-013` → `K-014`). Nomor tidak pernah dipakai ulang.
5. Isi template 6.2 lengkap, termasuk `Verifikasi`. Set `Status: aktif` dan tanggal hari ini.
6. Tempatkan di akhir daftar, di bawah `Topik` yang sama bila memungkinkan.
7. Tambahkan satu baris di bagian 8.

### 6.4 Mengubah knowledge (EDIT)

- Verifikasi ulang klaim ke kode/perintah sebelum menulis. Jangan menyalin dari entry lama tanpa cek.
- Perbarui `Isi` **dan** `Diverifikasi`. Jika keputusan/desain berubah, isi `Perubahan terakhir` dengan format `YYYY-MM-DD — <alasan>`.
- Jika entry bertentangan dengan entry lain: pertahankan yang sesuai kode, ubah yang lain menjadi `deprecated` dengan `Perubahan terakhir` yang menunjuk penggantinya (`digantikan oleh K-0xx`).
- Jangan pernah menghapus nomor saat mengedit.

### 6.5 Menghapus knowledge (REMOVE)

Urutkan dari yang paling aman:

1. **Tidak berlaku lagi** (file dihapus, dependency diganti, keputusan dibatalkan) → jangan hapus barisnya. Ubah `Status: deprecated`, tambahkan `Perubahan terakhir: YYYY-MM-DD — <alasan>, pengganti: K-0xx atau "tidak ada"`.
2. **Duplikat** → gabungkan isi ke entry yang dipertahankan (yang paling lengkap), lalu hapus entry duplikat dan catat nomornya di bagian 8.
3. **Salah sejak awal** (klaim tidak pernah benar) → hapus entry, catat di bagian 8 bahwa nomor tersebut dibatalkan (void) dan mengapa.

Sesudah penghapusan, pastikan tidak ada entry lain yang merujuk nomor tersebut; perbaiki rujukannya.

### 6.6 Validasi sebelum selesai (checklist)

- [ ] Setiap entry baru/ubahan lolos verifikasi terhadap kode atau perintah nyata.
- [ ] Tidak ada duplikat topik (`grep -n "<kata kunci utama>" AGENTS.md`).
- [ ] Tidak ada secret atau path absolut milik mesin pribadi.
- [ ] Nomor unik dan tidak dipakai ulang.
- [ ] Bagian 3/4 diperbarui bila perintah atau konvensi ikut berubah.
- [ ] Baris riwayat di bagian 8 ditambahkan untuk setiap operasi ADD/EDIT/REMOVE.

---

## 7. Knowledge base

### [K-001] Dua workspace npm yang terpisah

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: struktur
- **Path**: `backend/package.json`, `frontend/package.json`
- **Isi**: Tidak ada `package.json` di root dan tidak ada konfigurasi npm workspaces. Setiap workspace punya `package.json`, `package-lock.json`, dan `node_modules` sendiri, sehingga `npm install` harus dijalankan per folder.
- **Verifikasi**: `ls backend/package.json frontend/package.json; test ! -f package.json && echo "root tanpa manifest"`

### [K-002] Stack dev dijalankan lewat Compose

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: docker
- **Path**: `docker-compose.yml`
- **Isi**: Service `db` (mariadb:11.4), `backend`, dan `frontend` dijalankan dari `docker compose up -d --build`. Source di-bind mount; `node_modules` disimpan di volume `backend_node_modules` dan `frontend_node_modules` agar tidak tertimpa host. Service `backend` menunggu `db` sehat (`condition: service_healthy`) sebelum start.
- **Verifikasi**: `docker compose config --quiet && docker compose ps`

### [K-003] Migrasi otomatis saat backend start

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: workflow
- **Path**: `docker-compose.yml`
- **Isi**: `command` service `backend` adalah `npm install && npm run db:migrate && npm run dev`. Migrasi berjalan sekali setiap container start, jadi perubahan file migrasi tidak otomatis dieksekusi oleh `node --watch`; jalankan `docker compose exec backend npm run db:migrate`.
- **Verifikasi**: `docker compose logs backend | head -20`

### [K-004] ORM Sequelize dengan dialect mariadb

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: skema
- **Path**: `backend/config/database.js`
- **Isi**: Instance Sequelize dibuat dengan `dialect: 'mariadb'` memakai driver npm `mariadb` (bukan `mysql2`). Opsi global: `underscored: true`, `charset: utf8mb4`, `collate: utf8mb4_unicode_ci`, `timezone` default `+00:00`. Koneksi memakai retry 15 kali dengan jeda 2 detik lewat `connectDatabase()`.
- **Verifikasi**: `grep -nE "dialect|underscored|utf8mb4" backend/config/database.js`

### [K-005] Migrasi dijalankan Umzug, riwayat di sequelize_meta

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: skema
- **Path**: `backend/scripts/migrate.js`
- **Isi**: Runner `backend/scripts/migrate.js` memakai `Umzug` + `SequelizeStorage` sehingga tabel `sequelize_meta` menyimpan nama migrasi yang sudah jalan. Pola file: `up`/`down` menerima `{ context: queryInterface }` dan dijalankan berurutan berdasarkan nama file.
- **Verifikasi**: `docker compose exec db mariadb -uapp -psecret app -e "SHOW CREATE TABLE sequelize_meta\G"`

### [K-006] Proxy API Vite dikonfigurasi lewat env

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: runtime
- **Path**: `frontend/vite.config.js`
- **Isi**: Target proxy `/api` diambil dari `VITE_API_PROXY_TARGET` (default `http://localhost:3000`); Compose mengisinya `http://backend:3000` karena nama service adalah hostname di jaringan Docker. Dev server memakai `host: true`, `strictPort: true`, port 5173, dan polling watcher aktif saat `VITE_USE_POLLING=true`.
- **Verifikasi**: `grep -nE "VITE_API_PROXY_TARGET|strictPort" frontend/vite.config.js docker-compose.yml`

### [K-007] Env Compose mengalahkan backend/.env

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: env
- **Path**: `backend/config/database.js`, `backend/app.js`
- **Isi**: `dotenv` dimuat tanpa override, sehingga variabel yang sudah di-set Compose (`DB_HOST: db`) menang atas isi `backend/.env`. Ini memungkinkan satu folder dipakai untuk Docker dan non-Docker tanpa mengubah file env; backend tetap terhubung ke `db:3306` walau `backend/.env` berisi `127.0.0.1`.
- **Verifikasi**: `docker compose logs backend | grep "Terhubung ke database"`

### [K-008] Service database memakai port host 3309

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: docker
- **Path**: `.env.example`, `docker-compose.yml`
- **Isi**: Port 3306 dipakai MariaDB lokal di host dan 3307/3308 dipakai container project lain, sehingga MariaDB container dipublikasikan di 3309 (`MARIADB_FORWARD_PORT`). Di dalam jaringan Docker backend selalu memakai `db:3306`.
- **Verifikasi**: `ss -ltn | grep -E ":(3306|3307|3308|3309)"`

### [K-009] Endpoint health backend

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: runtime
- **Path**: `backend/app.js`
- **Isi**: Tersedia `GET /api/health` (status proses), `GET /api/health/database` (memanggil `sequelize.authenticate()`, balas 503 saat gagal), dan `GET /api/hello` (contoh JSON). Backend hanya `listen` setelah `connectDatabase()` berhasil.
- **Verifikasi**: `curl -s localhost:3000/api/health/database`

### [K-010] Hot reload berbeda antara backend dan frontend

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: workflow
- **Path**: `backend/package.json`, `frontend/vite.config.js`
- **Isi**: Backend memakai `node --watch app.js` (restart proses saat file berubah, hanya file yang di-import). Frontend memakai Vite HMR dengan `server.watch.usePolling` dari `VITE_USE_POLLING` agar bind mount di container tetap terdeteksi. File baru yang belum di-import tidak memicu restart backend.
- **Verifikasi**: `touch backend/app.js && docker compose logs backend --tail 5`

### [K-011] Umzug 3.8 memakai tinyglobby, bukan paket glob

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: pitfall
- **Path**: `backend/scripts/migrate.js`
- **Isi**: Opsi `migrations.glob` di Umzug 3.8 di-resolve oleh `tinyglobby` yang sudah menjadi dependency internal, sehingga paket `glob` tidak perlu dipasang. Format nilai glob menerima array `[pattern, options]`, dipakai untuk menetapkan `cwd`.
- **Verifikasi**: `grep -n "tinyglobby" backend/node_modules/umzug/lib/umzug.js`

### [K-012] DELETE_RULE tidak ada di KEY_COLUMN_USAGE

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: pitfall
- **Isi**: Untuk memeriksa aksi foreign key di MariaDB, kolom `DELETE_RULE` harus diambil dari `information_schema.REFERENTIAL_CONSTRAINTS` dan di-join ke `information_schema.KEY_COLUMN_USAGE` lewat `CONSTRAINT_NAME` + `CONSTRAINT_SCHEMA`. Query yang memilih `DELETE_RULE` dari `KEY_COLUMN_USAGE` gagal dengan `ERROR 1054`.
- **Verifikasi**: `docker compose exec db mariadb -uapp -psecret app -e "SELECT COUNT(*) FROM information_schema.REFERENTIAL_CONSTRAINTS WHERE CONSTRAINT_SCHEMA='app';"`

### [K-013] Perubahan skema dilarang lewat sequelize.sync()

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: skema
- **Path**: `backend/database/migrations/`
- **Isi**: Sinkronisasi otomatis model ke database tidak dipakai di proyek ini karena tidak menghasilkan riwayat perubahan. Semua DDL ditulis manual sebagai file migrasi dengan `queryInterface`, sehingga perubahan skema selalu bisa di-rollback dan direview.
- **Verifikasi**: `grep -rn "\.sync(" backend --exclude-dir=node_modules` (harus tidak ada hasil)

---

### [K-014] Tabel users dan model User

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: skema
- **Path**: `backend/database/migrations/20261201100114-create-users.js`, `backend/models/user.js`
- **Isi**: Tabel `users` dibuat lewat migrasi `20261201100114-create-users.js` dengan kolom `id` (`BIGINT.UNSIGNED` auto increment, PK), `nama` `VARCHAR(100)`, `email` `VARCHAR(255)` unik, `password` `VARCHAR(255)`, plus `created_at`/`updated_at`. Model `User` di `backend/models/user.js` memakai `tableName: 'users'` dan diekspor ulang dari `backend/models/index.js`.
- **Verifikasi**: `docker compose exec db mariadb -uapp -psecret app -e "SHOW CREATE TABLE users\G"`
- **Perubahan terakhir**: 2026-12-01 — kalimat "belum ada endpoint CRUD maupun hashing password" dihapus karena tidak lagi berlaku setelah `backend/routes/users.js` ditambahkan (lihat K-015).

---

### [K-015] Endpoint CRUD /api/users

- **Status**: aktif
- **Diverifikasi**: 2026-12-05
- **Topik**: runtime
- **Path**: `backend/routes/users.js`, `backend/app.js`
- **Isi**: Router `backend/routes/users.js` dipasang dengan `app.use('/api/users', usersRouter)` dan menyediakan `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id`; hanya `POST /` yang publik (halaman `/helper`), sisanya memakai `requireAuth` (lihat K-026). `password` di-hash `bcrypt` (10 salt rounds, dependency `bcrypt` ^6.0.0) dan tidak pernah ikut di respons karena semua query memakai `attributes: { exclude: ['password'] }` atau helper `toPublic`. Validasi input berjalan sebelum query (nama/email wajib teks, email di-lowercase, password minimal 8 karakter) dan membalas 400; email duplikat 409, id tidak ada 404, error DB lain termasuk koneksi putus 503 dengan `{ status: 'error', message }`.
- **Verifikasi**: `curl -s -w '\n%{http_code}\n' -X POST localhost:3000/api/users -H 'Content-Type: application/json' -d '{"nama":"Tes","email":"tes@example.com","password":"rahasia123"}'` menghasilkan 201 tanpa field `password`; `curl -s -o /dev/null -w '%{http_code}' localhost:3000/api/users` tanpa token menghasilkan 401.
- **Perubahan terakhir**: 2026-12-05 — GET/PUT/DELETE kini wajib login (KNF-05); verifikasi 503 tanpa token tidak lagi berlaku.

---

### [K-016] Endpoint login dan JWT

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: runtime
- **Path**: `backend/routes/auth.js`, `backend/lib/errors.js`
- **Isi**: `POST /api/auth/login` di `backend/routes/auth.js` mencari user berdasarkan `email` (di-lowercase), memverifikasi dengan `bcrypt.compare`, lalu membalas `{ status: 'ok', data: { token, user: { id, nama, email } } }`. Token JWT HS256 ditandatangani `process.env.JWT_SECRET` dengan klaim `sub` (id sebagai string), `email`, `nama`, dan masa berlaku `JWT_EXPIRES_IN` (default `1h`). Kredensial salah dibalas 401 `Email atau password salah` — sama untuk email tidak terdaftar; field kosong 400; kegagalan DB 503 lewat `failFromError` yang juga dipakai `backend/routes/users.js`.
- **Verifikasi**: `curl -s -X POST localhost:3000/api/auth/login -H 'Content-Type: application/json' -d '{"email":"budi@example.com","password":"rahasia123"}'`, lalu `docker compose exec -e TOKEN=<token> backend node -e "import('jsonwebtoken').then(({default:jwt})=>console.log(jwt.verify(process.env.TOKEN, process.env.JWT_SECRET)))"`.

---

### [K-017] Env JWT_SECRET dan JWT_EXPIRES_IN

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: env
- **Path**: `backend/.env.example`, `.env.example`, `docker-compose.yml`
- **Isi**: Login membaca `JWT_SECRET` dan `JWT_EXPIRES_IN`; bila `JWT_SECRET` kosong, penandatanganan token melempar error sehingga endpoint membalas 503 `JWT_SECRET belum diatur`. Keduanya dideklarasikan di `backend/.env.example` dan `.env.example` root, serta diteruskan Compose ke service `backend` dengan fallback `dev-secret-change-me` dan `1h`.
- **Verifikasi**: `grep -n "JWT_" backend/.env.example .env.example docker-compose.yml` dan `docker compose exec backend printenv JWT_SECRET`.

---

### [K-018] Halaman login di root frontend

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: runtime
- **Path**: `frontend/src/pages/LoginPage.jsx`, `frontend/src/App.css`
- **Isi**: Route `/` dirender `LoginPage` di `frontend/src/pages/LoginPage.jsx`: setelah `POST /api/auth/login` sukses, `saveSession` menyimpan `{ token, user }` di `localStorage` kunci `auth_session` lalu `navigate('/dashboard')`; bila sesi sudah ada, halaman langsung mengalihkan ke `/dashboard`. Helper sesi ada di `frontend/src/lib/session.js`. Pesan galat dari field `message` API ditampilkan dengan `role="alert"`, dan ada tautan "Daftar di sini" ke `/helper`.
- **Verifikasi**: `grep -n "auth_session" frontend/src/lib/session.js` dan `docker compose exec frontend npm run lint && docker compose exec frontend npm run build`.
- **Perubahan terakhir**: 2026-12-01 — sapaan + tombol Keluar di halaman login dihapus; login sekarang mengalihkan ke `/dashboard` (lihat K-020).

---

### [K-019] Routing React dan halaman register /helper

- **Status**: aktif
- **Diverifikasi**: 2026-12-01
- **Topik**: runtime
- **Path**: `frontend/src/App.jsx`, `frontend/src/pages/RegisterPage.jsx`
- **Isi**: `react-router-dom` ^7.18 dipasang dengan `BrowserRouter` di `frontend/src/main.jsx`; `App.jsx` memetakan `/` ke `LoginPage`, `/helper` ke `RegisterPage`, `/dashboard` ke `DashboardPage`, dan path lain diarahkan balik ke `/` via `<Navigate replace>`. `RegisterPage` mengirim `POST /api/users` (nama, email, password) lewat proxy Vite, memeriksa kecocokan konfirmasi password di klien, menampilkan field `message` dari API untuk 400/409/503, dan setelah 201 menampilkan panel sukses bertaut ke `/`.
- **Verifikasi**: `grep -n 'path="/helper"' frontend/src/App.jsx` dan `curl -s -o /dev/null -w '%{http_code}' localhost:5173/helper` (200 karena SPA fallback Vite).
- **Perubahan terakhir**: 2026-12-01 — route `/dashboard` ditambahkan (lihat K-020).

---

### [K-020] Dashboard scan & registrasi barang (frontend saja)

- **Status**: deprecated
- **Diverifikasi**: 2026-12-01
- **Topik**: runtime
- **Path**: `frontend/src/pages/DashboardPage.jsx`, `frontend/src/lib/barang.js`
- **Isi**: Route `/dashboard` merender header (nama user + tombol Keluar) dan dua tab: `ScanBarangPanel` dan `RegistrasiBarangPanel` di `frontend/src/components/`. Tanpa `auth_session` di localStorage halaman mengalihkan ke `/`. Barang disimpan di localStorage kunci `barang_items` lewat `lib/barang.js`; scan mencocokkan kode dengan data lokal (badge "Terdaftar"/"Belum terdaftar") dan registrasi memvalidasi kode/nama wajib, stok bilangan bulat >= 0, serta kode unik. Kedua panel belum memanggil backend sama sekali.
- **Verifikasi**: `grep -rn "fetch(" frontend/src/components` (harus kosong) dan `docker compose exec frontend npm run build`.
- **Perubahan terakhir**: 2026-12-05 — `ScanBarangPanel`, `RegistrasiBarangPanel`, dan `lib/barang.js` dihapus; `/dashboard` kini monitor RFID dari `server.js` lama, pengganti: K-022.

---

### [K-021] Broker MQTT mosquitto di Compose

- **Status**: aktif
- **Diverifikasi**: 2026-12-05
- **Topik**: docker
- **Path**: `docker-compose.yml`, `mqtt/mosquitto.conf`
- **Isi**: Service `mqtt` memakai image `eclipse-mosquitto:2` dengan `mqtt/mosquitto.conf` di-mount read-only: listener 1883, `allow_anonymous true`, `persistence false`. Port host diatur `MQTT_FORWARD_PORT` (default 1883) dan ESP32 mengarah ke IP host di port itu. Service `backend` bergantung pada `mqtt` dengan `condition: service_started` dan terhubung ke `mqtt://mqtt:1883`.
- **Verifikasi**: `docker compose logs backend | grep "Bridge terhubung"`

---

### [K-022] Monitoring RFID: /api/rfid + SSE ke dashboard

- **Status**: aktif
- **Diverifikasi**: 2026-12-07
- **Topik**: runtime
- **Path**: `backend/routes/rfid.js`, `backend/lib/rfidStore.js`, `frontend/src/components/RfidProvider.jsx`
- **Isi**: Seluruh router memakai `requireAuth` (K-026); `POST /mode` mengatur mode pencatatan helm (K-025). Isi `server.js` lama dipecah menjadi `backend/lib/mqttBridge.js` (subscribe `<base>/+/telemetry` dan `<base>/+/status`, publish `<base>/<device>/cmd` retained QoS 1), `backend/lib/rfidStore.js` (state memori tanpa tabel; hilang saat restart), dan `backend/routes/rfid.js` yang dipasang di `/api/rfid` dengan `GET /data`, `GET /events` (SSE, ping 20 detik), `POST /control` (`mode` single/multi/idle; 400 mode tak dikenal, 409 single saat multi), `POST /scan` (body `{ mode, action }`), dan `POST /reset`. Mode pencatatan serta `lastScan`/`sessionScans` disimpan per operator (`sub` JWT) di `Map` `sessions`, sedangkan `sessionOwner` menandai pemilik sesi aktif dan perangkat memakai mode miliknya. `POST /scan` memanggil `applyScanSession` yang mengklaim sesi, menyimpan mode pencatatan, lalu mengirim perintah scan dalam satu permintaan, mengosongkan `sessionScans` dan jendela dedupe saat sesi dimulai; snapshot memuat `sessionScans` (maksimal 50 hasil terbaru), `sessionOwner`, `sessionActive`, dan `deviceRecordMode`. Setiap snapshot membawa `seq` (naik saat snapshot dibangun) dan `startedAt` (identitas proses) agar klien membuang frame yang lebih lama, plus `revision` (K-033). EPC di-uppercase dan dedupe per EPC memakai jendela `RFID_DEDUPE_MS`/`RFID_DEDUPE_MS_SINGLE` (K-023). Frame SSE dibangun per `userId` sehingga isi tiap browser berbeda. `RfidProvider` mengambil snapshot lewat `frontend/src/lib/rfid.js`, mengikuti `EventSource('/api/rfid/events?token=...')`, dan selama stream terputus memanggil snapshot HTTP tiap 5 detik sambil menandai `live=false` (topbar menampilkan pill `Polling`). `shutdown()` di `backend/app.js` memanggil `server.closeAllConnections()` karena stream SSE yang terbuka membuat restart `node --watch` menggantung.
- **Verifikasi**: `curl -s -X POST localhost:3000/api/rfid/scan -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"mode":"registrasi","action":"single"}'` membalas `singlePending: true`; `curl -s -N 'localhost:3000/api/rfid/events?token='$TOKEN` mengirim frame `data:` berisi `seq`, `startedAt`, `revision`; `docker compose exec mqtt mosquitto_pub -t rsv/rfid/esp1/telemetry -m '{"rfid":"E200ABC"}'` lalu `curl -s localhost:3000/api/rfid/data -H "Authorization: Bearer $TOKEN"` menampilkan tag `E200ABC` di `sessionScans` operator tersebut dan kosong untuk operator lain (`sessionActive: false`).
- **Perubahan terakhir**: 2026-12-07 — state sesi dipindah dari global ke per operator, snapshot diberi `seq`/`startedAt`/`revision`/`sessionOwner`/`sessionActive`/`deviceRecordMode`, dan klien memakai fallback polling 5 detik saat SSE putus.

---

### [K-023] Env MQTT_URL, MQTT_TOPIC_BASE, dan env RFID_*

- **Status**: aktif
- **Diverifikasi**: 2026-12-07
- **Topik**: env
- **Path**: `backend/.env.example`, `.env.example`, `docker-compose.yml`
- **Isi**: `backend/lib/mqttBridge.js` membaca `MQTT_URL` (default `mqtt://127.0.0.1:1883`; Compose mengisi `mqtt://mqtt:1883`) dan `MQTT_TOPIC_BASE` (default `rsv/rfid`). `backend/lib/rfidStore.js` membaca `RFID_OFFLINE_TIMEOUT_MS` (default 15000) untuk menentukan perangkat offline, `RFID_DEDUPE_MS` (default 10000) sebagai jendela dedupe multi scan, dan `RFID_DEDUPE_MS_SINGLE` (default 1000) untuk single scan; port broker diambil dari `MQTT_URL`. `MQTT_FORWARD_PORT` hanya dipakai Compose untuk port host. Ketiga env RFID dan dua env MQTT dideklarasikan di `backend/.env.example`, `.env.example` root, dan blok `environment` service `backend`.
- **Verifikasi**: `grep -nE "MQTT_|RFID_" backend/.env.example .env.example docker-compose.yml` dan `docker compose exec backend printenv | grep -E "RFID_DEDUPE_MS|RFID_OFFLINE_TIMEOUT_MS"`
- **Perubahan terakhir**: 2026-12-07 — `RFID_DEDUPE_MS` dan `RFID_DEDUPE_MS_SINGLE` menggantikan jendela dedupe 10 detik yang ditulis mati di kode.

---

### [K-024] Tabel warna, varian, helm, scan_log

- **Status**: aktif
- **Diverifikasi**: 2026-12-05
- **Topik**: skema
- **Path**: `backend/database/migrations/20261205100000-create-helm-tables.js`, `backend/models/index.js`
- **Isi**: Migrasi `20261205100000-create-helm-tables.js` membuat `warna` (`nama` VARCHAR(50) unik), `varian` (`nama` VARCHAR(100) unik), `helm` (`epc` VARCHAR(64) unik, `warna_id`/`varian_id` FK RESTRICT, `status` ENUM `terdaftar`/`finish_good`/`keluar` ber-index, `registered_by` FK `users` SET NULL, `finish_good_at`, `keluar_at`), dan `scan_log` (`epc`, `mode`, `hasil` ENUM `diterima`/`ditolak`/`diabaikan`, `keterangan`, `helm_id` FK SET NULL, `device_id`, hanya `created_at`). Model memakai atribut camelCase (`warnaId`, `finishGoodAt`) yang dipetakan ke snake_case oleh `underscored: true`; asosiasi `Helm.belongsTo(Warna, as 'warna')`, `Helm.belongsTo(Varian, as 'varian')` ada di `backend/models/index.js`.
- **Verifikasi**: `docker compose exec db mariadb -uapp -psecret app -e "SHOW CREATE TABLE helm\G"`

---

### [K-025] Alur processScan per mode pencatatan

- **Status**: aktif
- **Diverifikasi**: 2026-12-05
- **Topik**: runtime
- **Path**: `backend/lib/helmService.js`, `backend/lib/rfidStore.js`, `backend/lib/mqttBridge.js`
- **Isi**: `handleTelemetry` di `rfidStore.js` mengembalikan `{ epc, deviceId }` hanya untuk pembacaan yang lolos dedupe, lalu `mqttBridge.js` memanggil `processScan`. Jendela dedupe mengikuti mode scan perangkat: `RFID_DEDUPE_MS` saat multi, `RFID_DEDUPE_MS_SINGLE` saat `singlePending` (K-023). Mode (`registrasi`/`finish_good`/`muat`) disimpan per operator lewat `setRecordMode(user, mode)`, yang juga mengosongkan jendela dedupe; bila belum ada sesi operator aktif, `processScan` hanya mencatat `console.warn` tanpa menulis `scan_log` maupun `lastScan`. Registrasi EPC baru mengisi `pendingEpc` hingga `POST /api/helm` menyimpannya; finish good dan muat memakai `Helm.update` bersyarat `where: { status }` sehingga pembacaan ulang menjadi `diabaikan`. Setiap hasil ditulis ke `scan_log`, lalu `setLastScan` menyimpannya sebagai `lastScan`/`sessionScans` milik operator aktif dan menaikkan `revision` (K-033).
- **Verifikasi**: pilih mode `finish_good` lewat `POST /api/rfid/scan` (`{"mode":"finish_good","action":"multi"}`), publish EPC terdaftar dua kali (berselang >10 detik) → `GET /api/scan-log` berisi `diterima` lalu `diabaikan`; tanpa `POST /api/rfid/scan` lebih dulu, publish tag tidak menambah baris `scan_log` dan snapshot operator tetap `lastScan: null`.
- **Perubahan terakhir**: 2026-12-07 — dedupe mengikuti mode scan, `lastScan`/`sessionScans` per operator, dan scan tanpa sesi aktif tidak lagi dikirim ke web.

---

### [K-026] Middleware requireAuth dan token SSE

- **Status**: aktif
- **Diverifikasi**: 2026-12-05
- **Topik**: runtime
- **Path**: `backend/lib/auth.js`, `frontend/src/lib/api.js`
- **Isi**: `requireAuth` memverifikasi JWT (`JWT_SECRET`) dari header `Authorization: Bearer` atau query `?token=` karena `EventSource` tidak bisa mengirim header; gagal → 401 lewat `fail`. Dipakai `/api/rfid`, `/api/helm`, `/api/warna`, `/api/varian`, `/api/scan-log`, dan `/api/users` kecuali `POST /`. Di frontend, `apiRequest` di `frontend/src/lib/api.js` menambahkan header Bearer dari `auth_session` dan pada 401 menghapus sesi lalu kembali ke `/`.
- **Verifikasi**: `curl -s -o /dev/null -w '%{http_code}' localhost:3000/api/helm` menghasilkan 401.

---

### [K-027] Sistem desain frontend dari DESIGN.md

- **Status**: aktif
- **Diverifikasi**: 2026-12-07
- **Topik**: struktur
- **Path**: `frontend/src/index.css`, `frontend/src/App.css`, `frontend/src/components/AppShell.jsx`
- **Isi**: Token palet light `DESIGN.md` (warna, font, spasi, radius, motion) didefinisikan sebagai CSS variable `--color-*`, `--font-*`, `--space-*`, `--radius-*`, `--motion-*` di `:root` `frontend/src/index.css`, dan `App.css` hanya memakai variable tersebut. Font Outfit, Geist, dan Geist Mono dimuat dari Google Fonts lewat `<link>` di `frontend/index.html`, sehingga tanpa internet browser memakai font fallback sistem. `AppShell` (`frontend/src/components/AppShell.jsx`) memakai app shell: sidebar `.sidebar` 240px yang dapat di-collapse menjadi rail 76px (`--sidebar-width-collapsed`) lewat state `navCollapsed` dan disimpan di localStorage kunci `helmtrack_nav_collapsed`; pada viewport <=960px sidebar tetap drawer dengan state `navOpen`, dan tombol menu topbar memilih aksi sesuai breakpoint. Konten `.shell__content` selebar viewport tanpa `max-width` dengan padding `clamp()`, memakai grid `scan-grid`/`master-grid` untuk halaman pemindaian dan master data. Navigasi berupa route (`NavLink`) dengan menu default Ringkasan di `/dashboard` (`OverviewPage` → `OverviewTab`, lihat K-028 dan K-030). `formatTime` di `frontend/src/lib/helm.js` menghasilkan format 24 jam `dd/MM/yyyy HH:mm:ss WIB` (zona `Asia/Jakarta`). Folder `components/` yang disebut `DESIGN.md` tidak ada di repo.
- **Verifikasi**: `grep -n "\-\-color-primary:" frontend/src/index.css` dan `grep -n "shell--nav-collapsed" frontend/src/App.css frontend/src/components/AppShell.jsx` dan `docker compose exec frontend npm run lint && docker compose exec frontend npm run build`.
- **Perubahan terakhir**: 2026-12-07 — sidebar dibuat collapsible (rail 76px, state persisten), konten selebar viewport, dan `DashboardPage` diganti `AppShell` berbasis route.

---

### [K-028] Endpoint tren harian /api/helm/trend + menu Ringkasan

- **Status**: aktif
- **Diverifikasi**: 2026-12-07
- **Topik**: runtime
- **Path**: `backend/routes/helm.js`, `frontend/src/components/OverviewTab.jsx`, `frontend/src/components/TrendChart.jsx`
- **Isi**: `GET /api/helm/trend?hari=<1-90>&offset=<menit>` (default 7 dan 0, di luar rentang → 400) menghitung jumlah `finish_good_at` dan `keluar_at` per tanggal lokal klien lewat `DATE(DATE_ADD(kolom, INTERVAL offset MINUTE))`, mengisi hari kosong dengan 0, dan membalas `{ hari, items: [{ tanggal, finishGood, keluar }] }`. Klien mengirim `offset` = `-getTimezoneOffset()` dari `fetchTrend` di `frontend/src/lib/helm.js`. `OverviewTab` menampilkan KPI (`/api/helm/summary`), grafik `TrendChart` (SVG tanpa dependency, warna `--chart-finish-good` `#29a195` dan `--chart-keluar` `#0069de` yang lolos validator palet dataviz), status live dari snapshot SSE, dan 10 log terakhir; muat ulang dipicu `refreshKey` = `snapshot.revision` (K-033).
- **Verifikasi**: `curl -s "localhost:3000/api/helm/trend?hari=7&offset=420" -H "Authorization: Bearer $TOKEN"` menghasilkan 7 item; `hari=0` → 400; tanpa token → 401.

---

### [K-029] Animasi frontend memakai paket motion

- **Status**: aktif
- **Diverifikasi**: 2026-12-07
- **Topik**: runtime
- **Path**: `frontend/src/lib/motion.js`, `frontend/src/App.jsx`, `frontend/src/components/AppShell.jsx`, `frontend/package.json`
- **Isi**: `motion` ^15.0.1 adalah satu-satunya library animasi frontend dan diimpor dari subpath `motion/react`. Preset bersama (durasi 100/150/200ms sesuai `DESIGN.md`, easing `cubic-bezier(0.2, 0, 0, 1)`) ada di `frontend/src/lib/motion.js`. Transisi halaman auth dipasang di `App.jsx` dengan `AnimatePresence mode="wait"` berkunci pathname auth atau `'app'` agar shell tidak diremount; transisi konten antar-route di dalam shell memakai `motion.div` berkunci `location.pathname` dengan kelas `.tab-pane` di `AppShell`; dialog konfirmasi dan toast memakai `AnimatePresence` agar animasi keluar berjalan. `MotionConfig reducedMotion="user"` mematikan animasi transform saat pengguna meminta reduced motion, dan `App.css` tetap mematikan seluruh transition/animation lewat media query `prefers-reduced-motion`. Angka KPI memakai `frontend/src/components/ui/AnimatedNumber.jsx`.
- **Verifikasi**: `grep -n '"motion"' frontend/package.json` dan `grep -rn "motion/react" frontend/src | wc -l` dan `docker compose exec frontend npm run build`.

---

### [K-030] Halaman pemindaian terpisah per mode + Daftar device

- **Status**: aktif
- **Diverifikasi**: 2026-12-07
- **Topik**: struktur
- **Path**: `frontend/src/pages/ScanPage.jsx`, `frontend/src/components/AppShell.jsx`, `frontend/src/pages/DevicePage.jsx`
- **Isi**: `AppShell` merender menu sebagai route: `/dashboard` (Ringkasan), `/pindai/registrasi`, `/pindai/finish-good`, `/pindai/muat`, `/data-helm`, `/master`, dan `/device` (Daftar device); `DashboardPage` dan `RecordModePanel` dihapus. `ScanPage` memetakan mode ke aksi scan — registrasi → `single`, finish_good/muat → `multi` — dan memanggil `startScanSession(mode, action)` (`POST /api/rfid/scan`) dalam satu klik; halaman operator hanya memuat tombol scan, `ScanResultCard`, `ScanSessionTable`, dan (khusus registrasi) `HelmRegisterForm`, tanpa statistik perangkat. Statistik pembacaan (total paket, total RFID read, tag unik, EPC duplikat, IP ESP32), kontrol manual single/multi/idle, dan reset statistik hanya ada di `/device` lewat `DevicePanels`/`MonitorStats`/`MonitorTables`.
- **Verifikasi**: `grep -n "pindai/registrasi\|pindai/finish-good\|pindai/muat\|/device" frontend/src/App.jsx` dan `grep -rn "totalReads\|uniqueTagCount\|duplicateReads\|snapshot.ip" frontend/src/pages/ScanPage.jsx` (harus kosong) dan `docker compose exec frontend npm run build`.

---

### [K-031] Resume data helm per produk + tab di halaman data helm

- **Status**: aktif
- **Diverifikasi**: 2026-12-07
- **Topik**: runtime
- **Path**: `backend/routes/helm.js`, `frontend/src/pages/HelmDataPage.jsx`, `frontend/src/components/HelmResumeTab.jsx`
- **Isi**: `GET /api/helm/resume` (router `/api/helm`, wajib login seperti route helm lain) mengagregasi `Helm` per kombinasi warna × varian (`Helm.count({ group: ['warnaId', 'varianId', 'status'] })`); semua kombinasi `Warna` × `Varian` ikut tampil walau belum punya helm. Respons `{ total, items: [{ warnaId, varianId, warna, varian, total, terdaftar, finishGood, keluar }] }` diurutkan berdasarkan `total` menurun lalu `warna` dan `varian` menaik (`localeCompare`). `HelmDataPage` memiliki dua tab (`Data helm`, `Resume per produk`) dengan konten dianimasikan lewat `tabTransition`; `HelmResumeTab` memuat ulang data saat `refreshKey` (`snapshot.revision`, K-033) berubah lalu menampilkan kartu statistik bersama `frontend/src/components/ui/StatCard.jsx`, tabel kolom `Nama produk` berisi teks `warna varian`, serta bar komposisi status (`.resume-bar`). Tab resume menyaring baris tabel di sisi klien lewat pencarian gabungan nama produk dan filter status (`Semua status`, `Ada terdaftar`, `Ada finish good`, `Ada keluar` = produk dengan jumlah > 0 pada status itu); kartu statistik tetap menghitung seluruh data, `toolbar__meta` mengikuti baris yang tampil, dan tombol `Reset filter` muncul saat filter aktif. Menu `Kolom` (`<details className="column-menu">`) menyembunyikan atau menampilkan kolom `Total`, `Terdaftar`, `Finish good`, `Keluar`, dan `Komposisi`; kolom `Nama produk` selalu tampil, header/baris/skeleton/`colSpan` mengikuti kolom yang tampil, dan menu tertutup saat klik di luar atau menekan Esc.
- **Verifikasi**: `curl -s localhost:3000/api/helm/resume -H "Authorization: Bearer $TOKEN"` membalas produk hasil perkalian jumlah `warna` × `varian` dengan field `warna` dan `varian`; tanpa token → 401; `docker compose exec frontend npm run lint && docker compose exec frontend npm run build`.
- **Perubahan terakhir**: 2026-12-07 — kolom resume menjadi `Nama produk` (teks `warna varian` tanpa pemisah), agregasi per kombinasi warna × varian, dan menu `Kolom` untuk menyembunyikan kolom pengukuran.

---

### [K-032] CRUD data helm dari halaman Data helm

- **Status**: aktif
- **Diverifikasi**: 2026-12-07
- **Topik**: runtime
- **Path**: `backend/routes/helm.js`, `frontend/src/components/HelmDataTab.jsx`, `frontend/src/lib/helm.js`
- **Isi**: Router `/api/helm` menyediakan `POST /` (body `epc`, `warna_id`, `varian_id`; EPC di-uppercase dan duplikat dibalas 409 `EPC sudah terdaftar`), `PATCH /:id` (warna/varian divalidasi `readMasterIds`, field `epc` opsional untuk koreksi label dengan batas 64 karakter), dan `DELETE /:id` yang berlaku untuk semua status helm. `HelmDataTab` memuat `warna`/`varian` sekali lewat `fetchMaster`, menampilkan form tambah helm di atas tabel, baris edit inline (`table__row--editing`) untuk mengubah EPC/warna/varian lewat `updateHelm`, tombol Hapus di setiap baris dengan `ConfirmDialog` (deskripsi menyebut status helm), dan memuat ulang data lewat `reloadCount` setelah setiap operasi berhasil.
- **Verifikasi**: `curl -s -X POST localhost:3000/api/helm -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"epc":"TESTCRUD01","warna_id":3,"varian_id":2}'` → 201; `curl -s -X PATCH localhost:3000/api/helm/<id> -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"epc":"TESTCRUD02","warna_id":4,"varian_id":3}'` → 200 dengan `epc` berubah; `docker compose exec frontend npm run lint && docker compose exec frontend npm run build`.

---

### [K-033] Revision snapshot sebagai kunci muat ulang halaman data

- **Status**: aktif
- **Diverifikasi**: 2026-12-07
- **Topik**: runtime
- **Path**: `backend/lib/rfidStore.js`, `backend/routes/helm.js`, `frontend/src/pages/HelmDataPage.jsx`
- **Isi**: `rfidStore.js` menyimpan `revision` yang naik lewat `bumpRevision()` setiap ada tulisan database: `setLastScan` (satu baris `scan_log`) serta `POST /api/helm`, `PATCH /api/helm/:id`, dan `DELETE /api/helm/:id` di `backend/routes/helm.js`. Nilai itu ikut di setiap snapshot, sehingga `HelmDataPage` dan `OverviewPage` memakai `snapshot.revision` sebagai `refreshKey` untuk memuat ulang tabel helm, resume, `summary`, dan `trend` — termasuk saat perubahan terjadi dari browser lain. Kunci lama `lastScan.time` tidak berubah pada registrasi/edit/hapus manual, jadi halaman tidak ikut diperbarui.
- **Verifikasi**: `curl -s localhost:3000/api/rfid/data -H "Authorization: Bearer $TOKEN" | grep -o '"revision":[0-9]*'`, lalu `curl -s -X POST localhost:3000/api/helm -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"epc":"TESTREV01","warna_id":1,"varian_id":1}'`, ulangi permintaan pertama → `revision` bertambah 1.

---

## 8. Riwayat AGENTS.md

| Tanggal | Operasi | Ringkasan |
| --- | --- | --- |
| 2026-12-01 | ADD | Inisialisasi dokumen: struktur, konvensi, resep tugas, protokol knowledge, K-001…K-013 |
| 2026-12-01 | ADD | K-014: tabel `users` (id, nama, email, password) + model `User` di `backend/models/` |
| 2026-12-01 | ADD | K-015: endpoint CRUD `/api/users` dengan hashing `bcrypt` dan penanganan 503 |
| 2026-12-01 | EDIT | K-014: hapus klaim "belum ada endpoint CRUD" setelah K-015 ditambahkan |
| 2026-12-01 | ADD | K-016: `POST /api/auth/login` (bcrypt.compare + JWT); helper error dipindah ke `backend/lib/errors.js` |
| 2026-12-01 | ADD | K-017: env `JWT_SECRET` / `JWT_EXPIRES_IN` di Compose dan file `.env.example` |
| 2026-12-01 | ADD | K-018: halaman login di `frontend/src/App.jsx` (root `/`) yang memanggil `POST /api/auth/login` |
| 2026-12-01 | ADD | K-019: routing `react-router-dom` + halaman register `/helper` (`POST /api/users`) |
| 2026-12-01 | EDIT | K-018: login dipindah ke `pages/LoginPage.jsx` setelah routing ditambahkan |
| 2026-12-01 | ADD | K-020: dashboard `/dashboard` dengan tab scan & registrasi barang (localStorage, tanpa backend) |
| 2026-12-01 | EDIT | K-018 & K-019: login kini mengalihkan ke `/dashboard` dan route baru terdaftar |
| 2026-12-05 | ADD | K-021: service broker `mqtt` (eclipse-mosquitto 2) di Compose |
| 2026-12-05 | ADD | K-022: monitoring RFID dari `server.js` dipindah ke `/api/rfid` + dashboard SSE |
| 2026-12-05 | ADD | K-023: env `MQTT_URL`, `MQTT_TOPIC_BASE`, `RFID_OFFLINE_TIMEOUT_MS` |
| 2026-12-05 | EDIT | K-020 deprecated (dashboard barang localStorage dihapus); bagian 1–3 ditambah MQTT/RFID |
| 2026-12-05 | ADD | K-024: tabel `warna`, `varian`, `helm`, `scan_log` |
| 2026-12-05 | ADD | K-025: alur `processScan` tiga mode pencatatan helm |
| 2026-12-05 | ADD | K-026: middleware `requireAuth` + token SSE lewat query |
| 2026-12-05 | EDIT | K-015 (users kini perlu login kecuali POST) dan K-022 (guard, `POST /mode`, perbaikan shutdown SSE) |
| 2026-12-07 | ADD | K-027: sistem desain `DESIGN.md` diterapkan ke frontend (token CSS, Google Fonts, app shell sidebar); `DESIGN.md` masuk peta file |
| 2026-12-07 | ADD | K-028: endpoint `GET /api/helm/trend` + menu Ringkasan (`OverviewTab`, `TrendChart`) |
| 2026-12-07 | EDIT | K-027: menu Ringkasan menjadi tab default dashboard; peta file §2 diperbarui |
| 2026-12-07 | EDIT | K-027: sidebar dapat di-collapse menjadi rail 76px (state `navCollapsed` persisten di localStorage) dan konten dashboard selebar viewport |
| 2026-12-07 | ADD | K-029: paket `motion` dipakai untuk transisi halaman/tab, animasi list & dialog/toast, dan angka KPI; preset di `frontend/src/lib/motion.js` |
| 2026-12-07 | EDIT | Peta file §2: `App.jsx` dan `lib/` menyebut transisi halaman serta preset animasi |
| 2026-12-07 | ADD | K-030: halaman pemindaian terpisah per mode (`/pindai/registrasi` single scan, `/pindai/finish-good` & `/pindai/muat` multi scan) + halaman Daftar device |
| 2026-12-07 | EDIT | K-022 & K-025 (`POST /api/rfid/scan` + `sessionScans`), K-027 & K-029 (`AppShell` berbasis route + `RfidProvider`); peta file §1–§2 diperbarui |
| 2026-12-07 | ADD | K-031: endpoint `GET /api/helm/resume` dan tab Resume per varian di halaman data helm |
| 2026-12-07 | EDIT | Peta file §2: komponen data helm menyebut `HelmDataTab` dan `HelmResumeTab` |
| 2026-12-07 | EDIT | K-031: tab Resume per varian ditambah filter nama varian dan status (sisi klien) |
| 2026-12-07 | EDIT | K-031: kolom resume menjadi `Nama produk` (`warna · varian`), agregasi diubah ke kombinasi warna × varian |
| 2026-12-07 | EDIT | K-031: menu `Kolom` untuk menyembunyikan/menampilkan kolom pengukuran di resume |
| 2026-12-07 | EDIT | K-031: pemisah titik pada `Nama produk` dihapus, teks warna dan varian disatukan |
| 2026-12-07 | ADD | K-032: CRUD data helm manual (form tambah + edit inline) dan `PATCH /api/helm/:id` menerima `epc` opsional |
| 2026-12-07 | EDIT | K-032: tombol Hapus tampil di setiap baris dan `DELETE /api/helm/:id` tidak lagi menolak status `finish_good`/`keluar` |
| 2026-12-07 | EDIT | K-022: state per operator (`sessions`), snapshot `seq`/`startedAt`/`revision`/`sessionOwner`/`sessionActive`/`deviceRecordMode`, frame SSE per `userId`, fallback polling 5 detik dan pill Live/Polling |
| 2026-12-07 | EDIT | K-023: env `RFID_DEDUPE_MS` (10000) dan `RFID_DEDUPE_MS_SINGLE` (1000) ditambahkan di kode, `.env.example`, dan Compose |
| 2026-12-07 | EDIT | K-025: jendela dedupe mengikuti mode scan, `lastScan`/`sessionScans` per operator, scan tanpa sesi aktif tidak ditulis |
| 2026-12-07 | EDIT | K-028 & K-031: kunci muat ulang halaman berbasis database memakai `snapshot.revision` |
| 2026-12-07 | ADD | K-033: `revision` naik lewat `bumpRevision()` pada tulisan `scan_log`/`helm` dan dipakai sebagai `refreshKey` |
