# Vinansial — Catatan Keuangan Harian

Aplikasi web sederhana bertema putih bersih untuk mencatat pemasukan dan pengeluaran harian.

## Teknologi
- **Frontend**: React.js (Vite) + Tailwind CSS + Lucide Icons
- **Backend**: Node.js + Express
- **Database**: MySQL Server

## Cara Menjalankan

### 1. Setup Database MySQL
Pastikan MySQL Server sudah berjalan, lalu import schema database:
```bash
sudo mysql < backend/schema.sql
```
Jika Anda menggunakan user/password MySQL khusus, sesuaikan kredensial di `backend/.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password_anda
DB_NAME=vinansial_db
```

### 2. Jalankan Backend
```bash
cd backend
npm install
npm run dev
```
Backend berjalan di `http://localhost:5000`.

### 3. Jalankan Frontend
Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```
Frontend berjalan di `http://localhost:5173`.
