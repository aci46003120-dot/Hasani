import { pool } from '../config/database.js';
import type { RowDataPacket } from 'mysql2/promise';

export interface DbUser {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: 'admin' | 'user';
  created_at: Date;
  updated_at: Date;
}

export async function findUserByEmail(email: string) {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM users WHERE email = ?', [email]);
  return (rows as DbUser[])[0] ?? null;
}

export async function findUserById(id: string) {
  const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM users WHERE id = ?', [id]);
  return (rows as DbUser[])[0] ?? null;
}

export async function listUsers() {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT id, name, email, role, created_at, updated_at FROM users ORDER BY created_at DESC',
  );
  return rows as Array<Omit<DbUser, 'password_hash'>>;
}

export async function createUser(data: { id: string; name: string; email: string; passwordHash: string; role: 'admin' | 'user' }) {
  await pool.query(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
    [data.id, data.name, data.email, data.passwordHash, data.role],
  );
}

export async function updateUserRole(id: string, role: 'admin' | 'user') {
  await pool.query(`UPDATE users SET role = ? WHERE id = ?`, [role, id]);
}

