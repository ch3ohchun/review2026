import type { ReviewData } from '../types';

const STORAGE_KEY = 'review2026_little_prince_v1';
const MAX_AUTHOR_LEN = 40;
const MAX_SUBTITLE_LEN = 60;
const MAX_ANSWER_LEN = 200;
const MAX_IMPORT_BYTES = 512 * 1024; // 512 KB limit for safety

function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  // Strip ASCII control chars except basic whitespace, trim ends
  const cleaned = input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFFFC]/g, '');
  return cleaned.slice(0, maxLen);
}

export function createDefaultReviewData(): ReviewData {
  return {
    version: 1,
    year: 2026,
    authorName: '',
    subtitle: '四十顆星球的年度航行',
    answers: {},
    updatedAt: new Date().toISOString(),
  };
}

export function validateReviewData(raw: unknown): ReviewData | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  const obj = raw as Record<string, unknown>;
  const answers: Record<number, string> = {};

  if (obj.answers && typeof obj.answers === 'object' && !Array.isArray(obj.answers)) {
    const rawAnswers = obj.answers as Record<string, unknown>;
    for (let id = 1; id <= 40; id++) {
      const val = rawAnswers[String(id)];
      if (typeof val === 'string') {
        const clean = sanitizeText(val, MAX_ANSWER_LEN);
        if (clean.length > 0) {
          answers[id] = clean;
        }
      }
    }
  }

  return {
    version: 1,
    year: 2026,
    authorName: sanitizeText(obj.authorName, MAX_AUTHOR_LEN),
    subtitle: sanitizeText(obj.subtitle, MAX_SUBTITLE_LEN) || '四十顆星球的年度航行',
    answers,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

export function loadReviewData(): ReviewData {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return createDefaultReviewData();
    const parsed: unknown = JSON.parse(stored);
    return validateReviewData(parsed) ?? createDefaultReviewData();
  } catch {
    return createDefaultReviewData();
  }
}

export function saveReviewData(data: ReviewData): void {
  try {
    const payload: ReviewData = {
      ...data,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearReviewData(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function exportReviewJson(data: ReviewData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `review2026-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function importReviewJson(file: File): Promise<ReviewData> {
  if (file.size > MAX_IMPORT_BYTES) {
    throw new Error('檔案過大，請匯入小於 512KB 的 Review 2026 JSON 備份檔。');
  }
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('無法解析 JSON 檔案，請確認格式正確。');
  }
  const validated = validateReviewData(parsed);
  if (!validated) {
    throw new Error('檔案內容不符合 Review 2026 格式。');
  }
  return validated;
}
