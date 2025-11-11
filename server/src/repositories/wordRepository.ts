import { pool } from '../config/database.js';
import type { RowDataPacket } from 'mysql2/promise';

export interface DbWord {
  id: string;
  hassaniya: string;
  arabic: string;
  part_of_speech: string;
  notes: string | null;
  date_added: Date;
}

export async function listWords() {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, hassaniya, arabic, part_of_speech, notes, date_added
     FROM words
     ORDER BY hassaniya COLLATE utf8mb4_unicode_ci`,
  );
  return rows as DbWord[];
}

export async function createWord(word: {
  id: string;
  hassaniya: string;
  arabic: string;
  partOfSpeech: string;
  notes: string | null;
  dateAdded: Date;
}) {
  await pool.query(
    `INSERT INTO words (id, hassaniya, arabic, part_of_speech, notes, date_added)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [word.id, word.hassaniya, word.arabic, word.partOfSpeech, word.notes, word.dateAdded],
  );
}

export async function updateWord(word: {
  id: string;
  hassaniya: string;
  arabic: string;
  partOfSpeech: string;
  notes: string | null;
}) {
  await pool.query(
    `UPDATE words
     SET hassaniya = ?, arabic = ?, part_of_speech = ?, notes = ?
     WHERE id = ?`,
    [word.hassaniya, word.arabic, word.partOfSpeech, word.notes, word.id],
  );
}

export async function deleteWord(id: string) {
  await pool.query(`DELETE FROM words WHERE id = ?`, [id]);
}


