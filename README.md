# Express + React Starter

Starter aplikasi full-stack JavaScript dengan Express sebagai backend dan React + Vite sebagai frontend.

## Persyaratan

- Docker + Docker Compose (disarankan)
- Node.js 20.19+ atau 22.12+ dan npm (hanya untuk menjalankan tanpa Docker)

## Menjalankan dengan Docker (disarankan)

```bash
cp .env.example .env
docker compose up --build
```

Perintah tersebut menyalakan empat service:

| Service | Isi | URL di host |
| --- | --- | --- |
| `frontend` | Node 22 + Vite dev server | http://localhost:5173 |
| `backend` | Node 22 + Express | http://localhost:3000 |
| `mqtt` | eclipse-mosquitto 2 (broker MQTT) | `localhost:1883` (atur lewat `MQTT_FORWARD_PORT`) |
| `db` | MariaDB 11.4 | `localhost:3309` (atur lewat `MARIADB_FORWARD_PORT`) |

Source code di-mount ke container sehingga perubahan file langsung memicu reload (`node --watch` di backend, polling watcher di Vite). Migrasi database otomatis dijalankan setiap kali service `backend` start.

Perintah harian:

```bash
docker compose logs -f backend   # lihat log
docker compose exec backend npm run db:status
docker compose exec db mariadb -uapp -psecret app   # masuk ke MariaDB
docker compose down              # hentikan container
docker compose down -v           # hentikan + hapus data database
```

Port default `3309` dipilih karena `3306`/`3307`/`3308` sering sudah dipakai MariaDB lokal atau project lain. Ubah lewat variabel di file `.env` bila perlu.

## Menjalankan tanpa Docker

Siapkan MariaDB yang bisa diakses dari host, sesuaikan `backend/.env` (lihat `backend/.env.example`), lalu buka dua terminal.

Terminal pertama:

```bash
cd backend
cp .env.example .env
npm install
npm run db:migrate
npm run dev
```

Terminal kedua:

```bash
cd frontend
npm install
npm run dev
```

Buka URL yang ditampilkan Vite (biasanya `http://localhost:5173`). Frontend memakai proxy Vite untuk meneruskan request `/api` ke backend di `http://localhost:3000`.

## Endpoint

- `GET /api/health` — status backend
- `GET /api/health/database` — status koneksi Sequelize ke MariaDB
- `GET /api/hello` — contoh response JSON
- `POST /api/auth/login` — login dan penerbitan JWT
- `/api/users` — CRUD user (nama, email, password); `POST` publik untuk halaman daftar `/helper`, sisanya wajib login
- `GET /api/rfid/data` — snapshot monitoring RFID terbaru
- `GET /api/rfid/events?token=<jwt>` — stream SSE snapshot RFID (dipakai dashboard)
- `POST /api/rfid/control` — kirim perintah scan `{ "mode": "single" | "multi" | "idle" }`
- `POST /api/rfid/scan` — satu klik dari halaman pemindaian: set mode pencatatan sekaligus kirim perintah `{ "mode": "registrasi" | "finish_good" | "muat", "action": "single" | "multi" | "idle" }`
- `POST /api/rfid/mode` — pilih mode pencatatan `{ "mode": "registrasi" | "finish_good" | "muat" | null }`
- `POST /api/rfid/reset` — bersihkan statistik pembacaan RFID
- `/api/helm` — `GET` daftar (filter `status`, cari `q`), `GET /summary`, `POST` registrasi `{ epc, warna_id, varian_id }`, `PATCH /:id`, `DELETE /:id` (hanya status terdaftar)
- `/api/warna`, `/api/varian` — CRUD master (`{ nama }`)
- `GET /api/scan-log` — log hasil pemindaian (filter `mode`, `hasil`, `limit`)

Semua endpoint di atas kecuali health, hello, login, dan `POST /api/users` wajib mengirim `Authorization: Bearer <token>` dari login; tanpa token dijawab 401.

Ubah `PORT` di `backend/.env` untuk memakai port backend yang berbeda.

## Monitoring RFID via MQTT

ESP32 mengirim data ke broker `mqtt` di port `1883` (host), lalu backend berlangganan topik berikut:

| Topik | Arah | Isi |
| --- | --- | --- |
| `rsv/rfid/<device>/telemetry` | perangkat ke broker | JSON pembacaan: `rfid`, `rssi`, `pc`, `counter`, `scan`, `cmdSeq`, opsional `ip` |
| `rsv/rfid/<device>/status` | perangkat ke broker | `online` / `offline` (last will) |
| `rsv/rfid/<device>/cmd` | backend ke perangkat | `{ mode, single, seq }`, retained QoS 1 |

Konfigurasi broker ada di `mqtt/mosquitto.conf` (anonim, tanpa persistence). Backend terhubung lewat env `MQTT_URL` (`mqtt://mqtt:1883` di Compose, `mqtt://127.0.0.1:1883` tanpa Docker) dan `MQTT_TOPIC_BASE` (default `rsv/rfid`). Pembacaan EPC yang sama dianggap duplikat selama `RFID_DEDUPE_MS` (default `10000` milidetik, dipakai multi scan) atau `RFID_DEDUPE_MS_SINGLE` (default `1000` milidetik, dipakai single scan) sejak pembacaan terakhir tag itu.

