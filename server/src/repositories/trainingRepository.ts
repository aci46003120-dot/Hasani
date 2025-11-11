import { pool } from '../config/database.js';
import type { RowDataPacket } from 'mysql2/promise';

export interface DbTrainingEntry {
  id: string;
  title: string;
  content: string;
  category: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export async function listTrainingEntries(filter?: { status?: 'pending' | 'approved' | 'rejected' }) {
  let query = 'SELECT * FROM training_entries';
  const params: unknown[] = [];

  if (filter?.status) {
    query += ' WHERE status = ?';
    params.push(filter.status);
  }

  query += ' ORDER BY created_at DESC';

  const [rows] = await pool.query<RowDataPacket[]>(query, params);
  return rows as DbTrainingEntry[];
}

export async function listTrainingEntriesForUser(userId: string) {
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT * FROM training_entries WHERE created_by = ? ORDER BY created_at DESC',
    [userId],
  );
  return rows as DbTrainingEntry[];
}

export async function createTrainingEntry(entry: {
  id: string;
  title: string;
  content: string;
  category: string | null;
  createdBy: string;
}) {
  await pool.query(
    `INSERT INTO training_entries (id, title, content, category, created_by) VALUES (?, ?, ?, ?, ?)`,
    [entry.id, entry.title, entry.content, entry.category, entry.createdBy],
  );
}

export async function updateTrainingStatus(id: string, status: 'pending' | 'approved' | 'rejected') {
  await pool.query(`UPDATE training_entries SET status = ? WHERE id = ?`, [status, id]);
}

