import { PartOfSpeech, WordEntry } from '../types';

const API_BASE = 'http://localhost:4000/api';

interface ApiWord {
  id: string;
  hassaniya: string;
  arabic: string;
  part_of_speech: string;
  notes?: string | null;
  date_added: string;
}

interface ApiError {
  message?: string;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'user';
  };
}

function getErrorMessage(data: any, fallback: string) {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (typeof data.message === 'string') return data.message;
  return fallback;
}

async function parseJsonSafe<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function loginAdmin(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const data = await parseJsonSafe<ApiError>(response);
    throw new Error(getErrorMessage(data, 'فشل تسجيل الدخول. يرجى التحقق من البيانات.'));
  }

  return response.json();
}

export async function logoutAdmin(refreshToken: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
  } catch {
    // تجاهل أخطاء الخروج.
  }
}

export async function fetchWords(): Promise<WordEntry[]> {
  const response = await fetch(`${API_BASE}/words`);
  if (!response.ok) {
    const data = await parseJsonSafe<ApiError>(response);
    throw new Error(getErrorMessage(data, 'تعذر تحميل الكلمات من الخادم.'));
  }
  const rows = (await response.json()) as ApiWord[];
  const validParts = new Set(Object.values(PartOfSpeech));

  return rows.map((row) => ({
    id: row.id,
    hassaniya: row.hassaniya,
    arabic: row.arabic,
    partOfSpeech: validParts.has(row.part_of_speech as PartOfSpeech)
      ? (row.part_of_speech as PartOfSpeech)
      : PartOfSpeech.Unspecified,
    notes: row.notes ?? '',
    dateAdded: new Date(row.date_added).toISOString(),
  }));
}

export async function createWord(
  word: { hassaniya: string; arabic: string; partOfSpeech: PartOfSpeech; notes?: string },
  accessToken: string,
): Promise<string> {
  const response = await fetch(`${API_BASE}/words`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      hassaniya: word.hassaniya,
      arabic: word.arabic,
      partOfSpeech: word.partOfSpeech,
      notes: word.notes ?? '',
    }),
  });

  if (!response.ok) {
    const data = await parseJsonSafe<ApiError>(response);
    throw new Error(getErrorMessage(data, 'تعذر حفظ الكلمة في قاعدة البيانات.'));
  }

  const result = await response.json();
  return result.id as string;
}

