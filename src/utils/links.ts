export type MessageEntityPart =
  | { type: 'text'; value: string }
  | { type: 'url'; value: string; href: string }
  | { type: 'mention'; value: string; username: string; href: string }
  | { type: 'hashtag'; value: string; tag: string };

/**
 * Validates and normalizes an external URL so only http: and https: schemes are allowed.
 * Rejects javascript:, data:, vbscript:, file:, and malformed URLs.
 */
export function validateSafeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  if (/^www\./i.test(candidate) || /^t\.me\//i.test(candidate) || /^telegram\.me\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  } else if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    return null;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function extractDisplayHost(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return url;
  }
}

/**
 * Official Telegram @username validation rules:
 * - 5 to 32 characters (empty string permitted when removing username)
 * - Latin letters (a-z, A-Z), digits (0-9), underscores (_)
 * - Must start with a letter
 * - Cannot end with underscore or contain consecutive underscores (__)
 */
export function validateTelegramUsername(raw: string): {
  valid: boolean;
  cleaned: string;
  error?: string;
} {
  const cleaned = raw.trim().replace(/^@+/, '');
  if (cleaned === '') {
    return { valid: true, cleaned: '' };
  }
  if (cleaned.length < 5) {
    return { valid: false, cleaned, error: 'Минимум 5 символов (правила Telegram).' };
  }
  if (cleaned.length > 32) {
    return { valid: false, cleaned, error: 'Максимум 32 символа (правила Telegram).' };
  }
  if (!/^[a-zA-Z]/.test(cleaned)) {
    return { valid: false, cleaned, error: 'Должен начинаться с латинской буквы (a–z).' };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(cleaned)) {
    return { valid: false, cleaned, error: 'Только латинские буквы, цифры и знак _.' };
  }
  if (cleaned.endsWith('_')) {
    return { valid: false, cleaned, error: 'Не может заканчиваться на _.' };
  }
  if (cleaned.includes('__')) {
    return { valid: false, cleaned, error: 'Нельзя использовать два _ подряд.' };
  }
  return { valid: true, cleaned };
}

const ENTITY_REGEX =
  /(https?:\/\/[^\s<>()"']+|(?:www\.|t\.me\/|telegram\.me\/)[^\s<>()"']+|(?<![\w/])@[a-zA-Z][a-zA-Z0-9_]{4,31}|#[a-zA-Zа-яА-ЯёЁ0-9_]{1,40})/g;

/**
 * Splits plain message text into safe renderable entities (URLs, @mentions, #hashtags).
 */
export function parseMessageEntities(text: string): MessageEntityPart[] {
  const parts: MessageEntityPart[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(ENTITY_REGEX)) {
    const rawMatch = match[0];
    const start = match.index ?? 0;

    // Trim trailing punctuation commonly attached to URLs in prose
    let cleaned = rawMatch;
    let trailing = '';
    if (!rawMatch.startsWith('@') && !rawMatch.startsWith('#')) {
      const punctMatch = rawMatch.match(/([.,!?;:)\]]+)$/);
      if (punctMatch) {
        trailing = punctMatch[1];
        cleaned = rawMatch.slice(0, -trailing.length);
      }
    }

    if (start > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, start) });
    }

    if (cleaned.startsWith('@')) {
      const username = cleaned.slice(1);
      parts.push({
        type: 'mention',
        value: cleaned,
        username,
        href: `https://t.me/${username}`,
      });
    } else if (cleaned.startsWith('#')) {
      parts.push({
        type: 'hashtag',
        value: cleaned,
        tag: cleaned,
      });
    } else {
      const safeHref = validateSafeHttpUrl(cleaned);
      if (safeHref) {
        parts.push({ type: 'url', value: cleaned, href: safeHref });
      } else {
        parts.push({ type: 'text', value: cleaned });
      }
    }

    if (trailing) {
      parts.push({ type: 'text', value: trailing });
    }

    lastIndex = start + rawMatch.length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return parts;
}
