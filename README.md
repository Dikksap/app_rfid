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

Perintah tersebut menyalakan tiga service:

| Service | Isi | URL di host |
| --- | --- | --- |
| `frontend` | Node 22 + Vite dev server | http://localhost:5173 |
| `backend` | Node 22 + Express | http://localhost:3000 |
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

Ubah `PORT` di `backend/.env` untuk memakai port backend yang berbeda.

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
