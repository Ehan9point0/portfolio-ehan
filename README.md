# Portfolio Ehan – Web Portfolio Fullstack

Portfolio web fullstack dengan **HTML5, CSS3, Vanilla JavaScript** di frontend dan **Node.js, Express.js, MySQL** di backend. Visitor bisa melihat project dan memberi komentar; admin bisa login dan mengelola project serta komentar (CRUD).

---

## 📌 Tech Stack

| Layer    | Teknologi                    |
|----------|-------------------------------|
| Frontend | HTML5, CSS3 (responsive), Vanilla JS |
| Backend  | Node.js, Express.js           |
| Database | MySQL                         |
| Auth     | JWT + bcrypt                  |
| Validasi | express-validator             |
| Upload   | Multer (batas ukuran & tipe file) |

---

## 🗂 Struktur Folder

```
Portfolio_Ehan/
├── frontend/
│   ├── assets/
│   ├── css/
│   │   ├── style.css      # Halaman publik
│   │   └── admin.css      # Halaman admin
│   ├── js/
│   │   ├── main.js        # Landing, project grid, komentar
│   │   └── admin.js       # Login, CRUD project, CRUD komentar
│   ├── index.html         # Landing page portfolio
│   └── admin.html         # Login + dashboard admin
├── backend/
│   ├── config/
│   │   └── db.js          # Koneksi MySQL (pool)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   └── commentController.js
│   ├── database/
│   │   ├── schema.sql     # DDL tabel admin, projects, comments
│   │   └── seed.js       # Seed admin default (password: admin123)
│   ├── middleware/
│   │   ├── auth.js        # JWT verification
│   │   ├── upload.js      # Multer config (ukuran & tipe file)
│   │   └── validate.js    # express-validator result
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   └── commentRoutes.js
│   ├── uploads/           # File upload (gambar/video/audio)
│   ├── .env.example
│   ├── package.json
│   └── app.js             # Entry point Express
└── README.md
```

---

## 🗄 Database (MySQL)

### Contoh query SQL – buat database dan tabel

Jalankan isi file `backend/database/schema.sql` di MySQL (phpMyAdmin, MySQL Workbench, atau CLI):

```sql
CREATE DATABASE IF NOT EXISTS portfolio_ehan;
USE portfolio_ehan;

CREATE TABLE admin (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  media_type ENUM('image', 'video', 'audio') NOT NULL DEFAULT 'image',
  media_path VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  project_id INT NOT NULL,
  visitor_name VARCHAR(100) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  INDEX idx_project_id (project_id)
);
```

- **Relasi:** `comments.project_id` → `projects.id` (CASCADE delete).
- **Primary key:** `id` di setiap tabel.
- Setelah schema jalan, jalankan seed admin: `node backend/database/seed.js` (dari folder project, dengan `.env` sudah diset).

---

## 🔌 Contoh API Endpoint

| Method | Endpoint | Deskripsi | Auth |
|--------|----------|-----------|------|
| POST   | `/api/auth/login` | Login admin, dapat JWT | - |
| GET    | `/api/projects` | Daftar semua project | - |
| GET    | `/api/projects/:id` | Detail satu project | - |
| POST   | `/api/projects` | Tambah project (upload file) | JWT |
| PUT    | `/api/projects/:id` | Update project | JWT |
| DELETE | `/api/projects/:id` | Hapus project | JWT |
| GET    | `/api/comments/project/:projectId` | Komentar per project | - |
| POST   | `/api/comments` | Tambah komentar (visitor) | - |
| GET    | `/api/comments/admin/all` | Semua komentar (admin) | JWT |
| DELETE | `/api/comments/:id` | Hapus komentar | JWT |

**Contoh request:**

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Response: {"success":true,"token":"eyJ...","username":"admin"}

# Ambil daftar project (public)
curl http://localhost:3000/api/projects

