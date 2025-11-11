import { pool } from '../config/database.js';
import type { RowDataPacket } from 'mysql2/promise';

export async function storeRefreshToken(data: { id: string; userId: string; token: string; expiresAt: Date }) {
  await pool.query(
    `INSERT INTO refresh_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)`,
    [data.id, data.userId, data.token, data.expiresAt],
  );
}

export async function deleteRefreshToken(token: string) {
  await pool.query(`DELETE FROM refresh_tokens WHERE token = ?`, [token]);
}

export async function deleteRefreshTokensForUser(userId: string) {
  await pool.query(`DELETE FROM refresh_tokens WHERE user_id = ?`, [userId]);
}

export async function findRefreshToken(token: string) {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM refresh_tokens WHERE token = ?`,
    [token],
  );
  return (rows as { id: string; user_id: string; token: string; expires_at: Date }[])[0] ?? null;
}