Statistik tag unik, riwayat pembacaan, dan status kontrol scan disimpan di memori proses backend, sehingga hilang saat backend restart. IP perangkat diambil dari field `ip` pada payload telemetry; bila perangkat tidak mengirimkannya halaman **Daftar device** menampilkan `-`. Hasil pencatatan pada sesi berjalan (`sessionScans`, maksimal 50) ikut dikirim lewat snapshot agar halaman pemindaian bisa menampilkannya. Mode pencatatan dan hasil sesi disimpan per operator (klaim `sub` JWT), jadi dua browser tidak saling menghapus riwayat. Snapshot membawa `seq` dan `startedAt` supaya frame lama tidak menimpa frame baru, serta `revision` yang naik setiap ada tulisan `scan_log`/`helm` sehingga halaman Data helm dan Ringkasan ikut memuat ulang. Bila stream SSE terputus, frontend mengambil snapshot lewat HTTP tiap 5 detik dan topbar menampilkan pill `Polling`.

## Pencatatan helm

Satu reader dipakai bergantian. Setiap mode punya halaman sendiri di sidebar:

| Halaman | Mode | Tipe scan |
| --- | --- | --- |
| **Registrasi** (`/pindai/registrasi`) | `registrasi` | single scan — satu klik, satu tag |
| **Finish good** (`/pindai/finish-good`) | `finish_good` | multi scan — satu klik mulai, satu klik berhenti |
| **Muat** (`/pindai/muat`) | `muat` | multi scan — satu klik mulai, satu klik berhenti |

Halaman pemindaian hanya menampilkan tombol pindai dan hasil pencatatan (EPC, warna/varian, status, keterangan, waktu). Statistik perangkat (total RFID read, tag unik, EPC duplikat, IP ESP32, broker) dan kontrol manual scan ada di halaman **Daftar device** (`/device`).

Aturan proses per mode:

| Mode | Tag belum terdaftar | `terdaftar` | `finish_good` | `keluar` |
| --- | --- | --- | --- | --- |
| Registrasi | diterima → form warna & varian | ditolak | ditolak | ditolak |
| Finish good | ditolak | → `finish_good` + waktu | diabaikan | ditolak |
| Muat | ditolak | ditolak | → `keluar` + waktu | diabaikan |

Setiap hasil (diterima/ditolak/diabaikan) dicatat di tabel `scan_log`. Perubahan status memakai update bersyarat sehingga satu helm hanya tercatat sekali. Tanpa mode aktif, tag yang terbaca tidak diproses. Mode disimpan di memori backend dan kembali kosong saat backend restart. Isi master warna dan varian di halaman **Master data** sebelum registrasi.

## Database dan migrasi

ORM memakai **Sequelize** (dialect `mariadb`, driver `mariadb`) dan migrasi dijalankan oleh **Umzug**.

| Path | Fungsi |
| --- | --- |
| `backend/config/database.js` | instance Sequelize + retry koneksi saat start |
| `backend/database/migrations/` | file migrasi (blueprint tabel dan relasi) |
| `backend/models/` | definisi model Sequelize beserta asosiasinya |
| `backend/scripts/migrate.js` | runner migrasi (`up`, `down`, `status`) |

Jalankan dari folder `backend/`, atau lewat `docker compose exec backend ...` dari root:

```bash
npm run db:migrate    # eksekusi semua migrasi yang belum jalan
npm run db:rollback   # batalkan satu batch terakhir
npm run db:status     # daftar migrasi yang sudah/belum dijalankan
```

Riwayat migrasi disimpan di tabel `sequelize_meta`.

### Membuat migrasi baru

Buat file di `backend/database/migrations/` dengan prefix timestamp agar urutannya pasti, misalnya `20260101000000-create-users.js`:

```js
import { DataTypes } from 'sequelize'

export async function up({ context: queryInterface }) {
  await queryInterface.createTable('users', {
    id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true, allowNull: false },
    name: { type: DataTypes.STRING(120), allowNull: false },
    email: { type: DataTypes.STRING(180), allowNull: false, unique: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  })
}

export async function down({ context: queryInterface }) {
  await queryInterface.dropTable('users')
}
```

Foreign key didefinisikan di blueprint tabel, contoh kolom relasi satu-ke-banyak:

```js
user_id: {
  type: DataTypes.BIGINT.UNSIGNED,
  allowNull: false,
  references: { model: 'users', key: 'id' },
  onUpdate: 'CASCADE',
  onDelete: 'CASCADE',
},
```

Relasi di level model didefinisikan lewat asosiasi di `backend/models/`, misalnya `User.hasMany(Post)` dan `Post.belongsTo(User)`. Perubahan skema selalu lewat migrasi — jangan pakai `sequelize.sync()`.

## Untuk AI agent

Instruksi kerja agent, konvensi wajib, resep tugas, dan knowledge base proyek ada di [AGENTS.md](AGENTS.md). Baca file tersebut sebelum mengubah kode, dan ikuti protokol di bagian 6 saat menambah, mengubah, atau menghapus knowledge.
