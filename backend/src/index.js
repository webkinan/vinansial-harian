import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import transactionsRouter from './routes/transactions.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/transactions', transactionsRouter);


const DB_ERROR_MESSAGES = {
  ECONNREFUSED: 'Tidak dapat terhubung ke MySQL Server. Pastikan service MySQL berjalan.',
  ER_ACCESS_DENIED_ERROR: 'Akses MySQL ditolak. Periksa DB_USER dan DB_PASSWORD di backend/.env.',
  ER_ACCESS_DENIED_NO_PASSWORD_ERROR: 'Akses MySQL ditolak. Periksa DB_USER dan DB_PASSWORD di backend/.env.',
  ER_BAD_DB_ERROR: 'Database belum dibuat. Import schema terlebih dahulu (backend/schema.sql).',
  ER_NO_SUCH_TABLE: 'Tabel transactions belum ada. Import schema terlebih dahulu (backend/schema.sql).',
};

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  const message = DB_ERROR_MESSAGES[err?.code] || 'Terjadi kesalahan pada server.';
  res.status(500).json({ message });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
