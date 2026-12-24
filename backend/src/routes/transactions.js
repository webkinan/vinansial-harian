import { Router } from 'express';
import pool from '../db.js';

const router = Router();

const VALID_TYPES = new Set(['income', 'expense']);

/**
 * Validate and normalize transaction payload.
 * Returns { data } on success or { error } on validation failure.
 */
function validateTransactionPayload(body) {
  const { type, amount, category, description = '', transaction_date } = body ?? {};

  if (!VALID_TYPES.has(type)) {
    return { error: 'Tipe transaksi harus "income" atau "expense".' };
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    return { error: 'Nominal harus berupa angka lebih dari 0.' };
  }

  const trimmedCategory = String(category ?? '').trim();
  if (!trimmedCategory || trimmedCategory.length > 100) {
    return { error: 'Kategori wajib diisi (maksimal 100 karakter).' };
  }

  const trimmedDescription = String(description ?? '').trim();
  if (trimmedDescription.length > 255) {
    return { error: 'Catatan maksimal 255 karakter.' };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(transaction_date ?? ''))) {
    return { error: 'Format tanggal tidak valid (gunakan YYYY-MM-DD).' };
  }

  return {
    data: {
      type,
      amount: numericAmount,
      category: trimmedCategory,
      description: trimmedDescription,
      transaction_date,
    },
  };
}

/**
 * Build SQL WHERE clause and parameters from query filters.
 */
function buildFilterClause(query) {
  const conditions = [];
  const params = [];

  if (query.type && VALID_TYPES.has(query.type)) {
    conditions.push('type = ?');
    params.push(query.type);
  }

  if (query.month && /^\d{4}-\d{2}$/.test(query.month)) {
    conditions.push("DATE_FORMAT(transaction_date, '%Y-%m') = ?");
    params.push(query.month);
  }

  if (query.search && String(query.search).trim()) {
    const keyword = `%${String(query.search).trim()}%`;
    conditions.push('(category LIKE ? OR description LIKE ?)');
    params.push(keyword, keyword);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

// GET /api/transactions?type=income|expense&month=YYYY-MM&search=...
router.get('/', async (req, res, next) => {
  try {
    const { whereClause, params } = buildFilterClause(req.query);

    const [rows] = await pool.query(
      `SELECT id, type, CAST(amount AS DOUBLE) AS amount, category, description, transaction_date, created_at, updated_at
       FROM transactions
       ${whereClause}
       ORDER BY transaction_date DESC, id DESC`,
      params
    );

    const [summaryRows] = await pool.query(
      `SELECT
         COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
         COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expense
       FROM transactions
       ${whereClause}`,
      params
    );

    const totalIncome = Number(summaryRows[0]?.total_income ?? 0);
    const totalExpense = Number(summaryRows[0]?.total_expense ?? 0);

    res.json({
      transactions: rows,
      summary: {
        total_income: totalIncome,
        total_expense: totalExpense,
        balance: totalIncome - totalExpense,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/transactions
router.post('/', async (req, res, next) => {
  try {
    const { data, error } = validateTransactionPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const [result] = await pool.execute(
      `INSERT INTO transactions (type, amount, category, description, transaction_date)
       VALUES (?, ?, ?, ?, ?)`,
      [data.type, data.amount, data.category, data.description, data.transaction_date]
    );

    const [rows] = await pool.query(
      `SELECT id, type, CAST(amount AS DOUBLE) AS amount, category, description, transaction_date, created_at, updated_at
       FROM transactions
       WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json({ transaction: rows[0] });
  } catch (err) {
    next(err);
  }
});

// PUT /api/transactions/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID transaksi tidak valid.' });
    }

    const { data, error } = validateTransactionPayload(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const [result] = await pool.execute(
      `UPDATE transactions
       SET type = ?, amount = ?, category = ?, description = ?, transaction_date = ?
       WHERE id = ?`,
      [data.type, data.amount, data.category, data.description, data.transaction_date, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan.' });
    }

    const [rows] = await pool.query(
      `SELECT id, type, CAST(amount AS DOUBLE) AS amount, category, description, transaction_date, created_at, updated_at
       FROM transactions
       WHERE id = ?`,
      [id]
    );

    res.json({ transaction: rows[0] });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'ID transaksi tidak valid.' });
    }

    const [result] = await pool.execute('DELETE FROM transactions WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Transaksi tidak ditemukan.' });
    }

    res.json({ message: 'Transaksi berhasil dihapus.' });
  } catch (err) {
    next(err);
  }
});

export default router;
