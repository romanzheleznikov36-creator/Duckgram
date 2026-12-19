import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response, type NextFunction } from 'express';
import { Api, TelegramClient, sessions, password as tgPassword } from 'telegram';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getTelegramCredentials(): { apiId: number; apiHash: string } | null {
  const rawId = process.env.TELEGRAM_API_ID?.trim();
  const rawHash = process.env.TELEGRAM_API_HASH?.trim();
  if (!rawId || !rawHash) return null;
  const apiId = Number.parseInt(rawId, 10);
  if (!Number.isFinite(apiId) || apiId <= 0 || rawHash.length < 10) return null;
  return { apiId, apiHash: rawHash };
}

interface ManagedSession {
  token: string;
  client: TelegramClient;
  authenticated: boolean;
  phoneNumber?: string;
  phoneCodeHash?: string;
  createdAt: number;
  lastActiveAt: number;
}

const sessionStore = new Map<string, ManagedSession>();
const authAttempts = new Map<string, { count: number; resetAt: number }>();

const PENDING_TTL_MS = 15 * 60 * 1000;
const AUTH_IDLE_TTL_MS = 4 * 60 * 60 * 1000;

setInterval(() => {
  const now = Date.now();
  for (const [token, sess] of sessionStore.entries()) {
    const ttl = sess.authenticated ? AUTH_IDLE_TTL_MS : PENDING_TTL_MS;
    if (now - sess.lastActiveAt > ttl) {
      sess.client.disconnect().catch(() => {});
      sessionStore.delete(token);
    }
  }
  for (const [ip, rec] of authAttempts.entries()) {
    if (now > rec.resetAt) authAttempts.delete(ip);
  }
}, 5 * 60 * 1000).unref();

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token || token.length < 20 || token.length > 128) return null;
  return token;
}

function getSessionFromReq(req: Request): ManagedSession | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const sess = sessionStore.get(token);
  if (!sess) return null;
  sess.lastActiveAt = Date.now();
  return sess;
}

function requireAuthSession(req: Request, res: Response, next: NextFunction) {
  const sess = getSessionFromReq(req);
  if (!sess || !sess.authenticated) {
    res.status(401).json({ error: 'Требуется вход в аккаунт Telegram.' });
    return;
  }
  res.locals.tgSession = sess;
  next();
}

function checkRateLimit(req: Request, res: Response): boolean {
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const rec = authAttempts.get(ip);
  if (!rec || now > rec.resetAt) {
    authAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (rec.count >= 15) {
    res.status(429).json({ error: 'Слишком много попыток. Подождите минуту и попробуйте снова.' });
    return false;
  }
  rec.count += 1;
  return true;
}

function mapTelegramError(err: unknown): { status: number; message: string; code?: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('SESSION_PASSWORD_NEEDED')) {
    return { status: 200, code: 'SESSION_PASSWORD_NEEDED', message: 'Введите облачный пароль (2FA).' };
  }
  if (raw.includes('PHONE_NUMBER_INVALID')) {
    return { status: 400, message: 'Неверный номер телефона. Укажите номер в международном формате, например +79001234567.' };
  }
  if (raw.includes('PHONE_CODE_INVALID')) {
    return { status: 400, message: 'Неверный код подтверждения.' };
  }
  if (raw.includes('PHONE_CODE_EXPIRED')) {
    return { status: 400, message: 'Срок действия кода истёк. Запросите новый код.' };
  }
  if (raw.includes('PASSWORD_HASH_INVALID')) {
    return { status: 400, message: 'Неверный пароль двухфакторной аутентификации.' };
  }
  if (raw.includes('FLOOD_WAIT')) {
    return { status: 429, message: 'Telegram временно ограничил запросы. Попробуйте немного позже.' };
  }
  if (raw.includes('AUTH_KEY_UNREGISTERED') || raw.includes('SESSION_REVOKED')) {
    return { status: 401, message: 'Сессия Telegram завершена. Войдите снова.' };
  }
  if (raw.includes('USERNAME_INVALID')) {
    return { status: 400, message: 'Неверный формат @username: 5–32 символа (латиница, цифры, _), начинается с буквы.' };
  }
  if (raw.includes('USERNAME_OCCUPIED')) {
    return { status: 409, message: 'Этот @username уже занят в Telegram.' };
  }
  if (raw.includes('USERNAME_PURCHASE_AVAILABLE')) {
    return { status: 409, message: 'Этот коллекционный @username доступен только через Fragment.' };
  }
  if (raw.includes('USERNAME_NOT_MODIFIED')) {
    return { status: 200, code: 'USERNAME_NOT_MODIFIED', message: 'Никнейм не изменился.' };
  }
  if (raw.includes('FIRSTNAME_INVALID')) {
    return { status: 400, message: 'Укажите корректное имя (от 1 до 64 символов).' };
  }
  if (raw.includes('ABOUT_TOO_LONG')) {
    return { status: 400, message: 'Описание «О себе» превышает лимит Telegram (70 символов).' };
  }
  return { status: 500, message: 'Не удалось выполнить запрос к Telegram. Проверьте соединение и данные.' };
}