# Tambah komentar (public)
curl -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -d '{"project_id":1,"visitor_name":"Budi","content":"Keren banget!"}'

# Hapus project (admin)
curl -X DELETE http://localhost:3000/api/projects/1 \
  -H "Authorization: Bearer <token>"
```

---

## 🚀 Cara Menjalankan Project (Step-by-Step)

### 1. Persiapan

- **Node.js** (misal v18+) dan **MySQL** (misal 8.0) sudah terpasang.
- Clone atau copy project ke satu folder (misal `Portfolio_Ehan`).

### 2. Database

1. Buka MySQL, jalankan isi `backend/database/schema.sql` (create database + tables).
2. Buat file `backend/.env` (copy dari `backend/.env.example`), sesuaikan kredensial:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=portfolio_ehan
DB_PORT=3306
JWT_SECRET=ubah-ini-jadi-string-rahasia-panjang
JWT_EXPIRES_IN=24h
PORT=3000
MAX_FILE_SIZE=10485760
```

3. Seed admin default (username: `admin`, password: `admin123`):

```bash
cd backend
node database/seed.js
```

### 3. Backend

```bash
cd backend
npm install
npm start
```

Server berjalan di **http://localhost:3000**.

### 4. Frontend

Frontend dilayani oleh Express dari folder `frontend/`. Jadi cukup buka browser:

- **Portfolio (publik):** http://localhost:3000 atau http://localhost:3000/index.html  
- **Admin:** http://localhost:3000/admin.html  

Login admin: **username** `admin`, **password** `admin123`.

---

## 🎯 Fitur Utama

### Halaman publik (visitor)

- Landing page dengan daftar project (grid/card).
- Setiap project: gambar/video/audio, judul, deskripsi.
- Visitor bisa mengirim komentar (nama + isi); tampil nama, isi, waktu.

### Halaman admin

- Login dengan username & password (password di-hash bcrypt, session pakai JWT).
- Hanya bisa akses dashboard setelah login.
- **CRUD Project:** tambah, edit, hapus; upload gambar/video/audio; input deskripsi.
- **CRUD Komentar:** lihat semua komentar, hapus komentar tidak pantas.
- Dashboard sederhana dengan tab Projects dan Komentar.

---

## 🔐 Keamanan

- **Validasi input:** express-validator di backend; frontend pakai `required`, `maxlength`, dll.
- **Proteksi route admin:** middleware `auth.js` cek JWT di header `Authorization: Bearer <token>`.
- **Upload file:** batas ukuran (default 10MB) dan filter ekstensi (image/video/audio) di Multer.
- **SQL injection:** semua query pakai prepared statements (`?` placeholder) lewat `mysql2`.

---

## 📝 Penjelasan Singkat Per Bagian

- **`config/db.js`** – Pool koneksi MySQL agar siap dipakai di controller.
- **`middleware/auth.js`** – Verifikasi JWT; jika valid, `req.user` di-set dan request diteruskan.
- **`middleware/upload.js`** – Konfigurasi Multer: simpan ke `uploads/`, batas ukuran, filter tipe file.
- **`middleware/validate.js`** – Baca hasil `express-validator`; jika ada error, response 400 dengan daftar error.
- **`controllers/authController.js`** – Cek username/password ke DB, bandingkan dengan bcrypt, kirim JWT.
- **`controllers/projectController.js`** – CRUD project + baca/hapus file dari disk saat update/delete.
- **`controllers/commentController.js`** – Komentar per project (public), tambah komentar (public), list semua & hapus (admin).
- **`frontend/js/main.js`** – Fetch project, render card, fetch komentar per project, submit form komentar.
- **`frontend/js/admin.js`** – Login simpan token ke `localStorage`, fetch projects/comments dengan header Authorization, form tambah/edit project (FormData + file), hapus project dan hapus komentar.

Jika ada yang ingin diubah (misalnya menambah field di database atau endpoint baru), bisa dilanjutkan dari struktur ini.
