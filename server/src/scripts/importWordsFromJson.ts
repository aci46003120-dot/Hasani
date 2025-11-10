import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuid } from 'uuid';
import { runMigrations, pool } from '../config/database.js';
import { env } from '../config/env.js';

async function main() {
  await runMigrations();

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const jsonPath = path.resolve(__dirname, '../../../data/hassaniya_data_export.json');

  const fileExists = await fs
    .access(jsonPath)
    .then(() => true)
    .catch(() => false);

  if (!fileExists) {
    throw new Error(`الملف غير موجود: ${jsonPath}`);
  }

  const raw = await fs.readFile(jsonPath, 'utf8');
  const parsed = JSON.parse(raw) as {
    database?: Array<{
      id?: string;
      hassaniya: string;
      arabic: string;
      partOfSpeech?: string;
      dateAdded?: string;
      notes?: string;
    }>;
  };

  const records = parsed.database ?? [];
  if (records.length === 0) {
    console.log('لا توجد كلمات لاستيرادها.');
    return;
  }

  const validParts = new Set(['اسم', 'فعل', 'صفة', 'ظرف', 'حرف جر', 'غير محدد']);
  let inserted = 0;
  let updated = 0;

  for (const word of records) {
    const part = validParts.has(word.partOfSpeech ?? '') ? word.partOfSpeech : 'غير محدد';
    const id = word.id ?? uuid();
    const date = word.dateAdded ? new Date(word.dateAdded) : new Date();
    const notes = word.notes ?? null;

    const [result] = await pool.query<any>(
      `INSERT INTO words (id, hassaniya, arabic, part_of_speech, notes, date_added)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         arabic = VALUES(arabic),
         part_of_speech = VALUES(part_of_speech),
         notes = VALUES(notes),
         date_added = VALUES(date_added)`,
      [
        id,
        word.hassaniya,
        word.arabic,
        part,
        notes,
        date.toISOString().slice(0, 19).replace('T', ' '),
      ],
    );

    if (result.affectedRows === 1) {
      inserted += 1;
    } else if (result.affectedRows === 2) {
      updated += 1;
    }
  }

  console.log(`✅ تم استيراد الكلمات بنجاح. أُضيفت ${inserted} كلمة، وتحديث ${updated} كلمات.`);
}

main()
  .then(() => {
    console.log(`قاعدة البيانات: ${env.mysql.database}`);
    process.exit(0);
  })
  .catch((error) => {
    console.error('فشل الاستيراد:', error);
    process.exit(1);
  });