function normalizeAndValidateUsername(raw: unknown): { ok: true; value: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') return { ok: false, error: 'Некорректное значение @username.' };
  const cleaned = raw.trim().replace(/^@+/, '');
  if (cleaned === '') return { ok: true, value: '' };
  if (cleaned.length < 5 || cleaned.length > 32) {
    return { ok: false, error: 'По правилам Telegram никнейм должен содержать от 5 до 32 символов.' };
  }
  if (!/^[a-zA-Z]/.test(cleaned)) {
    return { ok: false, error: 'Никнейм должен начинаться с латинской буквы (a–z).' };
  }
  if (!/^[a-zA-Z0-9_]+$/.test(cleaned)) {
    return { ok: false, error: 'Допустимы только латинские буквы, цифры и подчёркивание (_).' };
  }
  if (cleaned.endsWith('_') || cleaned.includes('__')) {
    return { ok: false, error: 'Никнейм не может заканчиваться на _ или содержать два _ подряд.' };
  }
  return { ok: true, value: cleaned };
}

function formatMessageTime(unixSec?: number): { timestamp: string; dateLabel: string } {
  const date = unixSec ? new Date(unixSec * 1000) : new Date();
  const timestamp = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  const today = new Date();
  const isToday =
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();
  const dateLabel = isToday
    ? 'Сегодня'
    : isYesterday
      ? 'Вчера'
      : date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
  return { timestamp, dateLabel };
}

