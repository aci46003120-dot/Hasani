import { v4 as uuid } from 'uuid';
import { createWord, deleteWord, listWords, updateWord } from '../repositories/wordRepository.js';

const VALID_PARTS = [
  'اسم',
  'فعل',
  'صفة',
  'ظرف',
  'حرف جر',
  'غير محدد',
];
const partOfSpeechSet = new Set<string>(VALID_PARTS);

export async function getWords() {
  return listWords();
}

export async function addWord(data: {
  hassaniya: string;
  arabic: string;
  partOfSpeech: string;
  notes?: string | null;
}) {
  const id = uuid();
  const validPart = partOfSpeechSet.has(data.partOfSpeech) ? data.partOfSpeech : 'غير محدد';

  await createWord({
    id,
    hassaniya: data.hassaniya,
    arabic: data.arabic,
    partOfSpeech: validPart,
    notes: data.notes ?? null,
    dateAdded: new Date(),
  });

  return id;
}

export async function editWord(id: string, data: {
  hassaniya: string;
  arabic: string;
  partOfSpeech: string;
  notes?: string | null;
}) {
  const validPart = partOfSpeechSet.has(data.partOfSpeech) ? data.partOfSpeech : 'غير محدد';
  await updateWord({
    id,
    hassaniya: data.hassaniya,
    arabic: data.arabic,
    partOfSpeech: validPart,
    notes: data.notes ?? null,
  });
}

export async function removeWord(id: string) {
  await deleteWord(id);
}