function isValidChatId(raw: string): boolean {
  return raw === 'me' || /^-?[0-9]{1,20}$/.test(raw);
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Check whether server has Telegram API credentials and valid caller session
  app.get('/api/telegram/status', (req, res) => {
    const configured = getTelegramCredentials() !== null;
    const sess = getSessionFromReq(req);
    res.json({
      configured,
      authenticated: Boolean(sess?.authenticated),
    });
  });

  // Step 1: Send login code via real Telegram MTProto
  app.post('/api/telegram/auth/send-code', async (req, res) => {
    if (!checkRateLimit(req, res)) return;
    const creds = getTelegramCredentials();
    if (!creds) {
      res.status(503).json({
        error: 'На сервере не настроены переменные TELEGRAM_API_ID и TELEGRAM_API_HASH.',
      });
      return;
    }

    const rawPhone = typeof req.body?.phoneNumber === 'string' ? req.body.phoneNumber.replace(/[\s\-()]/g, '') : '';
    if (!/^\+?[0-9]{7,15}$/.test(rawPhone)) {
      res.status(400).json({ error: 'Введите корректный номер телефона в международном формате (+79001234567).' });
      return;
    }
    const phoneNumber = rawPhone.startsWith('+') ? rawPhone : `+${rawPhone}`;

    let client: TelegramClient | null = null;
    try {
      const stringSession = new sessions.StringSession('');
      client = new TelegramClient(stringSession, creds.apiId, creds.apiHash, {
        connectionRetries: 3,
      });
      await client.connect();

      const sent = await client.sendCode(
        { apiId: creds.apiId, apiHash: creds.apiHash },
        phoneNumber
      );

      const token = crypto.randomBytes(32).toString('base64url');
      sessionStore.set(token, {
        token,
        client,
        authenticated: false,
        phoneNumber,
        phoneCodeHash: sent.phoneCodeHash,
        createdAt: Date.now(),
        lastActiveAt: Date.now(),
      });

      res.json({ sessionToken: token, phoneNumber });
    } catch (err) {
      if (client) client.disconnect().catch(() => {});
      const mapped = mapTelegramError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Step 2: Confirm SMS/Telegram login code
  app.post('/api/telegram/auth/sign-in', async (req, res) => {
    if (!checkRateLimit(req, res)) return;
    const sess = getSessionFromReq(req);
    if (!sess || !sess.phoneNumber || !sess.phoneCodeHash) {
      res.status(401).json({ error: 'Сначала запросите код подтверждения.' });
      return;
    }

    const code = typeof req.body?.code === 'string' ? req.body.code.replace(/\s/g, '') : '';
    if (!/^[0-9]{4,8}$/.test(code)) {
      res.status(400).json({ error: 'Введите цифровой код подтверждения из Telegram.' });
      return;
    }

    try {
      await sess.client.invoke(
        new Api.auth.SignIn({
          phoneNumber: sess.phoneNumber,
          phoneCodeHash: sess.phoneCodeHash,
          phoneCode: code,
        })
      );
      sess.authenticated = true;
      sess.phoneCodeHash = undefined;
      res.json({ authenticated: true });
    } catch (err) {
      const mapped = mapTelegramError(err);
      if (mapped.code === 'SESSION_PASSWORD_NEEDED') {
        res.json({ authenticated: false, needsPassword: true });
        return;
      }
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Step 3: Verify optional 2FA password
  app.post('/api/telegram/auth/password', async (req, res) => {
    if (!checkRateLimit(req, res)) return;
    const sess = getSessionFromReq(req);
    if (!sess) {
      res.status(401).json({ error: 'Сессия входа не найдена. Начните заново.' });
      return;
    }

    const userPassword = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!userPassword || userPassword.length > 256) {
      res.status(400).json({ error: 'Введите облачный пароль (2FA).' });
      return;
    }

    try {
      const pwdInfo = await sess.client.invoke(new Api.account.GetPassword());
      const pwdCheck = await tgPassword.computeCheck(pwdInfo, userPassword);
      await sess.client.invoke(new Api.auth.CheckPassword({ password: pwdCheck }));
      sess.authenticated = true;
      sess.phoneCodeHash = undefined;
      res.json({ authenticated: true });
    } catch (err) {
      const mapped = mapTelegramError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Logout & disconnect real Telegram session
  app.post('/api/telegram/auth/logout', async (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      const sess = sessionStore.get(token);
      if (sess) {
        try {
          if (sess.authenticated) {
            await sess.client.invoke(new Api.auth.LogOut());
          }
        } catch {
          // Proceed with local disconnect even if remote already revoked
        }
        await sess.client.disconnect().catch(() => {});
        sessionStore.delete(token);
      }
    }
    res.json({ ok: true });
  });

  // Fetch authenticated Telegram user profile (including real bio)
  app.get('/api/telegram/me', requireAuthSession, async (_req, res) => {
    const sess = res.locals.tgSession as ManagedSession;
    try {
      const me = await sess.client.getMe();
      const first = ((me as { firstName?: string }).firstName ?? '').trim();
      const last = ((me as { lastName?: string }).lastName ?? '').trim();
      const username = (me as { username?: string }).username;
      const phone = (me as { phone?: string }).phone;
      let bio = '';
      try {
        const full = await sess.client.invoke(
          new Api.users.GetFullUser({ id: new Api.InputUserSelf() })
        );
        bio = (full.fullUser as { about?: string })?.about ?? '';
      } catch {
        // Bio lookup is optional if API rate limits
      }
      res.json({
        id: me.id.toString(),
        firstName: first,
        lastName: last,
        name: `${first} ${last}`.trim() || username || 'Пользователь Telegram',
        username: username ? `@${username}` : '',
        phone: phone ? `+${phone}` : '',
        bio,
      });
    } catch (err) {
      const mapped = mapTelegramError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Real Telegram username availability check (Api.account.CheckUsername)
  app.get('/api/telegram/username/check', requireAuthSession, async (req, res) => {
    if (!checkRateLimit(req, res)) return;
    const sess = res.locals.tgSession as ManagedSession;
    const parsed = normalizeAndValidateUsername(req.query.username);
    if (!parsed.ok) {
      res.status(400).json({ available: false, error: parsed.error });
      return;
    }
    if (!parsed.value) {
      res.json({ available: true, empty: true });
      return;
    }
    try {
      const me = await sess.client.getMe();
      const currentUsername = ((me as { username?: string }).username ?? '').toLowerCase();
      if (currentUsername && currentUsername === parsed.value.toLowerCase()) {
        res.json({ available: true, unchanged: true });
        return;
      }
      const available = await sess.client.invoke(
        new Api.account.CheckUsername({ username: parsed.value })
      );
      res.json({ available: Boolean(available) });
    } catch (err) {
      const mapped = mapTelegramError(err);
      res.status(mapped.status).json({ available: false, error: mapped.message });
    }
  });

  // Real Telegram profile & username update (Api.account.UpdateProfile + UpdateUsername)
  app.post('/api/telegram/profile', requireAuthSession, async (req, res) => {
    if (!checkRateLimit(req, res)) return;
    const sess = res.locals.tgSession as ManagedSession;

    const firstName = typeof req.body?.firstName === 'string' ? req.body.firstName.trim() : '';
    const lastName = typeof req.body?.lastName === 'string' ? req.body.lastName.trim() : '';
    const about = typeof req.body?.about === 'string' ? req.body.about.trim() : '';

    if (firstName.length < 1 || firstName.length > 64) {
      res.status(400).json({ error: 'Имя должно быть от 1 до 64 символов (по правилам Telegram).' });
      return;
    }
    if (lastName.length > 64) {
      res.status(400).json({ error: 'Фамилия не может быть длиннее 64 символов.' });
      return;
    }
    if (about.length > 70) {
      res.status(400).json({ error: 'Описание «О себе» не может превышать 70 символов (правила Telegram).' });
      return;
    }

    const parsedUsername = normalizeAndValidateUsername(req.body?.username ?? '');
    if (!parsedUsername.ok) {
      res.status(400).json({ error: parsedUsername.error });
      return;
    }

    try {
      await sess.client.invoke(
        new Api.account.UpdateProfile({
          firstName,
          lastName,
          about,
        })
      );

      const currentMe = await sess.client.getMe();
      const currentUsername = ((currentMe as { username?: string }).username ?? '');
      if (parsedUsername.value.toLowerCase() !== currentUsername.toLowerCase()) {
        try {
          await sess.client.invoke(
            new Api.account.UpdateUsername({ username: parsedUsername.value })
          );
        } catch (err) {
          const mapped = mapTelegramError(err);
          if (mapped.code !== 'USERNAME_NOT_MODIFIED') {
            res.status(mapped.status).json({ error: mapped.message });
            return;
          }
        }
      }

      const updatedMe = await sess.client.getMe();
      const updatedFirst = ((updatedMe as { firstName?: string }).firstName ?? firstName).trim();
      const updatedLast = ((updatedMe as { lastName?: string }).lastName ?? lastName).trim();
      const updatedUsername = (updatedMe as { username?: string }).username ?? '';
      const updatedPhone = (updatedMe as { phone?: string }).phone ?? '';

      res.json({
        profile: {
          id: updatedMe.id.toString(),
          firstName: updatedFirst,
          lastName: updatedLast,
          name: `${updatedFirst} ${updatedLast}`.trim() || updatedUsername || 'Пользователь Telegram',
          username: updatedUsername ? `@${updatedUsername}` : '',
          phone: updatedPhone ? `+${updatedPhone}` : '',
          bio: about,
        },
      });
    } catch (err) {
      const mapped = mapTelegramError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Fetch real Telegram dialogs
  app.get('/api/telegram/dialogs', requireAuthSession, async (req, res) => {
    const sess = res.locals.tgSession as ManagedSession;
    const rawLimit = Number.parseInt(String(req.query.limit ?? '40'), 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 80) : 40;

    try {
      const dialogs = await sess.client.getDialogs({ limit });
      const items = dialogs.map((d) => {
        const entity = d.entity as {
          username?: string;
          verified?: boolean;
          participantsCount?: number;
          bot?: boolean;
        } | undefined;
        const type = d.isChannel ? 'channel' : d.isGroup ? 'group' : entity?.bot ? 'bot' : 'private';
        const lastMsg = d.message;
        const { timestamp } = formatMessageTime(lastMsg?.date);
        const folders: string[] = ['all'];
        if (type === 'private' || type === 'bot') folders.push('private');
        if (type === 'group') folders.push('groups');
        if (type === 'channel') folders.push('channels');

        return {
          id: d.id?.toString() ?? '',
          name: d.title || d.name || 'Чат Telegram',
          username: entity?.username ? `@${entity.username}` : undefined,
          bio: type === 'channel' ? 'Канал Telegram' : type === 'group' ? 'Группа Telegram' : 'Диалог Telegram',
          type,
          verified: Boolean(entity?.verified),
          unreadCount: d.unreadCount ?? 0,
          pinned: Boolean(d.pinned),
          archived: Boolean(d.archived),
          membersCount: entity?.participantsCount,
          lastText: lastMsg?.message || (lastMsg?.media ? '[Медиа]' : ''),
          lastTimestamp: timestamp,
          lastIsOutgoing: Boolean(lastMsg?.out),
          folders,
        };
      });
      res.json({ dialogs: items.filter((i) => i.id) });
    } catch (err) {
      const mapped = mapTelegramError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Fetch real messages for a Telegram dialog
  app.get('/api/telegram/messages/:chatId', requireAuthSession, async (req, res) => {
    const sess = res.locals.tgSession as ManagedSession;
    const chatId = String(req.params.chatId);
    if (!isValidChatId(chatId)) {
      res.status(400).json({ error: 'Некорректный идентификатор чата.' });
      return;
    }

    const rawLimit = Number.parseInt(String(req.query.limit ?? '40'), 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 40;

    try {
      const msgs = await sess.client.getMessages(chatId, { limit });
      const items = msgs
        .slice()
        .reverse()
        .map((m) => {
          const { timestamp, dateLabel } = formatMessageTime(m.date);
          const text = m.message || (m.media ? 'Вложение (медиафайл в Telegram)' : '');
          return {
            id: String(m.id),
            chatId,
            senderId: m.senderId?.toString() ?? 'unknown',
            senderName: m.out ? 'Вы' : 'Собеседник',
            isOutgoing: Boolean(m.out),
            kind: 'text',
            text,
            timestamp,
            dateLabel,
            status: 'read',
            edited: Boolean(m.editDate),
            reactions: [],
          };
        });
      res.json({ messages: items });
    } catch (err) {
      const mapped = mapTelegramError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Send a real message to a Telegram dialog
  app.post('/api/telegram/messages/:chatId', requireAuthSession, async (req, res) => {
    const sess = res.locals.tgSession as ManagedSession;
    const chatId = String(req.params.chatId);
    if (!isValidChatId(chatId)) {
      res.status(400).json({ error: 'Некорректный идентификатор чата.' });
      return;
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text || text.length > 4096) {
      res.status(400).json({ error: 'Текст сообщения должен быть от 1 до 4096 символов.' });
      return;
    }

    try {
      const sent = await sess.client.sendMessage(chatId, { message: text });
      const { timestamp, dateLabel } = formatMessageTime(sent.date);
      res.json({
        message: {
          id: String(sent.id),
          chatId,
          senderId: 'me',
          senderName: 'Вы',
          isOutgoing: true,
          kind: 'text',
          text: sent.message || text,
          timestamp,
          dateLabel,
          status: 'sent',
          reactions: [],
        },
      });
    } catch (err) {
      const mapped = mapTelegramError(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Mark dialog messages as read
  app.post('/api/telegram/messages/:chatId/read', requireAuthSession, async (req, res) => {
    const sess = res.locals.tgSession as ManagedSession;
    const chatId = String(req.params.chatId);
    if (!isValidChatId(chatId)) {
      res.status(400).json({ error: 'Некорректный идентификатор чата.' });
      return;
    }
    try {
      await sess.client.markAsRead(chatId);
      res.json({ ok: true });
    } catch {
      res.json({ ok: false });
    }
  });

  // Vite dev middleware or production static assets
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DuckGram server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start DuckGram server:', err);
  process.exit(1);
});
